import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { AuthService } from '../../../services/auth.service';
import { PaymentService } from '../../../services/payment.service';
import { Payment } from '../../../interface/payment';
import { WithdrawalService } from '../../../services/withdrawal.service';

interface FreelancerPayment {
  id: number;
  projectId: number;
  amount: string;
  rawAmount: number;
  platformFee: number;
  freelancerAmount: number;
  status: 'pending' | 'paid' | 'refunded';
  date: string;
  stripeIntent: string | number;
}

@Component({
  selector: 'app-earnings',
  standalone: false,
  templateUrl: './earnings.component.html',
  styleUrl: './earnings.component.css'
})
export class EarningsComponent implements OnInit, OnDestroy {

  user: any = null;
  isLoading = true;
  hasError = false;

  payments: FreelancerPayment[] = [];

  totalEarnings = 0;
  thisMonthEarnings = 0;
  pendingEarnings = 0;
  availableBalance = 0;

  withdrawAmount = 0;
  accountDetails = '';
  isWithdrawing = false;
  withdrawals: any[] = [];
  withdrawMessage: string = '';

earningsPage = 1;
earningsPageSize = 6;

  private subscriptions = new Subscription();

  constructor(
    private authService: AuthService,
    private paymentService: PaymentService,
    private withdrawalService: WithdrawalService
  ) {}

  ngOnInit(): void {
    this.user = this.authService.getCurrentUser();

    if (!this.user?.id) {
      this.hasError = true;
      this.isLoading = false;
      return;
    }

    this.loadPayments();
    this.loadWithdrawals();
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  // ================= LOAD PAYMENTS =================
  private loadPayments(): void {
    this.isLoading = true;
    this.hasError = false;

    const sub = this.paymentService
      .getFreelancerPayments(this.user.id)
      .subscribe({
        next: (payments: Payment[]) => {

          const list = payments || [];

          console.log('RAW PAYMENTS:', list);

          this.payments = list
            .sort((a: any, b: any) =>
              new Date(b.created_at || 0).getTime() -
              new Date(a.created_at || 0).getTime()
            )
            .map((p: any) => {

              const rawAmount =
                Number(p.freelancer_amount || p.amount || 0);

              const platformFee =
                Number(p.platform_fee ?? (rawAmount * 0.1));

              return {
                id: p.id || 0,
                projectId: p.project_id,
                rawAmount,

                amount: `$${rawAmount.toLocaleString()}`,

                platformFee: Number(
  p.platform_fee || (Number(p.amount || 0) * 0.1)
),

freelancerAmount: Number(
  p.freelancer_amount || (Number(p.amount || 0) * 0.9)
),

                status: p.status,

                date: p.created_at
                  ? new Date(p.created_at).toLocaleDateString(
                      'en-US',
                      { month: 'short', day: 'numeric', year: 'numeric' }
                    )
                  : 'Unknown',

                stripeIntent: p.stripe_payment_intent || 0
              };
            });

          // ================= STATS =================
          const paid = list.filter((p: any) => p.status === 'paid');

          this.totalEarnings = paid.reduce(
            (sum: number, p: any) =>
              sum + Number(p.freelancer_amount || p.amount || 0),
            0
          );

          this.pendingEarnings = list
            .filter((p: any) => p.status === 'pending')
            .reduce(
              (sum: number, p: any) =>
                sum + Number(p.freelancer_amount || p.amount || 0),
              0
            );

          const now = new Date();

          this.thisMonthEarnings = paid
            .filter((p: any) => {
              if (!p.created_at) return false;
              const d = new Date(p.created_at);
              return (
                d.getMonth() === now.getMonth() &&
                d.getFullYear() === now.getFullYear()
              );
            })
            .reduce(
              (sum: number, p: any) =>
                sum + Number(p.freelancer_amount || p.amount || 0),
              0
            );

          this.availableBalance =
            this.totalEarnings - this.pendingEarnings;

          this.isLoading = false;
        },
        error: () => {
          this.hasError = true;
          this.isLoading = false;
        }
      });

    this.subscriptions.add(sub);
  }

  // ================= PAGINATION =================
  get paginatedEarnings(): FreelancerPayment[] {
    const start = (this.earningsPage - 1) * this.earningsPageSize;
    return this.payments.slice(start, start + this.earningsPageSize);
  }

  onEarningsPageChange(page: number): void {
    this.earningsPage = page;
  }

  // ================= WITHDRAW =================
  requestWithdrawal(): void {

    if (!this.withdrawAmount || this.withdrawAmount <= 0) {
      this.withdrawMessage = 'Enter a valid amount';
      return;
    }

    if (this.withdrawAmount > this.availableBalance) {
      this.withdrawMessage = 'Insufficient balance';
      return;
    }

    if (!this.accountDetails) {
      this.withdrawMessage = 'Enter account details';
      return;
    }

    const amount = this.withdrawAmount;

    this.isWithdrawing = true;

    const sub = this.withdrawalService
      .createWithdrawal({
        freelancer_id: this.user.id,
        amount,
        account_details: this.accountDetails
      })
      .subscribe({
        next: () => {
          this.withdrawMessage =
            'Withdrawal request sent successfully - it may take a few days to process.';

          this.withdrawAmount = 0;
          this.accountDetails = '';

          this.loadWithdrawals();

          // refresh from backend instead of manual subtract
          this.loadPayments();

          this.isWithdrawing = false;
        },
        error: () => {
          this.withdrawMessage = 'Something went wrong';
          this.isWithdrawing = false;
        }
      });

    this.subscriptions.add(sub);
  }

  // ================= WITHDRAWALS =================
  private loadWithdrawals(): void {

    const sub1 = this.withdrawalService
      .getMyWithdrawals()
      .subscribe({
        next: (data: any[]) => {
          this.withdrawals = data || [];
        }
      });

    const sub2 = this.withdrawalService
      .getBalance()
      .subscribe({
        next: (res: any) => {
          this.availableBalance = res.available || 0;
          this.totalEarnings = res.earnings || this.totalEarnings;
          this.pendingEarnings = res.withdrawn || this.pendingEarnings;
        }
      });

    this.subscriptions.add(sub1);
    this.subscriptions.add(sub2);
  }

  retryLoad(): void {
    this.loadPayments();
  }
}