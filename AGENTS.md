# Working on the Question Bank

1. Before changing a workflow, read the [glossary](GLOSSARY.md) and the relevant [decision records](docs/adr/README.md). Verify the rule in the current code or data. If a change conflicts with a decision, say so rather than silently overriding it.
2. Use course-specific syllabus codes and distinguish real exam questions from generated exercises. Start with the [Practice engine](docs/practice-engine.md) or [Calculator Skills player contract](docs/calculator-skills/PLAYER-CONTRACT.md) instead of restating either.
3. Update a glossary term when its meaning is settled. Record a decision only when it is hard to undo, non-obvious, and involved a real trade-off. Keep unsettled ideas out of the glossary and accepted decisions.
4. Review the entry point a student actually uses, including one case that must not work (for example, no Scratchpad on a real exam question). Run `npm ci` and `npm run check` for code or data changes; also run `node scripts/build-practice.mjs --check` when changing Practice generators/catalogue. Report exactly what was verified and what was not.

5. Keep a review trail. Make an issue when a small fix needs tracking, or use a scoped PR before merging. In a PR, state what changed, why, what was tested through the student entry point, and what remains outside the change. Update the glossary for terms, the relevant contract for behavior, and an ADR only for a durable decision. Do not fork the shared Watch player for per-lesson edits.

6. For Explainers narration, start with the [lesson and voice tracker](https://github.com/RktRobinhood/Math-AA---Question-Bank/issues/157) and the [Explainers README](explainers/README.md). Record only queued cue IDs from the current lesson source, and keep narration changes separate from lesson visuals.

7. Keep at most five working branches on GitHub besides `main`. Before you push a new branch, run `git ls-remote --heads origin | grep -vc refs/heads/main`; if five are already there, finish, merge or close one first. Merged branches are deleted on merge, and [branch hygiene](.github/workflows/branch-hygiene.yml) runs nightly. It deletes branches whose work is on `main` and tags abandoned ones as `archive/<branch>` before deleting them. While more than five working branches exist, it keeps one `branch-hygiene` issue open.
