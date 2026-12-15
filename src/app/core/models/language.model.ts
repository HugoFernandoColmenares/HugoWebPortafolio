/** Public site language. English is the source copy; Spanish mirrors it. */
export type Language = 'en' | 'es';

/** Used when a caller omits `language`. English is the source copy in this repo. */
export const DEFAULT_LANGUAGE: Language = 'en';
