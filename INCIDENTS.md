# Incidents

## Setup: npm test did not run

- **Found:** `npm test` failed with "Cannot find module ...\test" before any tests ran.
- **Cause:** On Node 22, `node --test test/` treated the folder as a single file.
- **Fix:** Changed the script in `package.json` to `node --test test/*.test.js`.

## 1. Late-night leads missing from the summary

- **Found:** In `digest.js`, the end time had `+05:30` but the start time did not. My test with a 12:30 AM IST lead returned an empty summary.
- **Cause:** AWS Lambda runs in UTC, so "yesterday" started at 5:30 AM IST. Leads between midnight and 5:30 AM were skipped.
- **Fix:** Added `+05:30` to the start time. The test sets the time zone to UTC, because an IST laptop hides the bug.
## 2. Leads today counter drops to zero

- **Found:** `app.js` kept the count in a variable. My test saved a lead straight to the database, and the counter still showed 0.
- **Cause:** Lambda runs several copies of the app and shuts idle ones down. Each copy had its own count, starting at 0.
- **Fix:** Removed the variable. The app now counts today's leads (by IST day) from the database.
## 3. Leads list is slow

- **Found:** The list code ran queries inside a loop. My test counted 12 queries for 5 leads.
- **Cause:** Two extra queries per lead (owner name and note count). With 400 leads that is about 800 round trips of 10 ms, roughly 8 seconds.
- **Fix:** Fetch everything in one query using a join and a count subquery.
## 4. Sales manager can see Accounts leads

- **Found:** `access.js` said managers see their team's leads, but the code gave them every lead. Opening a lead by id and adding a note had no check at all.
- **Cause:** Managers were treated like admins, and two routes did not use the access rule.
- **Fix:** Limited managers to their team and applied the same rule to both routes.
- **Still open:** The app trusts the `x-user-id` header, so a real login is needed. I did not add one, to keep the change small.
## 5. Notes are empty after the migration

- **Found:** The app reads `content`, and migration 003 should copy `body` into it. My test showed it stayed empty.
- **Cause:** 003 used `WHERE content IS NOT NULL`, which matched no rows.
- **Fix:** Added migration 004 to copy the text, without editing 003 because it already ran in production. Also updated the seed script to fill `content`.
## 6. Duplicate leads and thank-you emails

- **Found:** The form sends a `submission_id`, but the server never checked it. My test sent two requests at once and got 2 leads.
- **Cause:** Mobile users tap Send more than once, and every request was saved and emailed.
- **Fix:** Added a unique index on `submission_id` (migration 005). Save first, and send the email only if the row is new.
- **Trade-off:** If sending the email fails, a retry will not send it again. A retry queue would solve this.