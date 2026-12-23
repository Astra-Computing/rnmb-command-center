# Instructions for coding agents

RNMB Command Center is a live static dashboard with a shared Supabase database.
It has no build step, no bundler and no dependencies. Do not add one without the owner's decision.

## Where code runs

Run each command in the `dev-env` container, never on the Windows host.

## Commands

| Purpose | Command |
|---|---|
| The gate: run it before each commit | `docker exec dev-env sh /workspace/projects/rnmb-command-center/tests/gate.sh` |
| Layout report | see "Tests" in `README.md` |

From Git Bash, put `MSYS_NO_PATHCONV=1` before `docker exec`.
The gate checks the syntax, then runs the unit tests and the browser smoke test on a port of its own.

## Rules for a change

- `app.js` needs every id in `index.html` when it loads. If you rename an id, change both files.
- `.vercelignore` is an allowlist. Add each new file that the page loads, or the live site answers 404.
- The browser code uses camelCase, and the database uses snake_case. Only the Supabase repository code converts.
- Nothing applies the SQL files in `supabase/` automatically. The owner runs them. Name the order in the pull request.
- Never test with a real quotebook. Use `tests/fixtures/parser/`.

## Release

- A push to `main` deploys the live site.
- Stop at an open pull request. The owner releases with a fast-forward of `main`, never with the merge button.
- Vercel accepts only one commit author. Use the same author as the latest commit on `main`, and add no co-author line.

## Definition of done

1. The gate passes.
2. A change that a user can see was checked in a browser.
3. The pull request names the commands that ran and their results.
