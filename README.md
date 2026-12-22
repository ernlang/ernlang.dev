# ernlang.dev

Source of [ernlang.dev](https://ernlang.dev), the website of the ERN programming language.

The language itself, with its specifications and formal model, lives in [ernlang/ern](https://github.com/ernlang/ern).

## Development

```sh
npm install
npm run dev
npm test
```

## Publishing a specification

The site renders the specifications of `ernlang/ern` at the commit named in `src/specs.json`. To publish a new edition, change `commit` there, and `file` if the file was renamed. The version, date and status are read from the document itself.

## Deployment

Pushes to `main` are deployed to ernlang.dev by Cloudflare Workers Builds. `wrangler deploy` runs the build itself, as set in `wrangler.jsonc`.
