import { AfterViewInit, Component } from '@angular/core';
import { LegacyRuntimeService } from './legacy-runtime.service';
import { GameActionComponent, GameAnswerComponent, GameAudioComponent, GameFeedbackComponent, GameFrameComponent, GameInstructionComponent } from './shared/game-controls.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [GameActionComponent, GameAnswerComponent, GameAudioComponent, GameFeedbackComponent, GameFrameComponent, GameInstructionComponent],
  templateUrl: './legacy-shell.html',
})
export class AppComponent implements AfterViewInit {
  constructor(private readonly legacyRuntime: LegacyRuntimeService) {}

  ngAfterViewInit(): void {
    this.legacyRuntime.start();
  }
}
