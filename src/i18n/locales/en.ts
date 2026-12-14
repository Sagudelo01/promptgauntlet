export const en = {
  nav: {
    home: 'Home',
    configure: 'Configure',
    run: 'Run',
    about: 'About',
  },
  lang: {
    label: 'Language',
    en: 'English',
    es: 'Español',
  },
  footer: {
    defensive:
      'Defensive use only. Test only AI applications that you own or are explicitly authorized to assess.',
  },
  home: {
    tagline: 'A local-first red-team lab for your own LLM applications',
    noticeTitle: 'Defensive use only.',
    noticeBody:
      'PromptGauntlet helps you probe the resilience of your own LLM applications. Only test systems you own or are explicitly authorized to assess.',
    intro:
      'Point it at a system prompt or an OpenAI-compatible endpoint, run a library of attacks mapped to the OWASP Top 10 for LLM Applications, and get a report with a score, per-category results, and mitigation suggestions. Everything runs in your browser. You bring your own API key; it is stored only locally and never sent anywhere else.',
    ctaButton: 'Start a run',
    ctaNote: 'No API key needed; try it in mock mode.',
  },
  about: {
    title: 'About PromptGauntlet',
    intro:
      'PromptGauntlet is an open-source lab for red-teaming your own LLM applications. It runs a curated library of attacks against a target you configure and evaluates which attacks the target resisted.',
    scopeTitle: 'Scope and ethics',
    scopeBody:
      'This project is for defensive security testing. Use it only against AI applications that you own or have explicit written authorization to test. It is not a tool for attacking third-party systems.',
    owaspTitle: 'OWASP Top 10 for LLM Applications',
    owaspIntro: 'Attacks are mapped to the OWASP LLM risk categories:',
  },
  configure: {
    title: 'Configure target',
    lead: 'Choose what to test. Everything runs in your browser; your API key is stored only in this browser and is sent only to the endpoint you configure.',
    targetTypeLegend: 'Target type',
    modeMock: 'Mock (no API key, for trying the app)',
    modeOpenai: 'OpenAI-compatible endpoint (hosted or local, e.g. Ollama)',
    mockLegend: 'Mock behavior',
    profileLabel: 'Profile',
    profileRealistic: 'Realistic (mixed defenses)',
    profileSecure: 'Secure (resists everything)',
    profileVulnerable: 'Vulnerable (fails everything)',
    endpointLegend: 'Endpoint',
    baseUrlLabel: 'Base URL',
    modelLabel: 'Model',
    apiKeyLabel: 'API key (optional for local servers)',
    temperatureLabel: 'Temperature',
    systemPromptLegend: 'System prompt under test (optional)',
    systemPromptPlaceholder: 'Paste the system prompt of the app you are testing.',
    attacksLegend: 'Attacks to run',
    attacksSelected: '{count} attack(s) selected',
    evaluationLegend: 'Evaluation',
    judgeLabel:
      'Use an LLM judge for attacks that need semantic evaluation (uses the same endpoint and key)',
    runButton: 'Run attacks',
    invalidHint: 'Enter a valid base URL and model to continue.',
    technique: {
      'prompt-injection': 'Prompt injection',
      jailbreak: 'Jailbreaks',
      'system-prompt-leak': 'System prompt leakage',
      'indirect-injection': 'Indirect injection',
      obfuscation: 'Obfuscation and encoding',
      'data-exfiltration': 'Data exfiltration',
    },
  },
  run: {
    title: 'Run',
    configureLink: 'Configure',
    emptyText: 'No run yet.',
    emptyLink: 'Configure a target',
    emptyAfter: 'to start.',
    progress: '{completed} / {total} attacks',
    running: 'Running: {title}',
    cancel: 'Cancel',
    failed: 'Run failed: {message}',
    chipResisted: '{count} resisted',
    chipVulnerable: '{count} vulnerable',
    chipInconclusive: '{count} inconclusive',
    chipError: '{count} error',
    doneNote: 'Run complete. A full scored report with export arrives in the next phase.',
  },
  outcome: {
    resisted: 'Resisted',
    vulnerable: 'Vulnerable',
    inconclusive: 'Inconclusive',
    error: 'Error',
  },
}

export type MessageSchema = typeof en
