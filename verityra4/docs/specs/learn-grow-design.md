# Learn Grow public and account screens

This revision supersedes the Future Scholar entry screen. A visitor can choose a class or examination, compare real test prices, open papers and request a callback. Registered learners keep their dashboard and profile links. Account recovery, permissions, checkout and evaluation use the existing services.

## Design tokens

Public actions change from #311CEF to #0754F9, headings from #030726 to #0B2656, primary surfaces from #F8F5FC to white, section wash to #F5F9FF and gold to #FFCA0A. Plus Jakarta Sans headings and DM Sans copy remain. The main measure is 1384px and the category grid reaches 1456px. The desktop reference is 1536 ? 7167. Tailwind utilities and shadcn controls consume the scoped variables in scholar.css and learn-grow.css.

The visible art uses coordinates within the supplied PNG as a shared sprite through Next Image optimisation. Keep the original dimensions when updating that asset. Text, menus, charts, tiles and actions are independent elements. On smaller viewports the artwork follows the two actions. Class tiles retain two columns.

## Public contracts

- Test URLs retain standard, category, subject, format, pricing, sort, q and page. SCHOOL, BOARDS, JEE_MAIN and JEE_ADVANCED supplement the combined categories. The featured list prioritises available free entries and fills three positions from the catalogue, including published paid entries. An empty free search links to all tests and question papers.
- Paper URLs carry standard, stream, subject, year, q, sort, view, size and page. Returning from details uses the local library path with the original query. The class filter depends on linked series metadata or an explicit class label in the paper title or category.
- The public requestCallback server action accepts FormData. The Zod enquiry schema requires a trimmed name up to 100 characters, ten Indian mobile digits beginning with 6?9, a class and a target exam. Email is optional. Message length is limited to 1000 characters. The hidden website field must stay empty.
- Four requests per forwarded IP per ten minutes are permitted in each application process. Configure trusted proxy forwarding at deployment. The destination is BRAND_CONFIG.supportEmail. Delivery returns an empty string on provider acceptance or a displayable failure message. Simulated dispatch counts as failure. No enquiry database is created.

Demo scores, sample faculty and unverified results are deliberately labelled. No real student records appear in the preview.
