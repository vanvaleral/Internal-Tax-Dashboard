# BUSINESS RULES

## Current Rule Reality

Business rules currently exist in three places:
- SQL generation logic in `supabase/schema.sql`
- Next data utilities in `lib/data.ts`
- extensive client-side logic in `public/demo.html`

This rule duplication is a major long-term risk.

## Existing Important Rules

### Recurring generation
- recurring tasks are generated from `client_tax_profiles`
- generation avoids duplicates via unique constraints

### Follow-up counting
- follow-up count cannot go below zero
- increment updates last-follow-up timestamp

### Completion logic
- completion is partly status-based in persisted recurring tasks
- completion is also derived in demo monthly compliance logic
- Monthly Control Sheet: each applicable obligation needs a valid payment date and
  an NTPN to count as complete. A row with no applicable obligations does not
  auto-complete. Billing Created tracks preparation separately; old Reported values
  remain stored and are not interpreted as billing evidence.
- For delay reviews, Monthly PATCH records first observed request, data
  receipt, positive calculation, billing creation and claim-sent times when those
  actions are saved. A missing historical timestamp is unknown, not late.
- Monthly Review belongs to the Tax PIC recorded on the period snapshot. A final
  submission is due when their last applicable client is complete. From the
  16th of the following month (Asia/Jakarta), unresolved items can require
  reasons before final completion. The 15th is an internal follow-up cutoff,
  not a statutory deadline for every tax. Data received after the cutoff, data
  not recorded as received, confirmed payable amounts not recorded as paid by
  the cutoff, and billing marked `Sent to Client` more than five calendar days
  after on-time data receipt are reviewed separately. Unobserved send dates
  are not treated as late sends.
- Review submissions and reasons are appended to a private section of the
  Monthly workspace payload using its version check. General workspace reads
  and writes do not expose or accept those records. No schema migration is
  required. `MONTHLY_REVIEW_START_PERIOD` optionally sets the rollout floor
  (default `2026-12`); earlier periods are not reopened by default.

## Required Future Business Rules

### Client master
- clients should archive rather than disappear when operational history matters
- client tax applicability drives recurring generation

### Recurring compliance
- separate statutory deadline vs internal deadline
- recurring generation must be deterministic and duplicate-safe
- next action should be explicit
- blockers should be visible

### Cases
- case types may have different workflows
- not all cases share the same lifecycle

### Review
- approvals and revision requests must be retained historically

### Audit
- important actions must be logged
- operational history should not silently disappear

### Authorization
- access must be server-side enforced

## Recommended Rule Ownership

Over time, important business rules should move toward:
- database constraints for integrity
- server/domain services for workflows and permissions
- UI only for presentation and user interaction

## High-Risk Rule Problems Today

- workflow/state logic duplicated in multiple places
- monthly compliance logic in demo does not match persisted recurring task model
- annual and case flows are demo-only, not authoritative
- no central deadline engine

## Recommended Priority Rules to Centralize First

1. client ownership and visibility rules
2. recurring generation rules
3. workflow transition rules
4. audit/event creation rules
5. deadline calculation rules
