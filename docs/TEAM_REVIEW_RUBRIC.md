# Team review preview rubric

Management > Team Review loads the editor inline on first use. The dashboard
keeps the editor mounted across tab switches to protect unsaved changes.
Only supervisors and partners can open Team Review or read and save versions
through /api/management/team-review. PIC Features lists this restriction and
does not allow delegating it. Use the closed cycle in **Kelola evaluasi** to
review personal summaries before release. Local file
mode uses the built-in original template and cannot write to Supabase.
The editor preview uses unsaved edits. The standalone preview is a baseline.

Migration 20261216061828 adds team_review_templates and seeds version 1.
Saves append a new snapshot with the authenticated editor ID and timestamp.
Concurrent saves against the same version conflict instead of overwriting.
Keep prior versions; roll back by disabling the editor, not dropping history.
Saving a template does not open a review or notify anyone. **Kelola evaluasi**
uses the saved template version at launch; later template edits do not change
an open cycle. Migration 20261216070000 adds the cycle and member tables and
the transactional lifecycle function. It sends nothing by itself.

## Pilot and release

1. Apply and verify the cycle migration before deploying the UI. Save a new
   questionnaire version if the latest still uses the old scoring direction.
2. In Management > Team Review > Kelola evaluasi, choose **Buat test pribadi**.
   Only the creator is invited. New tests include active staff with logins
   as rating subjects, excluding Partners (a Partner creator still sees their
   own self-review). Existing test rosters are unchanged. Submit from Notification Center
   or **Buka sebagai peserta test**, then return to Management to close it.
3. Open your name, enter strengths, development feedback and supervisor
   advice, then select **Simpan telaah** and **Rilis hasil**. Check the new
   private notification. Other staff on the test roster cannot submit or
   see the test. The test has no other reviewers, so peer scores
   remain blank. The standalone preview shows fictional peers for comparison.
4. Only use **Buka evaluasi untuk tim** after testing and notifying staff of
   the review's purpose and confidentiality. It invites active accounts with
   a login at launch. Closing stops all new submissions; release requires
   marking each personal summary reviewed. In-app notifications are separate
   from operating-system push alerts.

Staff can access only their own released summary and shared recognition.
Peer averages and reviewer-only comment groups require three observations.
Raw comments never appear in participant results. Recognition applies the
same minimum of three nominations and suppresses unresolved cutoff ties.
Existing test cycles are kept apart from live cycles. To disable a rollout,
remove the feature entry points and API rather than deleting review history.
Use **Hapus evaluasi** in an unpublished cycle to archive it. Migration
20261221025142 records who archived it and when, preserves submissions,
and blocks further use of the old link. Published cycles cannot be archived
through this action. Apply the migration before deploying the updated UI.

In the questionnaire editor, **Pertanyaan pimpinan & harapan** adds editable
criteria for Leaders and Supervisors, plus one required next-year expectation
per reviewer. Pick the evaluated role in the **Dinilai** column. Save a new
version before opening a cycle. Migration 20261221025145 captures participants'
roles when the roster is created. The expectations appear only in Management
after closing, with no author names, and only if at least three staff answered
(the private test can show the creator's own answer).

New template saves use a 1–10 scale, with 10 strongest and 6 meeting expectations.
Legacy template snapshots stay unchanged. The editor reverses legacy scoring
guidance once and labels new versions as higher-is-better. Scores across
different scales or directions should not be averaged together.
A 6 means meeting the expectations of the person's
role; do not interpret it as a negative result. Items outside the reviewer's
experience or the colleague's duties can be marked unobserved and are not scored.
Examples should identify the situation, action and impact without exposing
client data. Before a live cycle, agree on the expectations for each role and
confirm what staff have already been told about the review period.

## Basis for the draft

- [OPM: Developing Performance Standards](https://www.opm.gov/policy-data-oversight/performance-management/reference-materials/articles/developing-performance-standards/) is a professional design reference, not Indonesian law. Its observable quality and timeliness measures informed the evidence prompts and role-based anchors.
- [IAI: Kode Etik Akuntan Indonesia 2025](https://web.iaiglobal.or.id/Berita-IAI/detail/telah_terbit_kode_etik_akuntan_indonesia_2025) informed the professional care, confidentiality and integrity prompts. This draft is not an ethics compliance assessment or an investigation channel.
- [PP 36/2021 on wages, Article 11](https://jdih.kemnaker.go.id/peraturan/baca_digital/1724) addresses bonuses and the applicable employment agreement, company regulation or collective agreement. Check the firm's governing documents and current rules before setting or revising any bonus policy. Peer votes and observations are not a payout formula.
- [UU 27/2022 on Personal Data Protection](https://peraturan.bpk.go.id/Download/224884/UU_Nomor_27_Tahun_2022.pdf) addresses significant solely automated decisions (Article 10) and impact assessment for high-risk processing, including systematic evaluation or scoring (Article 34). Have the responsible HR/privacy reviewer confirm the purpose notice, access, retention and assessment requirements before collecting real data.

For review calibration, consider evidence such as checked deliverables,
documented review findings, agreed internal deadlines and escalations. Account
for role, workload complexity and dependencies before drawing conclusions.
Report peer coverage and keep recognition separate from private evaluations.
The local preview neither records real employee data nor decides bonuses.
