import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { NATIONAL, Role, User } from './models';
import { environment } from '../../environments/environment';

const TOKEN_KEY = 'chronicle.token';
const USER_KEY = 'chronicle.user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  readonly token = signal<string | null>(localStorage.getItem(TOKEN_KEY));
  readonly user = signal<User | null>(this.readUser());
  readonly loggedIn = computed(() => !!this.token() && !!this.user());
  readonly role = computed(() => this.user()?.role ?? null);

  private readUser(): User | null {
    try {
      return JSON.parse(localStorage.getItem(USER_KEY) || 'null');
    } catch {
      return null;
    }
  }

  async login(username: string, password: string, mode: 'local' | 'parivesh'): Promise<User> {
    const url = mode === 'parivesh' ? '/api/auth/parivesh' : '/api/auth/login';
    const res = await firstValueFrom(this.http.post<{ token: string; user: User }>(url, { username, password }));
    this.setSession(res.token, res.user);
    return res.user;
  }

  setSession(token: string, user: User) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    this.token.set(token);
    this.user.set(user);
  }

  async refreshMe() {
    if (!this.token()) return;
    try {
      const u = await firstValueFrom(this.http.get<User>('/api/auth/me'));
      localStorage.setItem(USER_KEY, JSON.stringify(u));
      this.user.set(u);
    } catch {
      /* interceptor handles 401 */
    }
  }

  logout(redirect = true) {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this.token.set(null);
    this.user.set(null);
    if (redirect) this.router.navigateByUrl('/login');
  }

  has(...roles: Role[]): boolean {
    const r = this.role();
    return !!r && roles.includes(r);
  }

  isNational() {
    return this.has(...NATIONAL);
  }


  /** URL for an authenticated file (img src cannot send headers). */
  fileUrl(id: number | undefined | null): string {
    if (!id) return '';
    return `${environment.apiUrl}/files/${id}?access_token=${encodeURIComponent(this.token() || '')}`;
  }
}
