export interface Project {

  id?: number;

  client_id: number;

  freelancer_id?: number;

  title: string;

  description: string;

  budget: number | string;

  deadline: string | Date;

  category_id?: number;

  duration?: string;

  location?: string;

  status: 'open' | 'in_progress' | 'completed' | 'cancelled';

  created_at?: string;

  updated_at?: string;

  category?: {
    id: number;
    name: string;
  };

  client?: {
    id: number;
    name: string;
    email?: string;
    image?: string;
    rating?: number;
  };

  freelancer?: {
    id: number;
    name: string;
    email?: string;
    image?: string;
    rating?: number;
  };

  project_skills?: {
    skills: {
      id: number;
      name: string;
    }
  }[];

  proposals?: any[];

  submissions?: any[];

}