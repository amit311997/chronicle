import { Component, ElementRef, ViewChild, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';
import { AuthService } from '../core/auth.service';
import { IconComponent } from './icon.component';

interface Msg {
  role: 'user' | 'assistant';
  content: string;
}

/** "Van Mitra" - floating AI assistant. Uses the authenticated endpoint (role-aware, live stats) when logged in. */
@Component({
  selector: 'app-chat-widget',
  imports: [IconComponent, FormsModule],
  template: `
    @if (!open()) {
      <button class="fab no-print" (click)="toggle()" aria-label="Open AI assistant"><app-icon name="leaf" /><span>Van Mitra</span></button>
    } @else {
      <section class="chat no-print" aria-label="AI assistant">
        <header>
          <div><b><app-icon name="leaf" /> Van Mitra</b><small>AI assistant · CAMPA Chronicle</small></div>
          <button class="x" (click)="clear()" title="New chat"><app-icon name="refresh" /></button>
          <button class="x" (click)="toggle()" aria-label="Close"><app-icon name="x" /></button>
        </header>
        <div class="msgs" #box>
          @for (m of msgs(); track $index) {
            <div class="m" [class.me]="m.role === 'user'" [innerHTML]="fmt(m.content)"></div>
          }
          @if (busy()) { <div class="m typing">…</div> }
        </div>
        <div class="chips">
          @for (s of suggestions; track s) { <button (click)="send(s)">{{ s }}</button> }
        </div>
        <form (ngSubmit)="send()">
          <input name="q" [(ngModel)]="q" placeholder="Ask anything… (English / Hinglish)" autocomplete="off" />
          @if (canSpeak) { <button type="button" class="mic" (click)="listen()" [class.on]="listening()" title="Voice"><app-icon name="mic" /></button> }
          <button class="btn primary" [disabled]="busy() || !q.trim()"><app-icon name="send-h" /></button>
        </form>
      </section>
    }
  `,
  styles: [`
    .fab { position:fixed; right:16px; bottom: calc(16px + env(safe-area-inset-bottom, 0px)); z-index:60; border:0; border-radius:28px;
      background:#1b5e20; color:#fff; padding:.7rem 1rem; font-size:1.1rem; box-shadow:0 6px 18px rgba(0,0,0,.25); cursor:pointer; display:flex; gap:.4rem; align-items:center }
    .fab span { font-size:.85rem; font-weight:600 }
    .chat { position:fixed; right:16px; bottom: calc(16px + env(safe-area-inset-bottom, 0px)); width:min(380px, calc(100vw - 32px)); height:min(560px, calc(100dvh - 100px));
      z-index:60; background:var(--card); border-radius:16px; box-shadow:0 12px 36px rgba(0,0,0,.3); display:flex; flex-direction:column; overflow:hidden }
    header { background:#1b5e20; color:#fff; padding:.6rem .8rem; display:flex; align-items:center; gap:.3rem }
    header div { flex:1; display:flex; flex-direction:column } header small { opacity:.8; font-size:.72rem }
    .x { background:transparent; border:0; color:#fff; font-size:1.05rem; cursor:pointer; padding:.2rem .4rem }
    .msgs { flex:1; overflow-y:auto; padding:.7rem; display:flex; flex-direction:column; gap:.5rem; background:var(--bg) }
    .m { background:var(--card); border:1px solid var(--line); padding:.5rem .7rem; border-radius:12px 12px 12px 2px; max-width:88%; font-size:.9rem; line-height:1.4 }
    .m.me { align-self:flex-end; background:#e8f5e9; border-color:#c8e6c9; border-radius:12px 12px 2px 12px; color:#1b2a1b }
    .typing { color:var(--muted) }
    .chips { display:flex; gap:.3rem; overflow-x:auto; padding:.4rem .5rem; border-top:1px solid var(--line) }
    .chips button { white-space:nowrap; border:1px solid #a5d6a7; background:transparent; color:var(--fg); border-radius:14px; padding:.2rem .6rem; font-size:.75rem; cursor:pointer }
    form { display:flex; gap:.3rem; padding:.5rem; border-top:1px solid var(--line) }
    form input { flex:1; font-size:16px }
    .mic { border:0; background:transparent; font-size:1.1rem; cursor:pointer } .mic.on { animation: pulse 1s infinite }
    @keyframes pulse { 50% { opacity:.4 } }
  `],
})
export class ChatWidgetComponent {
  private api = inject(ApiService);
  private auth = inject(AuthService);
  @ViewChild('box') box?: ElementRef<HTMLDivElement>;

  open = signal(false);
  busy = signal(false);
  listening = signal(false);
  q = '';
  msgs = signal<Msg[]>(this.load());
  canSpeak = !!((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);

  get suggestions() {
    return this.auth.loggedIn()
      ? ['Mera dashboard summary', 'Story kaise submit kare?', 'Multi-division newsletter', 'Hindi edition', 'Push on iPhone']
      : ['What is CAMPA Chronicle?', 'How to login?', 'Latest newsletter', 'Install app on iPhone'];
  }

  private load(): Msg[] {
    try {
      return JSON.parse(sessionStorage.getItem('chat') || '[]');
    } catch {
      return [];
    }
  }

  toggle() {
    this.open.set(!this.open());
    if (this.open() && !this.msgs().length) {
      this.msgs.set([{ role: 'assistant', content: `Namaste${this.auth.user() ? ' ' + this.auth.user()!.fullName : ''}! I am **Van Mitra**. Ask me about Harit GyaanKosh, CAMPA Chronicle newsletters, Hindi editions or the homepage.` }]);
    }
    this.scroll();
  }

  clear() {
    this.msgs.set([]);
    sessionStorage.removeItem('chat');
    this.open.set(false);
    this.toggle();
  }

  async send(text?: string) {
    const msg = (text ?? this.q).trim();
    if (!msg || this.busy()) return;
    this.q = '';
    const history = this.msgs().slice(-10);
    this.msgs.update((l) => [...l, { role: 'user', content: msg }]);
    this.busy.set(true);
    this.scroll();
    try {
      const url = this.auth.loggedIn() ? '/api/chat' : '/api/public/chat';
      const r = await this.api.post<{ reply: string }>(url, { message: msg, history });
      this.msgs.update((l) => [...l, { role: 'assistant', content: r.reply }]);
    } catch {
      this.msgs.update((l) => [...l, { role: 'assistant', content: 'Sorry, I could not reach the server. Please check your connection.' }]);
    } finally {
      this.busy.set(false);
      sessionStorage.setItem('chat', JSON.stringify(this.msgs().slice(-30)));
      this.scroll();
    }
  }

  listen() {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) return;
    const rec = new SR();
    rec.lang = 'en-IN';
    rec.interimResults = false;
    this.listening.set(true);
    rec.onresult = (e: any) => {
      this.q = e.results[0][0].transcript;
      this.send();
    };
    rec.onend = () => this.listening.set(false);
    rec.start();
  }

  fmt(s: string) {
    const esc = s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]!);
    return esc
      .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
      .replace(/^[-•]\s+(.*)$/gm, '• $1')
      .replace(/\n/g, '<br>');
  }

  private scroll() {
    setTimeout(() => this.box?.nativeElement.scrollTo({ top: 1e6, behavior: 'smooth' }), 30);
  }
}
