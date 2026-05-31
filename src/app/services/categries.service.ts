import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, catchError, map, throwError } from 'rxjs';
import { Category } from '../interface/category';

@Injectable({
  providedIn: 'root'
})
export class CategoriesService {

  private url = 'https://workbridge-back-end-production.up.railway.app/api/categories';

  constructor(private http: HttpClient) {}

  private handleError(error: HttpErrorResponse) {
    return throwError(() =>
      new Error(error.error?.error || error.message || 'Unknown error')
    );
  }

  // ================= GET ALL =================
  getCategories(): Observable<Category[]> {
    return this.http.get<any>(this.url).pipe(
      map(res => res.data || []),
      catchError(this.handleError)
    );
  }

  // ================= CREATE =================
  createCategory(name: string): Observable<Category> {
    return this.http.post<any>(this.url, { name }).pipe(
      map(res => res.data),
      catchError(this.handleError)
    );
  }

  // ================= GET BY NAME =================
  getCategoryByName(name: string): Observable<Category | null> {
    return this.http.get<any>(`${this.url}?name=${name}`).pipe(
      map(res => {
        const data = res.data || res;
        return Array.isArray(data) ? data[0] : null;
      }),
      catchError(this.handleError)
    );
  }
  deleteCategory(id: number): Observable<any> {
  return this.http.delete(`${this.url}/${id}`);
}
}