import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class WithdrawalService {
  private apiUrl = 'https://workbridge-back-end-production.up.railway.app/api/withdrawals';
constructor(private http: HttpClient) {}

  createWithdrawal(data: any) {
    return this.http.post(this.apiUrl, data);
  }

  getMyWithdrawals() {
    return this.http.get<any[]>(`${this.apiUrl}/my`);
  }

  getBalance() {
    return this.http.get<any>(`${this.apiUrl}/balance`);
  }

  // Admin - Get all withdrawals
  getAllWithdrawals() {
    return this.http.get<any[]>(this.apiUrl);
  }

  // Admin - Update withdrawal status
  updateWithdrawalStatus(id: number, status: string) {
    return this.http.patch(`${this.apiUrl}/${id}/status`, { status });
  }
}
