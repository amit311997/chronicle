/**
 * Link to the separate CAMPA TPM&E (Third Party Monitoring & Evaluation) portal.
 * Set <meta name="tpme-url" content="https://..."> in index.html for each deployment; defaults to the local dev server.
 */
export const TPME_URL: string =
  (typeof document !== 'undefined' && document.querySelector<HTMLMetaElement>('meta[name="tpme-url"]')?.content) ||
  // dev default: same host the app was opened on (works from a phone via the laptop's LAN IP)
  (typeof location !== 'undefined' ? `${location.protocol}//${location.hostname}:4200` : 'http://localhost:4200');