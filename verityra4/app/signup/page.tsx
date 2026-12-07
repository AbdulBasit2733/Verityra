"use client"

import { AuthShell } from "@/components/layout/auth/auth-shell"
import { SignUpFormCore } from "@/components/auth/signup-form-core"

export default function SignUpPage() {
  return (
    <AuthShell
      title="Create Student Account"
      subtitle="Create your account to access test series, question papers, and practice resources."
      mode="signup"
    >
      <SignUpFormCore />
    </AuthShell>
  )
}
