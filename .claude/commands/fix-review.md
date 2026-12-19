---
description: Implement RouteReady web review follow-up tasks (usage — /fix-review R1 for one, /fix-review for the next open one, /fix-review all to work through a whole severity group)
---

Implement review follow-up work: $ARGUMENTS.

## Selecting the work

Read [docs/REVIEW-TODO.md](../../docs/REVIEW-TODO.md) and interpret `$ARGUMENTS`:

- a task ID such as `R1` — implement that one task;
- empty — implement the first task whose status is `Open`, preferring `Blocker` severity over `Serious` over `Minor`;
- `all` — implement every open task in the highest remaining severity group, in table order, one at a time;
- a severity name such as `minor` — implement every open task in that group instead of the highest remaining one.

Report the selected IDs before editing anything. If a named task is already `Done`, say so and stop rather than redoing it.

## Implementing one task

Repeat these steps for each selected task, finishing one completely before starting the next.

1. Confirm the finding still exists in the current code. The backlog records a review from a point in time; if the problem is gone, mark the task `Done` with a note and move on.
2. Read the recorded decisions in `docs/PLAN.md` that touch the task before choosing an approach.
3. Load the relevant skill before writing:
   - `architecture-rules` for TypeScript types, ownership, or imports;
   - `typescript-testing-style` for unit tests;
   - `playwright-testing` for `tests/e2e`, test identifiers, or configuration fixtures;
   - `ci-delivery` for workflows, the Pages build, reports, or delivery.
4. Implement the smallest complete change that satisfies every acceptance criterion. Do not fold in neighboring tasks; a second finding noticed on the way belongs in the backlog, not in this diff.
5. Run the task's own verification command while editing, then `npm run verify` before treating it as complete. Run `npm run test:e2e` after a change to a screen, an identifier, the coordinator, a fixture, or history behavior.
6. Synchronize any decision, assumption, deferred item, architecture contract, configuration contract, or test count the change touched.
7. Set the task status to `Done` in the `docs/REVIEW-TODO.md` table.

## Stopping rules for a group run

A group run continues on its own, but stops and reports instead of guessing when:

- a task requires a product decision rather than an implementation — present the options and wait;
- `npm run verify` fails and the cause is not obviously part of the current task;
- the change needed turns out to be materially larger than the acceptance criteria describe, which means the finding was misjudged and should be re-scoped in the backlog first.

Never start a task while the previous one is unverified.

## Finishing

1. Never run `git commit` or `git push`.
2. Print one ready-to-paste command covering the tasks just completed:

   `git add -A && git commit -m $'<concise imperative subject>\n\n<one sentence per task, each on its own line>'`

   Use a single `-m` with an ANSI-C quoted string so the whole message is visible in the command. Do not use a heredoc and do not write the message to a file.
3. Do not add `Co-Authored-By` or any AI-attribution footer.
4. End with which tasks are now `Done`, how each was verified, and the next open task ID so the following run has an obvious starting point.
