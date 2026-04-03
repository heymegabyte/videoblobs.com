import { Component, EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'app-modal-legal-footer',
  templateUrl: './modal-legal-footer.component.html',
  styleUrls: ['./modal-legal-footer.component.scss']
})
export class ModalLegalFooterComponent {
  @Output() readonly close = new EventEmitter();
  constructor() {}

  public closeModal() {
    this.close.emit();
  }
}
