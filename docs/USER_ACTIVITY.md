# Management / User Activity

The report is available to Supervisors, Partners and Admins. It shows active,
linked staff accounts with their last Supabase sign-in and latest recorded
work timestamp, displayed in WITA. The report loads only when opened.

Recorded work includes case follow-ups, the most recent attributed edit on
each case, My Work task creation and completion, and completion of case-linked
subtasks. Older case edits may be superseded by subsequent edits. Unlinked
subtask edits, compliance updates and offline work are not represented.
Sign-in does not indicate whether someone is online; no recorded work is not
proof of inactivity. No new telemetry or per-user trails are collected.

Apply the additive `20261214063520_management_user_activity.sql` migration
before deploying the dashboard change. It creates a server-only reporting
function, with no backfill or changes to existing records. The API returns
no identity IDs, emails, task titles, client names or case notes, and responses
are not cacheable.

Release note: the approved Cyan Orbit tax claim appearance is a separate
local revision and is not deployed.
