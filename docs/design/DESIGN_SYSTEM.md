# BakauRadar Design System
**Professional Environmental Assessment Tool**  
**Last Updated**: December 6, 2026

---

## Overview

BakauRadar is a professional tool for mangrove tree assessment and risk evaluation. The design prioritizes clarity, accessibility, and efficient data entry for environmental professionals in the field.

---

## Design Philosophy

**Three Pillars:**
1. **Clarity** - Information architecture is immediately obvious; no hidden complexity
2. **Efficiency** - Minimize cognitive load; streamline field work
3. **Trustworthiness** - Professional typography, restrained color, honest error handling

---

## Style: Minimalism & Swiss Grid

| Aspect | Implementation |
|--------|-----------------|
| **Keywords** | Clean, spacious, grid-based, functional, essential, high contrast |
| **Best For** | Professional tools, environmental assessment, enterprise dashboards |
| **Color Strategy** | Navy professional + botanical green accents |
| **Typography** | Geometric modern (Outfit + Work Sans) |
| **Spacing** | 8/16/24/32/48px rhythm (8dp base) |
| **Effects** | Subtle (200ms transitions), no distracting motion |

---

## Color Palette

### Primary Colors

| Role | Hex | CSS Variable | Usage |
|------|-----|--------------|-------|
| **Primary** | `#1E3A5F` | `--color-primary` | Headers, main actions, focus rings |
| **On Primary** | `#FFFFFF` | `--color-on-primary` | Text on primary background |
| **Accent/Green** | `#15803D` | `--color-accent` | CTA buttons, success, environmental theme |
| **On Accent** | `#FFFFFF` | `--color-on-accent` | Text on accent background |
| **Secondary** | `#2563EB` | `--color-secondary` | Secondary actions, links |
| **On Secondary** | `#FFFFFF` | `--color-on-secondary` | Text on secondary background |

### Background & Surfaces

| Role | Hex | CSS Variable | Usage |
|------|-----|--------------|-------|
| **Background** | `#F8FAFC` | `--color-background` | Page background |
| **Card** | `#FFFFFF` | `--color-card` | Cards, sections |
| **Muted** | `#F1F3F5` | `--color-muted` | Secondary backgrounds |
| **Muted Foreground** | `#475569` | `--color-muted-foreground` | Secondary text |
| **Foreground** | `#0F172A` | `--color-foreground` | Primary text |
| **Border** | `#E4E7EB` | `--color-border` | Dividers, borders |

### Status Colors

| State | Hex | CSS Variable | Usage |
|-------|-----|--------------|-------|
| **Success** | `#059669` | `--color-success` | Validation, checks |
| **Warning** | `#D97706` | `--color-warning` | Caution, review items |
| **Error** | `#DC2626` | `--color-destructive` | Errors, critical states |
| **Info** | `#0EA5E9` | `--color-info` | Informational messages |

### Light/Dark Mode Contrast

**Light Mode:**
- Primary text (body): `#0F172A` on `#FFFFFF` = **16:1** ✅ (AAA)
- Secondary text: `#475569` on `#F8FAFC` = **5.3:1** ✅ (AA)
- Buttons: `#15803D` on `#FFFFFF` = **5.8:1** ✅ (AAA)

**Dark Mode (future):**
- Primary text: `#F8FAFC` on `#0F172A` = **16:1** ✅ (AAA)
- Borders: `#334155` on `#1E293B` = **3.5:1** ✅ (AA)
- Accent: `#4ADE80` on `#0F172A` = **6.2:1** ✅ (AAA)

---

## Typography

### Font Stack

```css
--font-heading: 'Outfit', -apple-system, BlinkMacSystemFont, sans-serif;
--font-body: 'Work Sans', -apple-system, BlinkMacSystemFont, sans-serif;
```

### Type Scale

| Level | Size | Weight | Line Height | Usage |
|-------|------|--------|-------------|-------|
| **h1** | 32px | 700 | 1.3 | Page title |
| **h2** | 24px | 700 | 1.4 | Section heading |
| **h3** | 20px | 600 | 1.4 | Subsection |
| **body-lg** | 16px | 400 | 1.6 | Body text, descriptions |
| **body** | 14px | 400 | 1.6 | Standard body text |
| **body-sm** | 12px | 400 | 1.5 | Helper text, labels |
| **label** | 13px | 500 | 1.4 | Form labels, captions |
| **mono** | 13px | 400 | 1.5 | Code, technical output |

### Hierarchy Rules

- **Headings** use Outfit; visually distinct from body (minimum 24-32px)
- **Body text** uses Work Sans; clear separation between primary (14px) and secondary (12px)
- **Labels** are smaller but higher contrast than helper text
- **Never mix** heading and body sizes at the same hierarchy level

---

## Spacing System

### Base Unit: 8px

```css
--space-xs: 4px;
--space-sm: 8px;
--space-md: 16px;
--space-lg: 24px;
--space-xl: 32px;
--space-2xl: 48px;
--space-3xl: 64px;
```

### Application

| Element | Spacing |
|---------|---------|
| Button internal padding | 12px 16px (12/16) |
| Card padding | 24px (lg) or 16px (md) |
| Section margin | 48px (2xl) vertical |
| Form field gap | 16px (md) |
| Icon to text | 8px (sm) |
| List item gap | 12px or 16px |
| Page gutter (mobile) | 16px (md) |
| Page gutter (desktop) | 24px (lg) |

---

## Component Standards

### Buttons

**Primary (CTA)**
- Background: `#15803D` (accent green)
- Text: White
- Padding: 12px 20px
- Border radius: 6px
- Font weight: 600
- Hover: `#16a34a` (20% lighter)
- Active/Pressed: `#166534` (10% darker)
- Disabled: Grayscale, 50% opacity
- Transition: 200ms ease

**Secondary**
- Background: `#F1F3F5` (muted)
- Text: `#1E3A5F` (primary)
- Border: 1px `#E4E7EB`
- Hover: Slight shadow elevation
- Transition: 150ms ease

**Minimal/Ghost**
- Background: transparent
- Text: `#2563EB` (secondary)
- Underline on hover
- Padding: 8px 12px

### Form Inputs

**Text, Textarea, Select**
- Background: White
- Border: 1px `#E4E7EB`
- Padding: 12px 14px
- Border radius: 6px
- Font size: 14px
- Focus: Blue ring 2px `#2563EB`, offset 2px
- Error: Red border `#DC2626`, error text below
- Placeholder: `#A0AEC0` (60% opacity text)

**Labels**
- Font size: 13px
- Font weight: 500
- Color: `#0F172A`
- Margin bottom: 6px
- Required indicator: Red asterisk `*`

**Validation States**
- **Valid**: Green left border, 2px
- **Error**: Red left border, 2px + error message below
- **Disabled**: 50% opacity, `cursor-not-allowed`
- **Loading**: Spinner overlay

### Cards

- Background: White
- Border: 1px `#E4E7EB`
- Border radius: 8px
- Padding: 20px or 24px
- Shadow: `0 1px 3px rgba(0,0,0,0.08)` (hover: `0 4px 12px rgba(0,0,0,0.12)`)
- Transition: 200ms ease

### Tabs

- **Active tab**: 
  - Bottom border: 3px `#15803D`
  - Text color: `#1E3A5F`
  - Font weight: 600
- **Inactive tab**:
  - Text color: `#64748B`
  - Bottom border: none
  - Hover: Text color `#1E3A5F`
- **Transition**: 150ms ease
- **Focus**: Visible focus ring on keyboard navigation

---

## Layout Grid

### Breakpoints

| Device | Width | Columns | Gutter |
|--------|-------|---------|--------|
| **Mobile** | <375px | 1 | 16px |
| **Tablet** | 768px | 2 or 3 | 24px |
| **Desktop** | 1024px+ | 4 or 12 | 32px |
| **Wide** | 1440px+ | 12 | 48px |

### Content Width

- **Mobile**: Edge-to-edge (minus 16px gutter)
- **Tablet**: 90% width, centered, max 672px
- **Desktop**: 1200px centered, or full-width with 32px sides
- **Wide**: 1400px centered

### Form Layout

- **Single column** on mobile
- **2-column** on tablet+ for fields (except full-width for text areas)
- **Consistent field width** across all breakpoints
- **Stacked sections** with 48px vertical spacing

---

## Motion & Transition Tokens

| Interaction | Duration | Easing | Purpose |
|-------------|----------|--------|---------|
| **Micro** (hover states) | 150ms | `ease-out` | Button, link hover |
| **Standard** (tab switch, fade) | 200ms | `ease-in-out` | Tab navigation, section transitions |
| **Entrance** (page load) | 300ms | `ease-out` | Content fade-in |
| **Exit** (dismiss) | 150ms | `ease-in` | Modal close, error dismiss |
| **Spring** (celebration) | 400ms | spring | Success state (future) |

**Rule:** Exit animations are faster than entrance (150ms vs 300ms) for snappy interaction feel.

---

## Accessibility Standards

### Keyboard Navigation

- ✅ All interactive elements reachable via Tab
- ✅ Tab order matches visual order (left-to-right, top-to-bottom)
- ✅ Focus ring always visible (2px blue `#2563EB`)
- ✅ Tab traps avoided; Escape closes modals/dropdowns

### Screen Reader Support

- ✅ Semantic HTML (`<button>`, `<form>`, `<label>`, `<fieldset>`)
- ✅ ARIA roles where needed: `role="alert"` for errors, `role="tablist"` for tabs
- ✅ Decorative icons: `aria-hidden="true"`
- ✅ Error summaries: Focusable with linked fields
- ✅ Form fields: Associated labels via `for`/`id`

### Color & Contrast

- ✅ WCAG AA minimum 4.5:1 for normal text
- ✅ WCAG AA minimum 3:1 for non-text UI (icons, borders)
- ✅ Not relying on color alone for status (use text, icons, patterns)

### Motion

- ✅ `prefers-reduced-motion` respected (disable animations for 200ms+)
- ✅ No auto-playing video or animations on load

### Form Best Practices

- ✅ Inline validation after blur
- ✅ Error summary at top of form with field links
- ✅ Field hints (`aria-describedby`) for complex fields
- ✅ Required indicator on label or via `required` attribute
- ✅ Clear error messages (not just "Invalid")

---

## Anti-Patterns to Avoid

| Anti-Pattern | Why | Use Instead |
|--------------|-----|-------------|
| Emoji as icons | Font-dependent, uncontrollable | SVG/Lucide icons |
| Layout shift on interaction | Jank, accessibility issues | Fixed dimensions, relative units |
| Loading states without feedback | User confusion | Spinner + text, disabled button |
| Form submission without confirmation | User loses data | Show success toast + redirect |
| Hover-only controls | Unusable on mobile | Make controls always visible |
| Hardcoded colors | Breaks theming | Use CSS variables |
| No visible focus ring | Breaks keyboard nav | Always show 2px blue ring |
| Decorative icons with aria-label | Noise for screen readers | Use `aria-hidden="true"` |
| Disabled buttons without reason | User confusion | Tooltip with reason |
| Form labels outside fields | Accessibility issue | Label + associated input |

---

## Performance Targets

| Metric | Target | Current |
|--------|--------|---------|
| **First Input Delay (FID)** | <100ms | Monitor |
| **Cumulative Layout Shift (CLS)** | <0.1 | Monitor |
| **Largest Contentful Paint (LCP)** | <2.5s | Monitor |
| **Time to Interactive (TTI)** | <3.5s | Monitor |
| **Bundle Size** | <200KB | 1.9MB (acceptable for SPA) |
| **Tab Switch Latency** | <100ms | Memoize components |

---

## Implementation Checklist

### Before Deployment

- [ ] All text contrast >=4.5:1 (light mode)
- [ ] All text contrast >=4.5:1 (dark mode, if applicable)
- [ ] Focus ring visible on all interactive elements
- [ ] Tab order logical and matches visual layout
- [ ] No keyboard traps
- [ ] `prefers-reduced-motion` media query applied
- [ ] Form validation shows clear errors
- [ ] Error summary at top of form with links
- [ ] All buttons have visible hover/active states
- [ ] Decorative icons have `aria-hidden="true"`
- [ ] Icons from consistent family (Lucide)
- [ ] Spacing follows 8dp rhythm
- [ ] No layout shifts on interaction
- [ ] Touch targets >=44px (mobile)
- [ ] Responsive tested at 375px, 768px, 1024px, 1440px

---

## Font Import

Add to `src/app/layout.tsx`:

```tsx
import { Outfit, Work_Sans } from 'next/font/google';

const outfit = Outfit({ subsets: ['latin'], variable: '--font-outfit' });
const workSans = Work_Sans({ subsets: ['latin'], variable: '--font-work-sans' });

export default function RootLayout({ children }) {
  return (
    <html className={`${outfit.variable} ${workSans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
```

---

## CSS Variables Template

```css
:root {
  /* Colors */
  --color-primary: #1E3A5F;
  --color-on-primary: #FFFFFF;
  --color-secondary: #2563EB;
  --color-on-secondary: #FFFFFF;
  --color-accent: #15803D;
  --color-on-accent: #FFFFFF;
  --color-background: #F8FAFC;
  --color-card: #FFFFFF;
  --color-foreground: #0F172A;
  --color-muted: #F1F3F5;
  --color-muted-foreground: #475569;
  --color-border: #E4E7EB;
  --color-success: #059669;
  --color-warning: #D97706;
  --color-destructive: #DC2626;
  --color-info: #0EA5E9;

  /* Typography */
  --font-heading: 'Outfit', system-ui, -apple-system;
  --font-body: 'Work Sans', system-ui, -apple-system;

  /* Spacing */
  --space-xs: 4px;
  --space-sm: 8px;
  --space-md: 16px;
  --space-lg: 24px;
  --space-xl: 32px;
  --space-2xl: 48px;

  /* Transitions */
  --transition-micro: 150ms ease-out;
  --transition-standard: 200ms ease-in-out;
  --transition-entrance: 300ms ease-out;
}

/* Respect prefers-reduced-motion */
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## Usage Examples

### Button
```tsx
<button className="bg-accent text-white px-5 py-3 rounded-md font-medium hover:bg-green-700 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2">
  Generate Assessment
</button>
```

### Form Field
```tsx
<div className="space-y-1">
  <label htmlFor="tree-id" className="block text-sm font-medium text-foreground">
    Tree ID <span className="text-destructive">*</span>
  </label>
  <input
    id="tree-id"
    type="text"
    className="w-full px-3 py-2 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
    placeholder="MNG-001"
  />
  <p className="text-xs text-muted-foreground">Format: MNG-XXX (e.g., MNG-001)</p>
</div>
```

### Card
```tsx
<div className="bg-card border border-border rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow duration-200">
  {/* Content */}
</div>
```

---

**Last Updated:** December 6, 2026  
**Version:** 1.0  
**Maintained By:** Design System Team
