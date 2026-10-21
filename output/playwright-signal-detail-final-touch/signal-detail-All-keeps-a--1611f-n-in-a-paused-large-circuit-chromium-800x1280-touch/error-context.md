# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: signal-detail.spec.ts >> All keeps a far-end gate visible after deselection in a paused large circuit
- Location: e2e/signal-detail.spec.ts:172:1

# Error details

```
Error: locator.tap: Target page, context or browser has been closed
Call log:
  - waiting for getByRole('dialog', { name: 'Signal detail', exact: true }).locator('label').filter({ has: getByRole('dialog', { name: 'Signal detail', exact: true }).getByRole('radio', { name: 'All available values', exact: true }) })

```

```
Error: apiRequestContext._wrapApiCall: Target page, context or browser has been closed
```