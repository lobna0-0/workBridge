import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, catchError, map, throwError } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SkillsService {

  private api = 'https://workbridge-back-end-production.up.railway.app/api/users';

  constructor(private http: HttpClient) {}

  private handleError(error: HttpErrorResponse) {
    return throwError(() =>
      new Error(error.error?.error || error.message || 'Unknown error')
    );
  }

  // ================= ALL SKILLS =================
  getAllSkills(): Observable<any[]> {
    return this.http.get<any>(`${this.api}/skills/all`).pipe(
      catchError(this.handleError)
    );
  }

  // ================= USER SKILLS =================
  getUserSkills(userId: string | number): Observable<any[]> {
    // backend returns an array directly (user_skills rows with nested skills: { skills: { id, name } })
    return this.http.get<any[]>(`${this.api}/${userId}/skills`).pipe(
      catchError(this.handleError)
    );
  }

  // ================= UPDATE =================
updateUserSkills(userId: number, skills: number[]): Observable<any> {
  // backend expects: PUT /api/users/skills (userId comes from JWT via auth middleware)
  // so the `userId` path param is not used.
  return this.http.put<any>(`${this.api}/skills`, { skills });
}

  // ================= ADD =================
  addUserSkills(skills: number[], selectedSkills: number[]): Observable<any> {
    return this.http.post<any>(`${this.api}/skills`, { skills }).pipe(
      map(res => res.data),
      catchError(this.handleError)
    );
  }

  // ================= DELETE =================
  deleteUserSkills(): Observable<any> {
    return this.http.delete<any>(`${this.api}/skills`).pipe(
      map(res => res.message),
      catchError(this.handleError)
    );
  }
}
