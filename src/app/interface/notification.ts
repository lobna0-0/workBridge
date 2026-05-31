export interface Notification {
  id: number;

  user_id?: number;

  role?: 'client' | 'freelancer' | 'admin' | string;

  type:
    | 'message'
    | 'proposal'
    | 'payment'
    | 'project'
    | 'system'
    | 'submission'
    | 'review'
    | 'report'
    | 'withdrawal'
    | string;

  title: string;

  message: string;

  project_id?: number;

  related_entity_id?: number;

  sender_id?: number;

  sender_name?: string;

  is_read: boolean;

  created_at: string;

  hidden?: boolean;

  redirect_url?: string;

  event_key?: string;
}