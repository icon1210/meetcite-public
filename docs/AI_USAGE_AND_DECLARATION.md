# AI usage and declaration

This document says plainly how generative AI was used to **build** MeetCite. Using AI inside the product (speech
recognition, minutes, the AI check) is a separate subject, covered in [TECHNICAL_ARCHITECTURE.md](TECHNICAL_ARCHITECTURE.md).

It is written for academic transparency (University of the West of Scotland, MSc IT, Group 8) and for anyone
assessing the repository. Last reviewed: 13 November 2026.

## 1. Summary

* **Tool:** Claude Code, Anthropic's AI coding assistant, running Claude models (Claude Opus 5.5).
* **Scale:** The large majority of MeetCite's source code, tests, configuration and documentation was **written by
  Claude Code**, working from the group's project specification and from instructions given by Olayinka Williams
  Ajibola (icon1210), who ran the sessions.
* **Human role:** Olayinka set the requirements and priorities, asked for features and changes, tried the
  software, reported problems, accepted or rejected results, chose and paid for the hosting, and made the deployment
  decisions. Section 3 has the details.
* **Who wrote the code:** No member of Group 8 should be described as having independently written code that
  Claude Code generated.
* **Other tools:** No other AI coding tool is known to have produced code in the main branch. A branch named
  `copilot/show-team-and-contributors` appeared on GitHub on 13 November 2026. It contains no commits beyond `main`,
  and nothing from it has been merged.

## 2. Evidence

| Evidence | What it shows | Where |
|---|---|---|
| Git commit trailers | 7 of the 12 commits on `main` carry `Co-Authored-By: Claude Opus 5.5` | `git log` (commits `bed2b35` to `7ba24b3`) |
| Commits without a trailer | The other 5 (`cc4aaca`, `38b95de`, `d44f8e7`, `9ca94bd`, `d7f333a`) were also prepared by Claude Code. From 12 November the owner chose to leave the trailer off and declare AI use in this document instead. | This document |
| Claude Code session record | Timestamped record of every instruction and change, 8 October to 13 November 2026 | Kept privately by the owner (not in the repository: it contains personal and group data). It can be shown to the supervisor on request. |
| First commit | 175 files and 26,539 lines in a single commit (13 Oct 2026). The code was generated over five days (8 to 13 October) before the repository existed. | `git show --stat cc4aaca` |
| README and development log | Both state the AI assistance | [README.md](../README.md), [DEVELOPMENT_LOG.md](DEVELOPMENT_LOG.md) |

## 3. Which activities involved AI, and who decided

| Activity | Done by Claude Code | Done or decided by people |
|---|---|---|
| Problem and research question | Helped refine wording | Group 8's project specification. Its authorship is not recorded in this repository. |
| Requirements | Turned the specification into features and checked coverage against it | Olayinka chose what to add, e.g. more detailed minutes than other tools, real speaker names, faster processing, a mascot, following a meeting series, a "needs attention" view |
| Technology choices | Proposed the stack (FastAPI, React, SQLite, faster-whisper, pyannote, AssemblyAI, Claude) and wrote it | Olayinka accepted the proposals, and asked for cloud mode when local processing was too slow |
| Architecture and code | Wrote the backend, frontend, AI pipeline, migrations and deployment files | Olayinka reviewed the behaviour (not line by line) and asked for changes |
| Interface and UI/UX | Built the pages, styles and animations | Olayinka directed the look: colours, imagery, the mascot's role, mobile fit, what wording to show or hide |
| Testing | Wrote and ran the automated tests (85 backend, 34 unit, 6 browser) and fixed failures | Olayinka tested by hand: uploads, a long real recording, live captions, phone layout |
| Debugging | Diagnosed and fixed errors | Olayinka reported the problems (slow transcription, login failure, colour contrast, layout overflow) |
| Deployment | Wrote the Docker and Caddy setup and the backup script, and configured the server over SSH | Olayinka bought the domain and VPS, added the SSH key, entered the API keys and sign-up code personally, and approved going live |
| Documentation | Drafted the README, PRD, viva guides, ethics answers and these documents | Olayinka asked for them and reviewed them. The group will review and submit them. |
| Team allocation | Drafted the task allocation | Olayinka chose the roles; Kenneth is Group Lead |

## 4. How AI output was reviewed and tested

* **Automated checks on every change.** On every push, GitHub Actions runs:
  * linting (ruff, ESLint);
  * type checks (mypy, TypeScript);
  * backend tests (pytest);
  * frontend unit tests (Vitest);
  * a production build.

  All CI runs on `main` have passed.
* **Browser tests:** Playwright tests drive the real app. A screen-size test checks every page at 11 widths from
  320 to 1920 pixels.
* **Manual use:** The owner used each feature in the browser and asked for changes until it behaved as intended.
* **What was not done:** No team member has yet carried out a line-by-line code review of the AI-generated code.
  The review was behavioural (does it work, does it look and read right). Section 6 sets out how this will change.

## 5. How AI-assisted work was changed or integrated

AI output was changed by further instruction, not by hand-editing. For example:
* the landing page colour scheme was changed after feedback;
* the privacy box and the model choice were removed from the upload page;
* the dashboard overflow on phones was fixed after the screen-size test found it;
* the user study was redesigned so that no participant is recorded.

## 6. Supervision and maintenance from November 2026

* Every member works on their own branch, from their own GitHub account, and merges through a reviewed pull
  request ([CONTRIBUTING.md](../CONTRIBUTING.md)).
* Each pull request states whether AI was used and for what. The reviewer checks the code and the tests, not just
  the result.
* Members should be able to explain any code in their area (database, pipeline, transcription, media, exports) at
  the viva, whoever or whatever first wrote it.
* [TEAM_CONTRIBUTIONS.md](TEAM_CONTRIBUTIONS.md) records only work that has been merged and can be checked.

## 7. Declaration

Group 8 declares that generative AI was used to write most of MeetCite's software, as described above, and that
this is stated in the University's declaration of originality and use of generative AI. Each member is responsible
for understanding, testing and maintaining the parts of the system assigned to them.
