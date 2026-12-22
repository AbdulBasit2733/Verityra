# Future Scholar design

> Historical revision. The [Learn Grow design](../specs/learn-grow-design.md) supersedes this public layout and visual direction.

Students can choose a class, exam or subject on the home page and continue on the catalogue. Guests can browse before signing in. Parents can find institute details under About. All account flows keep their original actions and permission checks.

## Public theme

The shadcn Base UI components consume Tailwind v4 semantic variables. Public surfaces use pale lavender #F8F5FC, paper #FFFFFF, lilac #EBE4FD and midnight #030726. Indigo #311CEF replaces sapphire on public actions. Slate #4D506F supports reading and gold #FEC451 highlights first place. The dark palette is scoped to the same routes.

Plus Jakarta Sans headings scale from 36 to 72px in the hero. DM Sans handles controls and body copy. Content caps at 1280px. Primary actions are 52px high, form controls 48px and compact navigation actions 44px. The finder uses one column on phones, two on tablets and four on desktop. The study still life uses a 640px transparent AVIF on phones. Next Image serves the responsive desktop and fallback versions from a 1152px transparent WebP.

## Catalogue contract

The tests URL accepts pricing (FREE or PAID), standard, category, subject, format (SINGLE or BUNDLE), q, sort and page. Missing values leave filters open. Unknown choices fall back to defaults. Price uses the existing entry price, including the parent price for bundle-only tests. Search replaces the current history entry, other filter changes push entries and reset the page. The finder sends only selected fields. Subject matching includes bundle contents.

The homepage lists at most four free, directly accessible entries. Sample data is labelled and excluded from featured results. Empty searches offer reset and a paper library link. There are no new server endpoints, schemas, credentials or payment rules.
