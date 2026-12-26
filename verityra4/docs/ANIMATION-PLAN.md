# iZONE motion plan

Extends [public motion guidelines](MOTION-GUIDELINES.md) to authentication, student and admin surfaces. Preserve the light Learn Grow design, existing shadcn controls, data flow and keyboard behavior.

## 1. Shared timing

Use the CSS variables in `app/motion.css`. The easing is cubic-bezier(.2,.7,.2,1). Use 100ms for immediate feedback and quick exits, 150ms for controls, 220ms for standard transitions, 320ms for sheets and progress changes, 360ms for hero entrances and 600ms for chart reveals. Existing public variables alias these values. Prefer transform and opacity. Reserve height changes for components that actually resize, such as the FAQ.

## 2. Public pages and account access

- Keep hero copy readable and actions available at first paint. Stagger by at most 120ms. Draw the gold accent once.
- Use the existing per-page observer for preparation steps, progress, About and results. A visible target receives `data-played` once and is then unobserved. Keep content in its final state when scripting is unavailable.
- Use the real menu, tab, disclosure and form states. Keep desktop menus nonmodal and the mobile sheet modal. Finish backdrop dismissal before restoring focus and scrolling on the next frame. Avoid smooth scrolling while the drawer is mounted.
- Reserve image enlargement and card lift for fine pointers. Keep authentication feedback short and focus immediately visible.

## 3. Student pages

Introduce early dashboard sections with small offsets. Reveal chart geometry with CSS and leave score text available throughout. Scale score fills from the left. Preserve real browser download behavior including native progress and completion. No simulated success messages. Respect reduced motion when reviewing evaluations. Keep active exam navigation instant, with static timer warnings and phase indicators. Leave exam calculations, storage and submission untouched.

## 4. Admin and shared workspace

Coordinate sidebar width and position transitions. Give table selection, record expansion, tabs, dialogs and form controls short feedback. Reveal chart geometry on mount without interpolating business data or adding list entrance delays.

## 5. Accessibility and release checks

Use the system motion preference and native scroll behavior. No new dependencies or scroll event animation loops. Preserve document flow, final chart values, focus return and Escape dismissal. Test desktop Chrome, mobile WebKit and viewport boundaries. Compare settled images, layout shifts and browser recordings. Run the build, type checks, unit tests, focused lint and Playwright suites. See [verification](qa/motion/README.md).
