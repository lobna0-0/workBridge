import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, map, catchError, throwError } from 'rxjs';
import { Submission } from '../interface/submission';

@Injectable({
  providedIn: 'root'
})
export class SubmissionService {

private apiUrl = 'https://workbridge-back-end-production.up.railway.app/api/submissions';

  constructor(private http: HttpClient) {}

  // error handler
  private handleError(error: HttpErrorResponse) {
    return throwError(() =>
      new Error(error.error?.error || error.message || 'Submission error')
    );
  }

  // extract response
  private extract<T>(res: any): T {
    return res?.data ?? res;
  }

  private extractArray<T>(res: any): T[] {
    return res?.data ?? res ?? [];
  }

  // create submission
  createSubmission(data: Partial<Submission>): Observable<Submission> {
    return this.http.post<any>(this.apiUrl, data).pipe(
      map(res => this.extract<Submission>(res)),
      catchError(this.handleError)
    );
  }

  // get by project
  getSubmissionsByProject(projectId: number): Observable<Submission[]> {
    return this.http.get<any>(`${this.apiUrl}/project/${projectId}`).pipe(
      map(res => this.extractArray<Submission>(res)),
      catchError(this.handleError)
    );
  }

  // update status
  updateSubmissionStatus(
    id: number,
    status: 'approved' | 'rejected'
  ): Observable<Submission> {
    return this.http.put<any>(`${this.apiUrl}/${id}`, { status }).pipe(
      map(res => this.extract<Submission>(res)),
      catchError(this.handleError)
    );
  }

  // helper
  getProjectSubmissionStatus(projectId: number) {
    return this.getSubmissionsByProject(projectId).pipe(
      map(subs =>
        subs.length
          ? { status: subs[0].status, submission_id: subs[0].id }
          : null
      )
    );
  }
  // MOCK realtime (بدل socket مؤقتًا)
  listenToSubmissions(projectId: number, callback: () => void) {
      console.warn('Realtime not implemented yet');
  }

  listenToUserSubmissions(
      userId: number,
      role: 'client' | 'freelancer',
      callback: () => void
    ) {
      console.warn('Realtime not implemented yet');
  }
  uploadFile(file: File): Observable<{ url: string }> {
    const formData = new FormData();
    formData.append('file', file);

return this.http.post<any>(`${this.apiUrl}/upload`, formData).pipe(
      map(res => res.data ?? res),
      catchError(err => {
        console.error('Upload failed:', err);
        return throwError(() => new Error('File upload endpoint not ready. Check backend.'));
      })
    );
  }

getLatestSubmission(projectId: number): Observable<Submission | null> {
  return this.http.get<any>(`${this.apiUrl}/latest/${projectId}`).pipe(
    map(res => res?.data ?? res ?? null),
    catchError(this.handleError)
  );
}

// GET ALL SUBMISSIONS (ADMIN)
getAllSubmissions(): Observable<Submission[]> {
  return this.http.get<any>(`${this.apiUrl}/admin/all`).pipe(
    map(res => this.extractArray<Submission>(res)),
    catchError(this.handleError)
  );
}

// DELETE SUBMISSION (ADMIN)
deleteSubmission(id: number): Observable<any> {
  return this.http.delete<any>(`${this.apiUrl}/${id}`).pipe(
    map(res => res),
    catchError(this.handleError)
  );
}
  
}