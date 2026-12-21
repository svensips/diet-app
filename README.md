# Diet app

A phone web app that turns the ingredients you have, and the carbs, fat and protein you want, into meals you can cook step by step.

Without a connection it shows example recipes. With one, Claude writes the recipes and reads ingredient photos. Login and online saving come next.

## Run it

```sh
npm install
npm run dev            # start the app locally
npm test               # nutrition rules and example planner
npm run build          # type check and production build
npm run build:preview  # one self-contained HTML file in dist-preview/
```

## Connect Claude

1. Create an API key in the [Claude Console](https://platform.claude.com) and set a monthly spend limit there. This is billed separately from a Claude subscription.
2. Copy `.env.example` to `.env`, then fill in the key and an access code of at least 16 characters.
3. Run `npm run dev`, open Settings in the app and enter the access code.

To put the app online, import the repository in Vercel and add the same two values as environment variables. The server refuses every request until both are set.

## Where things are

| Path | Contents |
| --- | --- |
| `docs/spec.md` | What the app does, the nutrition rules and the architecture |
| `docs/decisions.md` | Why the main technical choices were made |
| `src/domain` | Types and nutrition rules, with no screen or network code |
| `src/services` | The `Planner` interface and the example planner behind it |
| `api` | The server's addresses, one file each |
| `server` | Access check, Claude requests and meal checks |
| `src/components` | The screens |
| `src/i18n.ts` | All English and Dutch app text |
