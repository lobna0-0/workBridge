import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';

@Component({
  selector: 'app-rating-stars',
  standalone: false,
  template: `
    <div class="stars-wrap" [class.readonly]="readonly">
      <button
        *ngFor="let star of stars; let i = index"
        type="button"
        class="star-btn"
        [class.filled]="i < (hoveredRating || value)"
        [class.hovered]="i < hoveredRating && !readonly"
        (mouseenter)="!readonly && (hoveredRating = i + 1)"
        (mouseleave)="!readonly && (hoveredRating = 0)"
        (click)="!readonly && select(i + 1)"
        [disabled]="readonly">
        <svg width="20" height="20" viewBox="0 0 24 24"
          [attr.fill]="i < (hoveredRating || value) ? '#f59e0b' : 'none'"
          [attr.stroke]="'#f59e0b'" stroke-width="1.5">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
        </svg>
      </button>
      <span *ngIf="showLabel && value > 0" class="star-label">{{ labels[value - 1] }}</span>
    </div>
  `,
  styles: [`
    .stars-wrap { display: flex; align-items: center; gap: 3px; }
    .star-btn {
      background: none; border: none; cursor: pointer; padding: 2px;
      transition: transform 0.15s; line-height: 1;
    }
    .star-btn:hover:not(:disabled) { transform: scale(1.2); }
    .star-btn.filled svg { filter: drop-shadow(0 0 4px rgba(245,158,11,0.4)); }
    .readonly .star-btn { cursor: default; }
    .star-label {
      font-size: 13px; font-weight: 600; color: #f59e0b; margin-left: 4px;
    }
  `]
})
export class RatingStarsComponent implements OnInit {
  @Input() value = 0;
  @Input() readonly = false;
  @Input() showLabel = false;
  @Input() size: 'sm' | 'md' | 'lg' = 'md';
  @Output() ratingChange = new EventEmitter<number>();

  stars = [1, 2, 3, 4, 5];
  hoveredRating = 0;
  labels = ['Poor', 'Fair', 'Good', 'Very Good', 'Excellent'];

  ngOnInit() {}

  select(rating: number) {
    this.ratingChange.emit(rating);
  }
}