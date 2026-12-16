export type AppLanguage = 'pt' | 'en'

export function detectLanguage(): AppLanguage {
  return navigator.language.toLowerCase().startsWith('pt') ? 'pt' : 'en'
}
