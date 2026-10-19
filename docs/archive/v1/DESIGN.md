---
name: Broadly Learning
description: A personal learning map product for self-directed learners.
colors:
  background: "oklch(1 0 0)"
  foreground: "oklch(0.147 0.004 49.25)"
  card: "oklch(1 0 0)"
  card-foreground: "oklch(0.147 0.004 49.25)"
  primary: "oklch(0.488 0.243 264.376)"
  primary-foreground: "oklch(0.97 0.014 254.604)"
  secondary: "oklch(0.967 0.001 286.375)"
  secondary-foreground: "oklch(0.21 0.006 285.885)"
  muted: "oklch(0.97 0.001 106.424)"
  muted-foreground: "oklch(0.553 0.013 58.071)"
  accent: "oklch(0.97 0.001 106.424)"
  accent-foreground: "oklch(0.216 0.006 56.043)"
  destructive: "oklch(0.577 0.245 27.325)"
  border: "oklch(0.923 0.003 48.717)"
  input: "oklch(0.923 0.003 48.717)"
  ring: "oklch(0.709 0.01 56.259)"
typography:
  display:
    fontFamily: "Geist, Geist Fallback, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "0"
  headline:
    fontFamily: "Geist, Geist Fallback, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "0"
  title:
    fontFamily: "Geist, Geist Fallback, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "0"
  body:
    fontFamily: "Geist, Geist Fallback, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0"
  label:
    fontFamily: "Geist, Geist Fallback, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "0"
rounded:
  sm: "0.375rem"
  md: "0.5rem"
  lg: "0.625rem"
  xl: "0.875rem"
spacing:
  xs: "0.25rem"
  sm: "0.5rem"
  md: "0.75rem"
  lg: "1rem"
  xl: "1.5rem"
  "2xl": "2rem"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.md}"
    padding: "0.5rem 1rem"
    height: "2.25rem"
  button-outline:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.md}"
    padding: "0.5rem 1rem"
    height: "2.25rem"
  input-default:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.md}"
    padding: "0.25rem 0.75rem"
    height: "2.25rem"
  card-default:
    backgroundColor: "{colors.card}"
    textColor: "{colors.card-foreground}"
    rounded: "{rounded.xl}"
    padding: "1.5rem"
---

# Design System: Broadly Learning

## 1. Overview

**Creative North Star: "The Living Map Desk"**

Broadly Learning should feel like a learner's personal desk where the map is always being redrawn: structured enough to trust, intimate enough to feel tailored, and lightly whimsical without turning learning into a game. The current production system is a restrained shadcn/Radix foundation with Geist type, stone-tinted neutrals, one blue primary, modest radius, and quiet component states.

The next design pass should preserve the product discipline while adding more authorship. Broadly should not feel like Coursera, Duolingo, a generic AI tutor, a generic productivity dashboard, or overly serious education software. It should feel encouraging, trustworthy, and personal, with each interaction making the learner's map feel more alive and more sensible.

**Key Characteristics:**
- Personal, but never sentimental.
- Structured, but never institutional.
- Whimsical, but never game-like.
- Candid, but never clinical.
- Calmly useful after every learner input.

## 2. Colors

The current palette is restrained: stone-tinted neutrals, a saturated blue primary, and functional amber/emerald/destructive accents in product panels.

### Primary
- **Map Pin Blue**: The current primary action and selected-state color. Use it sparingly for decisive actions, active selections, links, and focus-bearing moments.

### Secondary
- **Quiet Stone Wash**: The secondary surface color for low-emphasis buttons, badges, and status containers. It keeps product chrome quiet while preserving hierarchy.

### Tertiary
- **Progress Amber**: Used for partial fit, salvage notes, calibration drift, and moderate gaps. It should feel like a learning signal, not a warning siren.
- **Evidence Green**: Used for strong fit, completion, or demonstrated-progress moments. Pair it with text and shape cues so color is not the only status signal.

### Neutral
- **Desk Paper**: The main background and card field. Current production is very close to white; future work should tint it more deliberately toward warm paper.
- **Ink Stone**: The primary text color. It should read as warm black, never pure black.
- **Quiet Graphite**: Secondary text for timestamps, metadata, and rationales.
- **Hairline Stone**: Borders, dividers, and input strokes. Borders should frame, not decorate.

### Named Rules

**The Current-But-Not-Finished Rule.** Document the current blue and stone tokens honestly, but do not let them become the final brand personality by inertia.

**The Less Than Ten Percent Rule.** Saturated color belongs on decisions, status, and map movement. If a screen becomes blue as a mood, it has lost the desk.

## 3. Typography

**Display Font:** Geist, with system sans fallback.
**Body Font:** Geist, with system sans fallback.
**Label/Mono Font:** Geist for labels; system monospace only for timestamps and technical values.

**Character:** The type system is clean, compact, and product-oriented. It should remain readable under repeated use, but future refinements can add a warmer editorial note through scale, rhythm, and section composition rather than novelty fonts.

### Hierarchy
- **Display** (600, 1.875rem, 1.2): Product and entry-screen titles only. Avoid oversized marketing drama inside the app.
- **Headline** (600, 1.25rem, 1.25): Main panel headings such as imported resource titles and major learning steps.
- **Title** (600, 1rem, 1): Card titles, selected outcomes, and concise section headers.
- **Body** (400, 0.875rem, 1.5): Explanatory text, rationales, descriptions, and learner guidance. Keep long lines under 75ch.
- **Label** (600, 0.75rem, 1.25): Badges, small control labels, status metadata, and compact affordances. Uppercase is allowed only for terse metadata, not personality.

### Named Rules

**The Plainspoken Map Rule.** Typography should help learners understand what changed and what to do next. Never use type scale to make ordinary product chrome feel like a landing page.

## 4. Elevation

Broadly uses a softly layered model: borders and tonal fields establish structure, while subtle shadows can lift important surfaces. The default should remain flat and precise; elevation appears only when it clarifies hierarchy or interaction.

### Shadow Vocabulary
- **Button Whisper** (`shadow-xs`): A tiny affordance on primary, secondary, and outline buttons.
- **Surface Low** (`shadow-sm`): Current card elevation. Use it for main work surfaces only, not for every nested item.

### Named Rules

**The No Floating Stack Rule.** Do not pile cards inside cards. If a panel needs internal structure, use dividers, rows, indentation, or tonal bands.

## 5. Components

### Buttons
- **Shape:** Gently curved rectangles (0.5rem radius) with a minimum 2.25rem height.
- **Primary:** Map Pin Blue background with light foreground, used for the next meaningful learner action.
- **Hover / Focus:** Darken by roughly 10%; focus uses the ring token and must remain visible against light and dark themes.
- **Secondary / Ghost / Outline:** Use quiet stone fills, hairline borders, or transparent hover states for lower-risk actions.

### Chips
- **Style:** Small rounded pills with 0.625rem horizontal padding and 0.75rem type.
- **State:** Chips must pair color with wording such as Imported, Generated, Partial fit, or Complete. Do not rely on hue alone.

### Cards / Containers
- **Corner Style:** Soft card radius (0.875rem) on main work surfaces.
- **Background:** Card Paper on Desk Paper. Current production uses minimal contrast; future redesign should add warmer tonal contrast before adding decoration.
- **Shadow Strategy:** Surface Low only on main cards. Nested content should use rows, separators, and muted fills.
- **Border:** Hairline Stone, one pixel. No side-stripe accents.
- **Internal Padding:** 1.5rem on primary cards, 0.75rem to 1rem on compact status rows.

### Inputs / Fields
- **Style:** Transparent field, one-pixel Hairline Stone border, 0.5rem radius, 2.25rem height.
- **Focus:** Border shifts to Ring and receives a 3px translucent ring.
- **Error / Disabled:** Destructive border or ring plus explicit text. Disabled fields lower opacity and should not imply missing learner effort.

### Navigation
- **Style, typography, default/hover/active states, mobile treatment.** The current app has minimal navigation. Back actions are quiet text buttons; future app-shell navigation should use compact labels, icons where useful, and clear active state without becoming a course sidebar.

### Learning Panels

Outcome selection, calibration, and resource fit panels are the signature components. They should show visible value after input, keep learner-owned language near the controls, and expose confidence, fit, and gaps without grading the learner.

## 6. Do's and Don'ts

### Do:
- **Do** make the learning map feel alive through visible state changes, tailored rationales, and clear next actions.
- **Do** keep learner agency visible: choose, refine, save, recompute, and try again should feel reversible and understandable.
- **Do** use softly layered structure: borders, tonal fills, and small shadows for primary work surfaces.
- **Do** pair every status color with text, shape, or iconography for WCAG AA and color-blind-safe interpretation.
- **Do** warm the production system over time with paper, ink, and progress-color language rather than generic SaaS blue.

### Don't:
- **Don't** feel like Coursera or Duolingo.
- **Don't** drift into a generic AI tutor, generic productivity dashboard, or overly serious education software.
- **Don't** use side-stripe borders, gradient text, glassmorphism, hero-metric templates, or identical icon-card grids.
- **Don't** turn progress into grades, streaks, scores, or pass/fail framing.
- **Don't** make saturated blue carry the product mood. Blue is a tool, not the atmosphere.
