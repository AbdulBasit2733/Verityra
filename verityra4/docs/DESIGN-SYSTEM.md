# Learn Grow public design system

Keep the light palette in app/globals.css. Map public and account values in app/scholar.css. Layout, homepage components and media rules belong in app/learn-grow.css. Keep student and administration density independent.

| Role | Token or implementation |
|---|---|
| Action, text and highlight | Existing primary #0754F9, midnight #0B2656 and gold #FFCA0A |
| Study tile backgrounds | --tile-sky, --tile-sand, --tile-mint and --tile-periwinkle |
| Content frame | --frame 86.5rem, limited to 90% viewport width. Hero artwork and exam tiles retain their own edges. |
| Type | Plus Jakarta Sans headings, DM Sans body. --body-copy runs from 1rem to 1.125rem. Desktop display caps at 5.625rem, second line at 3.625rem. |
| Surfaces | --control 12px, --public-card 16px, --panel 20px, --surface-shadow for ordinary cards. |
| Spacing | --band-space 48/64/80px, --heading-gap 24/28/32px. Preserve a 44px target for primary actions. |
| Navigation | --public-sticky 40, --public-header 64/72/80px, 12px anchor clearance. Use the existing role-aware menu and mobile sheet. |

Use text labels for availability and status. Keep all pending and illustrative disclosures. Artwork is decorative where adjacent text communicates the subject. The score chart includes an accessible trend summary. WebP files in public/images/learn-grow are native-size exports from the supplied learn-grow.png. Preserve the matching ratios in components/landing/art.tsx.
