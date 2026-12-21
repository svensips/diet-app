# Diet app

A phone web app that turns the ingredients you have, and the carbs, fat and protein you want, into meals you can cook step by step.

This version runs on example recipes. The connection to Claude, login and online saving come next.

## Run it

```sh
npm install
npm run dev            # start the app locally
npm test               # nutrition rules and example planner
npm run build          # type check and production build
npm run build:preview  # one self-contained HTML file in dist-preview/
```

## Where things are

| Path | Contents |
| --- | --- |
| `docs/spec.md` | What the app does, the nutrition rules and the architecture |
| `docs/decisions.md` | Why the main technical choices were made |
| `src/domain` | Types and nutrition rules, with no screen or network code |
| `src/services` | The `Planner` interface and the example planner behind it |
| `src/components` | The screens |
| `src/i18n.ts` | All English and Dutch app text |
