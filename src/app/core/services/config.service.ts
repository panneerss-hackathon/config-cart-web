import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { ApiService } from './api.service';
import { TenantConfig, Branding, Features } from '../models/tenant-config.model';

@Injectable({ providedIn: 'root' })
export class ConfigService {
  private readonly api = inject(ApiService);

  getTenantConfig(): Observable<TenantConfig> {
    return this.api.get<TenantConfig>('/config/tenant').pipe(
      map(({ data }) => data),
      tap((config) => this.applyTheme(config.branding))
    );
  }

  getFeatures(): Observable<Features> {
    return this.api.get<Features>('/config/features').pipe(map(({ data }) => data));
  }

  updateTenantConfig(config: Partial<TenantConfig>): Observable<TenantConfig> {
    return this.api.put<TenantConfig>('/config/tenant', config).pipe(map(({ data }) => data));
  }

  private applyTheme(branding: Branding): void {
    const root = document.documentElement;
    root.style.setProperty('--primary-color', branding.primaryColor);
    root.style.setProperty('--secondary-color', branding.secondaryColor);
    root.style.setProperty('--font-family', branding.fontFamily);
  }
}
