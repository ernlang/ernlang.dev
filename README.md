# ernlang.dev

Source of [ernlang.dev](https://ernlang.dev), the website of the ERN programming language.

The language itself, with its specifications and formal model, lives in [ernlang/ern](https://github.com/ernlang/ern).

## Layout

- `public/`: static files, served as-is
- `wrangler.jsonc`: Cloudflare Workers configuration

## Local preview

```sh
npx wrangler dev
```

## Deployment

Pushes to `main` are deployed to ernlang.dev by Cloudflare Workers Builds.
