import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subject, catchError, of } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { PaymentService } from '../../../../services/payment.service';
import { AuthService } from '../../../../services/auth.service';
import { AlertService } from '../../../../services/alert.service';
import { Payment } from '../../../../interface/payment';

@Component({
  selector: 'app-payment-list',
  standalone: false,
  templateUrl: './payment-list.component.html',
  styleUrl: './payment-list.component.css'
})
export class PaymentListComponent implements OnInit, OnDestroy {

  allPayments: Payment[] = [];
  filteredPayments: Payment[] = [];
  loading = false;

  paymentsPage = 1;
  pageSize = 9;
  error = '';

  searchTerm = '';
  filterStatus: 'all' | 'pending' | 'paid' = 'all';
  sortBy: 'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc' = 'date-desc';

  private destroy$ = new Subject<void>();

  constructor(
    private paymentService: PaymentService,
    private authService: AuthService,
    private router: Router,
    private alertService: AlertService
  ) {}

  ngOnInit(): void {
    this.loadPayments();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadPayments(): void {
    this.loading = true;
    this.error = '';

    const user = this.authService.getCurrentUser();

    if (!user?.id) {
      this.allPayments = [];
      this.loading = false;
      return;
    }

    //  Load only client's payments
    this.paymentService.getClientPayments(user.id)
      .pipe(catchError(() => of([])), takeUntil(this.destroy$))
      .subscribe({
        next: (payments: any[]) => {
          this.allPayments = payments;
          this.applyFilters();
          this.loading = false;
        },
        error: () => {
          this.error = 'Failed to load payments.';
          this.loading = false;
        }
      });
  }

  applyFilters(): void {
    this.paymentsPage = 1;
    let result = [...this.allPayments];


    if (this.searchTerm) {
      const s = this.searchTerm.toLowerCase();
      result = result.filter(p =>
        p.id?.toString().includes(s) ||
        p.project_id?.toString().includes(s)
      );
    }

    if (this.filterStatus !== 'all') {
      result = result.filter(p => p.status === this.filterStatus);
    }

    result.sort((a, b) => {
      if (this.sortBy === 'date-desc') return new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime();
      if (this.sortBy === 'date-asc') return new Date(a.created_at || 0).getTime() - new Date(b.created_at || 0).getTime();
      if (this.sortBy === 'amount-desc') return (b.amount || 0) - (a.amount || 0);
      return (a.amount || 0) - (b.amount || 0);
    });

    this.filteredPayments = result;
  }

  //  Stats
  get totalPaid(): number {
    return this.allPayments.filter(p => p.status === 'paid').reduce((s, p) => s + (p.amount || 0), 0);
  }

  get pendingCount(): number {
    return this.allPayments.filter(p => p.status === 'pending').length;
  }

  get paidCount(): number {
    return this.allPayments.filter(p => p.status === 'paid').length;
  }

  viewDetails(id: number | undefined): void {
    if (!id) return;
    this.router.navigate([`/client/payment/${id}`]);
  }

  async deletePayment(id: number | undefined): Promise<void> {
    if (!id) return;

    const confirmed = await this.alertService.showConfirm(
      'Delete this payment?',
      'Confirm deletion'
    );
    if (!confirmed) return;

    this.paymentService.deletePayment(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.allPayments = this.allPayments.filter(p => p.id !== id);
          this.applyFilters();
        },
        error: () => {
          this.error = 'Failed to delete payment.';
        }
      });
  }

  get paginatedPayments(): Payment[] {
    const start = (this.paymentsPage - 1) * this.pageSize;
    return this.filteredPayments.slice(start, start + this.pageSize);
  }

  formatDate(date: string | undefined): string {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  }
}
