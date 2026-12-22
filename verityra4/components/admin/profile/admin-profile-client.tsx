"use client"

import * as React from "react"
import Link from "next/link"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { useConfirm } from "@/components/providers/confirm-dialog-provider"
import { useGlobalError } from "@/components/providers/error-dialog-provider"
import { toast } from "@/components/ui/sonner"
import { BRAND_CONFIG } from "@/lib/brand"
import {
  Loader2,
  User,
  ArrowLeft,
  ShieldCheck,
  KeyRound,
  ShieldAlert,
  CheckCircle2,
  FileCheck2,
  ExternalLink,
  BookOpen,
} from "lucide-react"
import {
  updateAdminProfileAction,
  changePasswordAction,
} from "@/actions/auth-actions"
import { PageHeader } from "@/components/ui/page-header"

interface AdminProfileProps {
  initialData: {
    name: string
    email: string
    role: string
    phoneNumber: string
    bio: string
    createdAt: string
    totalReviewsPerformed: number
  }
}

export function AdminProfileClient({ initialData }: AdminProfileProps) {
  const confirm = useConfirm()
  const { showError } = useGlobalError()

  // Profile Form State
  const [name, setName] = React.useState(initialData.name)
  const [phoneNumber, setPhoneNumber] = React.useState(initialData.phoneNumber)
  const [bio, setBio] = React.useState(initialData.bio)
  const [savingProfile, setSavingProfile] = React.useState(false)

  // Password Form State
  const [currentPassword, setCurrentPassword] = React.useState("")
  const [newPassword, setNewPassword] = React.useState("")
  const [confirmPassword, setConfirmPassword] = React.useState("")
  const [savingPassword, setSavingPassword] = React.useState(false)

  const displayEmail = initialData.email || BRAND_CONFIG.defaultAdminEmail
  async function handleProfileSubmit(e: React.FormEvent) {
    e.preventDefault()

    const confirmed = await confirm({
      title: "Save Administrator Profile Updates?",
      description:
        "Your administrator display name and contact details will be updated in the system directory and attached to future audit logs.",
      confirmText: "Save Changes",
      cancelText: "Cancel",
      badgeText: "Admin Directory",
    })
    if (!confirmed) return

    setSavingProfile(true)

    try {
      const result = await updateAdminProfileAction({
        name,
        phoneNumber,
        bio,
      })

      if (!result.success) {
        showError({
          title: "Profile Update Failed",
          message: result.error || "Unable to update administrator profile.",
          code: "ADMIN_PROFILE_ERR",
        })
        setSavingProfile(false)
        return
      }

      toast.success("Administrator profile updated", {
        description:
          "Your administrative details and directory identity have been saved.",
      })
      setSavingProfile(false)
    } catch {
      showError({
        title: "Unexpected System Error",
        message:
          "An unexpected error occurred while saving your admin profile.",
        code: "SYS_ERR",
      })
      setSavingProfile(false)
    }
  }

  async function handlePasswordSubmit(e: React.FormEvent) {
    e.preventDefault()

    if (newPassword !== confirmPassword) {
      showError({
        title: "Password Mismatch",
        message: "The new password and confirmation password do not match.",
        code: "PWD_MISMATCH",
      })
      return
    }

    const confirmed = await confirm({
      title: "Update Administrator Credentials?",
      description:
        "Your administrative access password will be securely re-hashed and logged to the security audit trail. Use your new password on subsequent logins.",
      confirmText: "Update Password",
      cancelText: "Cancel",
      variant: "warning",
      badgeText: "Security Credential",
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
          title: "Password Update Failed",
          message: result.error || "Unable to update administrator password.",
          code: "ADMIN_PWD_ERR",
        })
        setSavingPassword(false)
        return
      }

      toast.success("Credentials updated successfully", {
        description:
          result.message || "Your new administrative password is now active.",
      })
      setCurrentPassword("")
      setNewPassword("")
      setConfirmPassword("")
      setSavingPassword(false)
    } catch {
      showError({
        title: "Unexpected Security Error",
        message:
          "An unexpected error occurred while updating your administrator password.",
        code: "SYS_ERR",
      })
      setSavingPassword(false)
    }
  }

  return (
    <div className="w-full min-w-0 space-y-4">
      {/* Page Header */}
      <PageHeader icon={User} title="Profile" showRefresh={false}>
        <Link href="/admin">
          <Button
            variant="outline"
            size="sm"
            className="h-10 rounded-md border-border px-3.5 text-xs font-semibold text-foreground shadow-2xs hover:bg-muted dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="mr-1.5 h-3.5 w-3.5" />
            Back to Admin Overview
          </Button>
        </Link>
      </PageHeader>

      {/* Tabs Interface */}
      <Tabs defaultValue="profile" className="w-full space-y-6">
        <TabsList
          variant="line"
          className="w-full justify-start gap-4 border-b border-border/80 pb-0 sm:gap-8"
        >
          <TabsTrigger
            value="profile"
            className="rounded-none border-b-2 border-transparent pb-3 text-xs font-semibold data-[state=active]:border-primary data-[state=active]:text-primary sm:text-sm"
          >
            <User className="mr-1.5 h-4 w-4" />
            <span className="sm:hidden">Profile</span>
            <span className="hidden sm:inline">Administrator Profile</span>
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
            value="protocols"
            className="rounded-none border-b-2 border-transparent pb-3 text-xs font-semibold data-[state=active]:border-primary data-[state=active]:text-primary sm:text-sm"
          >
            <ShieldAlert className="mr-1.5 h-4 w-4" />
            <span className="sm:hidden">Governance</span>
            <span className="hidden sm:inline">
              Platform Invariants & Governance
            </span>
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: Admin Profile Form */}
        <TabsContent value="profile" className="space-y-6 pt-2">
          <form onSubmit={handleProfileSubmit} className="space-y-6">
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-foreground sm:text-base">
                Administrative Identity & Office
              </h3>
              <p className="text-xs text-muted-foreground">
                Update your administrative display name and office designation.
                Changes are attached to all audit log records.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
              <div className="space-y-1.5">
                <Label
                  htmlFor="adminName"
                  className="text-xs font-bold text-foreground"
                >
                  Administrator Full Name
                </Label>
                <Input
                  id="adminName"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Administrator Name"
                  className="h-10 rounded-md border-border bg-card text-xs sm:text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="adminEmail"
                  className="text-xs font-bold text-foreground"
                >
                  Official Email Address (Read-only)
                </Label>
                <Input
                  id="adminEmail"
                  disabled
                  value={displayEmail}
                  className="h-10 cursor-not-allowed rounded-md border-border bg-muted text-xs text-muted-foreground sm:text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="adminRole"
                  className="text-xs font-bold text-foreground"
                >
                  System Role & Privileges
                </Label>
                <Input
                  id="adminRole"
                  disabled
                  value="Role.ADMIN — Full Governance Authority"
                  className="h-10 cursor-not-allowed rounded-md border-border bg-muted text-xs text-muted-foreground sm:text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="adminPhone"
                  className="text-xs font-bold text-foreground"
                >
                  Emergency Escalation Contact (Optional)
                </Label>
                <Input
                  id="adminPhone"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="+91 11 2345 6789"
                  className="h-10 rounded-md border-border bg-card text-xs sm:text-sm"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="adminBio"
                className="text-xs font-bold text-foreground"
              >
                Office Designation & Subjective Expertise
              </Label>
              <Textarea
                id="adminBio"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Academic Director, Senior Science Faculty, Board & NEET/JEE Test Evaluator..."
                rows={4}
                className="rounded-md border-border bg-card text-xs sm:text-sm"
              />
            </div>

            <Separator className="bg-secondary" />

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <ShieldCheck className="h-4 w-4 shrink-0 text-primary" />
                <span>
                  All score adjustments and override actions are logged to the
                  immutable PostgreSQL audit trail.
                </span>
              </div>
              <Button
                type="submit"
                disabled={savingProfile}
                className="h-10 w-full rounded-md bg-primary px-6 text-xs font-semibold text-primary-foreground shadow-xs hover:bg-brand-primary-hover sm:w-auto sm:text-sm"
              >
                {savingProfile ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <User className="mr-2 h-4 w-4" />
                )}
                Save Admin Profile
              </Button>
            </div>
          </form>
        </TabsContent>

        {/* Tab 2: Security & Password Form */}
        <TabsContent value="security" className="space-y-6 pt-2">
          <form
            onSubmit={handlePasswordSubmit}
            className="grid gap-4 lg:grid-cols-2"
          >
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-foreground sm:text-base">
                Change Administrator Password
              </h3>
              <p className="text-xs text-muted-foreground">
                Administrator accounts require high-entropy passwords to
                safeguard examination confidentiality.
              </p>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label
                  htmlFor="adminCurrentPassword"
                  className="text-xs font-bold text-foreground"
                >
                  Current Administrator Password
                </Label>
                <Input
                  id="adminCurrentPassword"
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="h-10 rounded-md border-border bg-card text-xs sm:text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="adminNewPassword"
                  className="text-xs font-bold text-foreground"
                >
                  New Administrator Password
                </Label>
                <Input
                  id="adminNewPassword"
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  className="h-10 rounded-md border-border bg-card text-xs sm:text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="adminConfirmPassword"
                  className="text-xs font-bold text-foreground"
                >
                  Confirm New Password
                </Label>
                <Input
                  id="adminConfirmPassword"
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat new password"
                  className="h-10 rounded-md border-border bg-card text-xs sm:text-sm"
                />
              </div>
            </div>

            {/* Password Requirement Indicators */}
            <div className="space-y-1.5 border-t border-border pt-3.5 text-xs text-muted-foreground">
              <p className="text-[11px] font-bold text-foreground">
                Password Security Criteria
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
              className="h-10 w-full rounded-md bg-primary px-6 text-xs font-semibold text-primary-foreground shadow-xs hover:bg-brand-primary-hover sm:w-auto sm:text-sm"
            >
              {savingPassword ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <KeyRound className="mr-2 h-4 w-4" />
              )}
              Update Administrator Credentials
            </Button>
          </form>
        </TabsContent>

        {/* Tab 3: Platform Governance & Invariants */}
        <TabsContent value="protocols" className="space-y-6 pt-2">
          <div className="space-y-1">
            <h3 className="flex items-center gap-2 text-sm font-bold text-foreground sm:text-base">
              <ShieldAlert className="h-4 w-4 text-primary" />
              Core Platform Business Invariants
            </h3>
            <p className="text-xs text-muted-foreground">
              Every administrative action is bound by {BRAND_CONFIG.name}&apos;s
              architectural and domain invariants.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-x-6 gap-y-4 border-t border-border pt-4 md:grid-cols-2">
            <div className="space-y-1.5 border-b border-border pb-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-foreground sm:text-sm">
                  1. Strict Three-Attempt Limit
                </span>
                <Badge className="border-emerald-200 bg-emerald-50 text-[10px] text-emerald-700">
                  Active Invariant
                </Badge>
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Protected by atomic database transactions and unique
                constraints. Overrides require audited justifications via the
                Candidate Management console.
              </p>
            </div>

            <div className="space-y-1.5 border-b border-border pb-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-foreground sm:text-sm">
                  2. Instruction Isolation
                </span>
                <Badge className="border-emerald-200 bg-emerald-50 text-[10px] text-emerald-700">
                  Strictly Guarded
                </Badge>
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Private evaluation rubrics and model answers are never
                serialized or returned in student-facing query projections.
              </p>
            </div>

            <div className="space-y-1.5 border-b border-border pb-4 md:border-b-0 md:pb-0">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-foreground sm:text-sm">
                  3. Zero-AI Marketing Policy
                </span>
                <Badge className="border-emerald-200 bg-emerald-50 text-[10px] text-emerald-700">
                  Brand Rule
                </Badge>
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Public materials strictly emphasize pen-and-paper stamina,
                margin alignment, and objective rubrics. Automated evaluation is
                purely an internal pipeline detail.
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-foreground sm:text-sm">
                  4. Immutable Audit Trail
                </span>
                <Badge className="border-emerald-200 bg-emerald-50 text-[10px] text-emerald-700">
                  Audited
                </Badge>
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Every score adjustment, status change, and attempt override logs
                the administrator ID, timestamp, and previous-versus-new values.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link href="/admin/test-series">
              <Button
                variant="outline"
                className="h-9 gap-1.5 rounded-md text-xs"
              >
                <BookOpen className="h-3.5 w-3.5" />
                Manage Test Series
              </Button>
            </Link>
            <Link href="/admin/submissions">
              <Button
                variant="outline"
                className="h-9 gap-1.5 rounded-md text-xs"
              >
                <FileCheck2 className="h-3.5 w-3.5" />
                Review Submissions
              </Button>
            </Link>
            <Link href="/admin">
              <Button
                variant="outline"
                className="h-9 gap-1.5 rounded-md text-xs"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                View Audit Trail
              </Button>
            </Link>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
