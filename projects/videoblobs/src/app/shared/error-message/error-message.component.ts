import { Component, Input, OnInit } from '@angular/core';

import { TrackingCategory, TrackingEvent } from '@base/constants';
import { TrackingService } from '@base/core/services/tracking.service';

@Component({
  selector: 'app-error-message',
  templateUrl: './error-message.component.html',
  styleUrls: ['./error-message.component.scss']
})
export class ErrorMessageComponent implements OnInit {
  @Input() public error: string;

  constructor(private track: TrackingService) {}

  ngOnInit() {
    this.track.event(TrackingEvent.ErrorMessage, {
      event_category: TrackingCategory.Miscellaneous,
      event_label: this.error
    });
  }
}
