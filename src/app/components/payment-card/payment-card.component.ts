import {
  Component,
  OnDestroy,
  AfterViewInit,
  ViewChild,
  ElementRef,
  Input,
  Output,
  EventEmitter,
  SimpleChanges,
  OnChanges,
  ChangeDetectorRef
} from '@angular/core';

import { PaymentService } from '../../services/payment.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, firstValueFrom } from 'rxjs';
import { Payment } from '../../interface/payment';
import { ProjectService } from '../../services/project.service';

@Component({
  selector: 'app-payment-card',
  standalone: false,
  templateUrl: './payment-card.component.html',
  styleUrl: './payment-card.component.css'
})
export class PaymentCardComponent
  implements OnChanges, AfterViewInit, OnDestroy {

  @ViewChild('cardElement') cardElementRef!: ElementRef;

  @Input() projectId?: number;
  @Input() clientId?: number;
  @Input() freelancerId?: number;
  @Input() amount?: number;

  @Output() paymentSuccess = new EventEmitter<void>();
  @Output() paymentError = new EventEmitter<string>();

  loading = false;
  error = '';
  success = false;
  cardComplete = false;

  isMounting = false;
  paymentLoaded = false;
  canMountStripe = false;

  private destroy$ = new Subject<void>();

  constructor(
    private paymentService: PaymentService,
    private projectService: ProjectService,
    private route: ActivatedRoute,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (this.paymentLoaded) return;

    if (
      this.projectId &&
      this.clientId &&
      this.freelancerId &&
      this.amount != null
    ) {
      this.paymentLoaded = true;
      this.canMountStripe = true;
    }
  }

async ngAfterViewInit(): Promise<void> {

  const projectId = this.route.snapshot.queryParamMap.get('projectId');

  if (!projectId) return;

  this.projectId = Number(projectId);

  try {
    const project: any = await firstValueFrom(
      this.projectService.getProjectById(this.projectId)
    );

    this.clientId = project.client_id;
    this.freelancerId = project.freelancer_id;
    this.amount = project.budget; 

    this.canMountStripe = true;

  } catch (err) {
    this.error = 'Failed to load project data';
    return;
  }

  setTimeout(() => {
    this.maybeMountStripe();
  }, 100);
}
  private async maybeMountStripe(): Promise<void> {
    if (!this.cardElementRef?.nativeElement) return;
    if (!this.canMountStripe) return;
    if (this.isMounting) return;

    this.isMounting = true;

    try {
      await this.paymentService.waitForStripe();

      this.paymentService.mountCardElement(
        this.cardElementRef.nativeElement
      );

      const card = this.paymentService.getCardElement();

      if (!card) return;

      card.on('change', (event: any) => {
        setTimeout(() => {
          this.cardComplete = !!event.complete;

          this.error = event.error ? event.error.message : '';

          this.cdr.detectChanges();
        });
      });

    } catch (err) {
      this.error = 'Stripe failed to initialize';
    } finally {
      this.isMounting = false;
      this.cdr.detectChanges();
      console.log('Stripe ready:', {
      amount: this.amount,
      cardComplete: this.cardComplete
    });
    }
  }

  async pay(): Promise<void> {

    if (this.loading) return;

    if (!this.cardComplete) {
      this.error = 'Card details are incomplete';
      return;
    }

    if (!this.projectId || !this.clientId || !this.freelancerId || !this.amount) {
  this.error = 'Missing payment data';
  return;
}

const payload = {
  project_id: Number(this.projectId),
  client_id: Number(this.clientId),
  freelancer_id: Number(this.freelancerId),
  amount: Number(this.amount)
};

console.log('CREATE INTENT PAYLOAD:', payload);

    this.loading = true;
    this.error = '';

    try {

      // 1️⃣ Create Payment Intent
      const paymentIntentRes: any = await firstValueFrom(
        this.paymentService.createPaymentIntent({
          project_id: this.projectId,
          client_id: this.clientId,
          freelancer_id: this.freelancerId,
          amount: Number(this.amount)
        } as Payment)
      );

      const clientSecret = paymentIntentRes.clientSecret;
      const newPaymentId = paymentIntentRes.paymentId;

      if (!clientSecret) {
        throw new Error('Client secret missing');
      }

      // 2️⃣ Confirm Stripe Payment
      const result = await this.paymentService.confirmStripePayment(clientSecret);

      if (result.error) {
        this.error = result.error.message;
        return;
      }

      if (result.paymentIntent?.status !== 'succeeded') {
        this.error = 'Payment failed';
        return;
      }

      // 3️⃣ Confirm in DB
      await firstValueFrom(
        this.paymentService.confirmPayment(newPaymentId)
      );

      // SUCCESS
      this.success = true;
      this.paymentSuccess.emit();

      setTimeout(() => {
        this.router.navigate(['/client/payment-list']);
      }, 1000);

    } catch (err: any) {
      this.error =
        err?.error?.message ||
        err?.message ||
        'Payment failed';

      this.paymentError.emit(this.error);

    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  resetForm(): void {
    this.success = false;
    this.error = '';
    this.loading = false;
    this.cardComplete = false;

    this.cdr.detectChanges();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}