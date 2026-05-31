import { Component, Input, Output, EventEmitter } from '@angular/core';

export interface ReviewCard {
  id?: number;
  reviewer_name?: string;
  name?: string;
  rating: number;
  comment: string;
  created_at?: string;
  date?: string;
  reviewer_image?: string;
}

@Component({
  selector: 'app-review-card',
  standalone: false,
  template: `
    <div class="review-card">
      <div class="review-header">
        <div class="reviewer-info">
          <div class="reviewer-avatar" [style.background]="getColor(reviewerName)">
            <img *ngIf="review.reviewer_image" [src]="review.reviewer_image" [alt]="reviewerName" />
            <span *ngIf="!review.reviewer_image">{{ reviewerName.charAt(0).toUpperCase() }}</span>
          </div>
          <div>
            <p class="reviewer-name">{{ reviewerName }}</p>
            <app-rating-stars [value]="review.rating" [readonly]="true"></app-rating-stars>
          </div>
        </div>
        <div class="review-meta">
          <span class="review-date">{{ formatDate(review.created_at || review.date) }}</span>
          <div class="review-actions" *ngIf="canEdit || canDelete">
            <button *ngIf="canEdit" class="action-icon edit" (click)="onEdit.emit(review)" title="Edit">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
              </svg>
            </button>
            <button *ngIf="canDelete" class="action-icon delete" (click)="onDelete.emit(review)" title="Delete">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path>
              </svg>
            </button>
          </div>
        </div>
      </div>
      <p class="review-comment">{{ review.comment }}</p>
    </div>
  `,
  styles: [`
    .review-card {
      background: white;
      border: 1px solid #e5e7eb;
      border-radius: 14px;
      padding: 16px 18px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      transition: transform 0.15s ease, box-shadow 0.2s ease;
    }

    .review-card:hover {
      box-shadow: 0 10px 26px rgba(0,0,0,0.06);
      transform: translateY(-1px);
    }

    .review-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 14px;
    }

    .reviewer-info {
      display: flex;
      align-items: center;
      gap: 12px;
      min-width: 0;
    }

    .reviewer-avatar {
      width: 42px;
      height: 42px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 15px;
      font-weight: 800;
      color: white;
      overflow: hidden;
      flex-shrink: 0;
      border: 2px solid rgba(0,0,0,0.04);
    }

    .reviewer-avatar img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }

    .reviewer-name {
      font-size: 14px;
      font-weight: 700;
      color: #111827;
      margin: 0 0 4px;
      line-height: 1.2;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 240px;
    }

    .review-meta {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 6px;
      flex-shrink: 0;
    }

    .review-date {
      font-size: 12px;
      color: #9ca3af;
    }

    .review-actions {
      display: flex;
      gap: 6px;
    }

    .action-icon {
      background: none;
      border: 1px solid #e5e7eb;
      border-radius: 8px;
      width: 30px;
      height: 30px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.15s ease;
    }

    .action-icon:hover {
      border-color: #9ca3af;
      background: #f9fafb;
    }

    .action-icon.edit:hover {
      border-color: #33c581;
      color: #33c581;
      background: #ecfdf5;
    }

    .action-icon.delete:hover {
      border-color: #ef4444;
      color: #ef4444;
      background: #fef2f2;
    }

    .review-comment {
      font-size: 14px;
      color: #374151;
      line-height: 1.55;
      margin: 0;

      display: -webkit-box;
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    @media (max-width: 600px) {
      .review-card {
        padding: 14px 14px;
        border-radius: 12px;
      }

      .review-header {
        gap: 10px;
      }

      .reviewer-avatar {
        width: 38px;
        height: 38px;
      }

      .reviewer-name {
        max-width: 150px;
      }

      .review-comment {
        -webkit-line-clamp: 4;
      }
    }
  `]
})
export class ReviewCardComponent {
  @Input() review!: ReviewCard;
  @Input() canEdit = false;
  @Input() canDelete = false;
  @Output() onEdit = new EventEmitter<ReviewCard>();
  @Output() onDelete = new EventEmitter<ReviewCard>();

  get reviewerName(): string {
  return (
    this.review.reviewer_name ||
    (this.review as any).reviewer?.name ||
    this.review.name ||
    'Anonymous'
  );
}

  getColor(name: string): string {
    const colors = ['#33c581', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
    return colors[Math.abs(hash) % colors.length];
  }

  formatDate(dateStr?: string): string {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;
    const diff = Math.floor((Date.now() - date.getTime()) / 86400000);
    if (diff === 0) return 'Today';
    if (diff === 1) return 'Yesterday';
    if (diff < 7) return `${diff} days ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }
}
