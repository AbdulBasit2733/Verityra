# Public interaction and motion

Use CSS and the existing shadcn open, active and pressed states. The public easing curve is cubic-bezier(.2,.7,.2,1). Use --public-fast for 150ms feedback and --public-enter for 220ms emphasis.

- Introduce hero elements over 360ms, starting 0 to 120ms apart. Move at most 6px and keep initial opacity at least 0.88. Keep actions immediately operable.
- Draw the gold mark once. Trigger the connecting rule and demonstration bars once with IntersectionObserver. Preserve final values and text even without JavaScript.
- Keep the sticky header height stable. An intersection marker switches shadow and logo scale. Observe About and Contact rather than measuring bounding boxes on every scroll.
- Reserve hover lifts for fine pointers. Keep focus outlines immediate. The open menu and drawer must close with Escape. Navigate to mobile section anchors after drawer dismissal.
- Respect reduced motion for the hero, charts, card lifts, buttons, menus, drawer and logo. Avoid looping or scroll-controlled content.
