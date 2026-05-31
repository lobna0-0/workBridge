import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, map, throwError } from 'rxjs';

export interface Review {
  id?: number;
  project_id?: number;
  reviewer_id?: number;
  reviewee_id?: number;
  reviewer_name?: string;
  name?: string;
  rating: number;
  comment: string;
  created_at?: string;
  date?: string;
}
export interface ReviewPayload {
  project_id: number;
  reviewee_id: number;
  rating: number;
  comment: string;
}

export type ReviewCreatePayload = {
  project_id: number;
  reviewee_id: number;
  rating: number;
  comment: string;
};

export type ReviewUpdatePayload = {
  rating: number;
  comment: string;
};

@Injectable({
  providedIn: 'root'
})
export class ReviewsService {
  private apiUrl = 'https://workbridge-back-end-production.up.railway.app/api/reviews';

  constructor(private http: HttpClient) {}

  private handleError = (error: HttpErrorResponse) => {
    return throwError(() => new Error(error.error?.error || 'Server error'));
  };

  // GET project reviews
  getProjectReviews(projectId: number) {
    return this.http.get<any>(`${this.apiUrl}/project/${projectId}`).pipe(
      map(res => res.data || []),
      catchError(this.handleError)
    );
  }

  // GET user reviews
  getUserReviews(userId: number, type: 'reviewer' | 'reviewee' = 'reviewee') {
    return this.http.get<any>(`${this.apiUrl}/user/${userId}?type=${type}`).pipe(
      map(res => res.data || []),
      catchError(this.handleError)
    );
  }

  // CREATE REVIEW
  createReview(payload: ReviewCreatePayload) {
    return this.http.post<any>(`${this.apiUrl}`, payload).pipe(
      map(res => res.data),
      catchError(this.handleError)
    );
  }

  // UPDATE REVIEW (edit)
  updateReview(reviewId: number, payload: ReviewUpdatePayload) {
    // Assumes backend supports PATCH /api/reviews/:id
    return this.http.patch<any>(`${this.apiUrl}/${reviewId}`, payload).pipe(
      map(res => res.data),
      catchError(this.handleError)
    );
  }

  // DELETE REVIEW
  deleteReview(reviewId: number) {
    // Assumes backend supports DELETE /api/reviews/:id
    return this.http.delete<any>(`${this.apiUrl}/${reviewId}`).pipe(
      map(res => res.data ?? res),
      catchError(this.handleError)
    );
  }

  // GET ALL REVIEWS (ADMIN)
  getAllReviews() {
    return this.http.get<any>(`${this.apiUrl}/admin/all`).pipe(
      map(res => res.data || []),
      catchError(this.handleError)
    );
  }
}
