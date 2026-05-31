export interface Report{
    id?: number;
    reporter_id: number;
    reported_user_id: number;
    project_id?: number;
    reason: string;
    type: 'project' | 'user';
    status: 'pending'|'resolved'|'ignored';
    description?: string;
    reported_role?: 'client' | 'freelancer';
    created_at?: string;
}
