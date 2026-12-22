# Learn Grow verification

## Automated checks

- pnpm test passed 171 of 171 tests, including callback validation and JEE category separation.
- pnpm typecheck, ESLint on the implementation files and git diff --check returned zero.
- pnpm build compiled the application and produced the public pages. No second development server was launched.
- pnpm exec playwright test tests/e2e/future-scholar.spec.ts passed 15 of 15 scenarios in 48.9 seconds against the local production build. Profiles were desktop Chrome, iPhone SE and iPhone 14. The suite checks free discovery, query history, mobile filter application, tabs, FAQ, story context, required form fields, paper search and return navigation, account controls and public detail views.
- axe-core found no violations for the WCAG 2 A, AA and 2.1 AA tags within the public theme container on 11 routes at 390 and 1440px. This automated pass does not establish full conformance.

## Visual comparison

[Desktop capture](learn-grow-1536.jpg) and [mobile capture](learn-grow-390.jpg). No horizontal overflow was detected at 320, 390, 768, 1024, 1280, 1440 or 1536px. At 1536px the reference and implementation start the category section at 646 and 647px, featured tests at 1230 and 1237px, and footer at 6811 and 6823px. Live titles and pricing change the height of the test cards. The official logo includes its existing tagline.

## Performance and limitations

Local mobile Lighthouse scored 66 performance and 100 each for accessibility, best practices and SEO. Responsive artwork reduced transferred bytes from 440755 to 173197 and largest contentful paint from 6.5s to 5.4s. First contentful paint was 1.4s, total blocking time 530ms and layout shift 0. The performance goal of 90 and LCP goal of 2.5s remain open. These are individual lab runs. Separate original media exports would allow independent loading of the hero and below-fold imagery. Profile client hydration on target hardware before release.

The form was checked without sending live email. No real purchases, account creation, password resets, verification messages or private evaluations were performed. WhatsApp and legal destinations await confirmation.
