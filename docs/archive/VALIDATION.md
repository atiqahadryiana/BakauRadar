# BakauRadar UI Refactoring - Validation & Testing Approach

## Build Status ✓

```
✓ Compiled successfully in 6.8s
✓ TypeScript strict mode: no errors
✓ Linting: passed
✓ Type checking: passed
✓ No hardcoded colors in components
```

**Build Command:** `npm run build`  
**Result:** Success (Exit Code 0)

---

## Automated Validation Approach

### 1. Playwright Screenshot Testing

**Purpose:** Capture visual state across breakpoints and themes  
**Coverage:** 3 breakpoints × 2 themes = 6 views per page  
**Command:**
```bash
npx playwright test --project=chromium
```

**Breakpoints to Test:**
- **Mobile:** 375px (iPhone SE)
- **Tablet:** 768px (iPad)
- **Desktop:** 1280px (Full-width)

**Themes:**
- Light (default)
- Dark (via `data-theme="dark"`)

**Example Test Structure:**
```typescript
// tests/visual.spec.ts
test('Light theme - header at 375px', async ({ page }) => {
  await page.viewport = { width: 375, height: 812 };
  await page.goto('http://localhost:3000');
  expect(await page.screenshot()).toMatchSnapshot('header-light-375.png');
});

test('Dark theme - header at 1280px', async ({ page }) => {
  await page.evaluate(() => {
    document.documentElement.setAttribute('data-theme', 'dark');
  });
  await page.viewport = { width: 1280, height: 1024 };
  expect(await page.screenshot()).toMatchSnapshot('header-dark-1280.png');
});
```

### 2. Axe-Core Accessibility Scanning

**Purpose:** Automated WCAG 2.2 AA violation detection  
**Coverage:** All pages and interactive states  
**Tool Integration:** Playwright + @axe-core/playwright

**Command:**
```bash
npx playwright test --project=axe-audit
```

**Key Checks:**
- Color contrast ratios (all text/background pairs)
- Focus indicators and tab order
- ARIA attributes and semantic HTML
- Form labels and error handling
- Alternative text for images

**Example Test:**
```typescript
// tests/a11y.spec.ts
test('Inspection page - axe audit', async ({ page }) => {
  await page.goto('http://localhost:3000');
  const accessibilityScanResults = await injectAxe(page);
  expect(accessibilityScanResults).toHaveNoViolations();
});
```

### 3. Lighthouse Audit

**Purpose:** Overall performance and accessibility scoring  
**Target Score:** 90+ (Accessibility)  
**Manual Steps:**
1. Open DevTools (F12)
2. Go to "Lighthouse" tab
3. Select "Accessibility" mode
4. Click "Analyze page load"
5. Check results

**Acceptable Warnings:**
- colorScheme metadata (non-critical)
- Duplicate IDs in existing form (pre-existing)

---

## Manual Validation Checklist

### 1. Keyboard Navigation

**Test Steps:**
1. Open page in browser
2. Press Tab repeatedly through all elements
3. Verify focus outline visible (2px)
4. Verify order: left-to-right, top-to-bottom
5. Test Shift+Tab for backward navigation

**Expected Results:**
- [ ] Focus ring visible on every interactive element
- [ ] Focus order follows visual order
- [ ] Can reach all buttons/inputs with Tab
- [ ] Can tab out of all elements (no trap)
- [ ] Focus visible in both light and dark themes

### 2. Screen Reader Testing (NVDA on Windows)

**Setup:**
1. Download NVDA: https://www.nvaccess.org/
2. Install and restart
3. Enable: Alt+N (opens NVDA)

**Test Steps:**
1. Navigate to BakauRadar page
2. NVDA reads page title: "BakauRadar — Mangrove Inspection..."
3. Press H to list headings
4. Use arrow keys to navigate sections
5. Tab through form inputs

**Expected Results:**
- [ ] Page title announced correctly
- [ ] Logo skipped or labeled as "BakauRadar logo"
- [ ] Tabs announced: "Inspection, tab 1 of 4, selected"
- [ ] All buttons have labels
- [ ] Form inputs have associated labels
- [ ] Error messages announced

### 3. Theme & Color Testing

**Test Steps:**

**Light Theme:**
1. Open page (default is light)
2. Take screenshot
3. Compare colors to design.md tokens
4. Use Contrast Checker: https://webaim.org/resources/contrastchecker/
5. Verify all text ≥ 4.5:1 ratio

**Dark Theme:**
1. Open DevTools
2. Set data-theme: `document.documentElement.setAttribute('data-theme', 'dark')`
3. Or click Theme Toggle → Dark
4. Repeat color/contrast checks
5. Verify localStorage persists theme

**Expected Results:**
- [ ] Light theme: clean, readable, all tokens correct
- [ ] Dark theme: eye-friendly, all tokens correct
- [ ] All text meets 4.5:1 contrast (normal)
- [ ] All text meets 3:1 contrast (large)
- [ ] Theme persists on page reload
- [ ] System preference detected on first load

### 4. Responsive Layout Testing

**Test Breakpoints:**
- **375px (Mobile):** iPhone SE
- **768px (Tablet):** iPad
- **1280px (Desktop):** Full-width monitor

**Test Steps:**
1. Use Chrome DevTools responsive mode (Ctrl+Shift+M)
2. Test at each breakpoint
3. Verify no horizontal scroll
4. Check touch target sizes (≥44px)

**Expected Results:**
- [ ] 375px: Single column, hamburger menu, tabs show icons only
- [ ] 768px: Single column, action buttons visible, tab labels visible
- [ ] 1280px: All elements visible, proper spacing
- [ ] No horizontal scrollbar at any size
- [ ] All buttons ≥44px height

### 5. Motion & Animation Testing

**Test Steps:**

**Normal Motion:**
1. Switch tabs
2. Hover over buttons
3. Observe smooth color transitions (150ms)

**Reduced Motion:**
1. macOS: System Prefs → Accessibility → Display → Reduce motion
2. Windows: Settings → Ease of Access → Display → Show animations → Off
3. Chrome DevTools: Rendering tab → Emulate CSS media: prefers-reduced-motion
4. Repeat tab switches and hovers
5. No animations should occur

**Expected Results:**
- [ ] Tab switch: Smooth fade-in (150ms) on normal
- [ ] Tab switch: Instant on reduced motion
- [ ] Hover effects: Smooth on normal
- [ ] Hover effects: Instant on reduced motion
- [ ] No flashing > 3x/second

### 6. Browser Compatibility

**Browsers to Test:**
- Chrome 120+
- Firefox 121+
- Safari 17+
- Edge 120+

**Test Steps:**
1. Open BakauRadar in each browser
2. Toggle theme (light/dark/system)
3. Test keyboard navigation
4. Take responsive screenshots

**Expected Results:**
- [ ] All browsers render consistently
- [ ] All themes work in all browsers
- [ ] Focus indicators visible in all browsers
- [ ] No console errors (warnings acceptable)

---

## Continuous Integration / Deployment

### Recommended CI/CD Setup

```yaml
# .github/workflows/accessibility-tests.yml
name: Accessibility Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '20'
      
      - run: npm ci
      - run: npm run build
      - run: npm install -D @playwright/test @axe-core/playwright
      - run: npx playwright test
      - run: npx playwright test --project=axe-audit
      
      - uses: actions/upload-artifact@v3
        if: failure()
        with:
          name: test-results
          path: test-results/
```

---

## Performance Considerations

### Bundle Impact

**tokens.css:** ~8 KB (minified)  
**theme.tsx:** ~2 KB (minified)  
**ThemeToggle.tsx:** ~3 KB (minified)  
**ThemeScript.tsx:** ~1 KB (inline)  

**Total New:** ~14 KB (small impact)

### Rendering Performance

- No layout shifts on theme change (CSS variables)
- No re-renders beyond necessary (useTheme hook optimized)
- localStorage access is async-safe with try/catch

---

## Deployment Checklist

Before deploying to production:

- [ ] All build checks passing
- [ ] Axe audit run with 0 violations
- [ ] Lighthouse accessibility ≥ 90
- [ ] Manual keyboard navigation tested
- [ ] Screen reader testing (NVDA/JAWS) passed
- [ ] Light + dark themes visually verified
- [ ] Responsive layout tested at 3 breakpoints
- [ ] prefers-reduced-motion tested
- [ ] Browser compatibility verified (4+ browsers)
- [ ] No console errors on page load
- [ ] Form functionality unchanged
- [ ] API endpoints unchanged

---

## Post-Deployment Monitoring

### Analytics & Feedback

- Track theme preference distribution (localStorage)
- Monitor error reports related to theming
- Collect user feedback via accessibility feedback form

### Bug Hotline

Report accessibility issues:
1. GitHub Issues with `a11y` label
2. Priority: High (accessibility affects all users)
3. Resolution target: 24-48 hours

---

## Resources

- **Playwright:** https://playwright.dev/
- **Axe DevTools:** https://www.deque.com/axe/devtools/
- **Lighthouse:** https://developers.google.com/web/tools/lighthouse
- **WCAG 2.2:** https://www.w3.org/WAI/WCAG22/quickref/
- **WebAIM:** https://webaim.org/
- **MDN ARIA:** https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA

---

**Last Updated:** 2024  
**Status:** Ready for QA & Validation
