import { ApplicationRef, EnvironmentInjector, Injectable, createComponent } from '@angular/core';
import { GameActionComponent, GameAnswerComponent, GameFeedbackComponent, GameInstructionComponent } from './shared/game-controls.component';

export interface SharedActionOptions {
  className?: string;
  ariaLabel?: string;
  disabled?: boolean;
  data?: Record<string, string>;
}

/** Runtime bridge used by the existing world modules while their scene data stays unchanged. */
@Injectable({ providedIn: 'root' })
export class SharedControlMountService {
  constructor(private readonly app: ApplicationRef, private readonly injector: EnvironmentInjector) {}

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
    host.className = options.className ?? '';
    host.setAttribute('data-angular-shared-control', 'action');
    if (options.data) for (const [key, value] of Object.entries(options.data)) {
      host.setAttribute(`data-${key.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`)}`, value);
    }
    const ref = createComponent(GameActionComponent, { environmentInjector: this.injector, hostElement: host });
    ref.setInput('label', label);
    ref.setInput('className', options.className ?? '');
    ref.setInput('ariaLabel', options.ariaLabel ?? '');
    ref.setInput('disabled', Boolean(options.disabled));
    ref.instance.activate.subscribe(() => onActivate());
    this.app.attachView(ref.hostView);
    ref.changeDetectorRef.detectChanges();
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
    host.className = options.className ?? '';
    host.style.display = 'inline-block';
    const ref = createComponent(GameInstructionComponent, { environmentInjector: this.injector, hostElement: host });
    ref.setInput('elementId', options.elementId ?? ''); ref.setInput('className', options.className ?? ''); ref.setInput('text', text); ref.setInput('audioKey', options.audioKey ?? '');
    this.app.attachView(ref.hostView); ref.changeDetectorRef.detectChanges(); return host;
  }

  private mountAnswer(value: string | number, label: string, onChoose: (value: string | number) => void, options: SharedActionOptions): HTMLElement {
    const host = document.createElement('app-game-answer'); host.className = options.className ?? ''; host.style.display = 'inline-block';
    if (options.data) for (const [key, item] of Object.entries(options.data)) host.setAttribute(`data-${key.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`)}`, item);
    const ref = createComponent(GameAnswerComponent, { environmentInjector: this.injector, hostElement: host });
    ref.setInput('className', options.className ?? ''); ref.setInput('value', value); ref.setInput('label', label); ref.setInput('disabled', Boolean(options.disabled));
    ref.instance.choose.subscribe(onChoose); this.app.attachView(ref.hostView); ref.changeDetectorRef.detectChanges(); return host;
  }

  private mountFeedback(message: string, state: 'idle' | 'retry' | 'success', options: SharedActionOptions): HTMLElement {
    const host = document.createElement('app-game-feedback'); host.className = options.className ?? '';
    const ref = createComponent(GameFeedbackComponent, { environmentInjector: this.injector, hostElement: host });
    ref.setInput('className', options.className ?? ''); ref.setInput('message', message); ref.setInput('state', state);
    this.app.attachView(ref.hostView); ref.changeDetectorRef.detectChanges(); return host;
  }
}
