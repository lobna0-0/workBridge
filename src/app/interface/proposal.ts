export interface Proposal {
  id?: number;
  created_at?: string;
  updated_at?: string;
  
  project_id: number;
  freelancer_id: number;

  cover_letter: string;
  bid_amount: number;
  delivery_time: number;

  status: 'pending' | 'accepted' | 'rejected';

  // Extended joins
  project?: {
    id: number;
    title: string;
    client_id: number;
    budget: number;
    status: string;
  };
  freelancer?: {
    id: number;
    name: string;
    email?: string;
    image?: string;
    rating?: number;
  };
}

export interface PaginatedProposals {
  data: Proposal[];
  total: number;
  page: number;
  limit: number;
}
