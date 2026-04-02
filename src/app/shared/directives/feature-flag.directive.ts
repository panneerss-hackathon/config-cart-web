import { Directive, Input, TemplateRef, ViewContainerRef, inject, effect } from '@angular/core';
import { ConfigStore } from '../../core/stores/config.store';
import { Features } from '../../core/models/tenant-config.model';

@Directive({
  selector: '[ccFeature]',
  standalone: true,
})
export class FeatureFlagDirective {
  private readonly configStore = inject(ConfigStore);
  private readonly templateRef = inject(TemplateRef<unknown>);
  private readonly viewContainer = inject(ViewContainerRef);
  private featureName: keyof Features | null = null;

  @Input() set ccFeature(feature: keyof Features) {
    this.featureName = feature;
    this.updateView();
  }

  constructor() {
    effect(() => {
      // Re-evaluate when config changes
      this.configStore.features();
      this.updateView();
    });
  }

  private updateView(): void {
    if (!this.featureName) return;
    const features = this.configStore.features();
    const enabled = features ? (features[this.featureName] as boolean) : false;
    this.viewContainer.clear();
    if (enabled) {
      this.viewContainer.createEmbeddedView(this.templateRef);
    }
  }
}
