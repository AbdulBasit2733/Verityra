# Public page polish, 23 December 2026

## Delivered

The public header uses the body frame, with an 80px desktop height, 72px tablet height and 64px phone height. The signed-in account trigger opens a shadcn dropdown on desktop. The sheet lists the same destinations on smaller screens. Student and admin panels retain their own navigation.

The hero, exam tiles, preparation steps and demo bars use short, local CSS effects. The public route wrapper no longer animates the entire page. Reduced motion suppresses decorative transitions. The study photo and existing content remain unchanged.

## Local evidence

- Production build, TypeScript, lint on changed code, 171 project tests and 12 Playwright cases passed on the final local build. The public browser suite covers guest, mock student and mock admin states, role links, keyboard dismissal, long names, a simulated sign-out network failure, alignments, anchor navigation, reduced motion and one-time effects.
- Chromium measured a 72px left edge at 1440px for the header, hero and standard catalogue frame. Contact started at 92px below the viewport top, leaving 12px after the sticky bar. Mobile WebKit exposed an anchor jump during drawer dismissal. Section navigation now waits for Radix to release the scroll lock. Contact starts at 76px on the phone test sizes.
- Checked for component overflow at 320, 375, 600, 601, 768, 1023, 1024, 1279, 1280, 1440 and 1920px. Checked that the hero heading and practice link remain visible with JavaScript off.
- Three unthrottled 390px Chromium samples on a local production build during development recorded 532, 424 and 440ms largest contentful paint. Median layout shift was zero. These measurements describe the local machine only.
- The Next.js development indicator was intercepting the mobile menu button locally. Disabling it affects development across the project. The mobile drawer was retested on localhost.

## Retest

Run pnpm build, then pnpm start on a free local port. Set PLAYWRIGHT_BASE_URL to that origin and run pnpm exec playwright test public-polish.spec.ts --workers=2. The account tests stub the session endpoint and abort the simulated sign-out request. Use a disposable account for real session checks.

No hosted deployment, real session changes, callback mail or live purchases were performed. Populated detail pages, production network performance and a full contrast and zoom audit remain manual follow-up checks.
