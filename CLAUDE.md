# Hermes CRM: instructions for Claude Code

Start here every session:

@AGENTS.md
@docs/HANDOFF.md

The short version:
- Match the Figma file (key `7gVV6Qe5dbzJJ7y6zjAw0T`) and `docs/design/design.md` exactly. Add nothing that isn't in the design.
- Light/dark switching lives only in Settings → Appearance.
- Every button must do something.
- Work on a branch and open a PR to `main`. The owner reviews and merges.
- Before a PR, run `npm run lint`, `npx tsc --noEmit` and `npm run build`.
- Explain what you're doing in plain words. The owner is learning.
