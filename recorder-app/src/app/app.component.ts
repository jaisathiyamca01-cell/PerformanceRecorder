import { Component, NgZone, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ElectronService } from './services/electron.service';
import { ScriptGeneratorService } from './services/script-generator.service';

interface RecordedEvent {
  type: string;
  selector?: string;
  value?: string;
  url?: string;
  timestamp: number;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit {
  targetUrl: string = 'https://example.com';
  events: RecordedEvent[] = [];
  generatedScript: string = '';
  isRecording: boolean = false;

  // New configuration options
  concurrentUsers: number = 1;
  performanceThreshold: number = 50;

  constructor(
    private electronService: ElectronService,
    private generator: ScriptGeneratorService,
    private ngZone: NgZone
  ) { }

  ngOnInit() {
    this.electronService.on('new-event', (event: any, payload: RecordedEvent) => {
      this.ngZone.run(() => {
        // If we get a navigation event, we might want to record it regardless of "isRecording" state 
        // to keep track of current URL, but for the script we only add it if recording.
        if (payload.type === 'navigation') {
          this.targetUrl = payload.url || this.targetUrl;
        }

        if (this.isRecording) {
          this.events.push(payload);
        }
      });
    });
  }

  navigateToUrl() {
    this.electronService.send('navigate-to', this.targetUrl);
  }

  toggleRecording() {
    this.isRecording = !this.isRecording;
  }

  clearEvents() {
    this.events = [];
    this.generatedScript = '';
  }

  generateScript() {
    this.generatedScript = this.generator.generatePlaywrightScript(
      this.events,
      this.targetUrl,
      this.concurrentUsers,
      this.performanceThreshold
    );
  }
}
