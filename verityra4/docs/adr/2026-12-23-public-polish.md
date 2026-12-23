# Public page motion and account navigation

Accepted. Keep the public Learn Grow frame and existing shadcn primitives. Reuse the menu on desktop and show account links directly inside the mobile sheet to keep a single focus trap. Keep role checks in the protected routes. Use the shared session for navigation visibility only.

A single document scroll offset follows header height. On mobile, wait for the sheet to close before scrolling to a homepage anchor. Use CSS keyframes on decorative elements, triggered once by the existing observer. This keeps links and text visible during hydration and avoids introducing a motion dependency. Scope portal rules to the public menu and drawer classes.
