import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { TrackingCategory, TrackingEvent, TrackingScreenView } from '@base/constants';

import { AngularFirestore } from '@angular/fire/firestore';
import { AppReviewService } from '@base/core/services/app-review.service';
import { AutoUnsubscribe } from 'ngx-auto-unsubscribe';
import { ComponentService } from '@base/core/services/component.service';
import { FormBaseClass } from '@base/core/bases/form.base';
import { LoggerService } from '@base/core/services/logger.service';
import { Offline } from '@base/core/decorators/offline.decorator';
import { Storage } from '@ionic/storage';
import { TrackingService } from '@base/core/services/tracking.service';
import { TranslateService } from '@ngx-translate/core';
import { User } from '@base/core/user.static';
import { Util } from '@base/core/services/util.service';

@AutoUnsubscribe()
@Component({
  selector: 'app-feedback-modal',
  templateUrl: './feedback-modal.component.html',
  styleUrls: ['./feedback-modal.component.scss']
})
export class FeedbackModalComponent extends FormBaseClass implements OnDestroy, OnInit {
  public feedbackError: string;
  public feedbackForm: FormGroup;
  public feedbackForm$;
  public rating = 0;
  public segment = 'default';
  public submitInProgress = false;

  constructor(
    private appReview: AppReviewService,
    private components: ComponentService,
    private db: AngularFirestore,
    private formBuilder: FormBuilder,
    private logger: LoggerService,
    private storage: Storage,
    private track: TrackingService,
    public translate: TranslateService
  ) {
    super(translate);
    this.feedbackForm = this.formBuilder.group({
      feedback: ['', this.validators.feedback]
    });
  }

  ngOnInit() {
    this.feedbackForm$ = this.feedbackForm.valueChanges.subscribe(() =>
      this.onValueChanged(this.feedbackForm, 'feedback')
    );
    this.track.screenView(TrackingScreenView.FeedbackForm);
  }

  public async close() {
    await this.components.dismissModal();
  }

  public get feedback() {
    return this.feedbackForm.get('feedback');
  }

  public setRating(rating: number) {
    this.rating = rating;
  }

  public async submitFeedback() {
    this.submitInProgress = true;
    const feedback: any = {
      time: new Date().getTime()
    };
    if (this.feedback.value) {
      feedback.feedback = this.feedback.value;
    }
    if (this.rating) {
      feedback.rating = this.rating;
    }
    if (User.uid) {
      feedback.uid = User.uid;
    }
    if (User.email.address) {
      feedback.email = User.email.address;
    }
    try {
      const feedbackId = 'feedback-' + Util.getUniqueId();
      await this.storage.set(feedbackId, feedback);
      await this._submitFeedback(feedbackId);
      this.track.event(
        TrackingEvent.Feedback,
        {
          event_category: TrackingCategory.Miscellaneous,
          event_label: this.feedback.value.substring(0, 400)
        },
        true
      );
      this.close();
      const toast = await this.components.toast('Feedback.ToastMessage');
      if (this.rating > 4) {
        toast.onDidDismiss().then(async () => {
          await this.appReview.showRecommendedPrompt();
        });
      }
    } catch (e) {
      const message = await this.logger.handleFirebaseError(e);
      this.feedbackError = message;
    }
    this.submitInProgress = false;
  }

  @Offline(null, true)
  private async _submitFeedback(feedbackId: string) {
    const feedback = await this.storage.get(feedbackId);
    await this.db
      .collection('feedback')
      .doc(Util.getUniqueId())
      .set(feedback);
    await this.storage.remove(feedbackId);
  }

  ngOnDestroy() {}
}
