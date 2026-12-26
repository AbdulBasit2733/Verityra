# iZONE public experience audit

26 December 2026. Baseline 0db137c. The approved Learn Grow page and existing iZONE site set the visual direction. Preserve the audience line, two-part headline, students, gold underline, illustrated exam paths and free practice journey.

## Findings and decisions

| Observation | Change | Intended effect |
|---|---|---|
| A single 1536 by 7167 sprite supplied even the smallest artwork. Mobile crops lost detail. | Deliver the 18 original illustrations and photos separately as WebP. Preload the hero only on home. | Sharp, stable illustrations with deferrable downloads. |
| At desktop widths the headline and supporting paragraph grew too large. | Cap the two headline lines separately and give the paragraph more line height. | Keep the original two-line hierarchy and leave room for the student group. |
| Public library intros painted a 300px extension and a 100vw bleed on each side. | Replace pseudo-element with an in-flow introduction and rule. | Align controls with the title and remove internal overflow. |
| Four paper filters pushed results well below the mobile fold. | Use one expandable group with an active count, keep search and sorting available. | Students can see results sooner. |
| Sample PDF links appended an ampersand to paths without queries. | Match the detail page separator rule. | The download flag stays in the query. |
| Faculty cards used bracketed names and empty credential rows. | Lead with subject, preserve the pending disclosure and illustrative portraits. | Parents can distinguish confirmed information from demo content. |
| Mobile account buttons clipped at 320 and 360. Verification and access pages nested buttons inside links. | Shorten labels, allow wrapping and style a single anchor with buttonVariants. | Keyboard and touch users get one action per destination. |
| Unmatched routes showed a framework fallback. | Add a branded missing-page view with a free practice shortcut and home link. | Recover without losing the study path. |

## Design inputs

Astryx informed the composition review. Hallmark and Design Taste guided optical alignment and preserving distinctive artwork. UI UX Pro Max informed focus, tap targets and motion preferences. Impeccable and Design Motion guided incremental refinement and the timing pass. Project brand and design-system guidance informed the token review. No additional UI framework or animation dependency was introduced.

See [design tokens](DESIGN-SYSTEM.md), [motion](MOTION-GUIDELINES.md) and [QA](RESPONSIVE-QA.md).
