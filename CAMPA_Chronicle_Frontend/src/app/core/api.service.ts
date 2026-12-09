import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Attachment } from './models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);

  get<T>(url: string, params?: Record<string, any>): Promise<T> {
    return firstValueFrom(this.http.get<T>(url, { params: this.params(params) }));
  }

  post<T>(url: string, body: any = {}, params?: Record<string, any>): Promise<T> {
    return firstValueFrom(this.http.post<T>(url, body, { params: this.params(params) }));
  }

  put<T>(url: string, body: any = {}): Promise<T> {
    return firstValueFrom(this.http.put<T>(url, body));
  }

  delete<T>(url: string): Promise<T> {
    return firstValueFrom(this.http.delete<T>(url));
  }

  /** Downloads a file produced by the API (Excel / PDF) and saves it on the device. */
  async download(url: string, filename: string, body?: any): Promise<void> {
    const blob = body === undefined
      ? await firstValueFrom(this.http.get(url, { responseType: 'blob' }))
      : await firstValueFrom(this.http.post(url, body, { responseType: 'blob' }));
    saveBlob(blob, filename);
  }

  async upload(file: File, meta: { latitude?: number; longitude?: number; caption?: string; credit?: string; publicFile?: boolean } = {}): Promise<Attachment> {
    const f = file.type.startsWith('image/') && !file.type.includes('gif') ? await compressImage(file) : file;
    const fd = new FormData();
    const name = f !== file ? file.name.replace(/\.[^.]+$/, '') + '.jpg' : file.name;
    fd.append('file', f, name);
    if (meta.latitude != null) fd.append('latitude', String(meta.latitude));
    if (meta.longitude != null) fd.append('longitude', String(meta.longitude));
    if (meta.caption) fd.append('caption', meta.caption);
    if (meta.credit) fd.append('credit', meta.credit);
    if (meta.publicFile) fd.append('publicFile', 'true');
    fd.append('capturedAt', new Date().toISOString());
    return firstValueFrom(this.http.post<Attachment>('/api/files', fd));
  }

  private params(p?: Record<string, any>): HttpParams | undefined {
    if (!p) return undefined;
    let hp = new HttpParams();
    for (const [k, v] of Object.entries(p)) if (v !== undefined && v !== null && v !== '') hp = hp.set(k, String(v));
    return hp;
  }
}

export function saveBlob(blob: Blob, filename: string) {
  const a = document.createElement('a');
  const url = URL.createObjectURL(blob);
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/** Resize large phone photos to max 1600px JPEG to save mobile data. */
export async function compressImage(file: File, max = 1600, quality = 0.82): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
    if (scale === 1 && file.size < 900_000) return file;
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext('2d')!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    return await new Promise<Blob>((res) => canvas.toBlob((b) => res(b || file), 'image/jpeg', quality));
  } catch {
    return file;
  }
}

export function currentPosition(timeout = 15000): Promise<{ lat: number; lng: number; accuracy: number } | null> {
  return new Promise((resolve) => {
    if (!('geolocation' in navigator)) return resolve(null);
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ lat: +p.coords.latitude.toFixed(6), lng: +p.coords.longitude.toFixed(6), accuracy: Math.round(p.coords.accuracy) }),
      () => resolve(null),
      { enableHighAccuracy: true, timeout, maximumAge: 60000 },
    );
  });
}
