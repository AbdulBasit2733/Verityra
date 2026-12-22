# Admin layout and density

Accepted on 22 December 2026.

The shared portal has different requirements for students and staff. Changing its spacing globally would affect the other portal. An admin-only layout owns the shadcn sidebar and renders each page once. Tailwind and scoped CSS provide density overrides, including controls rendered in portals. The shared DataTable opts into compact behavior through props.

This keeps the existing mobile student layouts. Admin rows switch to disclosure controls on phones. Admin review uses resizable panels on wide screens and switches visibility on phones to preserve the mounted editor and unsaved edits across panel changes. A manual navigation choice persists in an admin-path cookie.
