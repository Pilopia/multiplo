import { Injectable } from '@angular/core';
import { SharedControlMountService } from './shared-control-mount.service';

/**
 * Boots the complete reference runtime after Angular has rendered its typed
 * shell template. The domain modules remain the source of truth while the
 * migration moves their presentation behind Angular components incrementally;
 * this adapter deliberately loads one complete runtime instead of exposing a
 * second pilot route or changing any storage/API contract.
 */
@Injectable({ providedIn: 'root' })
export class LegacyRuntimeService {
  private started = false;

  constructor(private readonly sharedControls: SharedControlMountService) {}

  start(): void {
    if (this.started) return;
    this.started = true;
    this.sharedControls.register();
    // The full reference runtime is an artifact copied beside the Angular
    // bundle, not a TypeScript module compiled into the component graph.
    // @ts-ignore -- intentionally resolved by the private static artifact
    void import('/js/app.js').catch((error: unknown) => {
      this.started = false;
      console.error('No se pudo iniciar el runtime de Múltiplo', error);
    });
  }
}
