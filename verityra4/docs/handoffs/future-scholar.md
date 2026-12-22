# Future Scholar handoff

> Historical revision. The [Learn Grow design](../specs/learn-grow-design.md) supersedes this public layout and visual direction.

The theme lives in app/scholar.css. Maintain the official logo and contact information through config/site.ts. The homepage and catalogue share lib/public-catalog.ts and lib/catalog-facets.ts. New exam categories belong in the facets module.

Publish a free standalone test or a free series to populate the featured section. A zero-priced subject restricted to a paid bundle does not qualify. Check with a signed-out browser after the five-minute cache interval.

Run pnpm dev on an available port. Set PLAYWRIGHT_BASE_URL to the running application URL when using a non-default server. Run pnpm exec playwright test tests/e2e/future-scholar.spec.ts. Keep payment and registration smoke checks on a dedicated test environment.
