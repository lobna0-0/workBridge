import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription, of, forkJoin, finalize } from 'rxjs';
import { catchError } from 'rxjs';
import { AuthService } from '../../../services/auth.service';
import { ProjectService } from '../../../services/project.service';
import { SubmissionService } from '../../../services/submissions.service';
import { NotificationService } from '../../../services/notification.service';
import { AlertService } from '../../../services/alert.service';

interface FreelancerProject {
  id: number;
  title: string;
  client: string;
  clientId: number;
  budget: string;
  deadline: Date | null;
  status: 'open' | 'in_progress' | 'completed' | 'cancelled';
  progress: number;
  initials: string;
  description: string;
  submissionStatus: string | null; // pending, approved, rejected
  latestSubmission: { id: number } | null;
}

@Component({
  selector: 'app-projects',
  standalone: false,
  templateUrl: './projects.component.html',
  styleUrl: './projects.component.css'
})
export class ProjectsComponent implements OnInit, OnDestroy {

  user: any = null;
  isLoading = true;
  hasError = false;
  allProjects: FreelancerProject[] = [];
  filteredProjects: FreelancerProject[] = [];
  statusFilter: 'all' | 'in_progress' | 'completed' | 'open' = 'all';

  projectsPage = 1;
  pageSize = 9;


  statusFilters = [
    { key: 'all' as const, label: 'All' },
    { key: 'in_progress' as const, label: 'In Progress' },
    { key: 'completed' as const, label: 'Completed' },
    { key: 'open' as const, label: 'Open' }
  ];

  private subscriptions = new Subscription();
  private realtimeSubs: any[] = [];

  constructor(
    private authService: AuthService,
    private projectService: ProjectService,
    private submissionService: SubmissionService,
    private notificationService: NotificationService,
    private alertService: AlertService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.user = this.authService.getCurrentUser();
    if (!this.user?.id) {
      this.hasError = true;
      this.isLoading = false;
      return;
    }
    this.loadProjects();
    // Global realtime for user's submissions
    const globalSub = this.submissionService.listenToUserSubmissions(this.user.id, 'freelancer', () => {
      this.loadProjects();
    });
    this.realtimeSubs.push(globalSub);
    // const projectSub = this.projectService.listenToProjects('freelancer', this.user.id, () => {
      // this.loadProjects();
    // });
    // this.realtimeSubs.push(projectSub);
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
    this.realtimeSubs?.forEach?.(sub => sub?.unsubscribe());
  }

  loadProjects(): void {
    this.isLoading = true;
    this.hasError = false;

    const sub = this.projectService.getFreelancerProjects(this.user.id)
      .pipe(catchError(() => of([])))
      .subscribe({
        next: (projects: any[]) => {
          console.log('Raw projects:', projects);
          this.allProjects = (projects || []).map(p => {
            const clientName = p.client?.name || p.client_name || 'Unknown Client';
            return {
              id: p.id,
              title: p.title || 'Untitled Project',
              client: clientName,
              clientId: p.client_id,
              budget: `$${Number(p.budget || 0).toLocaleString()}`,
              deadline: p.deadline ? new Date(p.deadline) : null,
              status: p.status,
              progress: this.calculateProgress(p.status),
              initials: this.getInitials(clientName),
              description: p.description || '',
              submissionStatus: null,
              latestSubmission: null
            };
          }).sort((a, b) => (b.id ?? 0) - (a.id ?? 0));
          // Load statuses and auto-filter
          this.loadSubmissionStatus();
          this.isLoading = false;
        },
        error: () => {
          this.hasError = true;
          this.isLoading = false;
        }
      });

    this.subscriptions.add(sub);
  }

  private loadSubmissionStatus(): void {
    if (this.allProjects.length === 0) {
      this.applyFilter();
      return;
    }

    const statusRequests = this.allProjects.map(project =>
      this.submissionService.getProjectSubmissionStatus(project.id)
    );

    forkJoin(statusRequests).pipe(
      finalize(() => {
        this.applyFilter();
      })
    ).subscribe({
      next: (statuses) => {
        statuses.forEach((status, index) => {
          const project = this.allProjects[index];
          if (project) {
            project.submissionStatus = status?.status || null;
            project.latestSubmission = status?.submission_id
                ? { id: Number(status.submission_id) }
                : null;
          }
        });
      },
      error: (err) => {
        console.error('Failed to load submission statuses:', err);
        this.applyFilter();
      }
    });
  }

  async resubmitWork(projectId: number): Promise<void> {
    const confirmed = await this.alertService.showConfirm(
      'Resubmit work for this project?',
      'Resubmit project'
    );
    if (!confirmed) return;

    this.router.navigate([`/freelancer/submit-work/${projectId}`]);
  }

  applyFilter(): void {
    this.projectsPage = 1;
     const base = this.statusFilter === 'all'
      ? this.allProjects
      : this.allProjects.filter(p => p.status === this.statusFilter);

    // keep newest order always stable
    this.filteredProjects = [...base]
      .sort((a, b) => (b.id ?? 0) - (a.id ?? 0));
  }

  get paginatedProjects(): FreelancerProject[] {
    const start = (this.projectsPage - 1) * this.pageSize;
    return this.filteredProjects.slice(start, start + this.pageSize);
  }


  setFilter(filter: any): void {
    this.statusFilter = filter;
    this.applyFilter();
  }

  getProjectCount(status: any): number {
    if (status === 'all') return this.allProjects.length;
    return this.allProjects.filter(p => p.status === status).length;
  }

  private calculateProgress(status: string): number {
    const map: Record<string, number> = {
      open: 10,
      in_progress: 50,
      completed: 100,
      cancelled: 0
    };
    return map[status] ?? 0;
  }

  private getInitials(name: string): string {
    return (name || 'UC').split(' ').map(n => n.charAt(0).toUpperCase()).slice(0, 2).join('');
  }

  getDaysLeft(deadline: Date | null): number {
    if (!deadline) return 0;
    const diff = new Date(deadline).getTime() - new Date().getTime();
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  }

  getProgressLabel(status: string): string {
    const labels: Record<string, string> = {
      open: 'Not started',
      in_progress: 'In progress',
      completed: 'Completed',
      cancelled: 'Cancelled'
    };
    return labels[status] ?? status;
  }

  getProgressColor(status: string): string {
    const colors: Record<string, string> = {
      open: '#f59e0b',
      in_progress: '#33c581',
      completed: '#1d4ed8',
      cancelled: '#ef4444'
    };
    return colors[status] ?? '#33c581';
  }

  getSubmissionBadge(status: string | null): { text: string, class: string } {
    if (!status) return { text: 'No submission', class: 'gray' };
    switch (status) {
      case 'pending': return { text: 'Pending Review', class: 'yellow' };
      case 'approved': return { text: 'Approved', class: 'green' };
      case 'rejected': return { text: 'Rejected', class: 'red' };
      default: return { text: status!, class: 'gray' };
    }
  }

  navigateToChat(projectId: number): void {
    this.router.navigate([`/freelancer/chat/${projectId}`]);
  }

  submitWork(projectId: number): void {
    this.router.navigate([`/freelancer/submit-work/${projectId}`]);
  }

  retryLoad(): void { 
    this.loadProjects(); 
  }

  async viewSubmission(projectId: number): Promise<void> {
    this.submissionService.getLatestSubmission(projectId)
      .subscribe({
        next: async (submission) => {
          if (!submission) {
            await this.alertService.showAlert('No submission found', 'Submission missing', 'warning');
            return;
          }

          window.open(submission.file_url, '_blank');
        },
        error: (err) => {
          console.error(err);
        }
      });
  }
}
