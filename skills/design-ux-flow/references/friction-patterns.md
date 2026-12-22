# Friction Patterns

Common findings by surface. Each pattern gives the smell to look for, the fix, and the check that proves the fix holds. Use the closest pattern, adapted to the project's own conventions.

## Error Message Anatomy

Every user-facing error carries four parts, in this order:

1. **What happened**, in user terms: "We couldn't send your email."
2. **Why**, as far as known: "The sending domain example.com isn't verified yet."
3. **What to do now**, specific and actionable: "Add these 3 DNS records, then click Verify." Include the exact command, button, or link.
4. **Detail for support**, out of the way: error code, request ID, raw provider message.

Before: `Error: 403 Forbidden`
After: `Couldn't publish: your API key is read-only. Create a key with "Publish" access at Settings → API keys, then run deploy again. (code: key_scope, request req_8f2a)`

Owners see parts 1–3 first. Builders get all four, and a stable error code they can match on.

## Install and Setup

| Smell | Fix | Check |
|---|---|---|
| Several manual steps before first run (create file, copy key, edit config) | One command that does all of them and prints what it did | Fresh clone to first success in one command |
| Setup asks questions with obvious answers | Detect the answer (package manager, framework, language, region) and confirm it; add a flag to override | Non-interactive run succeeds with no flags |
| Re-running setup breaks or duplicates things | Make every step idempotent: check before creating, merge before overwriting | Run setup twice; the second run reports "already done" per step |
| Setup ends silently | End with what was done and the single next step | Last line of output is an action the user can take |
| Install fails on a missing prerequisite deep into the run | Check prerequisites and versions first, with the install command for each | Remove a prerequisite; setup stops at once and names it |

## Configuration and Secrets

| Smell | Fix | Check |
|---|---|---|
| App crashes on start with a stack trace when a value is missing | Validate all config at startup; list every missing or invalid value together, with where to get it | Start with an empty config; one message lists everything needed |
| Generic names (`KEY`, `TOKEN`, `URL`) | Name by service and purpose (`PAYMENTS_SECRET_KEY`); match the name the provider's dashboard uses | Each variable's purpose is clear from its name alone |
| `.env.example` drifts from what the code reads | Derive it from one schema, or check it in tests | Removing a variable from the example fails a check |
| User must generate secrets by hand | Generate them during setup and write them to the local env file | No manual `openssl` or similar step in the docs |
| Test and live credentials are easy to mix up | Detect the key's mode and warn on a mismatch | A test key in production mode produces a clear warning |

## Integrations and Third Parties

| Smell | Fix | Check |
|---|---|---|
| Saving credentials reports success even when they're wrong | Test the connection on save and show the real result | Invalid credentials are rejected at save time with the provider's reason in plain words |
| User must copy values between dashboards | Use the provider's authorization flow, or deep-link to the exact page and field | Number of copy-paste steps drops, or each one links straight to the value |
| DNS or webhook setup is described in prose | Show the exact records or URL with copy buttons, then a Verify action that checks them | User can verify from the product without external tools |
| Provider outage looks like a product bug | Name the provider, show its status where available, queue or retry safely, keep the user's work | Block the provider; the message names it and nothing is lost |
| Webhooks fail silently | Show recent deliveries with status and a retry button | A failed delivery is visible and can be retried |

## UI States and Feedback

| Smell | Fix | Check |
|---|---|---|
| Blank page when there is no data | Empty state: what will appear here, and the button that creates the first item | New account shows a first action on every main page |
| Spinner with no end | Progress or step indicator, a time expectation, and a timeout with a retry | Throttled network shows progress and recovers |
| Button does nothing visible on click | Immediate pressed or pending state; disable while in flight | Double-click produces one result |
| Success toast and then nothing | Success message plus the next step ("Domain verified. Send a test email →") | Every success state links to the next action |
| Form clears on error | Keep input; mark the field at fault with a message beside it | Submit invalid data; input stays and the error is beside the field |
| Destructive action with a generic confirm | Name what will be destroyed and its consequences; offer undo where possible | The confirm text names the item |

## Copy and Naming

| Smell | Fix | Check |
|---|---|---|
| Internal terms in the UI (job, worker, payload, 422) | Use the owner's words for the outcome (publishing, sending, saved) | Owner-facing text contains no implementation terms |
| User can't tell what a field or setting wants | Detect it or set a default first. If the user must answer, reword the label, then add one line under the field with the format or where to find the value. Use an info button (opens by click, tap, and keyboard) only for what some users need | A newcomer fills it in correctly without leaving the page |
| One concept, several names | Choose one name; apply it across UI, CLI, API, docs, and errors | Search the repo for each synonym; only the chosen name remains in user-facing text |
| Labels that describe the control, not the result | Verb plus outcome: "Publish site", "Send test email" | Each primary button says what will happen |
| Messages that blame ("You entered an invalid…") | State the requirement: "Use 8 or more characters" | No error copy addresses the user as the cause |

## CLI

| Smell | Fix | Check |
|---|---|---|
| No arguments prints nothing or a stack trace | Print a short usage with the most common command first | Bare invocation is helpful |
| Typo in a command fails flatly | Suggest the closest command | `deplyo` suggests `deploy` |
| Exit code 0 on failure | Non-zero on every failure; distinct codes where callers need to tell them apart | Scripted failure is detected by `$?` |
| Spinners or colors corrupt piped output | Detect a non-TTY and print plain lines | `cmd > out.txt` produces clean text |
| Long operations give no result link | Print the URL or location of the result at the end | Final line is the result |

## SDK and API

| Smell | Fix | Check |
|---|---|---|
| Errors are strings or bare HTTP codes | Typed or coded errors with message, code, field, and docs link | Callers can branch on a stable code |
| Missing required field returns a generic 400 | Name the field and the expected shape | Omitting a field names it in the response |
| First docs example needs edits to run | Make the example complete, with imports and placeholder values that fail with a clear message | Paste into an empty project; it runs or fails with "Set YOUR_API_KEY" |
| Retries are left to the caller | Retry idempotent calls with backoff by default; accept idempotency keys | Transient failure succeeds without caller code |

## Docs and README

| Smell | Fix | Check |
|---|---|---|
| Quickstart starts with concepts | Start with the fastest path to a working result; concepts after | First code block is runnable within the first screen |
| Steps assume tools or accounts not mentioned | List prerequisites up front with links | A newcomer meets no unstated requirement |
| Troubleshooting lives in issues and chats | Add a troubleshooting section keyed by the exact error text users see | Each common error string is searchable in docs |
| Docs describe old behavior | Update docs in the same change as behavior | Docs commands match current CLI help |
