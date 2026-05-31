import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, tap, catchError, throwError, map } from 'rxjs';
import { User } from '../interface/user';

interface AuthResponse {
  message: string;
  user: User;
  token?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private url = 'https://workbridge-back-end-production.up.railway.app/api/users';
  private currentUser: User | null = null;
  private isLoggedIn = false;

  constructor(private http: HttpClient) {
    const user = this.getUserFromStorage();
    const token = this.getToken();

    if (user && token) {
      this.currentUser = user;
      this.isLoggedIn = true;
    }
  }

  private handleError(error: HttpErrorResponse) {
    return throwError(() =>
      new Error(error.error?.message || error.error?.error || 'Auth error')
    );
  }

  // ✅ REGISTER (مفيش token)
  register(data: FormData): Observable<User> {
    return this.http.post<any>(`${this.url}/register`, data).pipe(
      map(res => res.user),
      catchError(this.handleError)
    );
  }

  // ✅ LOGIN
  login(email: string, password: string): Observable<any> {
    return this.http.post<any>(`${this.url}/login`, { email, password }).pipe(
      tap(res => this.setAuth(res.user, res.token)),
      map(res => res),
      catchError(this.handleError)
    );
  }


  // ✅ GOOGLE LOGIN
  loginWithGoogle(token: string): Observable<any> {

    return this.http.post<any>(

    `${this.url}/google-login`,
    { token },
    {
      headers: {
        'Content-Type': 'application/json'
      }
    }
  ).pipe(
    tap(res => this.setAuth(res.user, res.token)),
    catchError(this.handleError)
  );
}

  //  FORGOT PASSWORD (request reset token)
  forgotPassword(email: string): Observable<any> {
    return this.http.post<any>(`${this.url}/forgot-password`, { email }).pipe(
      catchError(this.handleError)
    );
  }

  //  RESET PASSWORD (use token from email)
resetPassword(token: string, newPassword: string): Observable<any> {
  return this.http.post(`${this.url}/reset-password`, {
    token,
    newPassword
  });
}


  private setAuth(user: User, token: string) {
    const normalized = this.normalizeUser(user);

    localStorage.setItem('user', JSON.stringify(normalized));
    localStorage.setItem('token', token);

    this.currentUser = normalized;
    this.isLoggedIn = true;
  }

  
  getCurrentUser(): User | null {
    // Ensure we always return a normalized object (in case storage shape differs)
    if (this.currentUser) return this.normalizeUser(this.currentUser);

    const fromStorage = this.getUserFromStorage();
    return fromStorage ? this.normalizeUser(fromStorage) : null;
  }

  setCurrentUser(user: any) {
  localStorage.setItem('user', JSON.stringify(user));
}

// getCurrentUser() {
//   return JSON.parse(localStorage.getItem('user') || 'null');
// }

  isUserLoggedIn(): boolean {
    return this.isLoggedIn;
  }

  logout() {
    localStorage.clear();
    this.currentUser = null;
    this.isLoggedIn = false;
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  private getUserFromStorage(): User | null {
    try {
      const raw = JSON.parse(localStorage.getItem('user') || '');
      return raw ? raw as User : null;
    } catch {
      return null;
    }
  }

  private normalizeUser(raw: any): User {
    // Normalize common backend field variations:
    // - id vs _id
    // - name vs fullName vs username vs displayName
    const id = raw?.id ?? raw?._id;
    const candidateName = raw?.name ?? raw?.fullName ?? raw?.username ?? raw?.displayName ?? raw?.email;

    const normalizedRole = (raw?.role === 'admin' || raw?.role === 'freelancer' || raw?.role === 'client')
      ? raw.role
      : 'client';

    return {
      ...raw,
      id: typeof id === 'string' ? (Number.isNaN(Number(id)) ? undefined : Number(id)) : id,
      name: typeof candidateName === 'string' && candidateName.trim().length ? candidateName.trim() : 'Unknown User',
      email: raw?.email ?? '',
      role: normalizedRole
    } as User;
  }


  hasRole(role: string): boolean {
  return this.getCurrentUser()?.role === role;
}

isClient(): boolean {
  return this.getCurrentUser()?.role === 'client';
}

isFreelancer(): boolean {
  return this.getCurrentUser()?.role === 'freelancer';
}

isAdmin(): boolean {
  return this.getCurrentUser()?.role === 'admin';
}
  isLoggedin(): boolean {
    return this.isUserLoggedIn();
  }
}