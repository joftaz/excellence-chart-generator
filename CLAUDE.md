# Excellence Chart Generator

Public website "מדד בגרות הייטק" (Cities of Excellence / הסדנא לידע ציבורי). App repo in `~/apps/excellence-chart-generator`; no vault project.
Read first: `docs/architecture.md` (stack, decisions), `docs/roadmap.md` (phases and status), `docs/dev-guide.md` (commands, testing, gotchas), `docs/deploy.md` (Vercel/Supabase/Hasadna).

## How we work
- **Shared dev skills** (they never run by themselves, so use them): `/new-feature` (worktree in `./worktrees/<type>/<name>` + gitignored `plan.md`) → build → `/verify` → `/commit` → `/review-diff` → `/create-pr` → `/merge-pr`. Branch names `<type>/<short-kebab>`. Work only in the worktree. The skills are in `~/my-assistant/skills`.
- **Roadmap phases** (`docs/roadmap.md`) are bigger than a feature: plan (`docs/phase-N-plan.md`) → questions to Yoni (with a recommended default) → his OK → build → usability test + Figma reference test → his manual test. Do not start building before the answers.
- **UI work is not done until it is verified in a browser**: screenshots at 1680 px and 390 px, a *measured* comparison with the Figma frame (element positions + side-by-side crops, not "looks close"), and hover/keyboard states. Report what was and was not compared. Scripts and method: `docs/dev-guide.md`.
- **Figma design always beats WCAG AA.** Build to AA where it does not change the design; log every deviation in `docs/a11y-exceptions.md`.
- **`main` deploys**: every push to GitHub `main` auto-deploys to https://excellence-chart-generator.vercel.app (staging for the designer; public, noindex). Work on branches and PRs; never push to `main` unless asked.
- **Secrets**: never print or commit them. The DB URL lives in Vercel (sensitive) and in `~/.config/secrets/excellence-db.env` / `.env.local` (gitignored); reading them may be blocked for you; if so, ask Yoni rather than working around it.
- **Yoni works from his phone**: short replies, result first, one clear question with a recommended default. UI text is Hebrew/RTL; code and docs are English.

## Commands
`npm run lint`, `npm run typecheck`, `npm test` (vitest), `npm run build`. Details and database commands in `docs/dev-guide.md`.
