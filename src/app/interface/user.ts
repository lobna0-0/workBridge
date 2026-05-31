export interface User {
  id?: number;
  name: string;
  email: string;
  password?: string;

  role: 'client' | 'freelancer' | 'admin';

  bio?: string;
  image?: string;
  rating?: number;
  verified?: boolean;

  created_at?: string;
  updated_at?: string;

  // Backend joins
  skills?: string[];
  projects?: number;
  proposals?: number;
  submissions?: number;
}
