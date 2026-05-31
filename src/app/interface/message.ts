export interface Message {
  id: number;
  project_id: number;
  sender_id: number;
  receiver_id?: number; 
  content: string;
  is_read: boolean;
  created_at: string;
}