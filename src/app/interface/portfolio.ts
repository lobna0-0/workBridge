export interface Portfolio {
  id?: number;
  freelancer_id?: number;
  title: string;
  description?: string;
  image_url?: string;
  file_url?: string;
  github_url?: string;
  live_demo?: string;
  technologies?: number[];
  created_at?: string;
  freelancer?: {
    id: number;
    name: string;
    image?: string;
    rating?: number;
  };
}