import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription, catchError, of } from 'rxjs';
import { AuthService } from '../../../services/auth.service';
import { ProjectService } from '../../../services/project.service';
import { SubmissionService } from '../../../services/submissions.service';
import { Submission } from '../../../interface/submission';
import { NotificationService } from '../../../services/notification.service';
import { Project } from '../../../interface/project';

interface ClientProject {
  id: number;
  title: string;
  description: string;
  freelancer: string;
  freelancerId?: number;
  budget: number;
  status: string;
  progress: number;
  deadline: string;
  daysLeft: number;
  initials: string;
  submissions: Submission[];
  submissionLoading: boolean;
  //  inline editing
  editing: boolean;
  tempTitle: string;
  tempDescription: string;
  tempBudget: number;
  tempDeadline: string;
  tempStatus: string;
  showReviews?: boolean;
}

@Component({
  selector: 'app-project',
  standalone: false,
  templateUrl: './project.component.html',
  styleUrls: ['./project.component.css']
})
export class ProjectComponent implements OnInit, OnDestroy {

  projects: ClientProject[] = [];
  filteredProjects: ClientProject[] = [];
  isLoading = true;
  hasError = false;
  searchTerm = '';
  statusFilter = '';
  currentTab: 'overview' | 'submissions' = 'overview';
  clientId!: number;

  totalSubmissions = 0;
  updatingSubmissionId: number | null = null;
  private realtimeSub?: any;
  private subscriptions = new Subscription();

  

  constructor(
    private authService: AuthService,
    private projectService: ProjectService,
    private submissionService: SubmissionService,
    private notificationService: NotificationService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const user = this.authService.getCurrentUser();
    if (!user?.id) { this.router.navigate(['/login']); return; }
    this.clientId = user.id;
    this.loadProjects();
  }

  ngOnDestroy(): void {
    this.realtimeSub?.unsubscribe?.();
    this.subscriptions.unsubscribe();
  }

  switchTab(tab: 'overview' | 'submissions'): void {
    this.currentTab = tab;
  }

  private loadProjects(): void {
    this.isLoading = true;
    this.hasError = false;

    const sub = this.projectService.getClientProjects(this.clientId)
      .pipe(catchError(() => of([])))
      .subscribe({
        next: (projects: any[]) => {
          console.log(projects);
          this.projects = projects.map(p => ({
            id: p.id,
            title: p.title || 'Untitled',
            description: p.description || '',
            freelancer: p.freelancer?.name || p.name || 'Not assigned',
            freelancerId: p.freelancer_id,
            budget: p.budget || 0,
            status: p.status || 'open',
            progress: this.getProgress(p.status || 'open'),
            deadline: p.deadline || '',
            daysLeft: this.getDaysLeft(new Date(p.deadline || Date.now())),
            initials: this.getInitials(p.title || 'PJ'),
            submissions: [],
            submissionLoading: false,
            editing: false,
            tempTitle: p.title || '',
            tempDescription: p.description || '',
            tempBudget: p.budget || 0,
            tempDeadline: p.deadline || '',
            tempStatus: p.status || 'open',

          }));
          this.filteredProjects = [...this.projects];
          this.loadSubmissions();
          this.setupRealtime();
          this.isLoading = false;
        },
        error: () => {
          this.hasError = true;
          this.isLoading = false;
        }
      });

    this.subscriptions.add(sub);
  }

  private setupRealtime(): void {
    this.realtimeSub = this.submissionService.listenToUserSubmissions(
      this.clientId, 'client', () => this.loadSubmissions()
    );
  }

  private loadSubmissions(): void {
    this.projects.forEach(project => {
      project.submissionLoading = true;
      this.submissionService.getSubmissionsByProject(project.id).subscribe({
        next: (subs: Submission[]) => {
          project.submissions = subs || [];
          project.submissionLoading = false;
          this.calculateTotalSubmissions();
        },
        error: () => { project.submissionLoading = false; }
      });
    });
  }

  private calculateTotalSubmissions(): void {
    this.totalSubmissions = this.projects.reduce((sum, p) => sum + p.submissions.length, 0);
  }

  hasSubmissions(): boolean {
    return this.projects.some(p => p.submissions.length > 0);
  }

  hasPendingSubmissions(): boolean {
    return this.projects.some(p => p.submissions.some(s => s.status === 'pending'));
  }

  pendingSubmissionsCount(): number {
    return this.projects.reduce((sum, p) =>
      sum + p.submissions.filter(s => s.status === 'pending').length, 0
    );
  }

  //  Inline edit
  toggleEdit(project: ClientProject): void {
    project.editing = !project.editing;
    if (project.editing) {
      project.tempTitle = project.title;
      project.tempDescription = project.description;
      project.tempBudget = project.budget;
      project.tempDeadline = project.deadline;
      project.tempStatus = project.status;
    }
  }

  saveUpdate(project: ClientProject): void {
  const updates:any = {
    title: project.tempTitle,
    description: project.tempDescription,
    budget: project.tempBudget,
    deadline: project.tempDeadline,
    status: project.tempStatus  
  };
  this.projectService.updateProject(project.id, updates).subscribe({
    next: () => {
      project.title = project.tempTitle;
      project.description = project.tempDescription;
      project.budget = project.tempBudget;
      project.deadline = project.tempDeadline;
      project.status = project.tempStatus;        //  update local status
      project.progress = this.getProgress(project.status); //  recalculate
      project.daysLeft = this.getDaysLeft(new Date(project.deadline));
      project.editing = false;
      this.filteredProjects = [...this.projects];
    },
    error: (err) => { console.error('Save failed:', err); }
  });
  }

  //  Approve → mark project complete + notify freelancer
  approveSubmission(submissionId: number, projectId: number, freelancerId?: number): void {
    this.updatingSubmissionId = submissionId;
    this.submissionService.updateSubmissionStatus(submissionId, 'approved').subscribe({
      next: () => {
        this.projectService.updateProject(projectId, { status: 'completed' }).subscribe({
          next: (updatedProject) => {
            // Optimistic UI update
            const project = this.projects.find(p => p.id === projectId);
            if (project) {
              project.status = 'completed';
              project.progress = 100;
              project.daysLeft = 0;
            }
            //  Notify freelancer
            if (freelancerId) {
              this.notificationService.createNotification({
                user_id: freelancerId,
                title: 'Work Approved!',
                message: 'Your submission has been approved. The project is now completed.',
                type: 'submission'
              }).subscribe();
            }
            this.updatingSubmissionId = null;
            // Quick refresh
            setTimeout(() => this.loadProjects(), 500);
          },
          error: (err) => {
            console.error('Project update failed:', err);
            this.updatingSubmissionId = null;
          }
        });
      },
      error: () => { this.updatingSubmissionId = null; }
    });
  }

  //  Reject → notify freelancer to resubmit
  rejectSubmission(submissionId: number, freelancerId?: number, projectTitle?: string): void {
    this.updatingSubmissionId = submissionId;
    this.submissionService.updateSubmissionStatus(submissionId, 'rejected').subscribe({
      next: () => {
        if (freelancerId) {
          this.notificationService.createNotification({
            user_id: freelancerId,
            title: 'Submission Needs Revision',
            message: `Your submission for "${projectTitle || 'the project'}" needs revision. Please review and resubmit.`,
            type: 'proposal'
          }).subscribe();
        }
        this.updatingSubmissionId = null;
        this.loadSubmissions();
      },
      error: () => { this.updatingSubmissionId = null; }
    });
  }

filterProjects(): void {
  this.filteredProjects = this.projects.filter(p => {
      const searchMatch = !this.searchTerm ||
      p.title.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
      p.freelancer.toLowerCase().includes(this.searchTerm.toLowerCase());
      const statusMatch = !this.statusFilter || p.status === this.statusFilter;
    return searchMatch && statusMatch;
  });
}

  openChat(id: number): void { this.router.navigate([`/client/chat/${id}`]); }
  viewProposals(id: number): void { this.router.navigate([`/client/proposals-on-job/${id}`]); }
  payNow(id: number): void { this.router.navigate(['/client/payment-card'], {
      queryParams: {
        projectId: id
      }
    }); }
  retryLoad(): void { this.loadProjects(); }

  private getProgress(status: string): number {
    const map: Record<string, number> = { open: 25, in_progress: 65, completed: 100, cancelled: 0 };
    return map[status] ?? 0;
  }

  private getDaysLeft(deadline: Date): number {
    return Math.max(0, Math.ceil((deadline.getTime() - Date.now()) / 86400000));
  }

  private getInitials(title: string): string {
    return (title || 'PJ').split(' ').slice(0, 2).map(t => t[0]?.toUpperCase() || '').join('');
  }

  selectedProjectForReview: any = null;

openReview(project: any) {
  this.selectedProjectForReview = project;
  document.body.style.overflow = 'hidden'; 
}

closeReview() {
  this.selectedProjectForReview = null;
  document.body.style.overflow = 'auto';
}
// ================= PAGINATION =================

// Overview Pagination
overviewPage = 1;
overviewPageSize = 6;

// Submissions Pagination
submissionsPage = 1;
submissionsPageSize = 4;
// ================= OVERVIEW =================

get paginatedOverviewProjects(): ClientProject[] {

  const start =
    (this.overviewPage - 1) * this.overviewPageSize;

  const end =
    start + this.overviewPageSize;

  return this.filteredProjects.slice(start, end);
}

onOverviewPageChange(page: number): void {
  this.overviewPage = page;
}

// ================= SUBMISSIONS =================

get projectsWithSubmissions(): ClientProject[] {

  return this.filteredProjects.filter(
    p => p.submissions.length > 0 || p.submissionLoading
  );
}

get paginatedSubmissionProjects(): ClientProject[] {

  const start =
    (this.submissionsPage - 1) * this.submissionsPageSize;

  const end =
    start + this.submissionsPageSize;

  return this.projectsWithSubmissions.slice(start, end);
}

onSubmissionsPageChange(page: number): void {
  this.submissionsPage = page;
}
}