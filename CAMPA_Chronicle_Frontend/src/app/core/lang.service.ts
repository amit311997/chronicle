import { Injectable, inject, signal } from '@angular/core';
import { ApiService } from './api.service';

export interface LangStatus { languages: Record<string, string>; engine: 'BHASHINI' | 'AI' | 'NONE' | string; available: boolean; bhashiniMode?: string; transliteration?: boolean }

/** Bhashini-backed translation / transliteration (server side), with an offline Hindi phonetic keyboard fallback. */
@Injectable({ providedIn: 'root' })
export class LangService {
  private api = inject(ApiService);
  status = signal<LangStatus | null>(null);
  private loading: Promise<LangStatus | null> | null = null;

  loadStatus(): Promise<LangStatus | null> {
    if (this.status()) return Promise.resolve(this.status());
    this.loading ??= this.api.get<LangStatus>('/api/lang/status').then((s) => { this.status.set(s); return s; }).catch(() => null);
    return this.loading;
  }

  /** Translates many fields in one call; html[i] marks rich-text values whose tags must be kept. */
  translate(texts: (string | null | undefined)[], target = 'hi', source = 'en', html: boolean[] = []) {
    return this.api.post<{ texts: (string | null)[]; engine: string }>('/api/lang/translate', { texts, html, source, target });
  }

  async transliterateWord(word: string): Promise<string> {
    const s = await this.loadStatus();
    if (s?.transliteration) {
      try {
        const r = await this.api.post<{ suggestions: string[] }>('/api/lang/transliterate', { text: word, target: 'hi' });
        if (r.suggestions?.[0] && /[\u0900-\u097F]/.test(r.suggestions[0])) return r.suggestions[0];
      } catch { /* fall through to offline */ }
    }
    return toDevanagari(word);
  }
}

// ---------------------------------------------------------------- offline phonetic Hindi (ITRANS / Hunterian style)

const VOWELS: [string, string, string][] = [
  // latin, independent, matra
  ['aa', '\u0906', '\u093e'], ['ai', '\u0910', '\u0948'], ['au', '\u0914', '\u094c'], ['ee', '\u0908', '\u0940'],
  ['ii', '\u0908', '\u0940'], ['oo', '\u090a', '\u0942'], ['uu', '\u090a', '\u0942'], ['ri', '\u090b', '\u0943'],
  ['A', '\u0906', '\u093e'], ['I', '\u0908', '\u0940'], ['U', '\u090a', '\u0942'],
  ['a', '\u0905', ''], ['i', '\u0907', '\u093f'], ['u', '\u0909', '\u0941'], ['e', '\u090f', '\u0947'], ['o', '\u0913', '\u094b'],
];
const CONSONANTS: [string, string][] = [
  ['ksh', '\u0915\u094d\u0937'], ['chh', '\u091b'], ['gy', '\u091c\u094d\u091e'], ['shr', '\u0936\u094d\u0930'],
  ['kh', '\u0916'], ['gh', '\u0918'], ['ch', '\u091a'], ['jh', '\u091d'], ['Th', '\u0920'], ['Dh', '\u0922'],
  ['th', '\u0925'], ['dh', '\u0927'], ['ph', '\u092b'], ['bh', '\u092d'], ['sh', '\u0936'], ['Sh', '\u0937'],
  ['ng', '\u0919'], ['ny', '\u091e'], ['tr', '\u0924\u094d\u0930'], ['x', '\u0915\u094d\u0937'],
  ['k', '\u0915'], ['g', '\u0917'], ['c', '\u091a'], ['j', '\u091c'], ['T', '\u091f'], ['D', '\u0921'], ['N', '\u0923'],
  ['t', '\u0924'], ['d', '\u0926'], ['n', '\u0928'], ['p', '\u092a'], ['f', '\u092b\u093c'], ['b', '\u092c'], ['m', '\u092e'],
  ['y', '\u092f'], ['r', '\u0930'], ['l', '\u0932'], ['v', '\u0935'], ['w', '\u0935'], ['s', '\u0938'],
  ['h', '\u0939'], ['z', '\u091c\u093c'], ['q', '\u0915\u093c'], ['R', '\u0921\u093c'],
];
const SIGNS: [string, string][] = [['.n', '\u0901'], ['M', '\u0902'], ['H', '\u0903']];
const HALANT = '\u094d';
const DIGITS = '\u0966\u0967\u0968\u0969\u096a\u096b\u096c\u096d\u096e\u096f';

/** Phonetic Latin -> Devanagari for one word, e.g. "namaste" -> नमस्ते, "van" -> वन, "kosh" -> कोश. */
export function toDevanagari(word: string, devanagariDigits = false): string {
  // common nasal endings: mein -> में, hain -> हैं, vanon -> वनों
  word = word.replace(/ein$/, 'eM').replace(/ain$/, 'aiM').replace(/(?<=[a-z]{2}[^aeiou])on$/, 'oM');
  let out = '';
  let i = 0;
  let pending = false; // last emitted a consonant still waiting for its vowel
  const match = <T extends [string, ...string[]]>(list: T[]) => list.find(([l]) => word.startsWith(l, i));
  while (i < word.length) {
    const ch = word[i];
    if (/\d/.test(ch)) { pending = false; out += devanagariDigits ? DIGITS[+ch] : ch; i++; continue; }
    const v = match(VOWELS);
    if (v && v[0] === 'ri' && !pending) { /* "harit", "pari": r + i, not ऋ */ }
    else if (v && !(i === 0 && /[AIU]/.test(ch) && word.length > 1)) {
      out += pending ? v[2] : v[1];
      pending = false;
      i += v[0].length;
      continue;
    }
    const c = match(CONSONANTS);
    if (c) {
      if (pending) out += HALANT;
      out += c[1];
      pending = true;
      i += c[0].length;
      continue;
    }
    // anusvara / chandrabindu / visarga, except a capitalised first letter (names like "Mohan")
    const s = i > 0 ? match(SIGNS) : undefined;
    if (s) { out += s[1]; pending = false; i += s[0].length; continue; }
    const lower = word.slice(i, i + 3).toLowerCase();
    const cl = CONSONANTS.find(([l]) => lower.startsWith(l)) || VOWELS.find(([l]) => lower.startsWith(l));
    if (cl) {
      if (cl.length === 2) { if (pending) out += HALANT; out += cl[1]; pending = true; }
      else { out += pending ? (cl as string[])[2] : cl[1]; pending = false; }
      i += cl[0].length;
      continue;
    }
    out += ch;
    pending = false;
    i++;
  }
  return out; // word-final consonant keeps its inherent vowel (Hindi schwa deletion)
}
