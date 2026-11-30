"use server"

import {
  getCurrentUser,
  getPersistedCurrentUser,
  PersistedUserLookupError,
} from "@/lib/auth-guard"
import { prisma, isDatabaseConnected, DB_TX_OPTIONS } from "@/lib/prisma"
import {
  createPrivateSignedUploadUrl,
  downloadPrivateFile,
  isSafeStorageObjectPath,
  privateFileDownloadUrl,
  privateFileExists,
  uploadPrivateFile,
} from "@/lib/supabase"
import {
  evaluateAnswerSheetWithGemini,
  getGeminiModelName,
} from "@/lib/ai/gemini-evaluator"
import {
  getOrCreateQuestionBlueprint,
  queueEvaluation,
  tryDownloadOptionalPrivateFile,
} from "@/lib/queue/evaluation-queue"
import {
  claimEvaluationRun,
  failEvaluationRun,
  persistEvaluationRun,
} from "@/lib/evaluation/evaluation-run-service"
import { RegistrationStatus, SubmissionStatus } from "@prisma/client"
import { revalidatePath } from "next/cache"
import { ActionResult } from "./auth-actions"

const ALLOWED_MIME_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
]
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024 // Allow multi-page scanned answer booklets up to 10 MB

function validateAnswerSheetMetadata(
  mimeType: string,
  fileSize: number
): string | null {
  if (!ALLOWED_MIME_TYPES.includes(mimeType)) {
    return "Only PDF, JPG, PNG, or WebP files are allowed for your answer sheet."
  }
  if (!Number.isFinite(fileSize) || fileSize <= 0) {
    return "This file is empty. Please upload a valid answer sheet (max 10 MB)."
  }
  if (fileSize > MAX_FILE_SIZE_BYTES) {
    return `Your answer sheet is ${(fileSize / (1024 * 1024)).toFixed(2)} MB, which is over the 10 MB limit. Please compress it to 10 MB or smaller.`
  }
  return null
}

async function resolveSubmissionContext(userId: string, testSeriesId: string) {
  const childTest = await prisma.test.findUnique({
    where: { id: testSeriesId },
    select: {
      id: true,
      title: true,
      subject: true,
      maxMarks: true,
      maxAttempts: true,
      privateEvaluationInstructions: true,
      questionPaperUrl: true,
      modelAnswerUrl: true,
      testSeriesId: true,
    },
  })

  if (childTest && !childTest.testSeriesId) {
    return {
      ok: false as const,
      error: "This subject test is not linked to an active test series yet.",
    }
  }

  const resolvedTestSeriesId = childTest?.testSeriesId || testSeriesId

  const [directTestRegistration, bundleRegistration] = await Promise.all([
    childTest
      ? prisma.testRegistration.findUnique({
          where: {
            userId_testId: {
              userId,
              testId: childTest.id,
            },
          },
          include: {
            testSeries: {
              include: { papers: true, _count: { select: { tests: true } } },
            },
          },
        })
      : Promise.resolve(null),
    prisma.testRegistration.findFirst({
      where: {
        userId,
        testSeriesId: resolvedTestSeriesId,
        testId: null,
      },
      include: {
        testSeries: {
          include: { papers: true, _count: { select: { tests: true } } },
        },
      },
    }),
  ])

  const hasDirectAccess = Boolean(
    directTestRegistration &&
      directTestRegistration.status !== RegistrationStatus.CANCELLED
  )
  const hasBundleAccess = Boolean(
    bundleRegistration &&
      bundleRegistration.status !== RegistrationStatus.CANCELLED
  )

  if (!hasDirectAccess && !hasBundleAccess) {
    return {
      ok: false as const,
      error:
        "You are not registered for this test or your registration is inactive.",
    }
  }

  const parentSeries =
    bundleRegistration?.testSeries ||
    directTestRegistration?.testSeries ||
    (await prisma.testSeries.findUnique({
      where: { id: resolvedTestSeriesId },
      include: { papers: true, _count: { select: { tests: true } } },
    }))

  const now = new Date()
  if (parentSeries?.endDate && now > parentSeries.endDate) {
    return {
      ok: false as const,
      error: "The submission deadline for this test series has passed.",
    }
  }

  return {
    ok: true as const,
    childTest,
    resolvedTestSeriesId,
    directTestRegistration,
    bundleRegistration,
    hasDirectAccess,
    parentSeries,
  }
}

export type PrepareAnswerSheetUploadResult =
  | {
      mode: "signed"
      signedUrl: string
      storagePath: string
    }
  | {
      mode: "direct"
    }

/**
 * Server Action: Authorize and issue a Direct-to-Supabase Signed Upload URL
 * before sending any multi-MB PDF bytes, bypassing Vercel's 4.5 MB Server Action limit.
 */
export async function prepareAnswerSheetUploadAction(input: {
  testSeriesId: string
  fileName: string
  mimeType: string
  fileSize: number
}): Promise<ActionResult<PrepareAnswerSheetUploadResult>> {
  let user
  try {
    user = await getPersistedCurrentUser()
  } catch (err) {
    if (err instanceof PersistedUserLookupError) {
      return {
        success: false,
        error: "Database temporarily unavailable. Please try again shortly.",
      }
    }
    throw err
  }

  if (!user) {
    return {
      success: false,
      error: "Authentication required to submit answers. Please sign in again.",
    }
  }

  const testSeriesId = (input.testSeriesId || "").trim()
  if (!testSeriesId) {
    return { success: false, error: "Test series ID is required." }
  }

  const metaError = validateAnswerSheetMetadata(input.mimeType, input.fileSize)
  if (metaError) {
    return { success: false, error: metaError }
  }

  const dbConnected = await isDatabaseConnected()
  if (!dbConnected) {
    if (process.env.NODE_ENV === "production") {
      return {
        success: false,
        error: "Database temporarily unavailable. Please try again shortly.",
      }
    }
    return { success: true, data: { mode: "direct" } }
  }

  const ctx = await resolveSubmissionContext(user.id, testSeriesId)
  if (!ctx.ok) {
    return { success: false, error: ctx.error }
  }

  const attemptsUsed = ctx.childTest
    ? ctx.directTestRegistration && ctx.hasDirectAccess
      ? ctx.directTestRegistration.attemptsUsed
      : ctx.bundleRegistration
        ? await prisma.submission.count({
            where: {
              registrationId: ctx.bundleRegistration.id,
              OR: [
                { testId: ctx.childTest.id },
                ...((ctx.parentSeries?._count?.tests || 0) <= 1
                  ? [{ testId: null }]
                  : []),
              ],
            },
          })
        : 0
    : ctx.bundleRegistration!.attemptsUsed

  const maxAttempts = ctx.childTest
    ? ctx.directTestRegistration && ctx.hasDirectAccess
      ? Math.max(
          ctx.directTestRegistration.maxAttempts || 0,
          ctx.bundleRegistration?.maxAttempts || 0,
          ctx.childTest.maxAttempts || 0
        ) || 3
      : Math.max(
          ctx.childTest.maxAttempts || 0,
          ctx.bundleRegistration?.maxAttempts || 0
        ) || 3
    : ctx.bundleRegistration!.maxAttempts

  if (attemptsUsed >= maxAttempts) {
    return {
      success: false,
      error: `Attempt limit reached. You have utilized all ${maxAttempts} allowed submissions for this test.`,
    }
  }

  const safeFileName = (
    input.fileName.split(/[\\/]/).pop() || "answer-sheet"
  ).replace(/[^\w.-]/g, "_")
  const storagePath = `submissions/${ctx.resolvedTestSeriesId}/${user.id}/attempt_${attemptsUsed + 1}_${Date.now()}_${safeFileName}`

  const signedSession = await createPrivateSignedUploadUrl(
    "verityra-private",
    storagePath
  )
  if (!signedSession) {
    return { success: true, data: { mode: "direct" } }
  }

  return {
    success: true,
    data: {
      mode: "signed",
      signedUrl: signedSession.signedUrl,
      storagePath: signedSession.path,
    },
  }
}

/**
 * Server Action: Submit Handwritten Answer Sheet
 * Strict atomic three-attempt enforcement with database concurrency safety.
 */
export async function submitAnswerSheetAction(
  formData: FormData
): Promise<ActionResult<{ submissionId: string; attemptNumber: number }>> {
  let user
  try {
    user = await getPersistedCurrentUser()
  } catch (err) {
    if (err instanceof PersistedUserLookupError) {
      return {
        success: false,
        error: "Database temporarily unavailable. Please try again shortly.",
      }
    }
    throw err
  }

  if (!user) {
    return {
      success: false,
      error: "Authentication required to submit answers. Please sign in again.",
    }
  }

  const testSeriesIdValue = formData.get("testSeriesId")
  const fileValue = formData.get("file")
  const uploadedStoragePathValue = formData.get("uploadedStoragePath")
  const mimeTypeValue = formData.get("mimeType")
  const fileSizeValue = formData.get("fileSize")

  const testSeriesId =
    typeof testSeriesIdValue === "string" ? testSeriesIdValue.trim() : ""
  const file = fileValue instanceof File ? fileValue : null
  const uploadedStoragePath =
    typeof uploadedStoragePathValue === "string"
      ? uploadedStoragePathValue.trim()
      : ""
  const effectiveMimeType = file
    ? file.type
    : typeof mimeTypeValue === "string"
      ? mimeTypeValue.trim()
      : ""
  const effectiveFileSize = file
    ? file.size
    : Number(typeof fileSizeValue === "string" ? fileSizeValue : 0)

  if (!testSeriesId || (!file && !uploadedStoragePath)) {
    return {
      success: false,
      error: "Test series ID and answer sheet file are required.",
    }
  }

  // 1. File Type and Size Validation (Does NOT consume attempt if invalid)
  const metaError = validateAnswerSheetMetadata(
    effectiveMimeType,
    effectiveFileSize
  )
  if (metaError) {
    return { success: false, error: metaError }
  }

  const dbConnected = await isDatabaseConnected()
  if (!dbConnected) {
    if (process.env.NODE_ENV === "production") {
      return {
        success: false,
        error: "Database temporarily unavailable. Please try again shortly.",
      }
    }
    return {
      success: true,
      message: "Submission accepted (Dev Mode). Evaluation completed.",
      data: { submissionId: "dev-sub-" + Date.now(), attemptNumber: 1 },
    }
  }

  // 2. Resolve optional Subject Test (Test.id) vs parent TestSeries and fetch registration
  const ctx = await resolveSubmissionContext(user.id, testSeriesId)
  if (!ctx.ok) {
    return { success: false, error: ctx.error }
  }

  const {
    childTest,
    resolvedTestSeriesId,
    directTestRegistration,
    bundleRegistration,
    hasDirectAccess,
    parentSeries,
  } = ctx

  // Isolate per-Subject-Test 3-attempt quota so bundle students get independent attempts per subject
  let activeRegistration: {
    id: string
    attemptsUsed: number
    maxAttempts: number
    testSeriesId: string | null
  }

  if (childTest) {
    if (directTestRegistration && hasDirectAccess) {
      activeRegistration = directTestRegistration
    } else {
      const isSingleTestSeries = (parentSeries?._count?.tests || 0) <= 1
      const legacySubjectAttempts = bundleRegistration
        ? await prisma.submission.count({
            where: {
              registrationId: bundleRegistration.id,
              OR: [
                { testId: childTest.id },
                ...(isSingleTestSeries ? [{ testId: null }] : []),
              ],
            },
          })
        : 0
      const resolvedMaxAttempts =
        Math.max(
          childTest.maxAttempts || 0,
          bundleRegistration?.maxAttempts || 0
        ) || 3

      activeRegistration = await prisma.testRegistration.upsert({
        where: {
          userId_testId: {
            userId: user.id,
            testId: childTest.id,
          },
        },
        create: {
          userId: user.id,
          testId: childTest.id,
          testSeriesId: null,
          status: RegistrationStatus.ACTIVE,
          attemptsUsed: legacySubjectAttempts,
          maxAttempts: resolvedMaxAttempts,
        },
        update: {
          status: RegistrationStatus.ACTIVE,
        },
      })
    }
  } else {
    activeRegistration = bundleRegistration!
  }

  // 3. Strict Attempt Limit Check
  if (activeRegistration.attemptsUsed >= activeRegistration.maxAttempts) {
    return {
      success: false,
      error: `Attempt limit reached. You have utilized all ${activeRegistration.maxAttempts} allowed submissions for this test.`,
    }
  }

  // 4. Persist / Verify Private Storage Reference
  let fileBytes: Buffer | null = null
  let uploadedFileUrl: string

  if (uploadedStoragePath) {
    const requiredPrefix = `submissions/${resolvedTestSeriesId}/${user.id}/`
    if (!isSafeStorageObjectPath(uploadedStoragePath, requiredPrefix)) {
      return {
        success: false,
        error: "Invalid uploaded answer sheet storage path.",
      }
    }
    const candidateUrl = privateFileDownloadUrl(
      "verityra-private",
      uploadedStoragePath
    )
    const exists = await privateFileExists(candidateUrl)
    if (!exists) {
      return {
        success: false,
        error:
          "Uploaded answer sheet was not found in storage. Please upload again.",
      }
    }
    uploadedFileUrl = candidateUrl
  } else {
    fileBytes = Buffer.from(await file!.arrayBuffer())
    const attemptToReserve = activeRegistration.attemptsUsed + 1
    const safeFileName = (
      file!.name.split(/[\\/]/).pop() || "answer-sheet"
    ).replace(/[^\w.-]/g, "_")
    const storagePath = `submissions/${resolvedTestSeriesId}/${user.id}/attempt_${attemptToReserve}_${Date.now()}_${safeFileName}`

    try {
      const uploadResult = await uploadPrivateFile(
        "verityra-private",
        storagePath,
        fileBytes,
        effectiveMimeType
      )
      uploadedFileUrl = uploadResult.url
    } catch (err: unknown) {
      console.error("[UPLOAD ERROR]", err)
      return {
        success: false,
        error: "Failed to store answer sheet securely. Please try again.",
      }
    }
  }

  // 6. Atomically Reserve Attempt & Create Submission in Database Transaction
  let submission: any
  try {
    submission = await prisma.$transaction(async (tx) => {
      // Re-check count inside transaction to prevent concurrent race condition bypass
      const currentReg = await tx.testRegistration.findUnique({
        where: { id: activeRegistration.id },
      })

      if (!currentReg || currentReg.attemptsUsed >= currentReg.maxAttempts) {
        throw new Error("ATTEMPT_LIMIT_EXCEEDED")
      }

      const nextAttemptNumber = currentReg.attemptsUsed + 1

      // Increment attempts used
      await tx.testRegistration.update({
        where: { id: currentReg.id },
        data: { attemptsUsed: nextAttemptNumber },
      })

      // Create Submission record with unique (registrationId, attemptNumber) constraint
      const newSub = await tx.submission.create({
        data: {
          registrationId: currentReg.id,
          testSeriesId: resolvedTestSeriesId,
          testId: childTest?.id ?? null,
          userId: user.id,
          attemptNumber: nextAttemptNumber,
          fileUrl: uploadedFileUrl,
          fileType: effectiveMimeType,
          fileSizeBytes: effectiveFileSize,
          status: SubmissionStatus.PENDING,
        },
      })

      return newSub
    }, DB_TX_OPTIONS)
  } catch (txError: any) {
    if (
      txError.message === "ATTEMPT_LIMIT_EXCEEDED" ||
      txError.code === "P2002"
    ) {
      return {
        success: false,
        error:
          "Attempt limit exceeded or concurrent submission detected. Further submissions blocked.",
      }
    }
    console.error("[TRANSACTION SUBMISSION ERROR]", txError)
    return {
      success: false,
      error: "Database transaction failed. Please try again.",
    }
  }

  let evaluationRun
  try {
    evaluationRun = await claimEvaluationRun(submission.id, "AUTOMATIC")
  } catch (runError: any) {
    console.error("[EVALUATION RUN CLAIM ERROR]", runError)
    // Terminal setup failure: compensate attempt and delete un-claimable submission to restore attempt slot
    try {
      await prisma.$transaction([
        prisma.submission.delete({ where: { id: submission.id } }),
        prisma.testRegistration.update({
          where: { id: activeRegistration.id },
          data: { attemptsUsed: { decrement: 1 } },
        }),
      ])
    } catch (compensationError: any) {
      console.error("[COMPENSATION ERROR]", compensationError)
    }
    return {
      success: false,
      error:
        "Evaluation setup encountered a system error. Your attempt has been restored. Please try submitting again.",
    }
  }

  // 7. Trigger AI Evaluation Workflow (Async Queue)
  // Queue evaluation in the background; only local development may use the sync fallback.
  const targetSeriesId =
    activeRegistration.testSeriesId || resolvedTestSeriesId
  const jobId = await queueEvaluation({
    submissionId: submission.id,
    testSeriesId: targetSeriesId,
    userId: user.id,
    fileUrl: uploadedFileUrl,
    mimeType: effectiveMimeType,
    runId: evaluationRun.id,
    runNumber: evaluationRun.runNumber,
  })

  let evaluationFailed = false
  if (!jobId && process.env.NODE_ENV === "development") {
    // Keep local development usable without Redis; production is always asynchronous.
    console.warn(
      "[Submission] Redis unavailable in development, using synchronous evaluation"
    )

    try {
      const latestPaper = parentSeries?.papers?.[0]
      const effectiveTitle =
        childTest?.title || parentSeries?.title || "Test Series"
      const effectiveMaxMarks =
        childTest?.maxMarks ?? parentSeries?.maxMarks ?? 100
      const effectiveInstructions =
        childTest?.privateEvaluationInstructions ||
        parentSeries?.privateEvaluationInstructions ||
        ""
      const questionPaperUrl =
        childTest?.questionPaperUrl || latestPaper?.fileUrl || null
      const [questionPaperDoc, modelAnswerDoc] = await Promise.all([
        tryDownloadOptionalPrivateFile(questionPaperUrl),
        tryDownloadOptionalPrivateFile(
          childTest?.modelAnswerUrl || latestPaper?.modelAnswerUrl
        ),
      ])
      const questionBlueprint = await getOrCreateQuestionBlueprint({
        questionPaperUrl,
        questionPaperDoc,
        testTitle: effectiveTitle,
        subject: childTest?.subject || null,
        maxMarks: effectiveMaxMarks,
      })

      const resolvedStudentBytes =
        fileBytes ||
        (uploadedStoragePath
          ? await downloadPrivateFile("verityra-private", uploadedStoragePath)
          : undefined)

      const aiResult = await evaluateAnswerSheetWithGemini({
        testTitle: effectiveTitle,
        subject: childTest?.subject || null,
        standard: parentSeries?.standard || null,
        maxMarks: effectiveMaxMarks,
        rubricContent: latestPaper?.rubricContent || null,
        privateEvaluationInstructions: effectiveInstructions,
        questionBlueprint,
        questionPaperBuffer: questionPaperDoc?.buffer || null,
        questionPaperMimeType: questionPaperDoc?.mimeType || null,
        modelAnswerBuffer: modelAnswerDoc?.buffer || null,
        modelAnswerMimeType: modelAnswerDoc?.mimeType || null,
        studentAnswerSheetBuffer: resolvedStudentBytes,
        studentAnswerSheetMimeType: effectiveMimeType,
        studentAnswerSheetUrl: uploadedFileUrl,
      })

      await persistEvaluationRun({
        runId: evaluationRun.id,
        submissionId: submission.id,
        result: aiResult,
        maxMarks: effectiveMaxMarks,
        evaluatorModel: getGeminiModelName(),
      })
    } catch (evalErr) {
      console.error("[EVALUATION FAILED]", evalErr)
      evaluationFailed = true
      await failEvaluationRun(
        evaluationRun.id,
        evalErr instanceof Error ? evalErr.message : "Evaluation failed"
      )
    }
  } else if (!jobId) {
    evaluationFailed = true
    await failEvaluationRun(
      evaluationRun.id,
      "Evaluation worker is unavailable. Configure REDIS_URL and start the worker."
    )
  } else {
    evaluationFailed = false
  }

  revalidatePath(`/student/tests/${testSeriesId}`)
  if (resolvedTestSeriesId !== testSeriesId) {
    revalidatePath(`/student/tests/${resolvedTestSeriesId}`)
  }
  revalidatePath("/student/tests")
  revalidatePath("/student/dashboard")
  revalidatePath("/student/evaluations")
  revalidatePath("/admin/submissions")

  const evaluationMessage = jobId
    ? "Your submission is being evaluated. Results will be available shortly."
    : evaluationFailed
      ? "Your submission was saved, but evaluation failed. It remains retryable from the admin submissions page."
      : "Evaluation completed."

  return {
    success: true,
    message: `Attempt ${submission.attemptNumber} of ${activeRegistration.maxAttempts} submitted successfully. ${evaluationMessage}`,
    data: {
      submissionId: submission.id,
      attemptNumber: submission.attemptNumber,
    },
  }
}
