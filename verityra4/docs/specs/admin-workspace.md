# Compact admin workspace

Administrators can move from an overview to a filtered queue, compare answers with marks and return to the queue. Academic staff can find, filter and edit records at phone or desktop widths. Scope is limited to authenticated /admin routes.

- Keep requireAdmin in the layout and use existing protected file URLs. No changes to public routes, student permissions, mutation endpoints or Zod schemas.
- Use a light canvas, navy text, blue actions, 20px page headings and 14px body text. Controls are 32 to 36px on desktop with 44px touch targets on mobile.
- The page fills available width. Default navigation uses a 224px sidebar at 1440px and above, a 56px rail from 1024px and a drawer below that. A saved preference overrides the default on larger screens.
- Show revenue, submissions, enrollments and new students for 7 or 30 days. Show one trend and the all-time grading queue. Keep other charts under Grading, Scores and Payments.
- GET /admin/submissions accepts q (up to 120 characters), review (REVIEW_REQUIRED, FLAGGED, PROCESSING or FAILED), page (clamped to available pages) and limit (10, 25 or 50). Unknown review values apply no queue restriction. Database failure displays an error instead of an actionable sample row.
- Search and review apply before paging. Secondary filters and sort operate on the displayed page. Previous and Next use visible review links from the last queue page visited in this tab. Direct links still allow returning to submissions.

## Learn Grow color hierarchy

The public, account and admin scopes in app/globals.css share the same shadcn color variables. The scope also includes the body for menus, dialogs and other portals. The student workspace now shares these defaults and keeps its own page-specific styles.

Use the 60/30/10 rule as a visual hierarchy. Content volume, viewport size and chart data affect actual coverage.

| Share | Role | Components |
| --- | --- | --- |
| 60% | White working surfaces | Cards, tables, forms and menus |
| 30% | Navy structure and pale blue supporting surfaces | Headings, navigation, page canvas, table headers and borders |
| 10% | Action blue and selective gold | Primary actions, links, focus indicators and the pending review count |

Use semantic Tailwind utilities such as bg-card, text-foreground and bg-primary. Keep success, warning and error colors specific to their meanings. Do not hard-code the public palette in individual admin files.
