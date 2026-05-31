import { Component, Input, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { ReviewsService, Review } from '../../services/reviews.service';
import { AuthService } from '../../services/auth.service';
import { ReviewPayload } from '../review-model/review-model.component';
import { catchError, of } from 'rxjs';

interface RatingSummary {
  average: number;
  total: number;
  distribution: { stars: number; count: number; percent: number }[];
}

@Component({
  selector: 'app-reviews-section',
  standalone: false,
  templateUrl: './review-section.component.html',
  styleUrl: './review-section.component.css'
})
export class ReviewsSectionComponent implements OnInit, OnChanges {
  @Input() projectId!: number;
  @Input() revieweeId?: number;
  @Input() revieweeName = 'Freelancer';
  @Input() showAddButton = false;
  @Input() projectCompleted = false;

  reviews: Review[] = [];
  summary: RatingSummary = { average: 0, total: 0, distribution: [] };
  loading = false;
  error = '';

  // Rating filter: 0 = all, 5 = only 5 stars, etc.
  ratingFilter = 0;

  modalOpen = false;
  editingReview: any = null;
  isSubmitting = false;
  deleteConfirmId: number | null = null;

  toast: { message: string; type: 'success' | 'error' } | null = null;

  currentPage = 0;
  pageSize = 5;

  constructor(
    private readonly reviewsService: ReviewsService,
    private readonly authService: AuthService
  ) {}

  ngOnInit(): void {
    if (this.projectId) this.loadReviews();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['projectId'] && this.projectId) this.loadReviews();
    if (changes['revieweeId'] && this.revieweeId) this.loadReviews();
  }

  private loadReviews(): void {
    this.loading = true;

    // freelancer profile reviews
    if (this.revieweeId) {
      this.reviewsService
        .getUserReviews(this.revieweeId)
        .pipe(
          catchError(() => {
            this.loading = false;
            return of([] as Review[]);
          })
        )
        .subscribe(data => {
          this.reviews = data;
          this.buildSummary();
          this.loading = false;
        });
      return;
    }

    // project reviews
    this.reviewsService
      .getProjectReviews(this.projectId)
      .pipe(
        catchError(() => {
          this.loading = false;
          return of([] as Review[]);
        })
      )
      .subscribe(data => {
        this.reviews = data;
        this.buildSummary();
        this.loading = false;
      });
  }

  private buildSummary(): void {
    const total = this.reviews.length;
    if (total === 0) {
      this.summary = { average: 0, total: 0, distribution: [] };
      return;
    }
    const sum = this.reviews.reduce((s, r) => s + (r.rating || 0), 0);
    const dist = [5, 4, 3, 2, 1].map(stars => {
      const count = this.reviews.filter(r => Math.round(r.rating) === stars).length;
      return { stars, count, percent: Math.round((count / total) * 100) };
    });
    this.summary = { average: +(sum / total).toFixed(1), total, distribution: dist };
  }

  private get filteredReviews(): Review[] {
    if (!this.ratingFilter) return this.reviews;
    return this.reviews.filter(r => Math.round(r.rating) === this.ratingFilter);
  }

  get pagedReviews(): Review[] {
    const start = this.currentPage * this.pageSize;
    return this.filteredReviews.slice(start, start + this.pageSize);
  }

  get totalPages(): number {
    return Math.ceil(this.filteredReviews.length / this.pageSize);
  }

  openModal(review?: any): void {
    this.editingReview = review || null;
    this.modalOpen = true;
  }

  closeModal(): void {
    this.modalOpen = false;
    this.editingReview = null;
  }

  onSubmit(payload: ReviewPayload): void {
    this.isSubmitting = true;

    const revieweeId = payload.reviewee_id ?? this.revieweeId;
    if (!revieweeId) {
      this.isSubmitting = false;
      this.showToast('Failed to submit review: missing reviewee.', 'error');
      return;
    }

    // If editing, backend expects update by id (review id must exist)
    if (this.editingReview?.id) {
      const obs = this.reviewsService.updateReview(this.editingReview.id, {
        rating: payload.rating,
        comment: payload.comment
      });

      obs.pipe(catchError(() => of(null))).subscribe(result => {
        this.isSubmitting = false;
        if (result) {
          this.showToast('Review updated successfully!', 'success');
          this.closeModal();
          this.loadReviews();
        } else {
          this.showToast('Failed to update review. Please try again.', 'error');
        }
      });
      return;
    }

    // Otherwise, create new
    const obs = this.reviewsService.createReview({
      project_id: payload.project_id,
      reviewee_id: revieweeId,
      rating: payload.rating,
      comment: payload.comment
    });

    obs.pipe(catchError(() => of(null))).subscribe(result => {
      this.isSubmitting = false;
      if (result) {
        this.showToast('Review submitted successfully!', 'success');
        this.closeModal();
        this.loadReviews();
      } else {
        this.showToast('Failed to submit review. Please try again.', 'error');
      }
    });
  }

  confirmDelete(id: number): void {
    this.deleteConfirmId = id;
  }

  cancelDelete(): void {
    this.deleteConfirmId = null;
  }

  deleteReviewConfirmed(): void {
    if (!this.deleteConfirmId) return;

    const id = this.deleteConfirmId;
    this.deleteConfirmId = null;

    this.reviewsService
      .deleteReview(id)
      .pipe(catchError(() => of(null)))
      .subscribe(result => {
        if (result) {
          this.showToast('Review deleted successfully!', 'success');
          this.loadReviews();
        } else {
          this.showToast('Failed to delete review. Please try again.', 'error');
        }
      });
  }

  getStarArray(rating: number): boolean[] {
    return Array(5).fill(false).map((_, i) => i < Math.round(rating));
  }

  private isEditWindowExpired(review: Review): boolean {
    const user = this.authService.getCurrentUser();
    if (!user) return true;

    if (user.role === 'admin') return false;

    const createdAt = review.created_at ? new Date(review.created_at) : null;
    if (!createdAt || Number.isNaN(createdAt.getTime())) return true;

    const fifteenMinutesMs = 15 * 60 * 1000;
    return (Date.now() - createdAt.getTime()) > fifteenMinutesMs;
  }

  canEditReview(review: Review): boolean {
    const user = this.authService.getCurrentUser();
    if (!user) return false;

    const isOwner = user.id === review.reviewer_id;
    const isAdmin = user.role === 'admin';
    if (!isOwner && !isAdmin) return false;

    return !this.isEditWindowExpired(review);
  }

  canDeleteReview(review: Review): boolean {
    const user = this.authService.getCurrentUser();
    return !!user && (user.id === review.reviewer_id || user.role === 'admin');
  }

  showToast(message: string, type: 'success' | 'error'): void {
    this.toast = { message, type };
    setTimeout(() => { this.toast = null; }, 3500);
  }

  filledStars(rating: number): number[] {
    return Array(Math.round(rating)).fill(0);
  }

  emptyStars(rating: number): number[] {
    return Array(5 - Math.round(rating)).fill(0);
  }
}
