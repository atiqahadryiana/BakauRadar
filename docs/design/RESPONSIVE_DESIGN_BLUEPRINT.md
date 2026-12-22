# BakauRadar — Responsive Design Blueprint

## Breakpoint System

```typescript
// Tailwind CSS breakpoints (already in use, extending)
sm:  640px   // Mobile landscape, small tablets
md:  768px   // Tablets
lg:  1024px  // Desktop
xl:  1280px  // Large desktop
2xl: 1536px  // Extra large desktop
```

## Device Target Coverage

| Device | Viewport | Use Case |
|--------|----------|----------|
| **Mobile Portrait** | 375px | Field inspection (primary) |
| **Mobile Landscape** | 667px | Secondary viewing |
| **Tablet** | 768px–1024px | Office/review |
| **Desktop** | 1280px+ | Administrative/reporting |

---

## Responsive Strategy

### 1. **Container Width Optimization**

| Breakpoint | Max Width | Padding | Purpose |
|------------|-----------|---------|---------|
| **Mobile** | 100% | 16px (px-4) | Full width, comfortable margins |
| **sm** | 100% | 24px (px-6) | Increased breathing room |
| **md** | 640px | 24px | First constraint, still readable |
| **lg** | 760px | 32px (px-8) | Optimal readability (current) |
| **xl** | 900px | 32px | Multi-column layouts |
| **2xl** | 1120px | 40px (px-10) | Information-rich displays |

### 2. **Layout Adaptations by Screen**

#### **Mobile (375px–520px)**
- Single column layouts everywhere
- Full-width buttons (100%)
- Stacked form fields (1 col)
- Condensed spacing (8px gaps)
- Touch-friendly targets (44px minimum)
- Hide non-essential icons
- Collapsible sections for forms
- Bottom action buttons (sticky)

#### **Tablet (521px–1024px)**
- 2-column grids where appropriate
- Side-by-side form fields
- 2-column card layouts (KPI cards)
- Expandable sections with navigation
- Readable font sizes (14px body, 18px headings)
- 12–16px gaps between sections

#### **Desktop (1025px+)**
- 3-column grids (where appropriate)
- Multi-column forms
- Full reports with sidebars
- Optimal information density
- 16–20px gaps, professional spacing
- Advanced interactions (hover states)

---

## Component-Level Responsive Changes

### **1. AppTabContainer (Header & Navigation)**

**Current State:**
- Sticky header with logo + tabs
- Mobile menu toggle (exists)
- Need: Better tab display on mobile

**Responsive Improvements:**
```
Mobile (375px):
├─ Logo: Show full text ("BakauRadar")
├─ Tabs: Icons only, horizontal scroll
├─ Right buttons: Stack icon-only
└─ Menu: Collapsible (hamburger menu)

Tablet (768px):
├─ Logo: Text + icon
├─ Tabs: Icons + text labels
├─ Buttons: Show labels
└─ Menu: Fully visible

Desktop (1024px+):
├─ Logo: Prominent with tagline
├─ Tabs: Full labels with icons
├─ Buttons: Full width with text
└─ Menu: Always visible, expandable
```

### **2. MangroveCareApp (Inspection Form)**

**Current State:**
- Form uses FormGrid (1 or 2 cols)
- Need: Truly responsive field sizing

**Responsive Improvements:**
```
Mobile:
├─ All fields: 1 column
├─ Spacing: 12px (gap)
├─ Font size: 14px labels, 13px inputs
├─ Button: Full width (100%)
└─ Sections: Collapsible (Fieldset > details element)

Tablet (md:):
├─ Related fields: 2 columns
├─ Spacing: 14px gaps
├─ Font size: 14px labels, 14px inputs
├─ Button: Full width
└─ Sections: Expandable with toggle

Desktop (lg:):
├─ Optional: 3-column layouts for some sections
├─ Spacing: 16px gaps
├─ Font size: 14px labels, 15px inputs
├─ Button: Sticky footer or inline
└─ Sections: Always expanded
```

### **3. PreviewPage (KPI Cards)**

**Current State:**
- 3-column grid (gap: 12px)
- Need: Responsive collapse to 1–2 columns

**Responsive Improvements:**
```
Mobile (375px):
├─ Layout: 1 column (stacked vertically)
├─ Card padding: 16px
├─ Font: 20px headings, 11px labels
├─ Gap: 10px
└─ Touch: Full-width tap targets

Tablet (768px):
├─ Layout: 2 columns
├─ Card padding: 18px
├─ Font: 22px headings, 11px labels
├─ Gap: 12px
└─ Touch: 44px minimum buttons

Desktop (1024px):
├─ Layout: 3 columns (default)
├─ Card padding: 20px
├─ Font: 24px headings, 12px labels
├─ Gap: 14px
└─ Touch/Mouse: Full interactions
```

### **4. ReportPage (Full Report)**

**Current State:**
- 2-column field grids
- Dense information layout
- Need: 1-column on mobile, smart reflow

**Responsive Improvements:**
```
Mobile (375px):
├─ Report sections: 1 column (fields stack)
├─ Padding: 14px 16px (vertical × horizontal)
├─ Font: 12px body, 13px labels
├─ Report title: 18px
├─ Actions: Sticky bottom (Print, AI Summary)
└─ Chips/badges: Full width on mobile

Tablet (768px):
├─ Report sections: 2 columns (fields side-by-side)
├─ Padding: 16px 20px
├─ Font: 13px body, 13px labels
├─ Report title: 20px
├─ Actions: Inline at top
└─ Chips/badges: Automatic wrap

Desktop (1024px+):
├─ Report sections: 2 columns (default)
├─ Padding: 18px 24px
├─ Font: 14px body, 12px labels
├─ Report title: 22px
├─ Actions: Sticky header
└─ Chips/badges: Professional layout
```

### **5. Photography Upload Section**

**Current State:**
- Centered drop zone
- Need: Mobile-optimized upload area

**Responsive Improvements:**
```
Mobile:
├─ Drop zone height: 200px (vs 240px)
├─ Padding: 16px
├─ Font: 14px
├─ Icon size: 32px
└─ Button: Full width

Desktop:
├─ Drop zone height: 240px
├─ Padding: 24px
├─ Font: 16px
├─ Icon size: 48px
└─ Button: Inline
```

---

## Typography Scaling

| Element | Mobile | Tablet | Desktop |
|---------|--------|--------|---------|
| **Page Title** | 18px | 20px | 22px |
| **Section Label** | 11px | 11px | 11px |
| **Body Text** | 13px | 13px | 14px |
| **Input Labels** | 12px | 12px | 12px |
| **Buttons** | 13px | 13px | 14px |
| **Helper Text** | 11px | 11px | 12px |
| **KPI Numbers** | 24px | 28px | 28px |

---

## Spacing Scale (Responsive Gaps)

| Use Case | Mobile | Tablet | Desktop |
|----------|--------|--------|---------|
| **Between cards** | 10px | 12px | 14px |
| **Between sections** | 12px | 14px | 16px |
| **Form field gap** | 12px | 14px | 16px |
| **Grid gaps** | 10px | 12px | 14px |
| **Padding in cards** | 14px–16px | 16px–18px | 18px–20px |

---

## Image & Media Responsive

### **Background Image**
- Mobile: `background-size: cover` (slower devices: skip blur filter)
- Desktop: `background-size: cover`, `filter: blur(1px)`

### **Logo**
- Mobile: 36px (now 40px, reduce to 36px for space)
- Desktop: 40px–48px

### **Icons**
- Mobile: 16px–20px
- Desktop: 20px–24px

---

## Touch & Interaction Responsive

### **Touch Targets (Mobile)**
- Minimum: 44px × 44px (buttons, tabs)
- Input fields: 40px height (text inputs)
- Form validation messages: Show inline (no hover)

### **Hover States (Desktop)**
- Apply hover styles only on `@media (hover: hover)`
- Hover should not break mobile experience

### **Keyboard Navigation**
- Focus rings: Always visible (not color-based)
- Tab order: Logical, top-to-bottom
- Mobile: Focus management within modals/sheets

---

## Performance Considerations

### **Image Optimization**
- Use `srcSet` for responsive images
- Lazy load non-critical images
- Optimize PNGs for different DPI

### **CSS Efficiency**
- Mobile-first approach (write base, add `md:`, `lg:` overrides)
- Use Tailwind utility classes (not custom breakpoints)
- Minimize paint/reflow during responsive changes

### **JavaScript**
- Lazy load heavy components (ReportPage on tablet+)
- Debounce resize listeners
- Avoid layout thrashing

---

## Print Responsive

### **Print Styles**
- Hide: Header, navigation, theme toggle, action buttons
- Show: Full report content, no truncation
- Optimize: Spacing for 8.5×11" paper
- Font sizes: Maintain readability (12pt body minimum)

---

## Accessibility Responsive

### **Mobile Accessibility**
- Large touch targets (44px minimum)
- Clear color contrast (WCAG AA minimum)
- Focus indicators visible
- VoiceOver/TalkBack support

### **Desktop Accessibility**
- Keyboard focus rings
- ARIA attributes maintained
- Tab order logical
- Screen reader compatibility

---

## Implementation Checklist

- [ ] Update `AppTabContainer`: Responsive header with better mobile nav
- [ ] Update `MangroveCareApp`: Form field responsiveness, collapsible sections
- [ ] Update `PreviewPage`: KPI cards responsive grid (1→2→3 cols)
- [ ] Update `ReportPage`: Section field grids responsive (1→2 cols)
- [ ] Update `FormGrid`: Add responsive column helpers
- [ ] Add mobile-first media queries to all components
- [ ] Test on: iPhone SE (375px), iPad (768px), Desktop (1280px)
- [ ] Verify print styles work across breakpoints
- [ ] Test touch interactions on mobile devices
- [ ] Optimize images for mobile (srcSet, loading="lazy")
- [ ] Performance audit: Lighthouse mobile score >85

---

## Next Steps

1. Start with `AppTabContainer` (header/nav)
2. Then `MangroveCareApp` (form field responsiveness)
3. Then `PreviewPage` (KPI grid responsiveness)
4. Then `ReportPage` (section field grid responsiveness)
5. Test on all devices and iterate
6. Final: Lighthouse audit + performance tuning
