import { ApplicationConfig, APP_INITIALIZER, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { routes } from './app.routes';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { errorInterceptor } from './core/interceptors/error.interceptor';
import { mockInterceptor } from './mock/mock.interceptor';
import { ConfigStore } from './core/stores/config.store';
import { AuthStore } from './core/stores/auth.store';
import { CartStore } from './core/stores/cart.store';
import { environment } from '../environments/environment';

// Use InstanceType<typeof Store> because signalStore() returns a value (class), not a type
function initializeApp(
  configStore: InstanceType<typeof ConfigStore>,
  authStore: InstanceType<typeof AuthStore>,
  cartStore: InstanceType<typeof CartStore>
) {
  return async () => {
    await configStore.load();          // loads tenant config + applies CSS theme tokens
    await authStore.loadCurrentUser(); // restores session from stored token
    await cartStore.loadCart();        // restores cart state
  };
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(withInterceptors([
      // mock intercepts first when enabled — real auth/error interceptors still run for pass-throughs
      ...(environment.useMock ? [mockInterceptor] : []),
      authInterceptor,
      errorInterceptor,
    ])),
    provideAnimationsAsync(),
    {
      provide: APP_INITIALIZER,
      useFactory: (
        config: InstanceType<typeof ConfigStore>,
        auth: InstanceType<typeof AuthStore>,
        cart: InstanceType<typeof CartStore>
      ) => initializeApp(config, auth, cart),
      deps: [ConfigStore, AuthStore, CartStore],
      multi: true,
    },
  ],
};
