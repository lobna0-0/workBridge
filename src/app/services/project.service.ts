import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, catchError, map, throwError } from 'rxjs';
import { Project } from '../interface/project';

@Injectable({
  providedIn: 'root'
})
export class ProjectService {

  private url = 'https://workbridge-back-end-production.up.railway.app/api/projects';

  constructor(private http: HttpClient) {}

  private handleError(error: HttpErrorResponse) {
    return throwError(() =>
      new Error(error.error?.error || error.message || 'Unknown error')
    );
  }

// ================= CREATE =================
createProject(data: any): Observable<Project> {
  return this.http.post<any>(this.url, data).pipe(
    map(res => res.data),
    catchError(this.handleError)
  );
}

// ================= UPDATE =================
updateProject(id: string | number, data: any): Observable<Project> {
  return this.http.put<any>(`${this.url}/${id}`, data).pipe(
    map(res => res.data),
    catchError(this.handleError)
  );
}

  // ================= GET ALL =================
  getAllProjects(): Observable<Project[]> {
    return this.http.get<any>(this.url).pipe(
      map(res => res.data || []),
      catchError(this.handleError)
    );
  }
  // ================= CLIENT PROJECTS =================
  getClientProjects(clientId: string | number): Observable<Project[]> {
    return this.http.get<any>(`${this.url}/client/${clientId}`).pipe(
      map(res => res.data || []),
      catchError(this.handleError)
    );
  }

  // ================= FREELANCER PROJECTS =================
  getFreelancerProjects(freelancerId: string | number): Observable<Project[]> {
    return this.http.get<any>(`${this.url}/freelancer/${freelancerId}`).pipe(
      map(res => res.data || []),
      catchError(this.handleError)
    );
  }

  // ================= GET BY ID =================
  getProjectById(id: string | number): Observable<Project> {
    return this.http.get<any>(`${this.url}/${id}`).pipe(
      map(res => res.data),
      catchError(this.handleError)
    );
  }

  // ================= UPDATE =================
  // updateProject(id: string | number, data: any): Observable<Project> {
  //   return this.http.put<any>(`${this.url}/${id}`, data).pipe(
  //     map(res => res.project),
  //     catchError(this.handleError)
  //   );
  // }

  // ================= DELETE =================
  deleteProject(id: string | number): Observable<string> {
    return this.http.delete<any>(`${this.url}/${id}`).pipe(
      map(res => res.message),
      catchError(this.handleError)
    );
  }

  // ================= GET OR CREATE =================
  getOrCreateProject(clientId: number, freelancerId: number): Observable<Project> {
    return this.http.post<any>(`${this.url}/get-or-create`, {
      client_id: clientId,
      freelancer_id: freelancerId
    }).pipe(
      map(res => res.data),
      catchError(this.handleError)
    );
  }
}