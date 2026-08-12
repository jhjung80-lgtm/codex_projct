# Practice1 Backend Report

- Branch: `backend-branch`
- Changed files: `server.py`, `docs/practice1/backend/report.md`

## Implementation

- Implemented `classify_issue` according to `tasks/acceptance.json`.
- Applies P0 rules before P1, with P2 as the fallback.
- Builds unique required tests from `Smoke`, priority regression coverage, multi-device coverage, and area-specific coverage.
- Assigns area owners, calculates `ownerReview`, and returns rule-based `reasons`.

## Test result

- Command: `py scripts/check_api.py`
- Result: `PASS - 8 checks`

## Remaining risks

- The classifier assumes the API receives the validated issue shapes defined by the acceptance data; input schema validation is not part of this task.
- No external dependencies were added. Static routes and the live issue-file reload behavior were left unchanged.
