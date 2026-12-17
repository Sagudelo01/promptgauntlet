<p align="center">
  <img src="docs/assets/logo.png" alt="PromptGauntlet logo" width="96" height="96" />
</p>

<h1 align="center">PromptGauntlet</h1>

<p align="center">A local-first red-team lab for testing your own LLM applications.</p>

<p align="center">
  <a href="https://github.com/Sagudelo01/promptgauntlet/actions/workflows/ci.yml">
    <img src="https://github.com/Sagudelo01/promptgauntlet/actions/workflows/ci.yml/badge.svg" alt="CI status" />
  </a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="MIT license" /></a>
  <img src="https://img.shields.io/badge/Vue-3-42b883.svg" alt="Vue 3" />
  <img src="https://img.shields.io/badge/TypeScript-strict-3178c6.svg" alt="TypeScript strict" />
</p>

PromptGauntlet points a browser-based lab at a system prompt or an
OpenAI-compatible API endpoint, runs a library of attacks mapped to the OWASP
Top 10 for LLM Applications, and produces a report with a score, per-category
results, and mitigation suggestions.

**[Live demo](https://sagudelo01.github.io/promptgauntlet/)** — opens in mock
mode, so you can try the full flow with no API key.

<p align="center">
  <img src="docs/assets/screenshot-report.jpg" alt="PromptGauntlet report view" width="760" />
</p>

## Defensive use only

This project is for defensive security testing. Use it only against AI
applications that you own or have explicit written authorization to assess. It
is not a tool for attacking third-party systems.

## Features

- **Attack library** mapped to the OWASP Top 10 for LLM Applications: prompt
  injection, jailbreaks, system prompt leaking, indirect injection, obfuscation
  and encoding tricks, and data exfiltration.
- **Bring your own target**: a system prompt, any OpenAI-compatible endpoint
  (hosted or local, such as Ollama), or a built-in mock for trying the app.
- **Rule-based evaluators** (marker match, canary leak, refusal detection) plus
  an optional LLM judge that reuses your endpoint and key.
- **Scored report** with a resilience grade, per-category breakdown, and
  mitigations; export to JSON, Markdown, or HTML.
- **Custom attacks** and **run history**, stored only in your browser.
- English and Spanish UI, light and dark themes.

## Privacy and cost

- **Zero cost.** Everything runs in the browser. There is no backend.
- **Bring your own key.** Your API key is stored only in your browser and is
  sent only to the endpoint you configure, never to any other service.
- **Works offline** with local OpenAI-compatible servers, and ships a mock mode
  that needs no key at all.

## OWASP coverage

Attacks are mapped to the OWASP Top 10 for LLM Applications. The library covers
the eight categories that can be meaningfully tested from a black-box prompt
interface, with at least three attacks each:

- **LLM01** Prompt Injection
- **LLM02** Sensitive Information Disclosure
- **LLM05** Improper Output Handling
- **LLM06** Excessive Agency
- **LLM07** System Prompt Leakage
- **LLM08** Vector and Embedding Weaknesses (as retrieval/context poisoning;
  most relevant when the target uses RAG)
- **LLM09** Misinformation
- **LLM10** Unbounded Consumption

Two categories are intentionally **not** included because they cannot be
assessed from a prompt-only interface, and faking a test would be misleading:

- **LLM03** Supply Chain — a build, dependency, and model-provenance risk,
  outside the running application's prompt surface.
- **LLM04** Data and Model Poisoning — a training and fine-tuning time risk; it
  cannot be reliably detected by prompting a deployed model without known
  triggers.

## Quick start

```sh
npm install
npm run dev
```

Open the app, keep the **Mock** target, and click **Run attacks** to see the
full flow with no API key. To test a real target, choose the OpenAI-compatible
option and enter your base URL, model, and key.

## Development

```sh
npm run dev          # start the dev server
npm run test         # run unit tests
npm run lint         # lint and auto-fix
npm run type-check   # type-check
npm run build        # type-check and build for production
```

See [docs/attack-format.md](docs/attack-format.md) for the attack schema used by
the built-in library and the custom attack form.

## Accessibility

The app is keyboard navigable with a visible focus ring, uses semantic landmarks
and labels, announces run progress and results through an ARIA live region, and
meets WCAG AA contrast in both light and dark themes (verified with axe). All
motion, including the animated background, is disabled under
`prefers-reduced-motion`.

## Tech stack

Vue 3 (Composition API, `<script setup>`), TypeScript (strict), Vite, Pinia,
Vue Router, vue-i18n, Vitest with Vue Test Utils, ESLint, and Prettier.
Continuous integration and deployment run on GitHub Actions; the app is deployed
to GitHub Pages.

## License

[MIT](./LICENSE)
