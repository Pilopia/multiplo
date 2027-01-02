import { ApplicationRef, EnvironmentInjector, Injectable, createComponent } from '@angular/core';
import { ControlVariant, GameActionComponent, GameAnswerComponent, GameFeedbackComponent, GameInstructionComponent } from './shared/game-controls.component';

export interface SharedActionOptions {
  className?: string;
  variant?: ControlVariant;
  ariaLabel?: string;
  disabled?: boolean;
  data?: Record<string, string>;
}

/** Runtime bridge used by the existing world modules while their scene data stays unchanged. */
@Injectable({ providedIn: 'root' })
export class SharedControlMountService {
  private readonly mounted = new Map<HTMLElement, { destroy: () => void }>();

  constructor(private readonly app: ApplicationRef, private readonly injector: EnvironmentInjector) {
    const observer = new MutationObserver(() => {
      for (const [host, mounted] of this.mounted) {
        if (!host.isConnected) { mounted.destroy(); this.mounted.delete(host); }
      }
    });
    observer.observe(document, { childList: true, subtree: true });
  }

  private variant(options: SharedActionOptions, fallback: ControlVariant): ControlVariant {
    if (options.variant) return options.variant;
    const className = options.className ?? '';
    if (className.includes('btn-option')) return 'option';
    if (className.includes('btn-link')) return 'link';
    if (className.includes('btn-primary')) return 'primary';
    if (className.includes('btn-secondary')) return 'secondary';
    if (className.includes('adventure-prompt')) return 'prompt';
    if (className.includes('adventure-feedback')) return 'feedback';
    return fallback;
  }

  private track(host: HTMLElement, hostView: unknown, destroy: () => void): void {
    this.mounted.set(host, { destroy: () => { this.app.detachView(hostView as never); destroy(); } });
  }

  register(): void {
    const root = globalThis as typeof globalThis & { __multiploAngularSharedControls?: Record<string, unknown> };
    root.__multiploAngularSharedControls = {
      action: (label: string, onActivate: () => void, options: SharedActionOptions = {}) => this.mountAction(label, onActivate, options),
      instruction: (text: string, options: SharedActionOptions & { elementId?: string; audioKey?: string } = {}) => this.mountInstruction(text, options),
      answer: (value: string | number, label: string, onChoose: (value: string | number) => void, options: SharedActionOptions = {}) => this.mountAnswer(value, label, onChoose, options),
      feedback: (message: string, state: 'idle' | 'retry' | 'success' = 'idle', options: SharedActionOptions = {}) => this.mountFeedback(message, state, options),
    };
  }

  private mountAction(label: string, onActivate: () => void, options: SharedActionOptions): HTMLElement {
    const host = document.createElement('app-game-action');
    // Dynamic scene controls need a concrete hit target; static shell controls
    // remain display:contents to preserve the legacy map geometry.
    host.style.display = 'inline-block';
    // The host is only an Angular mount point. Visual classes belong to the
    // single native control rendered by GameActionComponent.
    host.setAttribute('data-angular-shared-control', 'action');
    if (options.data) for (const [key, value] of Object.entries(options.data)) {
      host.setAttribute(`data-${key.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`)}`, value);
    }
    const ref = createComponent(GameActionComponent, { environmentInjector: this.injector, hostElement: host });
    ref.setInput('label', label);
    ref.setInput('variant', this.variant(options, 'default'));
    ref.setInput('ariaLabel', options.ariaLabel ?? '');
    ref.setInput('disabled', Boolean(options.disabled));
    const subscription = ref.instance.activate.subscribe(() => onActivate());
    this.app.attachView(ref.hostView);
    ref.changeDetectorRef.detectChanges();
    this.track(host, ref.hostView, () => { subscription.unsubscribe(); ref.destroy(); });
    const button = host.querySelector('button') as HTMLButtonElement | null;
    if (button) {
      Object.defineProperty(host, 'disabled', { configurable: true, get: () => button.disabled, set: value => { button.disabled = Boolean(value); } });
      Object.defineProperty(host, 'focus', { configurable: true, value: (focusOptions?: FocusOptions) => button.focus(focusOptions) });
      Object.defineProperty(host, 'type', { configurable: true, get: () => button.type, set: value => { button.type = value; } });
      host.addEventListener('click', event => {
        if (event.target === host && !button.disabled) button.click();
      });
    }
    return host;
  }

  private mountInstruction(text: string, options: SharedActionOptions & { elementId?: string; audioKey?: string }): HTMLElement {
    const host = document.createElement('app-game-instruction');
    host.style.display = 'inline-block';
    const ref = createComponent(GameInstructionComponent, { environmentInjector: this.injector, hostElement: host });
    ref.setInput('elementId', options.elementId ?? ''); ref.setInput('variant', this.variant(options, 'prompt')); ref.setInput('text', text); ref.setInput('audioKey', options.audioKey ?? '');
    this.app.attachView(ref.hostView); ref.changeDetectorRef.detectChanges(); this.track(host, ref.hostView, () => ref.destroy()); return host;
  }

  private mountAnswer(value: string | number, label: string, onChoose: (value: string | number) => void, options: SharedActionOptions): HTMLElement {
    const host = document.createElement('app-game-answer'); host.style.display = 'inline-block';
    if (options.data) for (const [key, item] of Object.entries(options.data)) host.setAttribute(`data-${key.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`)}`, item);
    const ref = createComponent(GameAnswerComponent, { environmentInjector: this.injector, hostElement: host });
    ref.setInput('variant', this.variant(options, 'option')); ref.setInput('value', value); ref.setInput('label', label); ref.setInput('disabled', Boolean(options.disabled));
    const subscription = ref.instance.choose.subscribe(onChoose); this.app.attachView(ref.hostView); ref.changeDetectorRef.detectChanges(); this.track(host, ref.hostView, () => { subscription.unsubscribe(); ref.destroy(); }); return host;
  }

  private mountFeedback(message: string, state: 'idle' | 'retry' | 'success', options: SharedActionOptions): HTMLElement {
    const host = document.createElement('app-game-feedback');
    const ref = createComponent(GameFeedbackComponent, { environmentInjector: this.injector, hostElement: host });
    ref.setInput('message', message); ref.setInput('state', state);
    this.app.attachView(ref.hostView); ref.changeDetectorRef.detectChanges(); this.track(host, ref.hostView, () => ref.destroy()); return host;
  }
}
