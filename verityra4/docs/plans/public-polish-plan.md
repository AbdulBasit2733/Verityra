# Learn Grow public refinement implementation plan

See the [implementation and verification notes](../qa/public-polish-verification.md) for delivered changes and remaining live checks.

**Goal** Keep the familiar page while aligning the header, making account actions predictable and adding a small set of purposeful interactions.

**Stack** Next.js App Router, Tailwind CSS, local shadcn components and NextAuth. Follow the [measurements, token changes, account matrix and motion timings](../specs/public-polish-design.md). Treat each phase as independently reviewable.

## 1. Capture reference states and add checks

- [ ] [NEW] tests/e2e/public-polish.spec.ts. Confirm the base URL serves iZONE. Capture home, /tests, /question-papers and /leaderboard at 390 and 1440 with fonts ready. Include a populated detail page for each library when available.
- [ ] Assert that the guest CTA opens free tests, course links retain their query, and keyboard navigation reaches Courses, Login and the primary action. Record existing failures before changes.
- [ ] Add deterministic loading, guest, student and admin session fixtures for header-only tests. Cover missing image, very long name and sign-out failure without changing a real account.

## 2. Align the page before animating it

- [x] [MODIFY] app/learn-grow.css, components/common/navbar.tsx and components/landing/hero-section.tsx. Reuse the existing .wrap from app/scholar.css. Replace header width utilities and fixed 98px anchor margin with the specified public dimensions. Check the visible logo ink as well as its image box.
- [x] Preserve the student photo crop and gold edge. At 1024 and 1280 ensure the second headline line clears the photo. Keep both mobile actions equal in width. Check 600/601 and 1023/1024 around the artwork switches.
- [x] [MODIFY] app/leaderboard/page.tsx. Use the same outer frame for title and results. Keep dense tables scrollable locally. Check catalogue and paper detail headings without widening reading text unnecessarily.
- [x] Check the static composition side by side with the baseline before continuing. Expect 20px margins at 390 and 72px at 1440 within 1px rounding, excluding documented artwork.

## 3. Build the shadcn account menu

- [x] [MODIFY] components/common/navbar.tsx. Use useSession status, preserve current callbacks and keep Courses independent. Set aria-current on relevant detail routes. Use an anchor state for About and Contact only while their sections are current.
- [x] [NEW] components/common/public-account-menu.tsx. Compose local ui/avatar and ui/dropdown-menu. Use the existing render Link pattern, an accessible trigger name, grouped identity and separator. Share role destinations with the mobile Sheet. Use /student/profile, /student/tests, /student/evaluations, /student/downloads or /admin/profile as appropriate.
- [x] Keep /student/dashboard and /admin shortcuts. Prevent duplicate sign-out requests, announce failure and allow retry. Verify Escape, arrow keys, Enter, Tab, outside click, restored focus and a visible focus outline. Confirm no dashboard link appears for a guest.
- [x] Check 320px, 1279px and 1280px with both roles. If any item wraps, extend the drawer range before shrinking hit targets.

## 4. Add the signature interactions

- [x] [MODIFY] app/learn-grow.css and navbar.tsx. Apply the motion table, replacing competing hover rules and targeting portalled public menus with a dedicated class. Avoid changes to shared primitive defaults.
- [x] [MODIFY] components/landing/hero-section.tsx, exam-paths-section.tsx and art.tsx as needed. Clip only the gold path and move tile artwork without moving the hit area.
- [x] [MODIFY] components/common/public-page-motion.tsx, app/page.tsx, components/landing/preparation-section.tsx and progress-section.tsx. The current observer expects main section[data-reveal] and the homepage does not opt in. Adapt it to selected decorative elements only. Observe once, disconnect on unmount and skip when motion is reduced. Avoid hidden initial page states.
- [x] Inspect production CSS for duplicate transitions, hover transforms under reduced motion, and overlays mounted outside the public theme.

## 5. Refine the rest of the journey

- [x] [MODIFY] components/landing/featured-tests-section.tsx. Align metadata and price rows with variable titles. Preserve free-first ordering and demo labels. Keep filters usable at 320px, show clear selection and an actionable empty state.
- [x] [MODIFY] components/landing/institute-highlights-section.tsx and community.tsx. Unify portrait crops, align faculty captions, preserve pending labels and keep demo data clearly distinguished. Align story tabs, FAQ dividers, callback fields and footer columns to the frame.
- [ ] Exercise FAQ keyboard toggles and callback validation. Retain values on error. Mock mail delivery in browser tests. Verify anchor targets clear the sticky header after navigation from another route.
- [ ] [REVIEW] app/tests, app/question-papers and components/leaderboard-client.tsx. Carry over focus, spacing and selected states. Verify filter URLs, back navigation and loading states. Avoid landing-page entrance effects on data rows.

## 6. Release checks and rollback

- [ ] Run pnpm typecheck, pnpm exec tsx --test tests/learn-grow.test.ts, pnpm test and pnpm build. Run the production server on a free port. Point PLAYWRIGHT_BASE_URL at that origin and run pnpm exec playwright test tests/e2e/public-polish.spec.ts. Record the actual result separately from fixture checks.
- [ ] Compare 320, 390, 768, 1024, 1280, 1440 and 1920. Test keyboard only, touch, 200% zoom, reduced motion and no JavaScript for static content. No page overflow, clipped menus, hidden headings or movement during session resolution. Check text contrast of 4.5 to 1 and control contrast of 3 to 1.
- [ ] Compare three mobile production runs to baseline. Target median LCP at most 2.5s and CLS at most 0.1. Inspect a scroll and menu interaction trace for repeated layouts. Verify CSS and menu positioning on an authorised Vercel preview when available.
- [ ] Release only after route and role checks pass. Revert the affected phase on incorrect role links, broken free-test navigation, focus loss or layout regressions. Disable decorative effects first if performance drops. No migration required.
