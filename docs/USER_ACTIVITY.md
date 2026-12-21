# Management / User Activity

The report is available to Supervisors, Partners and Admins. It shows active,
linked staff accounts with their last dashboard visit and latest recorded
work timestamp, displayed in WITA. The report loads only when opened.

Recorded work includes case follow-ups, the most recent attributed edit on
each case, My Work task creation and completion, and completion of case-linked
subtasks. Older case edits may be superseded by subsequent edits. Unlinked
subtask edits, compliance updates and offline work are not represented.
Last Seen does not indicate whether someone is online. No recorded work is not
proof of inactivity. After the dashboard loads, opening or returning to it
in the foreground and real pointer or keyboard events can update Last Seen.
The browser and database cap updates at once every five minutes. Background
polling, hidden tabs and offline visits do not update it. Only one timestamp
per account is retained, with no event log or interaction contents. Older
visits are not backfilled from sign-in history.

Apply the additive `20261214063520_management_user_activity.sql` migration
before deploying the dashboard change. It creates a server-only reporting
function. Apply `20261214065430_dashboard_last_seen.sql` after it to add the
timestamp table and the rate-limited writer. Neither migration backfills or
changes existing work records. Responses are not cacheable.

**View History** loads on demand for the selected active staff member. The
history includes task creation, completion and reopening, case-linked subtask
completion and reopening, case follow-ups and workflow changes, the latest
attributed case edit per case, audited Monthly and Annual changes, tax claim
creation and print preparation, committed client imports and PIC reallocations. A
single edit may appear in the case summary and workflow log. The filters scope
the timeline to My Work, Cases, Operations, or Clients & Allocation; older
records load 50 at a time.

The history reports recorded actions and timestamps, not private task titles,
client names, case notes, visit history, or unlogged work. It does not
backfill overwritten edits or capture unlinked subtask changes. The manager-only
summary returns an internal staff profile ID for the drill-down, not an auth
ID or email. Apply the additive `20261221062057_management_user_activity_history.sql`
migration before deployment; it does not modify existing work records.
