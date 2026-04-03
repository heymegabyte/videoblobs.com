import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-cta-note',
  templateUrl: './cta-note.component.html',
  styleUrls: ['./cta-note.component.scss']
})
export class CallToActionNoteComponent {
  @Output() public readonly action = new EventEmitter();
  @Input() public buttonIcon: string;
  @Input() public buttonText: string;
  @Input() public note: string;

  constructor() {}

  public ctaClick() {
    this.action.emit();
  }
}
