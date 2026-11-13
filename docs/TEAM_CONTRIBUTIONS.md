# Team contributions

Each member's area, and the **merged, checkable** work in it. Assigned work is **not** marked complete until there is
evidence for it: a merged pull request, a commit, or a file in the repository.

Last updated: 13 November 2026. Update this file in the same pull request as the work.

| Team member | Responsibility | Completed work | Evidence |
|---|---|---|---|
| Olayinka Williams Ajibola (icon1210) | AI pipeline, interface and UI/UX, architecture, product direction | Directed the build of the whole prototype (made with Claude Code); deployment and hosting; documentation | 12 commits `cc4aaca`…`d7f333a`; tags `v0.1-prototype`…`v1.3-ethics-ready`; [AI declaration](AI_USAGE_AND_DECLARATION.md) |
| Oguanya Kenneth Ifeanyi (oguanyak) | Group lead; database, accounts, data protection | None merged yet | Repository invitation pending (sent 12 Nov 2026) |
| Iloanugo Onyeka Pascal (Pasilo01) | Transcription, speakers, C1 vs C2 evaluation | None merged yet | — |
| Emmanuel Chieji (username to be confirmed) | Media processing, testing, security, deployment | None merged yet | Not yet invited |
| Chinonye Linda Nwanya (lillyv01) | Exports, follow-up tools, usability, user study | None merged yet | — |

## Areas of the code for each member

These are starting points for each member's first pull requests.

| Member | Main folders and files | Good first contributions |
|---|---|---|
| Kenneth | `backend/app/models.py`, `alembic/`, `security.py`, `routers/auth.py`, `deploy/cloud/meetcite-backup.sh` | In-app account deletion; a data retention setting; a review of the backup and restore steps |
| Olayinka | `backend/app/pipeline/summarize_llm.py`, `verify.py`, `continuity.py`, `frontend/src/` | Prompt versioning for C1 and C2; accessibility fixes |
| Pascal | `pipeline/transcribe.py`, `diarize.py`, `align.py`, `names.py`, `research/` | Run the AMI word error rate and speaker-error scripts and commit the results |
| Emmanuel | `pipeline/preprocess.py`, `backend/tests/`, `frontend/e2e/`, `docker-compose.cloud.yml`, `.github/workflows/` | MOV and MKV upload support; an uptime check; a load test |
| Chinonye | `backend/app/export.py`, follow-up and calendar code, `research/user_study/` | Supervisor-meeting export in the UWS template; the user study materials after ethics approval |

## Work outside Git

Report chapters, the ethics application, supervisor meetings and study sessions are recorded in the group's
project documentation, not here.
