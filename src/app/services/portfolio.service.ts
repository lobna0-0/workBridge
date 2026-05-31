import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, map, throwError } from 'rxjs';
import { Portfolio } from '../interface/portfolio';

@Injectable({ providedIn: 'root' })
export class PortfolioService {

  private url = 'https://workbridge-back-end-production.up.railway.app/api/portfolio';

  constructor(private http: HttpClient) {}

  private handleError(error: HttpErrorResponse) {
    return throwError(
      () => new Error(error.error?.error || error.message || 'Portfolio error')
    );
  }

  // GET /api/portfolio/freelancer/:id
  getFreelancerPortfolio(freelancerId: number): Observable<Portfolio[]> {
    return this.http.get<any>(`${this.url}/freelancer/${freelancerId}`).pipe(
      map(res => Array.isArray(res) ? res : (res?.data || res?.portfolios || [])),
      catchError(this.handleError)
    );
  }

  // POST /api/portfolio
  createPortfolio(data: {
    title: string;
    description?: string;
    github_url?: string;
    live_demo?: string;

    // ✅ changed: now skill IDs not strings
    skills?: number[];

    image?: File | null;
    file?: File | null;
  }): Observable<Portfolio> {

    const form = new FormData();

    form.append('title', data.title);

    if (data.description) form.append('description', data.description);
    if (data.github_url) form.append('github_url', data.github_url);
    if (data.live_demo) form.append('live_demo', data.live_demo);

    // ✅ send skills array
    if (data.skills?.length) {
      form.append('technologies', JSON.stringify(data.skills));
    }

    if (data.image) form.append('image', data.image);
    if (data.file) form.append('file', data.file);

    return this.http.post<any>(this.url, form).pipe(
      map(res => res?.portfolio || res?.data || res),
      catchError(this.handleError)
    );
  }

  // DELETE /api/portfolio/:id
  deletePortfolio(id: number): Observable<void> {
    return this.http.delete<any>(`${this.url}/${id}`).pipe(
      map(() => undefined),
      catchError(this.handleError)
    );
  }
}