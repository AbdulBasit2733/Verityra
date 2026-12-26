# iZONE public review, 26 December 2026

This review starts from the previous local implementation, not the older Git snapshot. The first inspection used a running Next.js production build. Each screenshot pair uses the same CSS viewport width and live catalogue state. Names in the leaderboard captures are obscured for review.

## Findings in order of impact

| Priority | What failed or got in the way | Change and check |
|---|---|---|
| 1 | The primary practice link led to zero free tests. On a phone the explanation came after the filters. | Put the availability message before search and lead with question papers. Keep the full catalogue and search available. Adding a free test is still an editorial decision. |
| 2 | A disabled WhatsApp control looked available to parents. | Offer the configured support email beside the phone link. Keep the pending WhatsApp disclosure. |
| 3 | The contact form suggested entering +91 even though validation accepts ten digits only. | Explain the format in the field and identify optional email and message fields. |
| 4 | Download links wrapped buttons. The icon-only detail link depended on a child button for its label. | Use one anchor per destination and name each action with the paper title. Test list and grid keyboard semantics. |
| 5 | Test cards looked interactive but only a small repeated link worked. | Extend the real link target over each card and give each link its own test name. Keep a single keyboard stop. |
| 6 | Filter controls still offered sort and paging when there was no meaningful choice. | Hide sort for zero or one match and pagination for six or fewer. Keep live result counts. |
| 7 | Long mobile filter sheets put Apply below the visible controls. | Keep Apply within reach using sticky positioning, increase control targets and omit the zero count on the trigger. |
| 8 | A sticky navigation bar required tabbing through every link on every page. | Add a focus-revealed skip link with an explicit keyboard stop and a focusable content target. Reproduce WebKit keyboard behavior separately from Chromium. |
| 9 | Tablet home showed two featured cards followed by an isolated third. | Use three comparison rows with a right-hand price and action column from 640 through 1023px. |
| 10 | Variable-height savings notes pushed prices out of line across bundle cards. | Place savings before the flexible metadata row. Keep price and action together at the bottom. |
| 11 | The paper list squeezed titles next to the action row at small tablet widths. | Stack until 768px, wrap actions and remove the redundant document icon on phones. |
| 12 | The tablet hero took most of a portrait screen before exam choices appeared. | Cap the stacked heading and artwork separately and keep the approved photo crop and headline. |
| 13 | Detail headings left isolated words or the year on a final line. | Balance public heading lines, including both test and paper details. |
| 14 | Repeated pending text and four large dash metrics competed with real content. | Keep the results and faculty sections, retain verification notices, remove empty numerals and move individual profile details into the existing dialogs. |
| 15 | A quotation mark implied a published testimonial where none existed. | Present the student and parent prompts as invitations and keep the permission notice. |
| 16 | Mobile drawer motion inherited a 500ms entrance and 300ms exit. | Scope a 240ms entrance and 170ms exit to public drawers. Preserve reduced motion and strengthen focus and active link cues. |
| 17 | The mobile footer consumed a long column of empty gaps between disclosure rows. | Reduce inter-row gaps, add separators and explicit expansion indicators, keep 44px targets and improve white-on-navy focus. |
| 18 | The account switch link on registration measured 68 by 16px. | Retain the wording, increase its height to 44px and centre the text. |
| 19 | White loading blocks on white surfaces gave little sense of catalogue structure. | Use the existing Skeleton component with a sidebar, toolbar and result frames sized to the available width. |

## Capture index

[Before folder](public-review-before) and [after folder](public-review-after). Each row covers a public route or distinct catalogue state. The test detail example is the Class 10 Urdu medium series. The paper detail is its Science and Technology Part 2 example.

| View | Before | Phone | Tablet | Desktop |
|---|---|---|---|---|
| home | [390](public-review-before/home-390.jpg) | [390](public-review-after/home-390.jpg) | [768](public-review-after/home-768.jpg) | [1440](public-review-after/home-1440.jpg) |
| tests | [390](public-review-before/tests-390.jpg) | [390](public-review-after/tests-390.jpg) | [768](public-review-after/tests-768.jpg) | [1440](public-review-after/tests-1440.jpg) |
| free | [390](public-review-before/free-390.jpg) | [390](public-review-after/free-390.jpg) | [768](public-review-after/free-768.jpg) | [1440](public-review-after/free-1440.jpg) |
| tests-detail | [390](public-review-before/tests-detail-390.jpg) | [390](public-review-after/tests-detail-390.jpg) | [768](public-review-after/tests-detail-768.jpg) | [1440](public-review-after/tests-detail-1440.jpg) |
| question-papers | [390](public-review-before/question-papers-390.jpg) | [390](public-review-after/question-papers-390.jpg) | [768](public-review-after/question-papers-768.jpg) | [1440](public-review-after/question-papers-1440.jpg) |
| question-papers-detail | [390](public-review-before/question-papers-detail-390.jpg) | [390](public-review-after/question-papers-detail-390.jpg) | [768](public-review-after/question-papers-detail-768.jpg) | [1440](public-review-after/question-papers-detail-1440.jpg) |
| leaderboard | [390](public-review-before/leaderboard-390.jpg) | [390](public-review-after/leaderboard-390.jpg) | [768](public-review-after/leaderboard-768.jpg) | [1440](public-review-after/leaderboard-1440.jpg) |
| signin | [390](public-review-before/signin-390.jpg) | [390](public-review-after/signin-390.jpg) | [768](public-review-after/signin-768.jpg) | [1440](public-review-after/signin-1440.jpg) |
| signup | [390](public-review-before/signup-390.jpg) | [390](public-review-after/signup-390.jpg) | [768](public-review-after/signup-768.jpg) | [1440](public-review-after/signup-1440.jpg) |
| forgot-password | [390](public-review-before/forgot-password-390.jpg) | [390](public-review-after/forgot-password-390.jpg) | [768](public-review-after/forgot-password-768.jpg) | [1440](public-review-after/forgot-password-1440.jpg) |
| reset-password | [390](public-review-before/reset-password-390.jpg) | [390](public-review-after/reset-password-390.jpg) | [768](public-review-after/reset-password-768.jpg) | [1440](public-review-after/reset-password-1440.jpg) |
| verify-email | [390](public-review-before/verify-email-390.jpg) | [390](public-review-after/verify-email-390.jpg) | [768](public-review-after/verify-email-768.jpg) | [1440](public-review-after/verify-email-1440.jpg) |
| unauthorized | [390](public-review-before/unauthorized-390.jpg) | [390](public-review-after/unauthorized-390.jpg) | [768](public-review-after/unauthorized-768.jpg) | [1440](public-review-after/unauthorized-1440.jpg) |
| suspended | [390](public-review-before/suspended-390.jpg) | [390](public-review-after/suspended-390.jpg) | [768](public-review-after/suspended-768.jpg) | [1440](public-review-after/suspended-1440.jpg) |
| missing-example | [390](public-review-before/missing-example-390.jpg) | [390](public-review-after/missing-example-390.jpg) | [768](public-review-after/missing-example-768.jpg) | [1440](public-review-after/missing-example-1440.jpg) |

## Verification

- Next.js production build, pnpm typecheck, scoped ESLint, git diff --check and 171 project tests passed. The previous repository-wide lint run reported 142 errors and 51 warnings in untouched files. No project-wide lint rule was changed.
- The initial browser run had 40 passes and two failures. Mobile WebKit skipped the new keyboard link when tabbing. Adding tabIndex={0} to the anchor restored focus and Enter moved focus into the content. All 42 Playwright cases then passed across desktop Chromium, iPhone SE and iPhone 14 WebKit emulations. Run public-polish.spec.ts, public-refinement.spec.ts and future-scholar.spec.ts with PLAYWRIGHT_BASE_URL pointing at the local production build.
- Each of 15 views was opened at 320, 390, 768, 1024, 1440 and 1920 CSS pixels. The sampled document, main content, section, card, form, heading and control widths showed no overflow beyond the 3px rounding tolerance. Screenshots use reduced motion and eager decoding to capture offscreen artwork. Interaction tests separately exercise motion. The missing-page example intentionally returned 404.
- At 390 by 844, three unthrottled local production loads recorded LCP of 184, 160 and 184 milliseconds and zero observed CLS during the short sampling window. The reported numbers are local lab observations, not hosted performance or field data.
- The catalogue tested contained no free tests. Papers were available. No content was invented. Faculty, results and WhatsApp remain subject to confirmation. Account menu tests use fixtures. No live enrolment, transaction, support message, external deployment or real-user accessibility study was performed.
