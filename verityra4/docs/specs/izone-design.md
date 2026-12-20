# iZONE · Future Scholar
**Design specification 1.0 · Light theme**

[Open the live specimen](izone/board.html) · [CSS theme](izone/theme.css) · [Approved homepage](izone/hero.png)

![Future Scholar palette, type, actions, test card and feedback colours](izone/board.png)

A student should be able to find a paper by class, exam and subject, understand the commitment before starting, and see how their score changed afterward. Give each step one dominant action. Keep exam content on solid white.

**Evidence.** The 1536 × 1024 homepage establishes composition, copy hierarchy, controls and study imagery. The supplied board names the two fonts and seven colours. Its printed HEX values take precedence over pixel variation from lighting. Sizes are estimates normalized to a 4px grid. Interaction states, data components, mobile layouts, motion and semantic feedback colours are design recommendations. The specimen uses illustrative data and opens previews only.

## 1 · Colour

| Role | CSS property | HEX | Application |
|---|---|---|---|
| Indigo | `--primary` | #311CEF | Primary action, final headline phrase, links and focus |
| Midnight | `--secondary` | #030726 | Secondary brand, dark surface and outlines |
| Gold | `--accent` | #FEC451 | Accent for medals, rank and achievements |
| Pale lavender | `--background` | #F8F5FC | Page canvas |
| White | `--surface` | #FFFFFF | Reading surface, card, inverse label |
| Lilac | `--border` | #EBE4FD | Decorative border, selected wash and icon tile |
| Slate | `--muted-foreground` | #4D506F | Muted text, units and secondary copy |
| Midnight | `--heading` | #030726 | Headings and default text |
| Success | `--success` | #08734F | Check icon and saved state |
| Warning | `--warning` | #8B5100 | Clock and time remaining |
| Error | `--error` | #B42336 | Invalid response or failed request |
| Information | `--info` | #1754B5 | Help and instructions |
| Field outline | `--input` | #767593 | Essential control boundary |
| Hover | `--primary-hover` | #2715CD | Primary pointer hover |
| Pressed | `--primary-active` | #200FAC | Primary press |

Use white on indigo (8.26:1), midnight on gold (12.43:1 approximately) and slate on white (7.80:1). Gold on white is only 1.59:1. Lilac on white is 1.23:1, so use the stronger field outline (4.43:1) wherever a boundary conveys function. Feedback text on white ranges from 5.87:1 to 7.07:1. Pair each status with an icon and explicit words. Underline inline links. Reserve red and blue in the logo for the original artwork.

**Migration.** Existing sapphire #2A6AED → indigo #311CEF. Slate canvas #F8FAFC → lavender #F8F5FC. Poppins aliases → the two faces below. Existing 6px corners → 12px controls and 20px cards. Keep these overrides inside the approved iZONE surface. The dark palette remains unspecified.

## 2 · Typography

Use Plus Jakarta Sans for display, headings, navigation, labels and actions. Use DM Sans for lead, body, caption and field values. Fallback to system-ui, sans-serif. Tabular numerals keep scores and timers stable. Each row maps to an explicit class such as `.iz-h2`. Apply display styling to the hero h1. Keep heading order semantic.

| Class suffix | 375 → 1536 px | Weight | Line height | Tracking (em) | Fluid size |
|---|---|---|---|---|---|
| display | 40 → 80 | 800 | 1.12 | -0.05 | `clamp(2.5rem, 1.69251rem + 3.44531vw, 5rem)` |
| h1 | 36 → 64 | 800 | 1.14 | -0.045 | `clamp(2.25rem, 1.68475rem + 2.41171vw, 4rem)` |
| h2 | 30 → 48 | 800 | 1.18 | -0.04 | `clamp(1.875rem, 1.51163rem + 1.55039vw, 3rem)` |
| h3 | 26 → 36 | 750 | 1.22 | -0.03 | `clamp(1.625rem, 1.42313rem + 0.86133vw, 2.25rem)` |
| h4 | 22 → 28 | 700 | 1.28 | -0.025 | `clamp(1.375rem, 1.25388rem + 0.5168vw, 1.75rem)` |
| h5 | 20 → 24 | 700 | 1.3 | -0.02 | `clamp(1.25rem, 1.16925rem + 0.34453vw, 1.5rem)` |
| h6 | 18 → 20 | 700 | 1.4 | -0.015 | `clamp(1.125rem, 1.08463rem + 0.17227vw, 1.25rem)` |
| lead | 18 → 26 | 500 | 1.3 | -0.015 | `clamp(1.125rem, 0.9635rem + 0.68906vw, 1.625rem)` |
| body | 16 → 18 | 400 | 1.5 | 0 | `clamp(1rem, 0.95963rem + 0.17227vw, 1.125rem)` |
| caption | 13 → 14 | 500 | 1.45 | 0 | `clamp(0.8125rem, 0.79231rem + 0.08613vw, 0.875rem)` |
| button | 16 → 18 | 700 | 1.25 | -0.015 | `clamp(1rem, 0.95963rem + 0.17227vw, 1.125rem)` |
| nav | 16 → 19 | 700 | 1.3 | -0.02 | `clamp(1rem, 0.93944rem + 0.2584vw, 1.1875rem)` |
| eyebrow | 12 → 18 | 800 | 1.4 | 0.14 | `clamp(0.75rem, 0.62888rem + 0.5168vw, 1.125rem)` |

Endpoints assume a 16px root. Preserve browser zoom. Use uppercase only for the eyebrow, with a 56 × 3px indigo rule and 20px gap. For the hero, break after each sentence on wide screens and allow natural wrapping when needed. Keep the final phrase indigo. Constrain long reading text to 65ch, hero copy to about 44ch. Allow labels to wrap and controls to grow.

## 3 · Layout and depth

| Tailwind range | Columns | Outer padding | Gutter | Catalogue | Hero |
|---|---:|---:|---:|---:|---|
| Base below 640 | 4 | 16 | 16 | 1 | Copy, actions, art, finder |
| sm 640–767 | 4 | 24 | 16 | 2 | Stacked, paired actions if they fit |
| md 768–1023 | 8 | 32 | 20 | 2 | Stacked, finder in two columns |
| lg 1024–1279 | 12 | 40 | 24 | 3 | 6 + 6, compact header |
| xl 1280–1535 | 12 | 48 | 24 | 3 | 6 + 6, full navigation |
| 2xl 1536+ | 12 | 48 minimum | 24 | 4 | Centred, capped width |

All dimensions in px. Centre a maximum **1440px inner width** after padding. At 1536 this gives 48px margins. Inset hero copy another 24px on desktop. Let the art extend into the right margin without causing page scroll. Keep the score tile beside the book, clear of all actions. Move it into flow below 1024.

Use 4 for label details, 8 for icon gaps, 12 for paired buttons, 16 for field stacks, 20–24 for card padding, 32 for content groups and 40 for hero copy to CTA. Section separation uses `--iz-section` (48–120px). Apply once between siblings. Use 16px card padding on phones. Space the header 32px from the desktop top, 16px on mobile.

Controls have 12px corners, hero buttons 16px, cards 20px, finder and large panels 28px. Only navigation and compact badges use pill ends. Use a 1px lilac hairline for grouped surfaces, `--iz-shadow` for raised cards and `--iz-float` for the score overlay or menus. Keep reading lists flat. Place a diffuse lilac radial glow behind the artwork, fading to the canvas at the text column.

## 4 · Component contracts

### Shared interaction rules

Minimum touch area 44 × 44. A compact 36px visual may sit inside that area. Default height 44, large 52, board fields 54, desktop hero actions 64. Use a 3px indigo focus ring separated by a 3px white gap. Never clip focus. Disabled actions suppress hover and activation, use 45% opacity and provide a readable reason nearby. Busy actions keep width, show a spinner and verb, set aria-busy and prevent duplicate submission.

| Pattern | Structure and behaviour |
|---|---|
| Header | Home logo approximately 152 × 60, centre nav in a 64px translucent white capsule with white keyline and 16px blur, Login and 52px primary action at right. Use solid white fallback. Mark current page. Below xl move links into Sheet with labelled menu trigger, Escape and focus return. |
| Footer | White, top divider, 48px vertical padding. Brand, courses, resources and support columns above legal links. Stack at sm and below, keep keyboard order and visible link underlines on hover. |
| Primary button | Button default, indigo, white label, 20px horizontal inset, 8px icon gap. Use 32px inset and 22px label on wide hero. Use hover and active tokens. Stack full width on small phones. |
| Secondary button | Button outline, 1px midnight stroke, white fill and midnight text. Hover lilac, press 12% indigo tint. Match primary dimensions. The secondary brand token alone creates a solid dark button. |
| Icon button | IconActionButton, 20px Lucide glyph centred in 44px. Transparent → lilac → indigo tint. Accessible name and tooltip on hover or focus. Toggle state uses aria-pressed. |
| Test finder | White horizontal panel around 112px tall with three equal Select controls, 32px academic icons, vertical separators and Find Tests arrow. Stack in source order on phones. Reset incompatible subjects when class changes and announce the change. Retain valid selections on failure. |

### Learning and results

| Pattern | Structure and behaviour |
|---|---|
| Test card | Card with 56px subject tile, h5 class and subject, question count, duration and Start test. On phones place action below metadata. Show Resume for active tests, View result when graded, exhausted attempts with reason. Opening details consumes no attempt. |
| Course card | 16:9 cover, exam badge, h4 title, lesson count and duration. Show View course before enrolment, progress plus Continue afterward. Keep action aligned at bottom across a row. |
| Subject card | 48px outlined symbol on lilac tile, h5 subject and paper count. Single link across surface. For filter mode use a checkbox, checkmark and indigo border. Show zero availability explicitly. |
| Student profile card | 56px circular Avatar or initials, h5 name, class, target exam and Edit profile. Wrap metadata below name on mobile. Exclude contact and payment details from public views. |
| Leaderboard row | Table with 64px minimum row, rank, 36px avatar, display name and right-aligned score with denominator. Gold medal for first, literal rank for all. Mark current learner with lilac and “You”. Retain rank and score on phones. Show ties consistently with server ranks. |
| Statistics card | 228 × 136 desktop reference, 20px padding, 16px label, 40px value, 24px slate denominator, 52px sparkline. Use an em dash and “Awaiting result” for missing scores. |
| Badges | 24px minimum height, 10px horizontal padding, 13px semibold. Neutral midnight on lilac, rank midnight on gold, feedback icon and text on white. Use Button for interactive filters. |
| Progress bars | Progress with 8px rounded lilac track and indigo fill. Pair with “6 of 10 lessons” and 60%. Expose accessible name, value and max. Unknown totals use indeterminate state. Keep zero empty. |
| Performance charts | Detailed chart at least 240px tall. Label attempt/date and score units. Use 0–100 for percentage comparisons. Indigo 3px line, 6px final dot, optional 20% to transparent wash. Plot actual points, leave gaps for missing data. Use dashed secondary series plus legend. Provide keyboard and touch detail, text summary and equivalent table. One attempt shows a point, zero shows an empty state. |

### Forms, overlays and recovery

| Pattern | Structure and behaviour |
|---|---|
| Input fields | Label above Input with 8px gap. White, 1px input stroke, 16px inset, minimum 16px value. Hover midnight border. Associate help and error via aria-describedby, set aria-invalid and retain entered text. |
| Search bar | Search input with 24px leading magnifier and named trailing clear button when populated. Enter submits, Escape clears within field. Debounce live search 250ms, discard stale responses and announce result count politely. |
| Dropdown | Select for values, DropdownMenu for commands, searchable combobox for long lists. Match trigger width, max height 320px, 44px rows, 8px inset. Highlight lilac, check selected item. Arrows navigate, Enter selects, Escape restores focus. |
| Modal | Dialog content up to 640px wide, 24px padding, max 85dvh with scrollable body and 16px viewport inset. Midnight scrim at 40%. Label title and close action, trap focus and restore to trigger. Preserve unsaved work on dismiss. |
| Confirmation dialog | Alert dialog semantics, max 440px. Name the consequence and show Cancel plus a specific verb such as Submit test. Focus Cancel initially. Escape cancels. Outside click cannot confirm. Keep open on failure with retry. |
| Tabs | TabsList, trigger and panel. Minimum 44px triggers, selected indigo 3px underline and bold text. Arrow keys move, Home/End jump, Enter activates expensive panels. Scroll tab strip locally on mobile. |
| Empty states | 48px line icon, h5 explanation, one action. New learner sees “Take your first test”. Filtered empty shows “No matching papers” and Clear filters. Access denied explains the restriction without revealing private data. |
| Loading states | Skeleton mirrors final layout, hidden from assistive tech. Mark region busy and announce loading once. Keep prior data visible during refresh. Static placeholders in reduced motion. |
| Error states | Alert with error icon, concise cause and recovery. Link form summary to invalid fields. Failed score fetch shows Retry without clearing filters. Never show a success result before confirmation. |

## 5 · Motion

| Event | Duration | Treatment |
|---|---|---|
| Button press and release | 120ms | Darken on press, optional scale to .98, return on release or cancellation. |
| Hover, tabs and field changes | 180ms | Transition colour and shadow. Lift linked cards 2px only on fine hover pointers. Keyboard focus appears immediately. |
| Page and modal entry | 240ms | Fade and translate up 8px. Keep header stable. Exit in 120ms. Move focus to new page heading after navigation when appropriate. |
| Scroll reveal | 360ms | Once at 15% visibility, rise 12px and fade in. Stagger 40ms, cap delay at 120ms. Keep hero and exam controls immediately visible. |

Use `--iz-out` for entry and feedback and `--iz-in` for exits. Animate opacity and transforms without delaying input. Content stays visible if JavaScript fails. Under prefers-reduced-motion, durations resolve to zero. Skip transforms, stagger, smooth scrolling and shimmer. Replace looping indicators with static status text. Never animate countdown values.

## 6 · Imagery

- **Hero** — Use a 1:1 art region on desktop, 4:3 on mobile. Arrange an indigo book diagonally under an answer sheet. Lead the eye with a yellow pencil. Place the calculator and medal to the right, atom and prism above. Preserve the left copy area. The board crops the supplied homepage for demonstration. Use an isolated art asset for production so no interface text is baked in.
- **Photography** — Use natural, age-appropriate study scenes, real materials and uncluttered desks. Course covers 16:9, editorial images 4:3, avatars 1:1. Preserve faces and hands within the central 70% for responsive crops.
- **Illustration and lighting** — Use tactile 3D objects, brushed metal, glass edges and subtle paper grain. Large diffused light from upper left, contact shadows down right. Cool lavender midtones, neutral whites, natural skin tones, restrained gold highlights.
- **Icons** — Lucide outline, 24px view box, 1.75–2px rounded strokes. Use 16px inline, 20px actions, 24px fields and 32–40px for finder illustrations. Hide decorative graphics from assistive technology. Describe meaningful content once.

## 7 · Next.js handoff

1. Keep the specimen folder together for offline review. For application use, copy theme.css into the style entry directory and import it after the Tailwind and shadcn imports. Exclude the specimen HTML from application class scanning if needed.
2. Load the supplied Latin variable files with next/font/local. Keep both OFL notices. Add script-specific fallbacks for non-Latin content and check line wrapping before rollout.
3. Apply font variables and data-izone on the same light layout root. Render portals inside that root or place the attribute on html for a fully themed site. Avoid inherited dark variants. Use the existing Base UI shadcn primitives and override fixed sizes through variants.
4. Use the normal shadcn semantic utilities for surfaces. The theme also exposes namespaced utilities. Gold maps to accent, so explicitly set menu focus and selected rows to bg-iz-border. Check fixed legacy colour, radius and font utilities in each primitive during adoption.

```tsx
// Example for a layout with the fonts in ./izone/
import localFont from "next/font/local"
import { Button } from "@/components/ui/button"

const title = localFont({ src: "./izone/plus-jakarta-sans.woff2", weight: "200 800", variable: "--jakarta" })
const body = localFont({ src: "./izone/dm-sans.woff2", weight: "100 1000", variable: "--dm" })

export function TestIntro() {
  return (
    <section data-izone className={[title.variable, body.variable, "p-6"].join(" ")}>
      <h1 className="iz-display">Your exam.<br /><span className="text-iz-primary">Your progress.</span></h1>
      <Button type="button" className="iz-button mt-6 h-auto min-h-11 rounded-iz-control bg-iz-primary px-5 text-iz-surface hover:bg-iz-primary-hover active:bg-iz-primary-active">
        Take a Free Mock Test
      </Button>
    </section>
  )
}
```

This is a visual example. Connect actions to existing authenticated flows during integration. Keep the three-attempt limit, permissions, evaluation privacy and payment rules server-enforced. No API, validation schema or authorization changes are needed for the design files.
