# Contributing to MeetCite

How Group 8 works on MeetCite so that every change is reviewed, tested and **credited to the person who made it**.

## Ground rules

1. **Use your own GitHub account** and your own computer's Git name and email. Never commit for someone else, and
   never ask someone to commit for you.
2. **Never push straight to `main`.** Work on a branch and open a pull request (PR).
3. **One topic per PR.** Small PRs are reviewed faster.
4. **Say if you used AI.** Every PR has an "AI assistance" box in its description. Using AI is allowed; hiding it is
   not. You must understand and be able to explain everything you submit.
5. **Never commit secrets or personal data:** no `.env` files, API keys, recordings, databases, or documents
   containing student IDs. `.gitignore` blocks most of these, but check `git status` before committing.

## One-time setup

```bash
git clone https://github.com/icon1210/meetcite.git
cd meetcite
git config user.name "Your Full Name"
git config user.email "your-github-noreply-address@users.noreply.github.com"
```

Then follow "Running it locally" in the [README](README.md).

## Everyday workflow

```bash
git switch main
git pull                                   # start from the latest main
git switch -c feature/kenneth-account-deletion
# ... make your changes ...
git add -p                                 # review each change before staging it
git commit -m "Add account deletion endpoint and confirmation dialog"
git push -u origin feature/kenneth-account-deletion
```

Then open the pull request on GitHub, fill in the template, and ask a teammate to review it.

### Branch names

`<type>/<your-name>-<short-topic>`

| Type | Use for | Example |
|---|---|---|
| `feature/` | New behaviour | `feature/chinonye-uws-minutes-export` |
| `fix/` | Bug fixes | `fix/emmanuel-mov-upload-rejected` |
| `docs/` | Documentation only | `docs/pascal-evaluation-method` |
| `test/` | Tests only | `test/emmanuel-export-e2e` |
| `research/` | Evaluation scripts and results | `research/pascal-ami-wer-results` |

### Commit messages

Write the first line in the imperative mood, under about 72 characters, saying what the change does. Add a blank line
and more detail if needed.

Good:
```
Add MOV and MKV to accepted upload types
Fix overdue actions not showing on the dashboard
Record AMI word error rate for faster-whisper large-v3-turbo
```
Not good: `update`, `fix stuff`, `final version 2`.

## Pull requests

* Fill in every section of the template: what changed, why, how it was tested, screenshots for UI changes, and AI
  assistance.
* Link the issue if there is one ("Closes #12").
* CI must pass before merging: lint, type checks, tests and build.
* At least **one other member** must approve. The author merges after approval, using "Squash and merge" so each PR
  becomes one commit on `main`.

## Code review

As a reviewer:
* Pull the branch and run it if it changes behaviour.
* Check that you understand the code. If you don't, ask; the author must be able to explain it.
* Check that tests cover the change and that no secrets or personal data are included.
* Comment kindly and specifically, e.g. "This deletes the file before the database row; if the delete fails we lose
  the file. Can we swap the order?"
* Choose **Approve**, **Request changes** or **Comment**.

## Testing

Run these before opening a PR:

```bash
cd backend && ruff check app tests && mypy app && pytest -q
```

```bash
cd frontend && npm run lint && npm run typecheck && npm test && npm run build
```

```bash
cd frontend && npx playwright test
```

The browser tests need the local API on port 8000 stopped first.

Add or update tests for every change in behaviour.

## Documentation

* Update the README, [docs/TECHNICAL_ARCHITECTURE.md](docs/TECHNICAL_ARCHITECTURE.md) or
  [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) if your change affects them.
* Add your merged PR to [CONTRIBUTORS.md](CONTRIBUTORS.md) and
  [docs/TEAM_CONTRIBUTIONS.md](docs/TEAM_CONTRIBUTIONS.md) in the same PR or straight after.

## Releases

1. Agree in the group that `main` is ready and CI is green.
2. Add a section to [docs/VERSION_HISTORY.md](docs/VERSION_HISTORY.md) listing each PR, its author and the test
   results.
3. Tag the release and push the tag:

   ```bash
   git tag -a v0.7.0 -m "First team pull requests"
   ```

   ```bash
   git push origin v0.7.0
   ```

4. Create a GitHub Release from the tag, with the version history section as its notes.
5. Deploy: on the server, run the update command in [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md). Only the deployment
   owner or the repository owner does this.
