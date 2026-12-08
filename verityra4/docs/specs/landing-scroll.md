# Landing page scrolling

The homepage must use the document as its sole vertical page scroller, while clipping horizontal visual overflow. Preserve existing content, motion, navigation and footer. No API, validation, database or authorization changes.

Root cause: `overflow-x-hidden` on the landing wrapper computes to `overflow-y: auto`; reveal transforms produce 16px of vertical overflow. Replace that utility with `overflow-x-clip`.

Acceptance: no nested vertical scroller or horizontal document overflow at 375, 768, 1024 and 1440px; wheel and keyboard scrolling can reach the footer and return to the top, including reduced motion.
