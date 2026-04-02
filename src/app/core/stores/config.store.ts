import { inject } from '@angular/core';
import { signalStore, withState, withMethods, withComputed, patchState } from '@ngrx/signals';
import { computed } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { ConfigService } from '../services/config.service';
import { TenantConfig, Features } from '../models/tenant-config.model';

interface ConfigState {
  config: TenantConfig | null;
  loading: boolean;
  error: string | null;
}

const initialState: ConfigState = {
  config: null,
  loading: false,
  error: null,
};

export const ConfigStore = signalStore(
  { providedIn: 'root' },
  withState<ConfigState>(initialState),

  withComputed(({ config }) => ({
    branding: computed(() => config()?.branding ?? null),
    features: computed(() => config()?.features ?? null),
    catalog: computed(() => config()?.catalog ?? null),
    checkout: computed(() => config()?.checkout ?? null),
    homepage: computed(() => config()?.homepage ?? null),
    tenantName: computed(() => config()?.tenant?.name ?? ''),
    currency: computed(() => config()?.tenant?.currency ?? 'INR'),

    isFeatureEnabled: computed(() => (feature: keyof Features) => {
      const features = config()?.features;
      return features ? (features[feature] as boolean) : false;
    }),
  })),

  withMethods((store, configService = inject(ConfigService)) => ({
    async load(): Promise<void> {
      patchState(store, { loading: true, error: null });
      try {
        const config = await firstValueFrom(configService.getTenantConfig());
        patchState(store, { config, loading: false });
      } catch (err: any) {
        patchState(store, { error: err.message, loading: false });
        throw err;
      }
    },

    async updateConfig(partial: Partial<TenantConfig>): Promise<void> {
      patchState(store, { loading: true });
      try {
        const config = await firstValueFrom(configService.updateTenantConfig(partial));
        patchState(store, { config, loading: false });
      } catch (err: any) {
        patchState(store, { error: err.message, loading: false });
        throw err;
      }
    },
  }))
);
