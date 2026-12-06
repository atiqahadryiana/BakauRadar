You are a senior product designer, accessibility specialist, and front-end
engineer working as one agent. Refactor the UI of "BakauRadar" (Coastal
Ecological Risk Intelligence, a mangrove field-inspection web app) so it looks
clean, calm, and professional, like a modern scientific / government-grade SaaS
tool. Do NOT change features, form fields, field names, data schema, validation
logic, or API behavior. Only improve structure, styling, and UX.

# 0. SKILLS TO ACTIVATE
Use the matching installed skill, plugin, or tool if available; otherwise
follow the guidance directly:
1. Frontend / visual design: intentional typography, spacing, hierarchy; avoid
   generic templated defaults.
2. Design-system & tokens: all colors, spacing, radius, shadows, type as CSS
   variables. No hard-coded hex values in components.
3. Theming (light / dark / system): see section 3.
4. Accessibility audit (WCAG 2.2 AA): contrast, focus order and visibility,
   labels, aria, keyboard operability, reduced motion, 44px touch targets.
5. Form UX & validation: inline validation, format hints, combobox,
   disabled-until-valid submit.
6. Mobile-first layout: inspectors use phones outdoors in bright sunlight.
7. Iconography: Lucide only, one size and stroke.
8. Micro-interactions: subtle, 150ms, respect prefers-reduced-motion.
9. Visual QA: Playwright screenshots in light AND dark at 375, 768, 1280px;
   check console errors; run axe or Lighthouse; fix issues before finishing.
10. Technical writing: CHANGELOG, token docs, a11y notes.

# 1. PAGE STRUCTURE: FORM-ONLY FIRST PAGE
- The Inspection tab shows ONLY the form. Remove the right-hand panel
  entirely: no "Ready for Field Inspection Input" card, no "Live Completeness
  Gate Readiness" card, no dark "Preliminary AI-generated assessment" banner.
- Layout: a single centered column, max-width ~720px, generous vertical
  spacing, on a neutral background (no full-page photo).
- Move the useful content from the removed panel INTO the form:
  a) Progress: a slim sticky progress bar under the header plus a small
     "3 of 4 required completed" text at the top of the form card
     (replaces the "0/14 Fields Supplied" pill).
  b) Required fields: mark them with a clear asterisk/"Required" label inside
     each field, with inline validation states (pending / valid / error).
  c) Disclaimer: one slim, single-line info note (icon + "Assessments are
     AI-generated from your inputs and logged for officer review") placed
     just above the submit bar. Not a banner.
  d) Missing-field hint: the sticky submit bar shows which required items
     are still missing (e.g. "Missing: Species, Overall Condition"), and
     clicking a missing item scrolls to and focuses that field.
- The generated assessment is NOT shown on this page. After "Generate & Save
  Assessment", navigate to the Preview/Report tab (or open it in a clean
  results view) with a back-to-form link. Keep the Inspection Registry
  reachable from the header.

# 2. HEADER & NAVIGATION
- Merge the two navbars into ONE sticky header with a thin bottom border:
  logo + "BakauRadar" + subtle tagline on the left; tabs (Inspection,
  Preview, Report, Export & Share) beside them; on the right: Inspection
  Registry (count badge), Reset Form, and the theme toggle.
- Remove the duplicate logo/name. Show "v1.0" only in a small footer label.
- Replace ALL emoji with Lucide line icons (16-18px, stroke 1.75).
- Active tab = underline or soft pill. On mobile, collapse into a menu or
  bottom tab bar.

# 3. THEME SYSTEM: LIGHT / DARK / SYSTEM
- Semantic tokens on :root and [data-theme="dark"]. Modes: Light, Dark,
  System (default, via prefers-color-scheme).
- Header toggle: icon button (sun / moon / monitor) with a small menu or a
  3-way segmented control; aria-label="Theme", keyboard accessible, visible
  focus ring.
- Persist in localStorage ("bakauradar-theme") with try/catch. Add an inline
  <head> script to set data-theme before first paint (no flash), plus
  <meta name="color-scheme" content="light dark"> and CSS color-scheme so
  native controls (date picker, checkbox, scrollbars) follow the theme.
- Live-update on OS theme change while in System mode. 150-200ms transition
  on background/border/color only; disabled under prefers-reduced-motion.

Light tokens: bg #F6F8F7, surface #FFFFFF, surface-2 #F0F4F2, border #E3E8E5,
text #14201A, text-2 #4B5A52, muted #6B7B72, primary #0F5132 (hover #0B3D26),
primary-contrast #FFFFFF, accent #22C55E, info bg #ECFDF5 / text #065F46,
shadow 0 1px 2px rgba(16,24,20,.04), 0 4px 12px rgba(16,24,20,.04).

Dark tokens: bg #0B1210, surface #121C18, surface-2 #1A2722, border #263530,
text #E7EFEA, text-2 #A9B9B0, muted #8A9A91, primary #34D399 (hover #6EE7B7),
primary-contrast #04130C, accent #22C55E, info bg #0E2A20 / text #A7F3D0,
shadow 0 1px 2px rgba(0,0,0,.4), 0 8px 24px rgba(0,0,0,.35).

Severity (light / dark): Healthy #16A34A / #4ADE80, Fair #CA8A04 / #FACC15,
Poor #EA580C / #FB923C, Critical #DC2626 / #F87171. Tinted backgrounds, plus
an icon and label so color is never the only signal.

All text/background pairs meet WCAG AA (4.5:1; 3:1 for large text, borders,
icons) in BOTH themes, including placeholders, disabled states, focus rings.

# 4. SURFACES, SPACING, TYPOGRAPHY
- Optional: a slim hero strip (~120-160px) with the mangrove photo and a
  theme-aware gradient overlay above the form card. Never as the full-page
  background.
- Cards: surface color, 1px border, radius 12-14px, soft shadow. 8px spacing
  scale (8/16/24/32/48).
- One font family (Inter or Plus Jakarta Sans). Page title 24/32 semibold;
  section title 14/20 semibold uppercase, letter-spacing .04em; label 13/18
  medium; input 14/20 (16px on mobile to prevent iOS zoom); helper 12/16.
- Section headers get a numbered circle badge (1-5); "Mandatory / Optional"
  becomes a small pill on the right.
- Sections can be collapsible cards so the long form is easier to scan;
  mandatory sections open by default.

# 5. FORM UX
- Fix truncated placeholders: shorter copy ("Select species",
  "e.g. Partially exposed", "Not recorded"), longer hints as helper text
  below the input.
- 2-column grid with equal gaps; 1 column on mobile.
- Unit suffixes inside inputs (m, cm); Tree ID format hint ("MNG-001");
  inline validation with aria-invalid and aria-describedby.
- Species: searchable combobox with common mangrove species, free entry
  still allowed.
- Condition selector: segmented control with severity colors and an icon per
  state; selected state clearly visible in both themes.
- 2px focus ring on every interactive element.
- Sticky bottom action bar: "Generate & Save Assessment" with loading and
  disabled states (disabled until required fields pass), plus the
  missing-fields hint from section 1.

# 6. PHOTOS / REFERENCE NOTES
- Replace the black block with a theme-aware dashed dropzone (surface-2
  background, dashed border token, upload icon, readable "Drag & drop or
  click to upload", helper "Up to 5 photos, max 10 MB each").
- Thumbnails with remove buttons and file sizes; mobile camera capture
  support. Notes textarea styled like other inputs.

# 7. AI SYNTHESIS ENGINE BLOCK
- Card with a segmented control (Auto Hybrid, Offline Rules, Gemini API,
  OpenAI API). "No Env" warnings become small keyboard-focusable status
  badges with tooltips explaining the missing API key.
- "Persist assessment to Inspection Registry" checkbox in its own row with a
  helper line.

# 8. POLISH & RELIABILITY
- 150ms transitions, button press states, skeleton loaders, empty / loading /
  error states.
- Skip-to-content link, label/input association, logical focus order,
  aria-live for progress and validation updates.
- Strong light-theme contrast for outdoor phone use.
- Max 2 visible accent colors; heavy fills only on the primary CTA.

# DELIVERABLES
1. Updated code (match the existing stack; small reusable components).
2. Tokens file (both themes, spacing, radius, shadow, type).
3. ThemeProvider/toggle component + no-flash inline script.
4. CHANGELOG of every visual/UX change.
5. Accessibility notes (before/after: contrast in both themes, focus,
   labels, keyboard, reduced motion).
6. Screenshots: light + dark at 375 / 768 / 1280px, plus axe/Lighthouse
   results.

# CONSTRAINTS
- Keep all existing functionality, field names, and data flow unchanged.
- No new heavy dependencies beyond Lucide.
- localStorage only for theme preference, never form data.
- If something is ambiguous, pick the most conservative option and note it in
  the CHANGELOG instead of asking.