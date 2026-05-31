import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { Report } from '../interface/report';

@Injectable({
  providedIn: 'root'
})
export class ReportService {

  url = 'https://workbridge-back-end-production.up.railway.app/api/reports';

  constructor(private http: HttpClient) { }

  createReport(data: Partial<Report>): Observable<any> {
    return this.http.post(`${this.url}`, data);
  }

getAllReports(): Observable<any[]> {
  return this.http.get<any>(`${this.url}`).pipe(
    map(res => Array.isArray(res) ? res : res?.data || [])
  );
}

  getReportById(id: number): Observable<any> {
    return this.http.get(`${this.url}/${id}`);
  }

  updateReport(id: number, data: Partial<Report>): Observable<any> {
    return this.http.put(`${this.url}/${id}`, data);
  }

  deleteReport(id: number): Observable<any> {
    return this.http.delete(`${this.url}/${id}`);
  }
}