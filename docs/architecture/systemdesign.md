# MANGROVECARE – Design System & UI/UX Specification

## 1. Brand Identity & Aesthetic Direction

**MANGROVECARE** blends environmental science with clean, modern web usability. The visual language is rooted in coastal mangrove ecosystems—combining airy, soft-sage backgrounds with vibrant foliage accents and deep canopy greens to convey ecological trust, field clarity, and scientific precision.

* **Design Philosophy:** High legibility for outdoor/field tablet use, clear visual hierarchy for diagnostic risk states, and calm, nature-aligned surfaces that reduce eye strain during technical reporting.

---

## 2. Color Palette System

The interface strictly utilizes the provided five-tier botanical green palette, supplemented only by pure white (`#FFFFFF`) for elevated cards and semantic status indicators for risk badges.

| Swatch Role | Hex Code | Token Name | Usage & Application |
| :--- | :--- | :--- | :--- |
| **Surface / Background** | `#F0FDF4` | `--color-bg-mint` | Primary application canvas background, subtle table row striping, and inactive input fills. |
| **Soft Accent / Borders** | `#BBF7D0` | `--color-accent-soft` | Card borders, active form field outlines, secondary badges, and progress bar tracks. |
| **Vibrant Highlight** | `#4ADE80` | `--color-primary-bright` | Active step indicators, focus rings, toggle switches, and interactive chart highlights. |
| **Primary Brand / CTA** | `#15803D` | `--color-primary-forest` | Primary action buttons (*"Generate Assessment"*), active navigation tabs, section headers, and icon fills. |
| **Deep Canopy / Text** | `#052E16` | `--color-text-canopy` | Primary body text, report headings, dark sidebar navigation, and high-contrast data values. |

### Contrast & Accessibility Rules
* **Primary Text on Light Surfaces:** Always pair `#052E16` text on `#F0FDF4` or `#FFFFFF` surfaces (exceeds WCAG AAA contrast standards).
* **Button Typography:** Use `#FFFFFF` or `#F0FDF4` text on `#15803D` primary buttons; reserve `#4ADE80` for highlights, icons, or buttons with `#052E16` dark text to maintain strong readability.
* **Semantic Risk Badges (Report Module):**
  * **LOW Risk / HEALTHY:** Background `#BBF7D0` | Text `#052E16` | Border `#4ADE80`
  * **MEDIUM Risk / FAIR:** Background `#FEF3C7` | Text `#92400E` | Border `#F59E0B`
  * **HIGH Risk / POOR / CRITICAL:** Background `#FEE2E2` | Text `#991B1B` | Border `#EF4444`

---

## 3. Typography System (`Poppins`)

All interface elements, data tables, form inputs, and generated assessment reports use the **Poppins** geometric sans-serif typeface.

* **Font Family Import:**
  ```css
  @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
  ```

### Type Scale & Hierarchy

| Element | Weight | Size | Line Height | Letter Spacing | Color Token |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **App Title / H1** | Bold (`700`) | `28px` / `1.75rem` | `1.25` | `-0.02em` | `#052E16` |
| **Section Header / H2** | SemiBold (`600`) | `20px` / `1.25rem` | `1.35` | `-0.01em` | `#15803D` |
| **Card Title / H3** | SemiBold (`600`) | `16px` / `1.00rem` | `1.40` | `0em` | `#052E16` |
| **Body & Report Text** | Regular (`400`) | `14px` / `0.875rem` | `1.60` | `0em` | `#052E16` |
| **Form Labels & Table Headers** | Medium (`500`) | `13px` / `0.8125rem` | `1.40` | `0.01em` | `#15803D` |
| **Captions & Disclaimers** | Light / Regular (`300`/`400`) | `12px` / `0.75rem` | `1.50` | `0.02em` | `#15803D` |

---

## 4. Layout & Component Architecture

### A. Application Shell
* **Top Navigation Bar:** Deep Canopy (`#052E16`) header (`64px` height) featuring the **MANGROVECARE** wordmark in `#FFFFFF` with a `#4ADE80` leaf/root emblem, paired with a prototype status pill (`#15803D` fill, `#BBF7D0` text).
* **Main Workspace Grid:** Two-column responsive desktop layout (`max-width: 1360px`, `24px` gap) set over a `#F0FDF4` canvas:
  * **Left Column (42% width):** *Step 1 & 2 — Field Inspection Data Entry Form*
  * **Right Column (58% width):** *Steps 3 to 6 — Live Preliminary Risk Assessment Report Preview*

### B. Form & Input Components (Step 1 & 2)
* **Card Container:** `#FFFFFF` surface, `1px solid #BBF7D0` border, `12px` border-radius, subtle elevation (`0 4px 12px rgba(5, 46, 22, 0.05)`).
* **Input Fields & Dropdowns:**
  * Default state: `#F0FDF4` background, `1px solid #BBF7D0` border, `8px` radius, `Poppins 400` text in `#052E16`.
  * Focus state: `#FFFFFF` background, `2px solid #4ADE80` border with a soft `0 0 0 3px rgba(74, 222, 128, 0.25)` focus ring.
* **Completeness Indicator Pill:** Displays real-time field completion (e.g., *"5/14 Fields Supplied — Partial Record"*) styled with `#BBF7D0` fill and `#052E16` medium text.
* **Primary CTA Button:** Full-width `#15803D` button with `#FFFFFF` `Poppins 600` text, `10px` radius, transitioning to `#052E16` on hover.

### C. Preliminary Report Document Panel (Steps 3–6)
* **Compliance Banner:** Top-of-report callout bar in `#052E16` with `#4ADE80` uppercase `Poppins 600` label (`PRELIMINARY AI-GENERATED ASSESSMENT`) and `#F0FDF4` subtext noting mandatory field officer verification.
* **Metric Summary Strip:** 3-column horizontal KPI cards (`Condition: FAIR`, `Preliminary Risk: MEDIUM`, `Follow-Up: 30–45 Days`) framed with `1px solid #BBF7D0` borders.
* **Data & Risk Tables:** Header row in `#15803D` with `#FFFFFF` text; alternating body rows in `#FFFFFF` and `#F0FDF4` with `1px solid #BBF7D0` dividers.
* **Export Actions:** Secondary outline buttons (`1px solid #15803D`, text `#15803D`, hover fill `#BBF7D0`) for **Export Markdown (`.md`)** and **Print / Save PDF**.

---

## 5. CSS Design Tokens Reference

```css
:root {
  /* Color Palette */
  --mc-bg-surface: #F0FDF4;
  --mc-accent-soft: #BBF7D0;
  --mc-accent-bright: #4ADE80;
  --mc-brand-primary: #15803D;
  --mc-text-dark: #052E16;
  --mc-card-white: #FFFFFF;

  /* Typography */
  --mc-font-family: 'Poppins', -apple-system, BlinkMacSystemFont, sans-serif;

  /* Radii & Shadows */
  --mc-radius-sm: 6px;
  --mc-radius-md: 10px;
  --mc-radius-lg: 14px;
  --mc-shadow-card: 0 4px 16px rgba(5, 46, 22, 0.06);
}
```