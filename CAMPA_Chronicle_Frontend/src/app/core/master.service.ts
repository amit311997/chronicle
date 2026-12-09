import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';

export interface MasterState { id: number; code?: string; name: string; abbr?: string; type?: string }
export interface MasterCircle { circleId: number; stateId: number; name: string; officeType?: string }
export interface MasterDivision { divId: number; circleId: number; stateId: number; name: string; officeType?: string }

/** Cached State → Circle → Division master (same hierarchy as TPM&E, sourced from PARIVESH). */
@Injectable({ providedIn: 'root' })
export class MasterService {
  private api = inject(ApiService);
  private cache = new Map<string, Promise<any>>();

  states(): Promise<MasterState[]> {
    return this.cached('s', () => this.api.get<MasterState[]>('/api/master/states'));
  }

  circles(stateId: number): Promise<MasterCircle[]> {
    return this.cached('c' + stateId, () => this.api.get<MasterCircle[]>('/api/master/circles', { stateId }));
  }

  divisions(stateId: number, circleId?: number | null): Promise<MasterDivision[]> {
    return this.cached(`d${stateId}:${circleId ?? ''}`, () =>
      this.api.get<MasterDivision[]>('/api/master/divisions', circleId ? { stateId, circleId } : { stateId }));
  }

  async stateByName(name?: string | null): Promise<MasterState | undefined> {
    if (!name) return undefined;
    const k = MasterService.key(name);
    return (await this.states()).find((s) => MasterService.key(s.name) === k);
  }

  static key(s: string) {
    return s.toLowerCase().replace(/&/g, 'and').replace(/^the\s+/, '').replace(/[^a-z0-9]/g, '');
  }

  private cached<T>(k: string, f: () => Promise<T>): Promise<T> {
    let p = this.cache.get(k);
    if (!p) {
      p = f().catch((e) => { this.cache.delete(k); throw e; });
      this.cache.set(k, p);
    }
    return p;
  }
}
