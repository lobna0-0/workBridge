import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription, catchError, of } from 'rxjs';
import { PaymentService } from '../../../services/payment.service';
import { AuthService } from '../../../services/auth.service';
import { AlertService } from '../../../services/alert.service';

interface AdminPayment {
  id: number;
  project_id: number;
  project_title?: string;
  amount: number;
  status: string;
  created_at: string;
}

@Component({
  selector: 'app-all-payments',
  standalone: false,
  templateUrl: './all-payments.component.html',
  styleUrl: './all-payments.component.css'
})
export class AllPaymentsComponent implements OnInit, OnDestroy {
  allPayments: AdminPayment[] = [];
  filteredPayments: AdminPayment[] = [];

  isLoading = true;
  hasError = false;

  paymentSearch = '';
  paymentStatusFilter = '';

  paymentsPage = 1;
  pageSize = 10;

  private subscriptions = new Subscription();

  constructor(
    private paymentService: PaymentService,
    private authService: AuthService,
    private router: Router,
    private alertService: AlertService
  ) {}

  ngOnInit(): void {
    const user = this.authService.getCurrentUser();
    if (!user?.id) {
      this.router.navigate(['/login']);
      return;
    }

    this.loadPayments();
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  private loadPayments(): void {
    this.isLoading = true;
    this.hasError = false;

    const sub = this.paymentService
      .getAllPayments()
      .pipe(
        catchError((err) => {
          console.error('Payments error:', err);
          this.hasError = true;
          this.isLoading = false;
          return of([]);
        })
      )
      .subscribe((res: any) => {
        const payments = res?.data || res || [];

        this.allPayments = (payments as any[]).map((p: any) => ({
          id: p.id,
          project_id: p.project_id,
          project_title: p.project?.title || `Project #${p.project_id}`,
          amount: p.amount || 0,
          status: p.status || 'pending',
          created_at: p.created_at || ''
        }));

        this.filteredPayments = [...this.allPayments];
        this.isLoading = false;
      });

    this.subscriptions.add(sub);
  }

  filterPayments(): void {
    this.paymentsPage = 1;

    this.filteredPayments = this.allPayments.filter((p) => {
      const matchSearch =
        !this.paymentSearch ||
        p.id.toString().includes(this.paymentSearch) ||
        p.project_title?.toLowerCase().includes(this.paymentSearch.toLowerCase());

      const matchStatus =
        !this.paymentStatusFilter || p.status === this.paymentStatusFilter;

      return matchSearch && matchStatus;
    });
  }

  async deletePayment(id: number): Promise<void> {
    const confirmed = await this.alertService.showConfirm(
      'Delete/refund this payment?',
      'Confirm deletion',
      'warning',
      'Delete',
      'Cancel'
    );
    if (!confirmed) return;

    this.paymentService.deletePayment(id).subscribe({
      next: () => {
        this.allPayments = this.allPayments.filter((p) => p.id !== id);
        this.filterPayments();
      },
      error: () => {
        this.alertService.showAlert('Delete failed', 'Error', 'error');
      }
    });
  }

  async viewPaymentDetails(id: number): Promise<void> {
    const payment = this.allPayments.find((p) => p.id === id);

    if (!payment) {
      await this.alertService.showAlert('Payment details not found', 'Payment not found', 'warning');
      return;
    }

    await this.alertService.showAlert(
      `Payment #${id}\n` +
        `Project: ${payment.project_title}\n` +
        `Amount: $${payment.amount.toLocaleString()}\n` +
        `Status: ${payment.status}\n` +
        `Date: ${new Date(payment.created_at).toLocaleDateString()}`,
      'Payment details',
      'info'
    );
  }

  retryLoad(): void {
    this.loadPayments();
  }

  get paginatedPayments(): AdminPayment[] {
    const start = (this.paymentsPage - 1) * this.pageSize;
    return this.filteredPayments.slice(start, start + this.pageSize);
  }
}

