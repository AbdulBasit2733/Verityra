# Learn Grow public design refinements

Proposed 23 December 2026. Preserve the original student photograph, illustrations, typography, headline, section order, light theme and labelled sample content. Students should reach free practice immediately, compare tests and papers, then return to the right account without hunting through navigation.

## Measured baseline

Local Chromium, signed out. Positions are CSS pixels from the left viewport edge, rounded.

| Width | Header box | Hero heading | Test series and papers headings | Leaderboard heading |
|---|---:|---:|---:|---:|
| 390 | 16 | 20 | 20 | 16 |
| 1440 | 58 | 62 | 72 | 120 |

The 1440px header is 93px high before the border. Its action is 52px high and the hero actions are 56px. At 390px the title above the exam cards wraps to two lines. Keep that wrap and the stacked hero buttons. The homepage fit the widths sampled between 320 and 1920. The goal is alignment and emphasis. No general overflow repair is needed.

## Proposed public token changes

| Property | Current | Proposed |
|---|---|---|
| Content frame | Header 92% up to 1404px, body 90% up to 1384px, leaderboard separate | Reuse .wrap at min(90%, 1384px) for nav, text, standard bands, route headings and footer |
| Artwork | Wider illustration and exam grid | Preserve controlled bleed to 1456px, keep copy inside the frame. Centre the existing narrower tablet hero |
| Sticky header | 64 / 80 / 93px | 64 below 768, 72 at 768, 80 from 1280. Account for the border in anchor offsets plus 12px breathing room |
| Navigation | Up to 19px bold, 32px gaps | 16px semibold, 20 to 28px gaps. Keep a single line and 44px targets |
| Actions | Up to 52px header and 60px hero | 44px header, 48px phone hero, 52px desktop hero. Keep pill silhouette |
| Vertical space | Section bands 52 to 86px | 48 / 64 / 80px mobile, tablet, desktop. One owner for each gap |
| Internal rhythm | Varies by block | 8px label to field, 12 to 16px related actions, 20 to 24px card padding, 24 to 32px heading to content |
| Colour and type | Learn Grow | Keep navy, action blue, gold, pale bands and current font families. Reserve gold for the signature mark and existing highlights |

## Header states

- Signed out, retain Login and Start Free Test linking to /signin and /tests?pricing=FREE. Keep signup in the mobile sheet.
- Loading, reserve the action area, with no premature Login or account flash. Leave public navigation usable.
- Signed in, keep Dashboard or Admin panel as the visible shortcut. Replace separate Profile and Sign out controls with one 44px avatar trigger. Use initials if the photo fails, then a generic account icon. Show the name and optional email inside the menu only. Allow long strings to wrap.
- Right-align the 240px shadcn menu with 8px offset, viewport collision padding and a separated Sign out row. Students get My profile, My tests, Results and Downloads. Administrators get Admin profile. Both retain the panel shortcut outside the menu. No fabricated links. Sign out uses the existing handler and returns home.
- Under 1280px use the existing sheet for navigation. Include the same account destinations as rows in the sheet, avoiding two overlay layers. Keep the panel shortcut outside. At narrow widths prioritise logo, action and menu. Restore focus on dismissal. A route change closes overlays.
- Use existing session roles. No changes to APIs, Zod, access controls, callback delivery, pricing, query strings or data caching. Scope portal styling explicitly to public menus. Keep admin, student and authentication screens unchanged.

## Motion specification

Use CSS and existing shadcn states. Standard easing cubic-bezier(.2,.7,.2,1). Enter once, exit faster. No dependency additions.

| Event | Behaviour | Time |
|---|---|---|
| Scroll past top | Fade in a faint divider shadow, keeping header height fixed | 160ms |
| Navigation hover or focus | Reveal a 2px blue underline from the start edge. Current page keeps its underline | 150ms |
| Courses and account | Rotate chevron, fade menu and translate 4px to rest. Avoid stacking primitive zoom and custom motion | 160ms in, 110ms out |
| First homepage paint | Sweep the existing gold SVG underline left to right once. Heading, photo and actions remain visible immediately | 420ms |
| Action hover and press | Move existing arrow 3px on hover, press control down 1px. Focus ring is immediate | 150ms / 90ms |
| Exam tile | Shift illustration up 3px and arrow diagonally 2px, keep label and card still | 180ms |
| Catalogue and stories | Ease selected indicator, update content immediately, keep focus on trigger | 150ms |
| Practice steps | Reveal connecting rule once when visible. Keep labels and icons static | 360ms |
| Performance sample | Fill existing subject bars once using scaleX from the left. Numbers stay readable | 400ms |
| FAQ and form | Use existing accordion expansion with icon rotation. Show submitting, error and success text without layout jumps | 180ms / immediate status |

Limit hover effects to fine pointers. Disable movement and smooth scrolling for reduced motion, including portals. No looping, parallax, scroll locking outside modal navigation, count-up scores or delayed controls. With scripts unavailable, all informational content and links remain visible. If decorative artwork is baked into one image, animate the wrapper or omit the effect.
