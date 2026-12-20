"use client"
import {
  updateAdminProfileAction,
  changePasswordAction,
} from "@/actions/auth-actions"
import { useOperation, useDirty } from "../shared/controls"
import { date } from "@/lib/admin/model"
export function Profile({
  data: d,
}: {
  data: {
    name: string
    email: string
    bio: string
    phoneNumber: string
    createdAt: string
    totalReviewsPerformed: number
  }
}) {
  const edit = useOperation(),
    password = useOperation(),
    dirty = useDirty(),
    passwordDirty = useDirty()
  return (
    <>
      <div className="heading">
        <h1>My profile</h1>
        <p>
          Administrator since {date(new Date(d.createdAt))} ·{" "}
          {d.totalReviewsPerformed} reviews
        </p>
      </div>
      <div className="pair">
        <form
          className="panel stack"
          onChange={() => dirty(true)}
          onSubmit={(e) => {
            e.preventDefault()
            const f = new FormData(e.currentTarget)
            edit.run(
              () =>
                updateAdminProfileAction({
                  name: String(f.get("name")),
                  bio: String(f.get("bio")),
                  phoneNumber: String(f.get("phone")),
                }),
              () => dirty(false)
            )
          }}
        >
          <h2>Contact details</h2>
          <label>
            Email
            <input readOnly value={d.email} />
          </label>
          <label>
            Full name
            <input
              required
              name="name"
              autoComplete="name"
              defaultValue={d.name}
            />
          </label>
          <label>
            Mobile number
            <input
              type="tel"
              autoComplete="tel"
              name="phone"
              defaultValue={d.phoneNumber}
            />
          </label>
          <label>
            Bio
            <textarea name="bio" defaultValue={d.bio} />
          </label>
          {edit.feedback}
          <button disabled={edit.busy} className="primary">
            Save changes
          </button>
        </form>
        <form
          className="panel stack"
          onChange={() => passwordDirty(true)}
          onSubmit={(e) => {
            e.preventDefault()
            const el = e.currentTarget,
              f = new FormData(el)
            password.run(
              () =>
                changePasswordAction({
                  currentPassword: String(f.get("0")),
                  newPassword: String(f.get("1")),
                  confirmPassword: String(f.get("2")),
                }),
              () => {
                passwordDirty(false)
                el.reset()
              }
            )
          }}
        >
          <h2>Change password</h2>
          {["Current password", "New password", "Confirm password"].map(
            (label, i) => (
              <label key={label}>
                {label}
                <input
                  name={String(i)}
                  type="password"
                  autoComplete={i ? "new-password" : "current-password"}
                  required
                />
              </label>
            )
          )}
          {password.feedback}
          <button disabled={password.busy}>Update password</button>
        </form>
      </div>
    </>
  )
}
