export interface Submission {
  id?: number;
  project_id: number;
  freelancer_id: number;
  client_id?: number;
  file_url: string;
  message: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at?: string;
  updated_at?: string;

  // Extended joins from backend
  project?: {
    id: number;
    title: string;
    client: { name: string; email: string; image: string; rating: number };
    freelancer: { name: string; email: string; image: string; rating: number };
    categories: { name: string };
  };
  freelancer?: { name: string; email: string; image: string; rating: number };
}

export interface PaginatedSubmissions {
  data: Submission[];
  total: number;
  page: number;
  limit: number;
}
