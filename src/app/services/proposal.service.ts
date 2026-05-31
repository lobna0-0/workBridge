import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, catchError, map, throwError } from 'rxjs';
import { Proposal } from '../interface/proposal';

@Injectable({
  providedIn: 'root'
})
export class ProposalService {

  private url = 'https://workbridge-back-end-production.up.railway.app/api/proposals';

  constructor(private http: HttpClient) {}

  private handleError(error: HttpErrorResponse) {
    return throwError(() =>
      new Error(error.error?.error || error.message || 'Unknown error')
    );
  }

  // ================= CREATE =================
  createProposal(data: any): Observable<Proposal> {
    return this.http.post<any>(this.url, data).pipe(
      map(res => res.data),
      catchError(this.handleError)
    );
  }

  // ================= GET ALL =================
  getAllProposals(): Observable<Proposal[]> {
    return this.http.get<any>(this.url).pipe(
      map(res => res.data || []),
      catchError(this.handleError)
    );
  }

  // ================= BY PROJECT =================
  getProposalsByProject(projectId: string | number): Observable<Proposal[]> {
    return this.http.get<any>(`${this.url}/project/${projectId}`).pipe(
      map(res => res.data || []),
      catchError(this.handleError)
    );
  }

  // ================= BY FREELANCER =================
  getFreelancerProposals(freelancerId: string | number): Observable<Proposal[]> {
    return this.http.get<any>(`${this.url}/freelancer/${freelancerId}`).pipe(
      map(res => res.data || []),
      catchError(this.handleError)
    );
  }

  // ================= BY ID =================
  getProposalById(id: string | number): Observable<Proposal> {
    return this.http.get<any>(`${this.url}/${id}`).pipe(
      map(res => res.data),
      catchError(this.handleError)
    );
  }

  // ================= UPDATE =================
  updateProposal(id: string | number, data: any): Observable<Proposal> {
    return this.http.put<any>(`${this.url}/${id}`, data).pipe(
      map(res => res.data),
      catchError(this.handleError)
    );
  }

  // ================= STATUS =================
  changeProposalStatus(id: string | number, status: 'accepted' | 'rejected'): Observable<any> {
    return this.http.put<any>(`${this.url}/${id}/status`, { status }).pipe(
      map(res => res),
      catchError(this.handleError)
    );
  }

  // ================= DELETE =================
  deleteProposal(id: string | number): Observable<string> {
    return this.http.delete<any>(`${this.url}/${id}`).pipe(
      map(res => res.message),
      catchError(this.handleError)
    );
  }
}