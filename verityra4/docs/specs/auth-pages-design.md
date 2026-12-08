# Sign-in and sign-up redesign

Status: Proposed for approval

## Intent

Give `/signin` and `/signup` a modern, precise, consistent visual design that makes entering an Izone student account straightforward.

## Approaches

- Recommended: an editorial split layout with a deep-ink brand panel and an uncluttered form surface. Gives the institute a distinct identity while keeping the form prominent.
- Alternative: a centered form on a neutral canvas. Simpler, but offers less visual identity and less room to explain the learning platform.

## Proposed design

- Retain Izone's actual logo, Electric Sapphire `#2A6AED`, semantic CSS tokens, and Plus Jakarta Sans.
- Desktop: a generously spaced, left-aligned ink panel with concise practice-focused copy and restrained typographic detail; a white form area with a readable width of approximately 400px.
- Sign-in: “Welcome back” heading, email and password fields, password visibility control, forgot-password link, primary “Sign in” button, and a clear create-account link.
- Sign-up: “Create your account” heading, full name, email, password and confirmation fields, password guidance matching existing validation, primary “Create account” button, and sign-in link.
- Mobile: compact brand/navigation row followed by the form in one column. Omit the large desktop brand panel; allow normal scrolling at short viewport heights.
- Consistent 4/8px spacing, 48–52px primary controls, visible labels, 44px icon hit areas, clear focus rings, and restrained hover/pressed feedback.
- Support the existing light/dark theme and reduced-motion preference. Keep form errors, loading feedback and registration success readable without layout collisions.

## Scope and constraints

Update the shared auth layout, the two form components, route copy and scoped auth styles. Inspect other consumers of auth CSS before modifying shared rules. Preserve authentication, registration, verification, callback routing and role redirects. No API, schema or authorization changes. Do not add invented social proof, unsupported providers, or new dependencies for decoration.

## Verification

Review both pages at 375px, 768px, 1024px and 1440px, checking overflow, visual alignment, keyboard access, password toggles and form states. Run TypeScript, focused ESLint and diff checks; record actual outcomes and limitations in the QA report.
