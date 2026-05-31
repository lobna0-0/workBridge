import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { PaymentService } from '../../../../services/payment.service';
import { Payment } from '../../../../interface/payment';
import { AlertService } from '../../../../services/alert.service';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-payment-details',
  standalone: false,
  templateUrl: './payment-details.component.html',
  styleUrl: './payment-details.component.css'
})
export class PaymentDetailsComponent implements OnInit, OnDestroy {

  payment: Payment | null = null;
  loading = false;
  error = '';
  paymentId: number | null = null;

  private destroy$ = new Subject<void>();

  constructor(
    private paymentService: PaymentService,
    private activatedRoute: ActivatedRoute,
    private router: Router,
    private alertService: AlertService
  ) {}
  

  ngOnInit(): void {
    this.activatedRoute.params
      .pipe(takeUntil(this.destroy$))
      .subscribe(params => {
        this.paymentId = +params['id'];
        if (this.paymentId) {
          this.loadPaymentDetails();
        } else {
          this.error = 'Invalid payment ID';
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadPaymentDetails(): void {
    if (!this.paymentId) return;

    this.loading = true;
    this.error = '';

    this.paymentService.getPayment(this.paymentId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data) => {
          console.log('Payment Details:', data);
          this.payment = data;
          this.loading = false;
        },
        error: (err) => {
          console.error('Error loading payment details:', err);
          this.error = 'Failed to load payment details. Please try again.';
          this.loading = false;
        }
      });
  }

  goBack(): void {
    this.router.navigate(['/client/payment-list']);
  }

  async deletePayment(): Promise<void> {
    if (!this.paymentId) return;

    const confirmed = await this.alertService.showConfirm(
      'Are you sure you want to delete this payment?',
      'Confirm deletion'
    );
    if (!confirmed) return;

    this.paymentService.deletePayment(this.paymentId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.router.navigate(['/client/payment-list']);
        },
        error: (err) => {
          console.error('Error deleting payment:', err);
          this.error = 'Failed to delete payment. Please try again.';
        }
      });
  }

  formatDate(date: string | undefined): string {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getStatusColor(status: string): string {
    return status === 'paid' ? 'status-paid' : 'status-pending';
  }
}
