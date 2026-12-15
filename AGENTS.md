# Design Master repository workflow

For maintenance requested by the repository owner in `landie3310-bot/Design-master`, commit completed changes directly to `main` and push them automatically unless the owner specifies another workflow. Do not open a pull request by default.

- Check the current head of `main` and review the diff. Include only changes for the requested task.
- Follow the quality and validation guidance in [CONTRIBUTING.md](CONTRIBUTING.md). Run applicable tests and check the resulting GitHub Actions run. Report any checks you could not run.
- Use a normal fast-forward update. If the branch advances, reconcile the new changes and recheck before pushing. Never force-push over someone else's work.
- Report the commit link and validation outcome. Publish releases only when requested.

This workflow applies to maintenance of this repository. It does not apply to projects that install Design Master as a design skill.
