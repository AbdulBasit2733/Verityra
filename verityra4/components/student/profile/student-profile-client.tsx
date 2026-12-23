"use client"

import * as React from "react"
import Link from "next/link"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { useConfirm } from "@/components/providers/confirm-dialog-provider"
import { useGlobalError } from "@/components/providers/error-dialog-provider"
import { toast } from "@/components/ui/sonner"
import {
  changePasswordSchema,
  studentProfileSchema,
} from "@/lib/validations/auth"
import {
  Loader2,
  User,
  GraduationCap,
  KeyRound,
  FileText,
  Lock,
  CheckCircle2,
} from "lucide-react"
import {
  updateStudentProfileAction,
  changePasswordAction,
} from "@/actions/auth-actions"
import { PageHeader } from "@/components/ui/page-header"

interface StudentProfileProps {
  initialData: {
    name: string
    email: string
    educationLevel: string
    institution: string
    phoneNumber: string
    targetExam: string
    bio: string
    createdAt: string
  }
}

export function StudentProfileClient({ initialData }: StudentProfileProps) {
  const confirm = useConfirm()
  const { showError } = useGlobalError()

  // Profile Form State
  const [name, setName] = React.useState(initialData.name)
  const [educationLevel, setEducationLevel] = React.useState(
    initialData.educationLevel
  )
  const [institution, setInstitution] = React.useState(initialData.institution)
  const [targetExam, setTargetExam] = React.useState(initialData.targetExam)
  const [phoneNumber, setPhoneNumber] = React.useState(initialData.phoneNumber)
  const [bio, setBio] = React.useState(initialData.bio)
  const [savingProfile, setSavingProfile] = React.useState(false)

  // Password Form State
  const [visible, setVisible] = React.useState<Record<string, boolean>>({})
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [saved, setSaved] = React.useState(initialData)
  const dirty =
    name !== saved.name ||
    targetExam !== saved.targetExam ||
    educationLevel !== saved.educationLevel ||
    institution !== saved.institution ||
    phoneNumber !== saved.phoneNumber ||
    bio !== saved.bio
  function validate(
    result:
      | ReturnType<typeof changePasswordSchema.safeParse>
      | ReturnType<typeof studentProfileSchema.safeParse>
  ) {
    if (result.success) {
      setErrors({})
      return true
    }
    const next: Record<string, string> = {}
    for (const issue of result.error.issues)
      next[String(issue.path[0])] ??= issue.message
    setErrors(next)
    document.getElementById(Object.keys(next)[0])?.focus()
    return false
  }
  const [currentPassword, setCurrentPassword] = React.useState("")
  const [newPassword, setNewPassword] = React.useState("")
  const [confirmPassword, setConfirmPassword] = React.useState("")
  const [savingPassword, setSavingPassword] = React.useState(false)

  const displayEmail = initialData.email
  async function handleProfileSubmit(e: React.FormEvent) {
    e.preventDefault()

    if (
      !dirty ||
      !validate(
        studentProfileSchema.safeParse({
          name,
          educationLevel,
          institution,
          phoneNumber,
          targetExam,
          bio,
        })
      )
    )
      return
    setSavingProfile(true)

    try {
      const result = await updateStudentProfileAction({
        name,
        educationLevel,
        institution,
        targetExam,
        phoneNumber,
        bio,
      })

      if (!result.success) {
        showError({
          title: "Profile Update Failed",
          message: result.error || "Unable to update candidate profile.",
          code: "PROFILE_UPDATE_ERR",
        })
        setSavingProfile(false)
        return
      }

      setSaved({
        ...initialData,
        name,
        educationLevel,
        institution,
        targetExam,
        phoneNumber,
        bio,
      })
      toast.success("Profile saved", {
        description: "Your details are up to date.",
      })
      setSavingProfile(false)
    } catch {
      showError({
        title: "Unexpected System Error",
        message:
          "An unexpected error occurred while saving your profile. Please try again.",
        code: "SYS_ERR",
      })
      setSavingProfile(false)
    }
  }

  async function handlePasswordSubmit(e: React.FormEvent) {
    e.preventDefault()

    if (
      !validate(
        changePasswordSchema.safeParse({
          currentPassword,
          newPassword,
          confirmPassword,
        })
      )
    )
      return

    const confirmed = await confirm({
      title: "Update Account Password?",
      description: "Use your new password next time you sign in.",
      confirmText: "Update Password",
      cancelText: "Cancel",
      variant: "warning",
      badgeText: "Account Security",
    })
    if (!confirmed) return

    setSavingPassword(true)

    try {
      const result = await changePasswordAction({
        currentPassword,
        newPassword,
        confirmPassword,
      })

      if (!result.success) {
        showError({
          title: "Password Change Failed",
          message: result.error || "Unable to update account password.",
          code: "PWD_CHANGE_ERR",
        })
        setSavingPassword(false)
        return
      }

      toast.success("Password changed successfully", {
        description: result.message || "Your new credentials are now active.",
      })
      setVisible({})
      setCurrentPassword("")
      setNewPassword("")
      setConfirmPassword("")
      setSavingPassword(false)
    } catch {
      showError({
        title: "Unexpected Security Error",
        message: "An unexpected error occurred while updating your password.",
        code: "SYS_ERR",
      })
      setSavingPassword(false)
    }
  }

  return (
    <div className="w-full space-y-4">
      {/* Page Header */}
      <PageHeader title="Profile" showRefresh={false} />

      {/* Tabs Interface */}
      <Tabs defaultValue="academic" className="w-full space-y-6">
        <TabsList
          variant="line"
          className="w-full justify-start gap-2 border-b border-border/80 pb-0 sm:gap-6"
        >
          <TabsTrigger
            value="academic"
            className="rounded-none border-b-2 border-transparent pb-3 text-xs font-semibold data-[state=active]:border-primary data-[state=active]:text-primary sm:text-sm"
          >
            <GraduationCap className="mr-1.5 h-4 w-4" />
            <span className="sm:hidden">Academic</span>
            <span className="hidden sm:inline">Profile and academics</span>
          </TabsTrigger>
          <TabsTrigger
            value="security"
            className="rounded-none border-b-2 border-transparent pb-3 text-xs font-semibold data-[state=active]:border-primary data-[state=active]:text-primary sm:text-sm"
          >
            <KeyRound className="mr-1.5 h-4 w-4" />
            <span className="sm:hidden">Security</span>
            <span className="hidden sm:inline">Security & Password</span>
          </TabsTrigger>
          <TabsTrigger
            value="quota"
            className="rounded-none border-b-2 border-transparent pb-3 text-xs font-semibold data-[state=active]:border-primary data-[state=active]:text-primary sm:text-sm"
          >
            <FileText className="mr-1.5 h-4 w-4" />
            <span className="sm:hidden">Tips</span>
            <span className="hidden sm:inline">Practice tips</span>
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: Academic & Personal Form */}
        <TabsContent value="academic" className="space-y-6 pt-2">
          <form
            onSubmit={handleProfileSubmit}
            className="student-panel space-y-4"
          >
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-foreground sm:text-base">
                Personal details
              </h3>
              <p className="text-xs text-muted-foreground">
                Your email is used to sign in and cannot be changed here.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
              <div className="space-y-1.5">
                <Label
                  htmlFor="name"
                  className="text-xs font-bold text-foreground"
                >
                  Full name
                </Label>
                <Input
                  aria-invalid={!!errors.name}
                  aria-describedby={errors.name ? "nameError" : undefined}
                  id="name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="h-10 rounded-md border-border bg-card text-xs sm:text-sm"
                />
                {errors.name && (
                  <p
                    role="alert"
                    id="nameError"
                    className="text-xs text-destructive"
                  >
                    {errors.name}
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label
                  htmlFor="email"
                  className="text-xs font-bold text-foreground"
                >
                  Email address
                </Label>
                <Input
                  id="email"
                  readOnly
                  value={displayEmail}
                  className="h-10 cursor-not-allowed rounded-md border-border bg-muted text-xs text-muted-foreground sm:text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <Label
                  htmlFor="institution"
                  className="text-xs font-bold text-foreground"
                >
                  School or institution (optional)
                </Label>
                <Input
                  aria-invalid={!!errors.institution}
                  aria-describedby={
                    errors.institution ? "institutionError" : undefined
                  }
                  id="institution"
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  placeholder="Your school or coaching centre"
                  className="h-10 rounded-md border-border bg-card text-xs sm:text-sm"
                />
                {errors.institution && (
                  <p
                    role="alert"
                    id="institutionError"
                    className="text-xs text-destructive"
                  >
                    {errors.institution}
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label
                  htmlFor="phoneNumber"
                  className="text-xs font-bold text-foreground"
                >
                  Mobile number (optional)
                </Label>
                <Input
                  aria-invalid={!!errors.phoneNumber}
                  aria-describedby={
                    errors.phoneNumber ? "phoneNumberError" : undefined
                  }
                  id="phoneNumber"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="h-10 rounded-md border-border bg-card text-xs sm:text-sm"
                />
                {errors.phoneNumber && (
                  <p
                    role="alert"
                    id="phoneNumberError"
                    className="text-xs text-destructive"
                  >
                    {errors.phoneNumber}
                  </p>
                )}
              </div>
              <h3 className="border-t pt-4 font-semibold sm:col-span-2">
                Academic details
              </h3>{" "}
              <div className="space-y-1.5">
                <Label
                  htmlFor="targetExam"
                  className="text-xs font-bold text-foreground"
                >
                  Target exam (optional)
                </Label>
                <Input
                  aria-invalid={!!errors.targetExam}
                  aria-describedby={
                    errors.targetExam ? "targetExamError" : undefined
                  }
                  id="targetExam"
                  value={targetExam}
                  onChange={(e) => setTargetExam(e.target.value)}
                  placeholder="CBSE, NEET or JEE"
                  className="h-10 rounded-md border-border bg-card text-xs sm:text-sm"
                />
                {errors.targetExam && (
                  <p
                    role="alert"
                    id="targetExamError"
                    className="text-xs text-destructive"
                  >
                    {errors.targetExam}
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label
                  htmlFor="educationLevel"
                  className="text-xs font-bold text-foreground"
                >
                  Class or education level (optional)
                </Label>
                <Input
                  aria-invalid={!!errors.educationLevel}
                  aria-describedby={
                    errors.educationLevel ? "educationLevelError" : undefined
                  }
                  id="educationLevel"
                  value={educationLevel}
                  onChange={(e) => setEducationLevel(e.target.value)}
                  placeholder="Class 10"
                  className="h-10 rounded-md border-border bg-card text-xs sm:text-sm"
                />
                {errors.educationLevel && (
                  <p
                    role="alert"
                    id="educationLevelError"
                    className="text-xs text-destructive"
                  >
                    {errors.educationLevel}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="bio"
                className="text-xs font-bold text-foreground"
              >
                Study goals (optional)
              </Label>
              <Textarea
                aria-invalid={!!errors.bio}
                aria-describedby={errors.bio ? "bioError" : undefined}
                id="bio"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Which topics would you like to practise?"
                rows={4}
                className="rounded-md border-border bg-card text-xs sm:text-sm"
              />
              {errors.bio && (
                <p
                  role="alert"
                  id="bioError"
                  className="text-xs text-destructive"
                >
                  {errors.bio}
                </p>
              )}
            </div>

            <Separator className="bg-slate-200" />

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span role="status">{dirty ? "Unsaved changes" : ""}</span>
              </div>
              <Button
                type="submit"
                disabled={savingProfile || !dirty}
                className="h-10 w-full rounded-md bg-primary px-6 text-xs font-semibold text-white shadow-xs hover:bg-brand-primary-hover sm:w-auto sm:text-sm"
              >
                {savingProfile ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <User className="mr-2 h-4 w-4" />
                )}
                Save changes
              </Button>
            </div>
          </form>
        </TabsContent>

        {/* Tab 2: Security & Password Form */}
        <TabsContent value="security" className="space-y-6 pt-2">
          <form
            onSubmit={handlePasswordSubmit}
            className="student-panel space-y-4"
          >
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-foreground sm:text-base">
                Change password
              </h3>
              <p className="text-xs text-muted-foreground">
                Ensure your account is protected with a strong, distinct
                password.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              <div className="space-y-1.5">
                <Label
                  htmlFor="currentPassword"
                  className="text-xs font-bold text-foreground"
                >
                  Current Password
                </Label>
                <div className="relative">
                  <Input
                    aria-invalid={!!errors.currentPassword}
                    aria-describedby={
                      errors.currentPassword
                        ? "currentPasswordError"
                        : undefined
                    }
                    id="currentPassword"
                    autoComplete="current-password"
                    type={visible.currentPassword ? "text" : "password"}
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="h-10 rounded-md border-border bg-card pr-16 text-xs sm:text-sm"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute top-0 right-0"
                    aria-label="current password visibility"
                    aria-pressed={!!visible.currentPassword}
                    onClick={() =>
                      setVisible((v) => ({
                        ...v,
                        currentPassword: !v.currentPassword,
                      }))
                    }
                  >
                    {visible.currentPassword ? "Hide" : "Show"}
                  </Button>
                </div>
                {errors.currentPassword && (
                  <p
                    role="alert"
                    id="currentPasswordError"
                    className="text-xs text-destructive"
                  >
                    {errors.currentPassword}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="newPassword"
                  className="text-xs font-bold text-foreground"
                >
                  New Password
                </Label>
                <div className="relative">
                  <Input
                    aria-invalid={!!errors.newPassword}
                    aria-describedby={
                      errors.newPassword ? "newPasswordError" : undefined
                    }
                    id="newPassword"
                    autoComplete="new-password"
                    type={visible.newPassword ? "text" : "password"}
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    className="h-10 rounded-md border-border bg-card pr-16 text-xs sm:text-sm"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute top-0 right-0"
                    aria-label="new password visibility"
                    aria-pressed={!!visible.newPassword}
                    onClick={() =>
                      setVisible((v) => ({ ...v, newPassword: !v.newPassword }))
                    }
                  >
                    {visible.newPassword ? "Hide" : "Show"}
                  </Button>
                </div>
                {errors.newPassword && (
                  <p
                    role="alert"
                    id="newPasswordError"
                    className="text-xs text-destructive"
                  >
                    {errors.newPassword}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="confirmPassword"
                  className="text-xs font-bold text-foreground"
                >
                  Confirm New Password
                </Label>
                <div className="relative">
                  <Input
                    aria-invalid={!!errors.confirmPassword}
                    aria-describedby={
                      errors.confirmPassword
                        ? "confirmPasswordError"
                        : undefined
                    }
                    id="confirmPassword"
                    autoComplete="new-password"
                    type={visible.confirmPassword ? "text" : "password"}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat new password"
                    className="h-10 rounded-md border-border bg-card pr-16 text-xs sm:text-sm"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute top-0 right-0"
                    aria-label="confirm password visibility"
                    aria-pressed={!!visible.confirmPassword}
                    onClick={() =>
                      setVisible((v) => ({
                        ...v,
                        confirmPassword: !v.confirmPassword,
                      }))
                    }
                  >
                    {visible.confirmPassword ? "Hide" : "Show"}
                  </Button>
                </div>
                {errors.confirmPassword && (
                  <p
                    role="alert"
                    id="confirmPasswordError"
                    className="text-xs text-destructive"
                  >
                    {errors.confirmPassword}
                  </p>
                )}
              </div>
            </div>

            {/* Password Requirement Indicators */}
            <div className="space-y-1.5 border-t border-border pt-3.5 text-xs text-muted-foreground">
              <p className="text-[11px] font-bold text-foreground">
                Password Requirements
              </p>
              <div className="grid grid-cols-1 gap-1.5 text-[11px] sm:grid-cols-2">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2
                    className={`h-3 w-3 ${newPassword.length >= 8 ? "text-emerald-600" : "text-muted-foreground"}`}
                  />
                  Minimum 8 characters
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2
                    className={`h-3 w-3 ${/[A-Z]/.test(newPassword) ? "text-emerald-600" : "text-muted-foreground"}`}
                  />
                  At least 1 uppercase letter
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2
                    className={`h-3 w-3 ${/[0-9]/.test(newPassword) ? "text-emerald-600" : "text-muted-foreground"}`}
                  />
                  At least 1 number
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2
                    className={`h-3 w-3 ${/[^A-Za-z0-9]/.test(newPassword) ? "text-emerald-600" : "text-muted-foreground"}`}
                  />
                  At least 1 special character
                </span>
              </div>
            </div>

            <Button
              type="submit"
              disabled={savingPassword}
              className="h-10 w-full rounded-md bg-primary px-6 text-xs font-semibold text-white shadow-xs hover:bg-brand-primary-hover sm:w-auto sm:text-sm"
            >
              {savingPassword ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <KeyRound className="mr-2 h-4 w-4" />
              )}
              Update Password
            </Button>
          </form>
        </TabsContent>

        <TabsContent value="quota" className="space-y-3">
          <h2 className="flex items-center gap-2 font-semibold">
            <Lock className="size-4 text-primary" />
            Practice attempts
          </h2>
          <p>Check My tests for the number of attempts left on each paper.</p>
          <ol className="list-decimal space-y-2 pl-5 text-muted-foreground">
            <li>Try the paper under timed conditions.</li>
            <li>
              Preview your answer sheet and check that every page is upright and
              readable before submitting.
            </li>
            <li>
              Review the feedback in Results. If you have another attempt,
              revisit the questions where you lost marks.
            </li>
          </ol>
          <Link
            href="/student/tests"
            className="inline-flex min-h-11 items-center text-primary"
          >
            View my tests
          </Link>
        </TabsContent>
      </Tabs>
    </div>
  )
}
