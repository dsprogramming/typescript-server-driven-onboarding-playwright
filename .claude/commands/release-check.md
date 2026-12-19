---
description: Check that RouteReady web is ready to be tagged as a release and print the tag command without running it (usage — /release-check 0.0.2)
---

Check release readiness for version $ARGUMENTS.

1. Run `npm run verify`. Stop and report if it fails.
2. Run `npm run test:e2e`. Stop and report if any scenario fails; name the browsers it ran on.
3. Go through every item in the Release-readiness checklist of `docs/DEFINITION-OF-DONE.md`, with file or command evidence. Items that need a person's eyes are listed as manual, never marked as passed.
4. Confirm that the test counts, browser coverage, and statuses quoted in `README.md` and `docs/TESTING.md` match what steps 1 and 2 just printed. Update them if they drifted.
5. Confirm that `package.json`'s version and the top release entry of `CHANGELOG.md` both say $ARGUMENTS.
6. Confirm that the live demo URL, CI badge, Pages badge, and latest-report instructions in `README.md` are correct and reachable.
7. Review `git status --short` and `git diff --stat`; the tree must be clean or contain only the changes this check made.

Report `criterion | PASS/FAIL/MANUAL | evidence`.

When everything passes, print the commands for the person to run, and run none of them:

`git tag -a v$ARGUMENTS -m $'RouteReady for the web $ARGUMENTS'`

`git push origin v$ARGUMENTS`

Then say that pushing the tag starts CI and the Pages deployment, which reruns both suites and, only if they pass, publishes the GitHub release from the `$ARGUMENTS` section of `CHANGELOG.md` and the site at the Pages URL.

Never commit, tag, push, or dispatch a workflow.
