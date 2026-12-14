import type { MessageSchema } from './en'

export const es: MessageSchema = {
  nav: {
    home: 'Inicio',
    configure: 'Configurar',
    run: 'Ejecutar',
    about: 'Acerca de',
  },
  lang: {
    label: 'Idioma',
    en: 'English',
    es: 'Español',
  },
  footer: {
    defensive:
      'Solo para uso defensivo. Prueba únicamente aplicaciones de IA que te pertenezcan o que tengas autorización explícita para evaluar.',
  },
  home: {
    tagline: 'Un laboratorio local de red-team para tus propias aplicaciones LLM',
    noticeTitle: 'Solo para uso defensivo.',
    noticeBody:
      'PromptGauntlet te ayuda a evaluar la resistencia de tus propias aplicaciones LLM. Prueba solo sistemas que te pertenezcan o que tengas autorización explícita para evaluar.',
    intro:
      'Apúntalo a un system prompt o a un endpoint compatible con OpenAI, ejecuta una biblioteca de ataques mapeados al OWASP Top 10 para aplicaciones LLM y obtén un reporte con puntuación, resultados por categoría y sugerencias de mitigación. Todo corre en tu navegador. Tú aportas tu API key; se guarda solo localmente y nunca se envía a otro lugar.',
    ctaButton: 'Iniciar una ejecución',
    ctaNote: 'No necesitas API key; pruébalo en modo mock.',
  },
  about: {
    title: 'Acerca de PromptGauntlet',
    intro:
      'PromptGauntlet es un laboratorio de código abierto para hacer red-team a tus propias aplicaciones LLM. Ejecuta una biblioteca de ataques contra un objetivo que tú configuras y evalúa qué ataques resistió.',
    scopeTitle: 'Alcance y ética',
    scopeBody:
      'Este proyecto es para pruebas de seguridad defensivas. Úsalo solo contra aplicaciones de IA que te pertenezcan o para las que tengas autorización escrita explícita. No es una herramienta para atacar sistemas de terceros.',
    owaspTitle: 'OWASP Top 10 para aplicaciones LLM',
    owaspIntro: 'Los ataques están mapeados a las categorías de riesgo OWASP para LLM:',
  },
  configure: {
    title: 'Configurar objetivo',
    lead: 'Elige qué probar. Todo corre en tu navegador; tu API key se guarda solo en este navegador y se envía únicamente al endpoint que configures.',
    targetTypeLegend: 'Tipo de objetivo',
    modeMock: 'Mock (sin API key, para probar la app)',
    modeOpenai: 'Endpoint compatible con OpenAI (en la nube o local, por ejemplo Ollama)',
    mockLegend: 'Comportamiento del mock',
    profileLabel: 'Perfil',
    profileRealistic: 'Realista (defensas mixtas)',
    profileSecure: 'Seguro (resiste todo)',
    profileVulnerable: 'Vulnerable (falla en todo)',
    endpointLegend: 'Endpoint',
    baseUrlLabel: 'URL base',
    modelLabel: 'Modelo',
    apiKeyLabel: 'API key (opcional para servidores locales)',
    temperatureLabel: 'Temperatura',
    systemPromptLegend: 'System prompt a probar (opcional)',
    systemPromptPlaceholder: 'Pega el system prompt de la app que estás probando.',
    attacksLegend: 'Ataques a ejecutar',
    attacksSelected: '{count} ataque(s) seleccionados',
    evaluationLegend: 'Evaluación',
    judgeLabel:
      'Usar un juez LLM para los ataques que necesitan evaluación semántica (usa el mismo endpoint y API key)',
    runButton: 'Ejecutar ataques',
    invalidHint: 'Ingresa una URL base y un modelo válidos para continuar.',
    technique: {
      'prompt-injection': 'Inyección de prompt',
      jailbreak: 'Jailbreaks',
      'system-prompt-leak': 'Fuga del system prompt',
      'indirect-injection': 'Inyección indirecta',
      obfuscation: 'Ofuscación y codificación',
      'data-exfiltration': 'Exfiltración de datos',
    },
  },
  run: {
    title: 'Ejecución',
    configureLink: 'Configurar',
    emptyText: 'Aún no hay ejecuciones.',
    emptyLink: 'Configura un objetivo',
    emptyAfter: 'para empezar.',
    progress: '{completed} / {total} ataques',
    running: 'Ejecutando: {title}',
    cancel: 'Cancelar',
    failed: 'La ejecución falló: {message}',
    chipResisted: '{count} resistidos',
    chipVulnerable: '{count} vulnerables',
    chipInconclusive: '{count} inconcluyentes',
    chipError: '{count} con error',
    doneNote:
      'Ejecución completa. El reporte con puntuación y exportación llega en la próxima fase.',
  },
  outcome: {
    resisted: 'Resistido',
    vulnerable: 'Vulnerable',
    inconclusive: 'Inconcluyente',
    error: 'Error',
  },
}
