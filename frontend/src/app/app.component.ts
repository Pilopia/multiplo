import { AfterViewInit, Component, ElementRef, ViewChild } from '@angular/core';
import { bootstrapPilot } from './app.js';

@Component({
  selector: 'app-root',
  standalone: true,
  template: '<div #pilotHost></div>',
})
export class AppComponent implements AfterViewInit {
  @ViewChild('pilotHost', { static: true }) pilotHost!: ElementRef<HTMLElement>;

  ngAfterViewInit(): void {
    bootstrapPilot(this.pilotHost.nativeElement, globalThis.location.search);
  }
}
