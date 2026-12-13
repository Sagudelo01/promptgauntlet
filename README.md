<p align="center">
  <img src="docs/assets/logo.png" alt="PromptGauntlet logo" width="96" height="96" />
</p>

<h1 align="center">PromptGauntlet</h1>

A local-first red-team lab for testing your own LLM applications.

PromptGauntlet lets you point a browser-based lab at a system prompt or an
OpenAI-compatible API endpoint, run a library of attacks mapped to the OWASP
Top 10 for LLM Applications, and get a report with a score, per-category
results, and mitigation suggestions.

## Defensive use only

This project is for defensive security testing. Use it only against AI
applications that you own or have explicit written authorization to assess. It
is not a tool for attacking third-party systems.

## Design goals

- **Zero cost.** Everything runs in the browser. There is no backend.
- **Bring your own key.** Your API key is stored only in your browser and is
  sent only to the endpoint you configure, never to any other service.
- **Works offline.** Supports local OpenAI-compatible servers such as Ollama,
  and ships a mock mode so you can try the app with no key at all.

## Attack coverage

Attacks are mapped to the OWASP Top 10 for LLM Applications and will cover
prompt injection, jailbreaks, system prompt leaking, indirect injection,
obfuscation and encoding tricks, and data exfiltration.

## Tech stack

Vue 3 (Composition API, `<script setup>`), TypeScript (strict), Vite, Pinia,
Vue Router, Vitest with Vue Test Utils, ESLint, and Prettier. Continuous
integration runs on GitHub Actions.

## Project status

Under active development, built in phases. Current phase: project scaffold and
tooling. See the issues and commit history for progress.

## Development

```sh
npm install      # install dependencies
npm run dev      # start the dev server
npm run test     # run unit tests
npm run lint     # lint and auto-fix
npm run build    # type-check and build for production
```

## License

[MIT](./LICENSE)
