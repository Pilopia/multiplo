import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

export type ControlVariant = 'primary' | 'secondary' | 'option' | 'link' | 'prompt' | 'feedback' | 'icon' | 'cover' | 'worldTile' | 'default';

const CONTROL_CLASSES: Record<ControlVariant, string> = {
  primary: 'btn btn-primary btn-large',
  secondary: 'btn btn-secondary',
  option: 'btn-option',
  link: 'btn btn-link',
  prompt: 'adventure-prompt',
  feedback: 'adventure-feedback',
  icon: 'btn-icon-small',
  cover: 'cover-play',
  worldTile: 'world-map-tile',
  default: 'game-control',
};

export function controlClass(variant: ControlVariant): string { return CONTROL_CLASSES[variant] ?? CONTROL_CLASSES.default; }

/** Shared presentation primitives. World modules provide data; these components own the UI contract. */
@Component({
  selector: 'app-game-action', standalone: true, imports: [CommonModule], changeDetection: ChangeDetectionStrategy.OnPush,
  styles: ':host{display:contents}',
  template: '<button [id]="elementId" [class]="controlClass(variant)" [attr.type]="type" [attr.aria-label]="ariaLabel || label" [disabled]="disabled" (click)="activate.emit($event)"><ng-content></ng-content><span *ngIf="label">{{ label }}</span></button>',
})
export class GameActionComponent {
  readonly controlClass = controlClass;
  @Input() elementId = ''; @Input() variant: ControlVariant = 'default'; @Input() type = 'button'; @Input() label = ''; @Input() ariaLabel = ''; @Input() disabled = false;
  @Output() readonly activate = new EventEmitter<Event>();
}

@Component({ selector: 'app-game-instruction', standalone: true, changeDetection: ChangeDetectionStrategy.OnPush, styles: ':host{display:contents}', template: '<p [id]="elementId" [class]="controlClass(variant)" [attr.data-audio]="audioKey"><ng-content></ng-content>{{ text }}</p>' })
export class GameInstructionComponent { readonly controlClass = controlClass; @Input() elementId = ''; @Input() variant: ControlVariant = 'prompt'; @Input() text = ''; @Input() audioKey = ''; }

@Component({ selector: 'app-game-answer', standalone: true, changeDetection: ChangeDetectionStrategy.OnPush, styles: ':host{display:contents}', template: '<button [id]="elementId" [class]="controlClass(variant)" type="button" [attr.data-answer]="value" [disabled]="disabled" (click)="choose.emit(value)"><ng-content></ng-content>{{ label }}</button>' })
export class GameAnswerComponent { readonly controlClass = controlClass; @Input() elementId = ''; @Input() variant: ControlVariant = 'option'; @Input() value: string | number = ''; @Input() label = ''; @Input() disabled = false; @Output() readonly choose = new EventEmitter<string | number>(); }

@Component({ selector: 'app-game-audio', standalone: true, changeDetection: ChangeDetectionStrategy.OnPush, styles: ':host{display:contents}', template: '<button [id]="elementId" class="game-audio-control" type="button" [attr.aria-label]="label" [attr.aria-describedby]="ariaDescribedBy" [disabled]="disabled" (click)="repeat.emit()"><ng-content></ng-content></button>' })
export class GameAudioComponent { @Input() elementId = ''; @Input() label = ''; @Input() ariaDescribedBy = ''; @Input() disabled = false; @Output() readonly repeat = new EventEmitter<void>(); }

@Component({ selector: 'app-game-feedback', standalone: true, changeDetection: ChangeDetectionStrategy.OnPush, styles: ':host{display:contents}', template: '<p [id]="elementId" class="adventure-feedback" [attr.data-state]="state" role="status">{{ message }}</p>' })
export class GameFeedbackComponent { @Input() elementId = ''; @Input() state: 'idle' | 'retry' | 'success' = 'idle'; @Input() message = ''; }

@Component({ selector: 'app-game-frame', standalone: true, changeDetection: ChangeDetectionStrategy.OnPush, styles: ':host{display:contents}', template: '<ng-content></ng-content>' })
export class GameFrameComponent { @Input() locale = 'es-419'; }
