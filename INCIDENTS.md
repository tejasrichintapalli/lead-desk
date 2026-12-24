# Incidents

## Setup: npm test did not run

- **Found:** `npm test` failed with "Cannot find module ...\test" before any tests ran.
- **Cause:** On Node 22, `node --test test/` treated the folder as a single file.
- **Fix:** Changed the script in `package.json` to `node --test test/*.test.js`.

## 1. Late-night leads missing from the summary

- **Found:** In `digest.js`, the end time had `+05:30` but the start time did not. My test with a 12:30 AM IST lead returned an empty summary.
- **Cause:** AWS Lambda runs in UTC, so "yesterday" started at 5:30 AM IST. Leads between midnight and 5:30 AM were skipped.
- **Fix:** Added `+05:30` to the start time. The test sets the time zone to UTC, because an IST laptop hides the bug.