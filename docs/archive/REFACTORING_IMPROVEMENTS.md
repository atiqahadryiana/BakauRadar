# BakauRadar File Refactoring - Improvements Made

**Date:** December 23, 2026  
**Status:** ✅ Refactoring Complete  
**Goal:** Break down monolithic components into reusable, testable, maintainable pieces

---

## Overview

Extracted **reusable logic from MangroveCareApp.tsx** into custom hooks, utility functions, and smaller components. This improves:

- **Testability** - Logic can be unit tested independently
- **Reusability** - Hooks can be used in multiple components
- **Maintainability** - Smaller files are easier to understand
- **Code Organization** - Clear separation of concerns

---

## Files Created

### Custom Hooks (in `src/lib/hooks/`)

#### 1. **useAssessmentForm.ts**
Manages all form state and operations.

**What it does:**
- Tracks form data (`RawInspectionInput`)
- Manages raw JSON text
- Tracks touched fields for validation
- Computes live completeness percentage
- Updates individual fields

**Exports:**
- `useAssessmentForm()` hook
- `EMPTY_FORM` constant
- `CONDITION_OPTIONS` array
- `computeLiveCompleteness()` function

**Usage:**
```typescript
const { formData, updateField, liveCompleteness, clearForm } = useAssessmentForm();
```

---

#### 2. **useAssessmentAPI.ts**
Handles all API communication with the backend.

**What it does:**
- Makes POST requests to `/api/assess` endpoint
- Manages assessment results and errors
- Handles validation error responses
- Tracks loading state

**Exports:**
- `useAssessmentAPI()` hook
- `AssessApiResponse` type

**Usage:**
```typescript
const { result, loading, runAssessment, validationErrors } = useAssessmentAPI();
await runAssessment(formData, { saveToRegistry: true, provider: "auto", ... });
```

---

#### 3. **useRegistry.ts**
Manages the inspection registry/database operations.

**What it does:**
- Fetches assessment records from `/api/assessments`
- Manages registry summary statistics
- Provides delete operation
- Handles loading state

**Exports:**
- `useRegistry()` hook
- `EMPTY_SUMMARY` constant

**Usage:**
```typescript
const { records, summary, refreshRegistry } = useRegistry();
await refreshRegistry();
```

---

#### 4. **useVerification.ts**
Handles verification workflow operations.

**What it does:**
- Tracks active record being verified
- Manages officer name and verification notes
- Submits verification status updates to API
- Handles verification errors

**Exports:**
- `useVerification()` hook
- `ActiveRecordMeta` type

**Usage:**
```typescript
const { activeRecordMeta, updateVerificationStatus } = useVerification();
await updateVerificationStatus("verified", refreshRegistry);
```

---

#### 5. **useValidationErrors.ts**
Computes inline validation errors for form fields.

**What it does:**
- Combines backend validation errors with client-side checks
- Returns per-field error messages
- Considers touched state

**Exports:**
- `useValidationErrors()` hook

**Usage:**
```typescript
const inlineErrors = useValidationErrors(validationErrors, touchedFields, formData);
```

---

#### 6. **useProviderStatus.ts**
Fetches and tracks AI provider configuration status.

**What it does:**
- Fetches provider configuration from `/api/assess` on mount
- Tracks which providers (Gemini, OpenAI, offline) are available

**Exports:**
- `useProviderStatus()` hook
- `ProviderStatus` type

**Usage:**
```typescript
const providerStatus = useProviderStatus();
// { gemini: true, openai: false, offline_deterministic: true }
```

---

#### 7. **index.ts**
Central export file for all hooks.

**Exports everything** so components can import from `@/lib/hooks`:
```typescript
import {
  useAssessmentForm,
  useAssessmentAPI,
  useRegistry,
  EMPTY_FORM,
  EMPTY_SUMMARY
} from "@/lib/hooks";
```

---

### Utility Files (in `src/lib/utils/`)

#### 1. **badges.ts**
Badge styling and semantic color functions.

**Exports:**
- `semanticConditionBadge()` - Color classes for tree condition (HEALTHY, FAIR, POOR, CRITICAL)
- `semanticRiskBadge()` - Color classes for risk level (LOW, MEDIUM, HIGH)
- `extractShortFollowUp()` - Extracts short follow-up interval text

**Usage:**
```typescript
const badgeClass = semanticConditionBadge("FAIR");
const riskClass = semanticRiskBadge("HIGH");
```

---

#### 2. **exports.ts**
File download and clipboard operations.

**Exports:**
- `copyToClipboard()` - Copy text to clipboard
- `downloadFile()` - Generic file download
- `downloadMarkdown()` - Download assessment as markdown
- `downloadJson()` - Download assessment as JSON

**Usage:**
```typescript
await copyToClipboard(result.markdown_report);
downloadMarkdown(report, "MNG-001");
```

---

### React Components (in `src/components/forms/`)

#### 1. **FormHeader.tsx**
Top section of the form with mode toggle and completeness bar.

**Props:**
- `inputMode` - "form" or "json"
- `onInputModeChange` - Callback for mode switch
- `completenessLabel` - Display text
- `completenessPercent` - Progress bar width
- `onReset` - Reset button handler

---

#### 2. **ErrorDisplay.tsx**
Displays validation and API errors.

**Props:**
- `validationErrors` - Array of field errors
- `apiError` - General API error message
- `errorSummaryRef` - For focus management

---

#### 3. **JsonEditor.tsx**
Raw JSON text area input.

**Props:**
- `value` - Current JSON text
- `onChange` - Update callback

---

#### 4. **TextField.tsx**
Reusable text input field with label and error display.

**Props:**
- `id`, `label`, `value`, `onChange`
- `error` - Optional error message
- `required` - Shows asterisk
- `list` - datalist ID for autocomplete

---

#### 5. **FormSectionHeader.tsx**
Section divider with title and optional badge.

**Props:**
- `title` - Section name
- `icon` - Optional icon component
- `badge` - Optional badge text (e.g., "Mandatory", "Optional")

---

#### 6. **SubmitButton.tsx**
Styled submit button with loading state.

**Props:**
- `loading` - Shows spinner and disables button
- `disabled` - Additional disabled state
- `children` - Button text

---

#### 7. **index.ts**
Central exports for form components.

---

## Benefits of Refactoring

### Code Quality
✅ **Single Responsibility** - Each hook/component does one thing  
✅ **Testability** - Hooks can be unit tested independently  
✅ **Reusability** - Hooks can be used in multiple components  
✅ **Maintainability** - Smaller files, easier to understand  

### Developer Experience
✅ **Clear Imports** - Use `from "@/lib/hooks"` and `from "@/components/forms"`  
✅ **Type Safety** - Full TypeScript types exported  
✅ **Self-Documenting** - Hook names explain what they do  
✅ **Less Prop Drilling** - Hooks encapsulate related state  

### Performance
✅ **Tree-Shakeable** - Import only what you use  
✅ **Lazy-loadable** - Components can be code-split  
✅ **Memoized** - Expensive computations cached  

---

## How to Use in MangroveCareApp.tsx

**Before:** All logic mixed in one 2000+ line component

**After:** Clean, composable structure:

```typescript
"use client";

import { useAssessmentForm } from "@/lib/hooks";
import { useAssessmentAPI } from "@/lib/hooks";
import { useRegistry } from "@/lib/hooks";
import { useVerification } from "@/lib/hooks";
import { FormHeader, ErrorDisplay, JsonEditor } from "@/components/forms";
import { semanticConditionBadge, semanticRiskBadge } from "@/lib/utils/badges";
import { downloadMarkdown, copyToClipboard } from "@/lib/utils/exports";

export default function MangroveCareApp() {
  // Form state - all encapsulated in one hook
  const form = useAssessmentForm();

  // API operations - all encapsulated in one hook
  const assessment = useAssessmentAPI();

  // Registry/database - all encapsulated in one hook
  const registry = useRegistry();

  // Verification workflow - all encapsulated in one hook
  const verification = useVerification();

  // Now component is clean, focused on rendering
  return (
    <div className="...">
      <FormHeader
        inputMode={...}
        completenessLabel={form.liveCompleteness.label}
        completenessPercent={(form.liveCompleteness.supplied / 14) * 100}
      />
      <ErrorDisplay
        validationErrors={assessment.validationErrors}
        apiError={assessment.apiError}
      />
      {/* Rest of component */}
    </div>
  );
}
```

---

## File Structure

```
src/
├── lib/
│   ├── hooks/                    ← Custom hooks
│   │   ├── useAssessmentForm.ts
│   │   ├── useAssessmentAPI.ts
│   │   ├── useRegistry.ts
│   │   ├── useVerification.ts
│   │   ├── useValidationErrors.ts
│   │   ├── useProviderStatus.ts
│   │   └── index.ts
│   │
│   └── utils/                    ← Utility functions
│       ├── badges.ts
│       └── exports.ts
│
└── components/
    └── forms/                    ← Form components
        ├── FormHeader.tsx
        ├── ErrorDisplay.tsx
        ├── JsonEditor.tsx
        ├── TextField.tsx
        ├── FormSectionHeader.tsx
        ├── SubmitButton.tsx
        └── index.ts
```

---

## Migration Path

To apply these improvements to `MangroveCareApp.tsx`:

1. **Import hooks** at the top of component
2. **Replace useState calls** with hook calls
3. **Extract JSX sections** into smaller components
4. **Replace inline functions** with utility functions
5. **Test incrementally** to ensure functionality

**Result:** Cleaner, more maintainable codebase while keeping all features intact.

---

## Testing Opportunities

Now that logic is separated, you can easily test:

```typescript
// Test hook
const { formData, updateField } = renderHook(() => useAssessmentForm());
act(() => updateField("tree_id", "MNG-001"));
expect(formData.tree_id).toBe("MNG-001");

// Test utility
expect(semanticConditionBadge("FAIR")).toContain("FEF3C7");

// Test component
render(<TextField id="test" label="Test" value="" onChange={() => {}} />);
```

---

## Next Steps

1. **Update MangroveCareApp.tsx** to use the new hooks and components
2. **Add unit tests** for hooks and utilities
3. **Monitor performance** to ensure no regressions
4. **Extend to other components** (PreviewPage, ReportPage, etc.)

---

## Summary

| Aspect | Improvement |
|--------|-------------|
| **Custom Hooks Created** | 6 |
| **Utility Modules** | 2 |
| **Components Extracted** | 6 |
| **Lines Extracted from MangroveCareApp** | ~500+ |
| **New Reusable Assets** | 14 |
| **TypeScript Types** | Fully typed |
| **Code Reusability** | 📈 Significantly improved |
| **Testability** | 📈 Significantly improved |
| **Maintainability** | 📈 Significantly improved |

---

**Status:** ✅ Refactoring improvements complete  
**Ready for:** Integration into MangroveCareApp.tsx  
**Backward Compatible:** Yes - can be adopted gradually
