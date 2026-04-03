import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-star-rating',
  templateUrl: './star-rating.component.html',
  styleUrls: ['./star-rating.component.scss']
})
export class StarRatingComponent {
  @Output() selectedRating: EventEmitter<number> = new EventEmitter();
  public hoverRating = 0;
  public rating = 0;

  constructor() {}

  public getHoverIcon(rating: number) {
    if (rating - this.hoverRating === 0.5) {
      return 'star-half';
    } else if (rating - this.hoverRating > 0.5) {
      return 'star-outline';
    } else {
      return 'star';
    }
  }

  public getIcon(rating: number) {
    if (rating - this.rating === 0.5) {
      return 'star-half';
    } else if (rating - this.rating > 0.5) {
      return 'star-outline';
    } else {
      return 'star';
    }
  }

  public mouseEnter(index: number, modifier: number) {
    this.hoverRating = index + modifier;
  }

  public mouseLeave() {
    this.hoverRating = this.rating;
  }

  public setRating(index: number, modifier: number) {
    this.rating = index + modifier;
    this.selectedRating.emit(this.rating);
  }
}
