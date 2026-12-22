# Learn Grow implementation

The public site and account entry screens use the Learn Grow theme. The current design specification and reference measurements are in docs/specs/learn-grow-design.md and docs/qa/learn-grow-verification.md. The original dashboard, exam flow and payment rules are untouched.

The initial catalogue contained 54 entries and no free tests. Free links open the existing availability screen until a free item is published. The homepage keeps paid options visible and labels each price. Standard values are normalised for Classes 8?12.

Before publishing, confirm support inbox ownership and Resend configuration, run a permitted delivery check, and verify the institute's WhatsApp number and policy URLs. Until then WhatsApp remains disabled and policy labels are pending. Replace sample faculty, achievements and demo testimonials only with approved content. The dashboard demonstration is intentionally static.

Use PLAYWRIGHT_BASE_URL for the existing server when running the public browser tests. A second next dev process for the same working directory will fail with a lock error.
