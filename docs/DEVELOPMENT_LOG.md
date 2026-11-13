# MeetCite development log

How MeetCite came together, in order. The Git history starts on 13 October 2026, when the repository was created;
work before that date was done locally and arrived in the first commit as a working prototype. Milestones in the
history are marked with Git tags (see the table at the end).

## How it was built

MeetCite was designed and directed by Olayinka Williams Ajibola, and implemented with the help of an AI coding
assistant (Anthropic's Claude, through Claude Code). The project's requirements, design decisions, testing and
deployment choices were made by the developer; the assistant wrote much of the code under that direction. This is
stated in the group's declaration of originality and use of generative AI. From October 2026 each Group 8 member
owns a part of the system (see the task allocation) and their own changes appear as their own commits.

## Phase 1: specification and first prototype (before 13 October 2026)

* Started from the project specification: upload a meeting recording, get a speaker-labelled transcript, minutes,
  decisions and action items, with every AI-generated point traceable to the transcript.
* Built the first full-stack version: React + TypeScript web app, FastAPI backend, SQLite database with Alembic
  migrations, and a processing pipeline that runs in the background with live progress.
* Pipeline on local AI: FFmpeg preprocessing, faster-whisper transcription, pyannote speaker separation, alignment,
  and an Ollama language model writing minutes as validated JSON.
* The core research design: two configurations on the same transcript, C1 (plain summary) and C2 (every point cites
  transcript line IDs), plus an automatic second pass that labels each point supported, partly supported or not
  supported, and a human review rubric for the evaluation.
* Automated tests (pytest, Vitest, Playwright) from the start.

## Phase 2: real-world trial and speed (before 13 October 2026)

* Tried the pipeline on a long (88-minute) recording. Local processing on a laptop GPU was far too slow for a
  usable product, and long generations sometimes ran away; fixed with output caps, retries and caching so a retried
  job resumes instead of starting again.
* Added a cloud mode (AssemblyAI for speech and speakers, Claude for minutes and checks) selected by one setting.
  The same 88-minute recording then took about 3 minutes end to end.
* Moved recordings and the database out of the cloud-synced project folder to protect personal data.
* That trial recording is not used as research data; the evaluation uses the public AMI Meeting Corpus.

## Phase 3: product experience (before 13 October 2026)

* Landing page with an interactive preview, specifications, privacy information and FAQs; a consistent "sunset"
  visual style carried into the app.
* Mindy, an animated mascot that shows processing status and explains errors in plain language.
* A chime and browser notification when minutes are ready; a sign-up code so only invited people can create
  accounts; login rate limiting.
* A dashboard with statistics, a searchable library, and a shorter "AI-generated" label with a shortcut to
  flagged claims.

## Phase 4: following a meeting from start to finish (before 13 October 2026)

* Series memory: recurring meetings share open actions and a decision history, and changed decisions are flagged
  with both sources.
* Agenda check and follow-up: agenda items marked covered or not, a follow-up email draft, and calendar (.ics)
  reminders from spoken deadlines.
* Live captions and quick notes while recording, using short-lived tokens so the API key never reaches the browser.

## Phase 5: repository, rename and packaging (13 October 2026) · tags `v0.1-prototype`, `v0.2-meetcite`

* Created the public GitHub repository with continuous integration (lint, type checks, tests, build on every push).
* Renamed the product from MeetMind to MeetCite after finding another product with a similar name.
* Made sure the server package never includes group documents, recordings or keys.

## Phase 6: going live (20 October 2026) · tag `v1.0-live`

* Deployed to a VPS with Docker Compose and automatic HTTPS at https://meetcite.com.ng.
* Nightly database and upload backups with a tested restore.
* Credited all five Group 8 members and their roles on the site; rewrote the README.

## Phase 7: every screen and what needs attention (20 to 21 October 2026) · tags `v1.1-responsive`, `v1.2-attention`

* Shorter landing page on phones (swipeable card rows), dashboard and series pages that fit every width, and an
  automated screen-size test across 11 widths (320 to 1920 pixels).
* A "Needs your attention" panel ranking meetings by what needs doing: failed processing, overdue actions, changed
  decisions, unchecked claims, actions with no owner or due soon.

## Phase 8: ethics preparation (21 October 2026 onwards) · tag `v1.3-ethics-ready`

* Redesigned the user study so no participant is recorded: volunteers review one pre-processed AMI meeting with
  code-only test accounts. Consent form and protocol updated to match the ethics application.

## Lessons and decisions

* **Speed versus privacy:** cloud mode is fast but sends audio and text to third parties; local mode keeps everything
  on the server. Both are kept, and the study only sends public AMI data to the cloud.
* **Never guess:** speaker names, vague deadlines and unsupported claims are flagged or left blank rather than invented.
* **Test what users see:** browser tests caught real problems (a dashboard that overflowed on phones, misleading
  "done" hints in series memory) that unit tests missed.

## Repository maintenance: student IDs removed from history (13 November 2026)

A group document (`docs/MeetMind_Viva_Guides.pdf`) had been committed in the rename commit on 13 October 2026,
before the rule that keeps group documents out of the repository existed. It contained the five members' student
ID numbers. To protect that personal data, the file was removed from every commit with `git filter-branch`. Nothing
else changed: every commit keeps its original author, date, message and code (verified by comparing them before and
after). Because Git identifies commits by their content, commits from the rename onwards received new IDs, and the
tags were moved to the matching new commits; the table below shows the new IDs. A full backup of the repository as
it was before this change is kept privately by the group.

## Milestone tags

| Tag | Commit | Date | Milestone |
|---|---|---|---|
| `v0.1-prototype` | `cc4aaca` | 13 Oct 2026 | First commit: working prototype (phases 1 to 4) |
| `v0.2-meetcite` | `38b95de` | 13 Oct 2026 | Renamed to MeetCite |
| `v1.0-live` | `bed2b35` | 20 Oct 2026 | Live at meetcite.com.ng with nightly backups |
| `v1.1-responsive` | `ec742a1` | 21 Oct 2026 | Fits every screen, screen-size test |
| `v1.2-attention` | `9bc1d36` | 21 Oct 2026 | "Needs your attention" panel |
| `v1.3-ethics-ready` | `7ba24b3` | 21 Oct 2026 | Study design and documents match the ethics application |

## Next

Each member's work from here appears as their own commits: database and data protection (Kenneth), AI pipeline and
interface (Olayinka), transcription and evaluation (Pascal), media processing, testing and deployment (Emmanuel),
exports and usability (Chinonye).
