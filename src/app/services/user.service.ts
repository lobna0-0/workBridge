import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, catchError, map, throwError } from 'rxjs';
import { User } from '../interface/user';

@Injectable({
  providedIn: 'root'
})
export class UserService {

  private url = 'https://workbridge-back-end-production.up.railway.app/api/users';

  constructor(private http: HttpClient) {}

  private handleError(error: HttpErrorResponse) {
    return throwError(() =>
      new Error(error.error?.error || error.message)
    );
  }

  //  GET ALL
  getAllUsers(): Observable<User[]> {
    return this.http.get<any>(this.url).pipe(
      map(res => res.data || res.users || []),
      catchError(this.handleError)
    );
  }
  //  GET BY ID
getUserById(id: string | number): Observable<User> {
  return this.http.get<any>(`${this.url}/${id}`).pipe(
    map(res => Array.isArray(res.user) ? res.user[0] : res.user),
    catchError(this.handleError)
  );
}

  //  CURRENT USER (من الباك)
getCurrentUser(): Observable<User> {
  return this.http.get<any>(`${this.url}/me`).pipe(
    map(res => res.user || res.data?.user || res.data),
    map(user => ({
      id: user?.id ?? user?._id,
      name: user?.name || '',
      email: user?.email || '',
      bio: user?.bio || '',
      role: user?.role,
      image: user?.image || ''
    })),
    catchError(this.handleError)
  );
}

  //  SKILLS
  getUserSkills(userId: string): Observable<any> {
    return this.http.get(`${this.url}/${userId}/skills`).pipe(
      catchError(this.handleError)
    );
  }

  //  UPDATE
// UPDATE
updateUser(id: number | string, data: any): Observable<any> {

  const token = localStorage.getItem('token');

  return this.http.put<any>(
    `${this.url}/${id}`,
    data,
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  ).pipe(
    catchError(this.handleError)
  );
}
  // ✅ DELETE
  deleteUser(id: string | number): Observable<string> {
    return this.http.delete<any>(`${this.url}/${id}`).pipe(
      map(res => res.message),
      catchError(this.handleError)
    );
  }
}