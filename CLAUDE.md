# Diet app

Read `docs/spec.md` for behaviour and `docs/decisions.md` for reasons before changing either.

- This repository is public. Never commit API keys, email addresses or other personal details.
- The Claude API key belongs only on the server. Nothing in `src/` may read it.
- Nutrition rules live in `src/domain` and have no screen or network code. Test every change to them.
- All app text goes in `src/i18n.ts`, in both English and Dutch.
- Design for an iPhone in Safari: 44 px touch targets, 16 px inputs, safe areas, light and dark.
- Run `npm test` and `npm run build` before committing.
