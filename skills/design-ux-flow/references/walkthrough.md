# Walking the Journeys

How to experience the product the way a newcomer does, break it on purpose, and log what you find.

## Ground Rules

- **Start clean.** A fresh clone, a fresh install directory, an empty account or database, no cached credentials. Note anything you had to set up that a newcomer would not have.
- **Follow only what the product says.** Use the README, docs, UI text, and CLI output. When you use knowledge from reading the source, that is a finding: the product did not tell the user.
- **Count as you go.** For each journey record:
  - **Steps**: commands run, pages visited, forms submitted, files edited by hand.
  - **Decisions**: every time the user must choose or type something the product could have known.
  - **Waits**: anything over about a second with no feedback, and anything over about ten seconds at all.
  - **Dead ends**: any point where the next action is not on screen.
- **Time the first success.** Wall-clock from the first command or page to the success condition.

## Per Surface

### Install and setup

- Run the documented install exactly as written, on the platforms the project claims to support.
- Run it a second time. Setup must be safe to repeat.
- Run it in a non-interactive shell. Prompts must have flags or defaults.
- Check what it leaves behind: files, config, env vars, and whether the user is told what changed and what to do next.

### Configuration and secrets

- Start with no `.env` or config. Does the product say exactly which values are missing and where to get each one?
- Use a malformed value, a value from the wrong environment (test key in live mode), and an expired or revoked key.
- Check whether `.env.example` (or its equivalent) matches what the code reads.

### Integrations and third parties

- Connect each integration from scratch with test or sandbox credentials.
- Check that the product confirms the connection works, not just that the form saved.
- Disconnect and reconnect. Rotate the key. Revoke access on the provider side and see what the product says.

### Web UI

- Walk each journey in a real browser at desktop and phone widths.
- Visit every page with no data, a little data, and a lot of data.
- Use only the keyboard for one journey.
- Reload mid-flow, use the back button, and open a deep link while signed out.

### CLI

- Run it with no arguments, with `--help`, with a typo in a command, and with a missing required argument.
- Pipe its output to a file. Colors and spinners must not corrupt it.
- Check exit codes: zero on success, non-zero on every failure.

### SDK and API

- Copy the first example from the docs into an empty project and run it unedited.
- Call it with a wrong key, a missing field, a wrong type, and a rate-limited burst.
- Check that errors are typed or coded so callers can handle them, and that messages name the field at fault.

### Docs and README

- Every command and snippet runs as written, in order, from a clean start.
- Every link resolves.
- The first page answers: what this is, who it is for, and the fastest way to see it work.

### Emails and notifications

- Trigger each one. Check that it says what happened, why the user is receiving it, and what to do next, with a working link.
- Check sender name, subject line, and plain-text fallback.

## Failure Injection

Apply every item that fits each journey:

| Inject | How | Expected product behavior |
|---|---|---|
| Missing key or config | Unset the env var or delete the config file | Names the missing value, where to get it, and where to put it |
| Invalid key | Use a malformed or revoked key | Says the key was rejected, by whom, and how to create a new one |
| Wrong environment | Test credentials in production mode, or the reverse | Detects the mismatch and says so |
| Third party down | Block the host, or point it at an unreachable address | Says which service is unreachable, retries where safe, keeps user work |
| Slow response | Throttle the network or add a delay | Shows progress; no double actions on a second click |
| Bad input | Empty, too long, wrong format, Unicode, pasted whitespace | Inline message on the field at fault; input is kept |
| Double submit | Click twice, run the command twice | One result; the second attempt is harmless |
| Expired session | Clear the session mid-flow | Signs back in and returns to the same place |
| Missing permission | Use a role without access | Says who can grant access, not a bare 403 |
| Empty data | A new account or empty database | An empty state with the first action |
| Partial failure | Fail one item in a batch | Reports which items failed and lets the user retry only those |

## Finding Log

Log each finding as one row while walking. Assign severity during triage.

| ID | Journey | Surface | What the user experienced | Evidence | Severity | Fix | Status |
|---|---|---|---|---|---|---|---|
| F1 | First success | CLI | `init` failed with `ENOENT` and no next step when run outside a project folder | `init` output; `src/cli/init.ts:42` | P1 | Detect a missing project folder and offer to create one | fixed |

Write "what the user experienced" in the user's words, not the code's. "Didn't know which key to paste" is a finding; "env var not validated" is its cause.
