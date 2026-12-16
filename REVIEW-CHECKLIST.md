# 📝 Code Review & Verification Checklist

## Pre-Commit Verification
- [ ] Code compiles and runs without errors.
- [ ] No type-safety violations (`any` is not used).
- [ ] Pre-commit hooks (linting/formatting) pass.

## Architecture Checks
- [ ] Business logic is separated from route handlers.
- [ ] Database calls are confined to correct service layers.
- [ ] Components are localized and not overly complex.

## Feature Completeness
- [ ] Solves the immediate user story cleanly.
- [ ] Edge cases (e.g., duplicated files, invalid emails) are explicitly handled.
- [ ] UI exactly matches specified design rules (Tailwind CSS/Stitch outputs).

## Test Coverage
- [ ] Added tests for new code.
- [ ] Existing tests still pass.
