import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, catchError, map, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { Payment } from '../interface/payment';
import { loadStripe, Stripe, StripeElements, StripeCardElement } from '@stripe/stripe-js';

@Injectable({
  providedIn: 'root'
})
export class PaymentService {

  private url = 'https://workbridge-back-end-production.up.railway.app/api/payments';

  private stripe: Stripe | null = null;
  private elements: StripeElements | null = null;
  private cardElement: StripeCardElement | null = null;

  private stripeReady: Promise<Stripe | null>;

  constructor(private http: HttpClient) {
    // Ensure components can safely wait for Stripe to be initialized
    this.stripeReady = this.initStripe();
  }

  // ================= ERROR =================
  private handleError(error: any) {
    return throwError(() =>
      new Error(error.error?.error || error.message || 'Payment error')
    );
  }

  // ================= STRIPE INIT =================
  private async initStripe(): Promise<Stripe | null> {
    this.stripe = await loadStripe(environment.stripePublicKey);
    return this.stripe;
  }

  async waitForStripe(): Promise<void> {
    await this.stripeReady;
  }

  isStripeReady(): boolean {
    return !!this.stripe;
  }

  mountCardElement(domElement: HTMLElement) {
    if (!this.stripe) return;

    this.elements = this.stripe.elements();

    this.cardElement = this.elements.create('card', {
      style: {
        base: {
          fontSize: '16px',
          color: '#424770'
        }
      }
    });

    this.cardElement.mount(domElement);
  }

  getCardElement(): StripeCardElement | null {
    return this.cardElement;
  }

  // ================= PAYMENTS API =================

  createPaymentIntent(data: Payment): Observable<any> {
    return this.http.post(`${this.url}/create-intent`, data).pipe(
      catchError(this.handleError)
    );
  }

  confirmStripePayment(clientSecret: string): Promise<any> {
    if (!this.stripe || !this.cardElement) {
      throw new Error('Stripe not initialized');
    }

    return this.stripe.confirmCardPayment(clientSecret, {
      payment_method: {
        card: this.cardElement
      }
    });
  }

  getAllPayments(): Observable<Payment[]> {
    return this.http.get<any>(this.url).pipe(
      map(res => res.data || res || []),
      catchError(this.handleError)
    );
  }

  getAllPaymentsAdmin(): Observable<Payment[]> {
    return this.http.get<any>(this.url).pipe(
      map(res => res.data || res || []),
      catchError(this.handleError)
    );
  }

getPayment(id: number | string): Observable<Payment> {
  return this.http.get<any>(`${this.url}/${id}`).pipe(
    map(res => {
      console.log('Payment API Response:', res);

      return res.data ||
             res.payment ||
             res;
    }),
    catchError(this.handleError)
  );
}
  getFreelancerPayments(id: number | string): Observable<Payment[]> {
    return this.http.get<any>(`${this.url}/freelancer/${id}`).pipe(
      map(res => res?.data ?? []),
      catchError(this.handleError)
    );
  }

  getClientPayments(id: number | string): Observable<Payment[]> {
    return this.http.get<any>(`${this.url}/client/${id}`).pipe(
      map(res => res?.data ?? []),
      catchError(this.handleError)
    );
  }

  confirmPayment(id: number | string): Observable<any> {
    return this.http.patch(`${this.url}/${id}/confirm`, {}).pipe(
      catchError(this.handleError)
    );
  }

  deletePayment(id: number | string): Observable<{ message: string }> {
    return this.http.delete<any>(`${this.url}/${id}`).pipe(
      map(res => ({
        message: res?.message || 'Payment deleted'
      })),
      catchError(this.handleError)
    );
  }
}
