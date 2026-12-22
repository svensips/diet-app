# Diet app

A phone web app that turns the ingredients you have, and the carbs, fat and protein you want, into meals you can cook step by step.

The recipes are in the app and need no connection. With one, Claude reads ingredient photos and looks up unusual ingredients. Login and online saving come next.

## Run it

```sh
npm install
npm run dev            # start the app locally
npm test               # nutrition rules and every recipe
npm run build          # type check and production build
npm run build:preview  # one HTML file in dist-preview/, with the photo model beside it
```

## Two ways to use Claude

| | Inside Claude | On your own server |
| --- | --- | --- |
| Paid by | The Claude plan of whoever opens the page | API credit, billed per use |
| Built with | `npm run build:preview`, published as a Claude artifact | `npm run build`, hosted on Vercel |
| Saved meals | With the page, private per person | On the device for now |

For the first, publish `index.html` and the files in `photo-model/` together. Without them the app still works, and Claude reads every photo.

The first is in use now. The second is ready for a real iPhone app or for people without Claude.

## Connect your own server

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
| `src/services` | The `Planner` interface and the connection to our own server |
| `src/recipes` | The dishes, foods and seasonings, and the code that picks, scales and describes them |
| `api` | The server's addresses, one file each |
| `server` | Access check and requests to the Claude API |
| `src/photo` | The app's own photo model: running it, the foods it may name, and when Claude takes over |
| `public/photo-model` | The trained model |
| `src/planning` | Instructions for Claude for photos and lookups, shared by both ways |
| `src/artifact` | Claude and storage inside a Claude artifact |
| `src/components` | The screens |
| `src/i18n.ts` | All English and Dutch app text |
