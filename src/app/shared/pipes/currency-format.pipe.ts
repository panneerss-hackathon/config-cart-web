import { Pipe, PipeTransform, inject } from '@angular/core';
import { ConfigStore } from '../../core/stores/config.store';

@Pipe({ name: 'ccCurrency', standalone: true, pure: false })
export class CurrencyFormatPipe implements PipeTransform {
  private readonly configStore = inject(ConfigStore);

  transform(value: number | null | undefined, currencyOverride?: string): string {
    if (value == null) return '';
    const currency = currencyOverride ?? this.configStore.currency();
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(value);
  }
}
