"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useConfirm } from "@/components/providers/confirm-dialog-provider"
import { useGlobalError } from "@/components/providers/error-dialog-provider"
import { toast } from "@/components/ui/sonner"
import {
  Loader2,
  Lock,
  FileText,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Image as ImageIcon,
  FileCheck,
} from "lucide-react"
import {
  prepareAnswerSheetUploadAction,
  submitAnswerSheetAction,
} from "@/actions/submission-actions"
import { uploadFileToSignedUrl } from "@/lib/direct-upload"

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024
const ALLOWED_SUBMISSION_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
]

type EvaluatingState = {
  submissionId: string
  attemptNumber: number
  status: "QUEUED" | "PROCESSING" | "COMPLETED" | "REVIEW_REQUIRED" | "FAILED"
  progress: number
  marksAwarded?: number | null
  maxMarks?: number | null
  percentage?: number | null
}

export function SubmissionUploadForm({
  testSeriesId,
  subjectTestTitle,
  attemptsUsed,
  maxAttempts,
}: {
  testSeriesId: string
  subjectTestTitle?: string
  attemptsUsed: number
  maxAttempts: number
}) {
  const router = useRouter()
  const confirm = useConfirm()
  const { showError } = useGlobalError()
  const [file, setFile] = useState<File | null>(null)
  const [fileError, setFileError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [backgroundSubmission, setBackgroundSubmission] = useState<
    string | null
  >(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [previewAcknowledged, setPreviewAcknowledged] = useState(false)
  const [evaluatingState, setEvaluatingState] =
    useState<EvaluatingState | null>(null)

  const isLimitReached = attemptsUsed >= maxAttempts
  const nextAttempt = attemptsUsed + 1

  function choose(selectedFile?: File) {
    if (loading || !selectedFile) return
    setPreviewAcknowledged(false)
    if (!ALLOWED_SUBMISSION_TYPES.includes(selectedFile.type)) {
      const msg =
        "Only PDF, JPG, PNG, or WebP files are allowed for your answer sheet."
      setFileError(msg)
      toast.error("Invalid file format", { description: msg })

      setFile(null)
      return
    }
    if (selectedFile.size === 0) {
      const msg =
        "This file is empty. Please choose a valid answer sheet (max 10 MB)."
      setFileError(msg)
      toast.error("Empty file", { description: msg })

      setFile(null)
      return
    }
    if (selectedFile.size > MAX_FILE_SIZE_BYTES) {
      const msg = `Your file is ${(selectedFile.size / (1024 * 1024)).toFixed(2)} MB, which is over the 10 MB limit. Please compress your answer sheet to 10 MB or smaller.`
      setFileError(msg)
      toast.error("Answer sheet must be 10 MB or smaller", {
        description: msg,
      })

      setFile(null)
      return
    }
    setFileError(null)
    setPreviewUrl(URL.createObjectURL(selectedFile))
    setFile(selectedFile)
  }
  useEffect(() => {
    if (!file) return
    const url = previewUrl
    function unload(e: BeforeUnloadEvent) {
      e.preventDefault()
      e.returnValue = true
    }
    function guard(e: MouseEvent) {
      if (
        e.target instanceof Element &&
        e.target.closest('a[href]:not([download]):not([target="_blank"])') &&
        !e.ctrlKey &&
        !e.metaKey &&
        !window.confirm("Leave this test and discard the selected file?")
      ) {
        e.preventDefault()
        e.stopPropagation()
      }
    }
    function command(e: Event) {
      if (!window.confirm("Leave this test and discard the selected file?"))
        e.preventDefault()
    }
    window.addEventListener("workspace:navigate", command)
    window.addEventListener("beforeunload", unload)
    document.addEventListener("click", guard, true)
    return () => {
      if (url) URL.revokeObjectURL(url)
      window.removeEventListener("workspace:navigate", command)
      window.removeEventListener("beforeunload", unload)
      document.removeEventListener("click", guard, true)
    }
  }, [file, previewUrl])
  const submissionIdToCheck = evaluatingState?.submissionId,
    statusToCheck = evaluatingState?.status,
    attemptToCheck = evaluatingState?.attemptNumber
  // Poll submission status until evaluation is completed or failed
  useEffect(() => {
    if (
      !submissionIdToCheck ||
      statusToCheck === "COMPLETED" ||
      statusToCheck === "REVIEW_REQUIRED" ||
      statusToCheck === "FAILED"
    ) {
      return
    }

    let pollCount = 0
    const maxPolls = 36 // 36 * 2.5s = 90s
    let isCancelled = false

    const interval = setInterval(async () => {
      pollCount++
      if (pollCount > maxPolls) {
        clearInterval(interval)
        if (!isCancelled) {
          toast.info("Your paper is being checked", {
            description:
              "Your answer sheet was saved safely and checking is continuing in the background. Refresh shortly to view your result.",
          })
          setBackgroundSubmission(submissionIdToCheck)
          setEvaluatingState(null)
          router.refresh()
        }
        return
      }

      try {
        const res = await fetch(
          `/api/submissions/${submissionIdToCheck}/status`
        )
        if (!res.ok) return
        const data = await res.json()

        if (isCancelled) return

        if (data.submissionStatus === "COMPLETED") {
          clearInterval(interval)
          setEvaluatingState((prev) =>
            prev
              ? {
                  ...prev,
                  status: "COMPLETED",
                  progress: 100,
                  marksAwarded: data.totalMarksAwarded,
                  maxMarks: data.maxMarks,
                  percentage: data.percentage,
                }
              : null
          )
          toast.success(`Attempt #${attemptToCheck} Evaluated Successfully!`, {
            description:
              data.totalMarksAwarded != null
                ? `Score: ${data.totalMarksAwarded} / ${data.maxMarks} marks (${data.percentage}%). Detailed scorecard is now available!`
                : "Detailed rubric breakdown is now available in your scorecard.",
          })
          router.refresh()
        } else if (
          data.submissionStatus === "REVIEW_REQUIRED" ||
          data.evaluationStatus === "REVIEW_REQUIRED"
        ) {
          clearInterval(interval)
          setEvaluatingState((prev) =>
            prev
              ? {
                  ...prev,
                  status: "REVIEW_REQUIRED",
                  progress: 100,
                }
              : null
          )
          toast.info(`Attempt #${attemptToCheck} is under review`, {
            description:
              "Evaluation has finished and was flagged for moderation review.",
          })
          router.refresh()
        } else if (
          data.submissionStatus === "FAILED" ||
          data.jobStatus === "FAILED"
        ) {
          clearInterval(interval)
          setEvaluatingState((prev) =>
            prev ? { ...prev, status: "FAILED" } : null
          )
          toast.error("Evaluation Encountered an Issue", {
            description:
              data.jobError ||
              "The evaluation worker encountered an issue. Your attempt has been saved.",
          })
          router.refresh()
        } else {
          // Still QUEUED or PROCESSING
          setEvaluatingState((prev) => {
            if (!prev) return null
            const nextProgress = Number.isFinite(data.progress)
              ? Math.max(0, Math.min(100, data.progress))
              : 0
            return {
              ...prev,
              status:
                data.jobStatus === "PROCESSING" ||
                data.submissionStatus === "PROCESSING"
                  ? "PROCESSING"
                  : "QUEUED",
              progress: nextProgress,
            }
          })
        }
      } catch (err) {
        console.error("[STATUS POLL ERROR]", err)
      }
    }, 2500)

    return () => {
      isCancelled = true
      clearInterval(interval)
    }
  }, [submissionIdToCheck, statusToCheck, attemptToCheck, router])

  if (isLimitReached && !evaluatingState && !backgroundSubmission) {
    return (
      <div className="flex items-center gap-3 p-3">
        <Lock className="size-4" />
        <p>
          All {maxAttempts} attempts used. Open Results to review your
          submissions.
        </p>
      </div>
    )
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (loading || isLimitReached) return
    if (fileError) {
      toast.error("Please check your answer sheet file", {
        description: fileError,
      })
      return
    }
    if (!file) {
      const msg =
        "Please select your answer sheet file (PDF or image, max 10 MB) before submitting."
      setFileError(msg)
      toast.warning("No answer sheet selected", { description: msg })
      return
    }
    if (!ALLOWED_SUBMISSION_TYPES.includes(file.type)) {
      const msg =
        "Only PDF, JPG, PNG, or WebP files are allowed. Please choose a valid answer sheet."
      setFileError(msg)
      toast.error("Invalid file format", { description: msg })
      return
    }
    if (file.size <= 0 || file.size > MAX_FILE_SIZE_BYTES) {
      const msg = `Your file is ${(file.size / (1024 * 1024)).toFixed(2)} MB, which is over the 10 MB limit. Please compress your answer sheet to 10 MB or smaller and try again.`
      setFileError(msg)
      toast.error("Answer sheet must be 10 MB or smaller", { description: msg })
      return
    }

    const confirmed = await confirm({
      title: `Submit Answer Sheet — Attempt #${nextAttempt} of ${maxAttempts}?`,
      description: `Uploading "${file.name}"${subjectTestTitle ? ` for "${subjectTestTitle}"` : ""} will use 1 of your ${
        maxAttempts - attemptsUsed
      } remaining attempts. Please make sure all pages are clear and upright.`,
      confirmText: `Submit Answer Sheet`,
      cancelText: "Check File Again",
      variant: "default",
      badgeText: `Attempt ${nextAttempt} of ${maxAttempts}`,
    })
    if (!confirmed) return

    setLoading(true)

    try {
      const prep = await prepareAnswerSheetUploadAction({
        testSeriesId,
        fileName: file.name,
        mimeType: file.type,
        fileSize: file.size,
      })

      if (!prep.success || !prep.data) {
        showError({
          title: "Answer Sheet Submission Rejected",
          message: prep.error || "Unable to prepare your answer sheet upload.",
          code: "SUBMISSION_REJECTED",
        })
        setLoading(false)
        return
      }

      const formData = new FormData()
      formData.append("testSeriesId", testSeriesId)

      if (prep.data.mode === "signed") {
        await uploadFileToSignedUrl(prep.data.signedUrl, file)
        formData.append("uploadedStoragePath", prep.data.storagePath)
        formData.append("mimeType", file.type)
        formData.append("fileSize", String(file.size))
      } else {
        formData.append("file", file)
      }

      const result = await submitAnswerSheetAction(formData)

      if (!result.success) {
        showError({
          title: "Answer Sheet Submission Rejected",
          message:
            result.error || "Unable to process your handwritten submission.",
          code: "SUBMISSION_REJECTED",
        })
        setLoading(false)
        return
      }

      const attemptNum = result.data?.attemptNumber || nextAttempt
      const subId = result.data?.submissionId

      setFile(null)
      setPreviewUrl(null)
      setPreviewAcknowledged(false)
      setLoading(false)

      if (subId) {
        setBackgroundSubmission(null)
        setEvaluatingState({
          submissionId: subId,
          attemptNumber: attemptNum,
          status: "QUEUED",
          progress: 0,
        })
        toast.info(`Attempt #${attemptNum} Submitted — Evaluation Queued`, {
          description:
            result.message ||
            "Your answer sheet is saved. Track progress in Results.",
        })
      } else {
        toast.success(`Attempt #${attemptNum} Submitted`, {
          description:
            result.message ||
            "Your handwritten booklet has been encrypted and stored.",
        })
      }
      router.refresh()
    } catch (err) {
      showError({
        title: "Could Not Upload Answer Sheet",
        message:
          err instanceof Error && err.message
            ? err.message
            : "Could not upload your answer sheet. Please check your internet connection, make sure the file is 10 MB or smaller, and try again.",
        code: "UPLOAD_FAILED",
      })
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-semibold">Upload answer sheet</h3>
        <span className="text-sm text-muted-foreground">
          {isLimitReached
            ? "All attempts used"
            : "Attempt " + nextAttempt + " of " + maxAttempts}
        </span>
      </header>
      {backgroundSubmission && (
        <a
          className="text-primary underline"
          href={"/student/evaluations/" + backgroundSubmission}
        >
          Track submitted paper in Results
        </a>
      )}
      {evaluatingState && (
        <div
          role="status"
          className="space-y-3 rounded-md border bg-secondary/50 p-4"
        >
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2.5">
              {evaluatingState.status === "COMPLETED" ? (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
              ) : evaluatingState.status === "FAILED" ? (
                <AlertCircle className="h-5 w-5 shrink-0 text-red-600" />
              ) : (
                <Loader2 className="h-5 w-5 shrink-0 animate-spin text-primary" />
              )}
              <div>
                <h4 className="text-sm font-bold text-foreground">
                  {evaluatingState.status === "COMPLETED"
                    ? `Attempt #${evaluatingState.attemptNumber} Evaluated Successfully`
                    : evaluatingState.status === "REVIEW_REQUIRED"
                      ? `Attempt #${evaluatingState.attemptNumber} Evaluated (Flagged for Review)`
                      : evaluatingState.status === "FAILED"
                        ? `Attempt #${evaluatingState.attemptNumber} Evaluation Unsuccessful`
                        : `Evaluating Attempt #${evaluatingState.attemptNumber}...`}
                </h4>
                <p className="text-xs text-muted-foreground">
                  {evaluatingState.status === "COMPLETED"
                    ? "Detailed question scorecard and rubric breakdown have been published."
                    : evaluatingState.status === "REVIEW_REQUIRED"
                      ? "Waiting for final teacher review."
                      : evaluatingState.status === "FAILED"
                        ? "Your answer sheet was saved safely. A teacher can re-check it from the review console."
                        : "Checking your answer sheet against the question paper and model answers."}
                </p>
              </div>
            </div>
            <Badge
              variant="outline"
              className={
                evaluatingState.status === "COMPLETED"
                  ? "w-fit shrink-0 border-emerald-300 bg-emerald-50 text-emerald-700"
                  : evaluatingState.status === "FAILED"
                    ? "w-fit shrink-0 border-red-300 bg-red-50 text-red-700"
                    : "w-fit shrink-0 border-blue-300 bg-card text-primary"
              }
            >
              {evaluatingState.status === "COMPLETED"
                ? "Evaluated"
                : evaluatingState.status === "FAILED"
                  ? "Failed"
                  : evaluatingState.status === "PROCESSING"
                    ? "Analyzing Handwriting"
                    : evaluatingState.status === "REVIEW_REQUIRED"
                      ? "Under review"
                      : "Queued for Evaluation"}
            </Badge>
          </div>

          {evaluatingState.status !== "COMPLETED" &&
            evaluatingState.status !== "FAILED" &&
            evaluatingState.status !== "REVIEW_REQUIRED" &&
            evaluatingState.progress > 0 && (
              <div className="space-y-1.5 pt-1">
                <div className="h-2 w-full overflow-hidden rounded-full bg-blue-200/70">
                  <div
                    className="h-full w-full origin-left rounded-full bg-primary duration-500 motion-safe:transition-transform motion-reduce:transition-none"
                    style={{
                      transform: `scaleX(${Math.min(100, Math.max(0, evaluatingState.progress)) / 100})`,
                    }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                  <span>Checking answers</span>
                  <span>{evaluatingState.progress}% complete</span>
                </div>
              </div>
            )}

          {evaluatingState.status === "COMPLETED" &&
            evaluatingState.marksAwarded != null && (
              <div className="flex items-center justify-between border-t border-blue-200/60 pt-2 text-xs">
                <span className="font-semibold text-emerald-800">
                  Score: {evaluatingState.marksAwarded} /{" "}
                  {evaluatingState.maxMarks} ({evaluatingState.percentage}%)
                </span>
                <span className="text-[11px] text-muted-foreground">
                  Open Results to review each answer.
                </span>
              </div>
            )}
        </div>
      )}

      {!isLimitReached && (
        <form onSubmit={handleSubmit} className="space-y-4">
          <label
            htmlFor="answerSheetFile"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault()
              if (e.dataTransfer.files.length !== 1) {
                setFileError("Choose one answer sheet at a time.")
                return
              }
              choose(e.dataTransfer.files[0])
            }}
            className="group flex cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed border-slate-300 bg-muted/50 p-6 text-center transition-colors focus-within:ring-2 focus-within:ring-ring hover:border-primary hover:bg-secondary/30 sm:p-8"
          >
            <div className="mb-2.5 flex h-11 w-11 items-center justify-center rounded-sm border border-border bg-card text-primary">
              <FileText className="h-5 w-5" />
            </div>
            <div className="space-y-1">
              <p className="text-xs font-bold text-foreground transition-colors group-hover:text-primary sm:text-sm">
                {file ? file.name : "Choose a file or drop it here"}
              </p>
              <Input
                id="answerSheetFile"
                type="file"
                accept=".pdf,image/jpeg,image/png,image/webp"
                onChange={(e) => {
                  choose(e.currentTarget.files?.[0])
                  e.currentTarget.value = ""
                }}
                className="sr-only"
              />
              <p className="text-[11px] text-muted-foreground sm:text-xs">
                {file
                  ? `Selected size: ${(file.size / (1024 * 1024)).toFixed(2)} MB `
                  : "One PDF, JPG, PNG or WebP file up to 10 MB"}
              </p>
            </div>
          </label>

          {fileError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-md border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{fileError}</span>
            </div>
          )}

          {/* File Preview Section */}
          {file && (
            <div className="space-y-3 rounded-md border border-border bg-muted p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-blue-100">
                  {file.type === "application/pdf" ? (
                    <FileCheck className="h-5 w-5 text-primary" />
                  ) : (
                    <ImageIcon className="h-5 w-5 text-primary" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="truncate text-sm font-bold text-foreground">
                    {file.name}
                  </h4>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    <span>{(file.size / (1024 * 1024)).toFixed(2)} MB</span>
                    <span>•</span>
                    <span>
                      {file.type === "application/pdf"
                        ? "PDF Document"
                        : "Image File"}
                    </span>
                  </div>
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                disabled={loading}
                onClick={() => {
                  setFile(null)
                  setPreviewAcknowledged(false)
                  setFileError(null)
                }}
              >
                Remove file
              </Button>
              {previewUrl && file.type === "application/pdf" && (
                <iframe
                  className="h-64 w-full rounded-md border"
                  src={previewUrl}
                  title="Selected answer sheet"
                />
              )}
              {previewUrl && file.type.startsWith("image/") && (
                <div className="overflow-hidden rounded-md border border-border bg-card">
                  {/* Local blob URLs never pass through the image optimizer. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={previewUrl}
                    alt="Preview of uploaded file"
                    className="h-auto max-h-64 w-full object-contain"
                  />
                </div>
              )}

              {/* Legibility Checklist */}
              <div className="space-y-2 border-t border-border pt-2">
                <p className="text-xs font-semibold text-foreground">
                  Before submitting, verify:
                </p>
                <ul className="space-y-1.5 text-xs text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span>
                      All pages are upright (not rotated or upside-down)
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span>
                      Handwriting is clear and legible (no blur, sufficient
                      lighting)
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span>
                      All answer sheet pages are included (no missing pages)
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                    <span className="font-medium">
                      Illegible submissions may receive reduced scores
                    </span>
                  </li>
                </ul>

                {/* Acknowledgment Checkbox */}
                <label className="group flex cursor-pointer items-start gap-2.5 pt-2">
                  <input
                    type="checkbox"
                    checked={previewAcknowledged}
                    onChange={(e) => setPreviewAcknowledged(e.target.checked)}
                    className="mt-0.5 h-4 w-4 cursor-pointer rounded-sm border-slate-300 text-primary focus:ring-primary"
                  />
                  <span className="text-xs font-medium text-foreground transition-colors group-hover:text-primary">
                    I confirm all pages are legible, upright, and complete
                  </span>
                </label>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-[11px] text-muted-foreground">
              Submitting this file uses one attempt.
            </p>
            <Button
              type="submit"
              disabled={
                !file || loading || !previewAcknowledged || Boolean(fileError)
              }
              className="h-10 w-full shrink-0 rounded-md bg-primary px-6 text-xs font-semibold text-white hover:bg-brand-primary-hover disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:text-sm"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Uploading...
                </>
              ) : (
                "Submit answer sheet"
              )}
            </Button>
          </div>
        </form>
      )}

      <Dialog open={loading} onOpenChange={() => {}}>
        <DialogContent showCloseButton={false} className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base font-bold">
              <Loader2 className="h-5 w-5 animate-spin text-primary" />
              Uploading your answer sheet...
            </DialogTitle>
            <DialogDescription className="text-xs leading-relaxed">
              Uploading your answer sheet and starting evaluation. Keep this
              page open until the upload finishes.
            </DialogDescription>
          </DialogHeader>
          {file && (
            <div className="rounded-md border border-border bg-muted p-3 text-xs">
              <p className="truncate font-semibold text-foreground">
                {file.name} ({(file.size / (1024 * 1024)).toFixed(2)} MB)
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
