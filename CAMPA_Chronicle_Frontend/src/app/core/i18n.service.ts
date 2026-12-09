import { Injectable, computed, signal } from '@angular/core';
// English is bundled so labels never show raw keys (first paint, offline, or if a file fails to load).
import EN from '../../../public/i18n/en.json';

export interface UiLanguage {
  code: string;
  name: string;
  native: string;
}

/** UI languages. Translations are local files in public/i18n/<code>.json (no machine translation at runtime). */
export const UI_LANGUAGES: UiLanguage[] = [
  { code: 'en', name: 'English', native: 'English' },
  { code: 'hi', name: 'Hindi', native: 'हिन्दी' },
  { code: 'bn', name: 'Bengali', native: 'বাংলা' },
  { code: 'mr', name: 'Marathi', native: 'मराठी' },
  { code: 'gu', name: 'Gujarati', native: 'ગુજરાતી' },
  { code: 'pa', name: 'Punjabi', native: 'ਪੰਜਾਬੀ' },
  { code: 'or', name: 'Odia', native: 'ଓଡ଼ିଆ' },
  { code: 'as', name: 'Assamese', native: 'অসমীয়া' },
  { code: 'mni', name: 'Manipuri', native: 'মৈতৈলোন্' },
  { code: 'nag', name: 'Nagamese (Nagaland)', native: 'Nagamese' },
  { code: 'kn', name: 'Kannada', native: 'ಕನ್ನಡ' },
  { code: 'ml', name: 'Malayalam', native: 'മലയാളം' },
  { code: 'ta', name: 'Tamil', native: 'தமிழ்' },
  { code: 'te', name: 'Telugu', native: 'తెలుగు' },
];

const KEY = 'ui.lang';

@Injectable({ providedIn: 'root' })
export class I18nService {
  readonly languages = UI_LANGUAGES;
  readonly lang = signal<string>(this.initial());
  private dict = signal<Record<string, string>>(EN);
  private readonly english: Record<string, string> = EN;
  private cache = new Map<string, Record<string, string>>([['en', EN]]);
  readonly current = computed(() => UI_LANGUAGES.find((l) => l.code === this.lang()) || UI_LANGUAGES[0]);

  constructor() {
    this.use(this.lang());
  }

  private initial(): string {
    const saved = typeof localStorage !== 'undefined' ? localStorage.getItem(KEY) : null;
    return saved && UI_LANGUAGES.some((l) => l.code === saved) ? saved : 'en';
  }

  async use(code: string) {
    if (!UI_LANGUAGES.some((l) => l.code === code)) code = 'en';
    this.lang.set(code);
    localStorage.setItem(KEY, code);
    document.documentElement.lang = code === 'nag' ? 'en' : code;
    this.dict.set(await this.load(code));
  }

  private async load(code: string): Promise<Record<string, string>> {
    if (this.cache.has(code)) return this.cache.get(code)!;
    try {
      const r = await fetch(`i18n/${code}.json`);
      const d = r.ok ? ((await r.json()) as Record<string, string>) : {};
      this.cache.set(code, d);
      return d;
    } catch {
      return {};
    }
  }

  /** Translated text for a key; falls back to English, then to the given fallback / the key itself. */
  t(key: string, fallback?: string): string {
    return this.dict()[key] || this.english[key] || fallback || key;
  }
}
