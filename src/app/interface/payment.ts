export interface Payment {
  id?: number;
  created_at?: string;
  stripe_payment_intent: string;
  stripe_status?: string; // requires_action, processing, succeeded etc.
  payment_method?: string;

  project_id: number;
  client_id: number;
  freelancer_id: number;
    // NEW
  platform_fee?: number;
  freelancer_amount?: number;
  amount: number;
  status: 'pending' | 'paid' | 'refunded';
  
  // Joins
  project?: {
    id: number;
    title: string;
    client: { name: string; email: string };
    freelancer: { name: string; rating: number };
  };
  client?: { name: string; email: string; image: string };
  freelancer?: { name: string; email: string; image: string; rating: number };
}

export interface PaginatedPayments {
  data: Payment[];
  total: number;
  page: number;
  limit: number;
}

export interface PaymentIntentResponse {
  clientSecret: string;
  paymentId: number;
  message: string;
}
