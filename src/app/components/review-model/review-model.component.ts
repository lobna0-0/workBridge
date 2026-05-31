import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';

export interface ReviewPayload {
  rating: number;
  comment: string;
  project_id: number;
  reviewee_id?: number;
}

@Component({
  selector: 'app-review-modal',
  standalone: false,
  templateUrl: './review-model.component.html',
  styleUrl: './review-model.component.css'
})
export class ReviewModelComponent implements OnChanges {
  @Input() isOpen = false;
  @Input() projectId!: number;
  @Input() revieweeId?: number;
  @Input() revieweeName = 'Freelancer';
  @Input() isSubmitting = false;
  @Input() editReview: any = null;

  @Output() close = new EventEmitter<void>();
  @Output() submitted = new EventEmitter<ReviewPayload>();

  rating = 0;
  comment = '';
  touched = false;
  labels = ['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'];

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['editReview'] && this.editReview) {
      this.rating = this.editReview.rating;
      this.comment = this.editReview.comment;
    }
    if (changes['isOpen'] && this.isOpen && !this.editReview) {
      this.rating = 0;
      this.comment = '';
      this.touched = false;
    }
  }

  onRatingChange(r: number): void { this.rating = r; }

  get commentError(): string {
    if (!this.touched) return '';
    if (!this.comment.trim()) return 'Comment is required';
    if (this.comment.trim().length < 20) return 'Comment must be at least 20 characters';
    return '';
  }

  get ratingError(): string {
    if (!this.touched && this.rating === 0) return '';
    return this.rating === 0 ? 'Please select a rating' : '';
  }

  get isValid(): boolean {
    return this.rating > 0 && this.comment.trim().length >= 20;
  }

  submit(): void {
    this.touched = true;
    if (!this.isValid) return;
    this.submitted.emit({
      rating: this.rating,
      comment: this.comment.trim(),
      project_id: this.projectId,
      reviewee_id: this.revieweeId
    });
  }

  closeModal(): void {
    this.close.emit();
  }
}