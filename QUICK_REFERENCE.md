# BakauRadar Design System - Quick Reference
**Copy-paste ready snippets for common components**

---

## Color Palette

```css
/* Primary Colors */
--color-primary: #1E3A5F;        /* Navy - headers, focus */
--color-on-primary: #FFFFFF;     /* White on navy */
--color-accent: #15803D;         /* Green - CTA, success */
--color-secondary: #2563EB;      /* Blue - secondary actions */

/* Backgrounds */
--color-background: #F8FAFC;     /* Page background */
--color-card: #FFFFFF;           /* Card background */
--color-muted: #F1F3F5;          /* Secondary background */

/* Text */
--color-foreground: #0F172A;     /* Primary text */
--color-muted-foreground: #475569; /* Secondary text */

/* Status */
--color-success: #059669;        /* Green - success */
--color-warning: #D97706;        /* Amber - warning */
--color-destructive: #DC2626;    /* Red - error */
--color-info: #0EA5E9;           /* Blue - info */

/* Borders */
--color-border: #E4E7EB;         /* Subtle borders */
```

---

## Typography

### Font Pairing
```tsx
// In src/app/layout.tsx
import { Outfit, Work_Sans } from 'next/font/google';

const outfit = Outfit({ subsets: ['latin'], variable: '--font-outfit' });
const workSans = Work_Sans({ subsets: ['latin'], variable: '--font-work-sans' });
```

### Type Scale
```css
/* Headings (Outfit) */
.h1 { font-size: 32px; font-weight: 700; line-height: 1.3; }
.h2 { font-size: 24px; font-weight: 700; line-height: 1.4; }
.h3 { font-size: 20px; font-weight: 600; line-height: 1.4; }

/* Body (Work Sans) */
.body-lg { font-size: 16px; font-weight: 400; line-height: 1.6; }
.body { font-size: 14px; font-weight: 400; line-height: 1.6; }
.body-sm { font-size: 12px; font-weight: 400; line-height: 1.5; }
.label { font-size: 13px; font-weight: 500; line-height: 1.4; }
```

---

## Spacing System

```css
--space-xs: 4px;    /* Icon to text */
--space-sm: 8px;    /* Element gaps */
--space-md: 16px;   /* Form fields, section gaps */
--space-lg: 24px;   /* Card padding */
--space-xl: 32px;   /* Page gutter */
--space-2xl: 48px;  /* Section spacing */
--space-3xl: 64px;  /* Large sections */
```

---

## Common Components

### Primary Button
```tsx
<button className="
  px-5 py-3 
  bg-accent text-white 
  font-medium text-sm
  rounded-md
  hover:bg-green-700 
  active:bg-green-900
  transition-colors duration-200
  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary
">
  Generate Assessment
</button>
```

### Secondary Button
```tsx
<button className="
  px-5 py-3 
  bg-muted text-primary 
  border border-border
  font-medium text-sm
  rounded-md
  hover:bg-slate-100
  transition-colors duration-150
  focus:outline-none focus:ring-2 focus:ring-primary
">
  Cancel
</button>
```

### Card
```tsx
<div className="
  bg-card border border-border 
  rounded-lg p-6
  shadow-sm hover:shadow-md 
  transition-shadow duration-200
">
  {/* Content */}
</div>
```

### Form Field
```tsx
<div className="space-y-1">
  <label htmlFor="field-id" className="
    block text-sm font-medium text-foreground
  ">
    Label <span className="text-destructive">*</span>
  </label>
  <input
    id="field-id"
    type="text"
    className="
      w-full px-3 py-2
      border border-border rounded-md
      text-sm text-foreground
      placeholder:text-muted-foreground
      focus:outline-none focus:ring-2 focus:ring-primary
      disabled:opacity-50 disabled:cursor-not-allowed
    "
    placeholder="Enter value"
  />
  <p className="text-xs text-muted-foreground">Helper text</p>
</div>
```

### Error Message
```tsx
<div className="
  flex items-start gap-2 p-3
  bg-red-50 border border-red-200 rounded-md
">
  <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
  <div>
    <p className="text-sm font-medium text-destructive">Error Title</p>
    <p className="text-sm text-red-700 mt-1">Error description</p>
  </div>
</div>
```

### Tabs
```tsx
<div role="tablist" className="flex gap-1 border-b border-border">
  {tabs.map((tab) => (
    <button
      key={tab.id}
      role="tab"
      aria-selected={isActive}
      onClick={() => setActive(tab.id)}
      className={`
        px-4 py-3 text-sm font-medium transition-all border-b-2
        focus:outline-none focus-visible:ring-2 focus-visible:ring-primary
        ${isActive 
          ? 'text-primary border-primary' 
          : 'text-muted-foreground border-transparent hover:text-foreground'
        }
      `}
    >
      {tab.label}
    </button>
  ))}
</div>
```

### Status Badge
```tsx
<div className="
  inline-flex items-center gap-2 px-3 py-1
  bg-emerald-50 border border-emerald-200 rounded-full
  text-xs font-medium text-emerald-900
">
  <div className="w-2 h-2 rounded-full bg-emerald-500" />
  Healthy
</div>
```

---

## Utilities

### Responsive Text Hiding
```tsx
{/* Show icon + label on desktop, icon-only on mobile */}
<span className="flex items-center gap-2">
  <Icon className="w-4 h-4" />
  <span className="hidden sm:inline">{label}</span>
</span>
```

### Transitions
```css
/* Micro interaction */
.transition-micro { transition: all 150ms ease-out; }

/* Standard */
.transition-standard { transition: all 200ms ease-in-out; }

/* Entrance */
.transition-entrance { transition: all 300ms ease-out; }
```

### Focus Styles
```css
/* Blue focus ring (standard) */
.focus:ring-2.focus:ring-primary.focus:ring-offset-2

/* No offset (compact) */
.focus:ring-2.focus:ring-primary

/* Inset (contained) */
.focus:ring-inset.focus:ring-2.focus:ring-primary
```

---

## Accessibility Shortcuts

### Keyboard Navigation
```tsx
<button
  onClick={handler}
  aria-label="Description for screen readers"
  className="focus:ring-2 focus:ring-primary focus:ring-offset-2"
>
  Button
</button>
```

### Form Validation
```tsx
<div role="alert" aria-live="polite">
  <p className="text-sm text-destructive">Error message</p>
</div>
```

### Skip Link
```tsx
<a href="#main-content" className="
  sr-only focus:not-sr-only
  absolute top-0 left-0 z-50
  px-4 py-2 bg-primary text-white rounded-b-lg
">
  Skip to main content
</a>
```

### Decorative Icon
```tsx
<Icon className="w-4 h-4" aria-hidden="true" />
```

---

## Responsive Breakpoints

```tsx
// Mobile-first approach
<div className="
  grid grid-cols-1              {/* Mobile */}
  md:grid-cols-2                {/* Tablet */}
  lg:grid-cols-3                {/* Desktop */}
  gap-4 md:gap-6 lg:gap-8
  p-4 md:p-6 lg:p-8
">
```

---

## Prefers Reduced Motion

```css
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

## Design Tokens (CSS Variables)

```css
:root {
  /* Colors */
  --primary: #1E3A5F;
  --accent: #15803D;
  --secondary: #2563EB;
  --success: #059669;
  --warning: #D97706;
  --error: #DC2626;
  
  /* Typography */
  --font-heading: 'Outfit', system-ui;
  --font-body: 'Work Sans', system-ui;
  
  /* Spacing */
  --space-unit: 8px;
  
  /* Transitions */
  --duration-fast: 150ms;
  --duration-normal: 200ms;
  --duration-slow: 300ms;
  
  /* Easing */
  --ease-out: cubic-bezier(0.4, 0, 0.2, 1);
  --ease-in-out: cubic-bezier(0.4, 0, 0.6, 1);
  --ease-in: cubic-bezier(0.4, 0, 1, 1);
}
```

---

## Common Patterns

### Loading State
```tsx
{loading ? (
  <div className="flex items-center justify-center gap-2">
    <div className="w-4 h-4 bg-primary rounded-full animate-pulse" />
    <span className="text-sm text-muted-foreground">Loading...</span>
  </div>
) : (
  <div>{content}</div>
)}
```

### Empty State
```tsx
<div className="text-center py-12">
  <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
  <h3 className="text-lg font-medium text-foreground mb-1">No data yet</h3>
  <p className="text-sm text-muted-foreground">Create your first assessment to get started</p>
</div>
```

### Success Message
```tsx
<div className="
  flex items-start gap-3 p-4
  bg-emerald-50 border border-emerald-200 rounded-lg
">
  <CheckCircle className="w-5 h-5 text-success flex-shrink-0 mt-0.5" />
  <div>
    <p className="font-medium text-sm text-emerald-900">Success!</p>
    <p className="text-sm text-emerald-700 mt-1">Your assessment has been saved.</p>
  </div>
</div>
```

---

## Testing Checklist

### Visual
- [ ] Colors match design system
- [ ] Spacing follows 8dp rhythm
- [ ] Typography follows scale
- [ ] No hardcoded colors
- [ ] Hover states visible

### Accessibility
- [ ] Tab through entire page
- [ ] Focus ring visible everywhere
- [ ] Zoom to 200% - no overlap
- [ ] Test with screen reader
- [ ] Color contrast verified

### Responsive
- [ ] Test at 375px (small phone)
- [ ] Test at 768px (tablet)
- [ ] Test at 1024px (desktop)
- [ ] Touch targets >= 44px
- [ ] No horizontal scroll

---

## Support

For questions about the design system:
1. Check `DESIGN_SYSTEM.md` for complete reference
2. Review `UI_UX_IMPROVEMENTS.md` for detailed explanations
3. See `UI_UX_DELIVERY_SUMMARY.md` for implementation details
4. Run components through accessibility tools (axe, WAVE)

---

**Last Updated:** December 6, 2026
