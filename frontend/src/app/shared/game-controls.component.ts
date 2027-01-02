import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

/** Shared presentation primitives. World modules provide data; these components own the UI contract. */
@Component({
  selector: 'app-game-action', standalone: true, imports: [CommonModule], changeDetection: ChangeDetectionStrategy.OnPush,
  styles: ':host{display:contents}',
  template: '<button [id]="elementId" [class]="className" [attr.type]="type" [attr.aria-label]="ariaLabel || label" [disabled]="disabled" (click)="activate.emit($event)"><ng-content></ng-content><span *ngIf="label">{{ label }}</span></button>',
})
export class GameActionComponent {
  @Input() elementId = ''; @Input() className = ''; @Input() type = 'button'; @Input() label = ''; @Input() ariaLabel = ''; @Input() disabled = false;
  @Output() readonly activate = new EventEmitter<Event>();
}

@Component({ selector: 'app-game-instruction', standalone: true, changeDetection: ChangeDetectionStrategy.OnPush, styles: ':host{display:contents}', template: '<p [id]="elementId" [class]="className || \'game-instruction\'" [attr.data-audio]="audioKey"><ng-content></ng-content>{{ text }}</p>' })
export class GameInstructionComponent { @Input() elementId = ''; @Input() className = ''; @Input() text = ''; @Input() audioKey = ''; }

@Component({ selector: 'app-game-answer', standalone: true, changeDetection: ChangeDetectionStrategy.OnPush, styles: ':host{display:contents}', template: '<button [id]="elementId" [class]="className || \'game-answer\'" type="button" [attr.data-answer]="value" [disabled]="disabled" (click)="choose.emit(value)"><ng-content></ng-content>{{ label }}</button>' })
export class GameAnswerComponent { @Input() elementId = ''; @Input() className = ''; @Input() value: string | number = ''; @Input() label = ''; @Input() disabled = false; @Output() readonly choose = new EventEmitter<string | number>(); }

@Component({ selector: 'app-game-audio', standalone: true, changeDetection: ChangeDetectionStrategy.OnPush, styles: ':host{display:contents}', template: '<button [id]="elementId" [class]="className || \'game-audio-control\'" type="button" [attr.aria-label]="label" [attr.aria-describedby]="ariaDescribedBy" [disabled]="disabled" (click)="repeat.emit()"><ng-content></ng-content></button>' })
export class GameAudioComponent { @Input() elementId = ''; @Input() className = ''; @Input() label = ''; @Input() ariaDescribedBy = ''; @Input() disabled = false; @Output() readonly repeat = new EventEmitter<void>(); }

@Component({ selector: 'app-game-feedback', standalone: true, changeDetection: ChangeDetectionStrategy.OnPush, styles: ':host{display:contents}', template: '<p [id]="elementId" [class]="className || \'game-feedback\'" [attr.data-state]="state" role="status">{{ message }}</p>' })
export class GameFeedbackComponent { @Input() elementId = ''; @Input() className = ''; @Input() state: 'idle' | 'retry' | 'success' = 'idle'; @Input() message = ''; }

@Component({ selector: 'app-game-frame', standalone: true, changeDetection: ChangeDetectionStrategy.OnPush, styles: ':host{display:contents}', template: '<ng-content></ng-content>' })
export class GameFrameComponent { @Input() locale = 'es-419'; }
