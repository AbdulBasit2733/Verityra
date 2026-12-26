# Motion verification

Local production builds, 26 December 2026. The baseline used the previously built app. Final captures used the rebuilt app. The public flow opened and dismissed navigation, then scrolled through test series, steps, performance, About, faculty and FAQ.

| Chromium viewport | Before | After | Layout shift sum before / after | Median frame interval after |
| --- | --- | --- | --- | --- |
| 1440 ? 900 | [Still](before1440.jpg) ? [Video](before1440.webm) | [Still](after1440.jpg) ? [Video](after1440.webm) | 0 / 0 | 16.7 ms |
| 390 ? 844 | [Still](before390.jpg) ? [Video](before390.webm) | [Still](after390.jpg) ? [Video](after390.webm) | 0.00049 / 0.00049 | 16.7 ms |

The settled before and after JPEGs have matching SHA-256 hashes at each size. [Tablet](tablet.jpg) and [expanded FAQ](faq.jpg) were inspected separately. No horizontal overflow appeared at 320, 390, 430, 768, 1199, 1200, 1280, 1440 or 1920 CSS pixels.

The shift measurement sums layout-shift entries excluding recent input. Frame intervals use requestAnimationFrame across the whole flow, including idle time. These local samples are not field Web Vitals or a guarantee for every device. Script resource transfer size increased from 629,576 to 629,638 bytes in these captures. No animation library was added.

## Tests and corrections

- Production build, type checking, diff whitespace check, 171 unit checks and 5 focused student progress checks passed.
- WebKit initially missed the mobile Contact destination. The sheet overlay now releases its scroll lock before the content closes. Focus and section scrolling run in the next frame. Two repetitions of the navigation, breakpoint and paper filter cases passed on each project, 18 checks total.
- Final production run passed all 51 public browser checks across desktop Chrome and two WebKit iPhone profiles. This included the new live reduced-motion and sign-in focus checks.
- Desktop and both mobile admin workspace profiles passed on the local development server, with a retry for iPhone 14. Production localhost admin login timed out. Production authentication does not trust loopback origins. No authentication settings were changed.
- The seeded student environment variables were absent. The student-flow test credentials were rejected. The student score and entrance CSS were exercised with fixture markup and the compiled stylesheet. Live student dashboards, downloads, assessments and submission remain unverified. Download links retain native browser progress and completion.
- Focused lint found the same five React errors in the exam timer as the version in Git. Two concern state initialization in effects and three concern clock reads during render. Timer logic was deliberately preserved. All other checked files passed.
