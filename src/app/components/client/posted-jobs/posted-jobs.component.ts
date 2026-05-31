import { Component, OnInit, OnDestroy, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription, catchError, of, forkJoin } from 'rxjs';
import { AuthService } from '../../../services/auth.service';
import { ProjectService } from '../../../services/project.service';
import { ProposalService } from '../../../services/proposal.service';
import { AlertService } from '../../../services/alert.service';

interface PostedJob {
  id: number;
  title: string;
  budget: string;
  status: string;
  deadline: string;
  proposalCount: number;
  initials: string;
  daysLeft: number;
  freelancer?: string;
}

@Component({
  selector: 'app-posted-jobs',
  standalone: false,
  templateUrl: './posted-jobs.component.html',
  styleUrl: './posted-jobs.component.css'
})
export class PostedJobsComponent implements OnInit, OnDestroy {

  //  notify parent dashboard to switch to post-job view
  @Output() postJob = new EventEmitter<void>();

  jobs: PostedJob[] = [];
  filteredJobs: PostedJob[] = [];
  isLoading = true;
  hasError = false;
  searchTerm = '';
  statusFilter = '';

  private subscriptions = new Subscription();

  constructor(
    private authService: AuthService,
    private projectService: ProjectService,
    private proposalService: ProposalService,
    private router: Router,
    private alertService: AlertService
  ) {}

  ngOnInit(): void {
    const user = this.authService.getCurrentUser();
    if (!user?.id) {
      this.router.navigate(['/login']);
      return;
    }
    this.loadPostedJobs();
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  private loadPostedJobs(): void {
    this.isLoading = true;
    this.hasError = false;
    const user = this.authService.getCurrentUser();
    if (!user?.id) return;
    const clientId = user.id;

    const sub = this.projectService.getClientProjects(clientId)
      .pipe(catchError(() => of([])))
      .subscribe({
        next: (projects: any[]) => {
          const openProjects = projects.filter(p =>
            p.status === 'open' || p.status === 'in_progress'
          );

          this.jobs = openProjects.map((p: any) => ({
            id: p.id,
            title: p.title,
            budget: `$${(p.budget || 0).toLocaleString()}`,
            status: p.status || 'open',
            deadline: p.deadline || '',
            proposalCount: 0,
            initials: this.getInitials(p.title),
            daysLeft: this.getDaysLeft(new Date(p.deadline)),
            freelancer: p.freelancer_name || ''
          })).sort((a, b) => (b.id ?? 0) - (a.id ?? 0));

          this.filteredJobs = [...this.jobs];

          //  fetch real proposal counts
          this.loadProposalCounts();
        },
        error: () => {
          this.hasError = true;
          this.isLoading = false;
        }
      });

    this.subscriptions.add(sub);
  }

  private loadProposalCounts(): void {
    if (this.jobs.length === 0) {
      this.isLoading = false;
      return;
    }

    //  fetch proposals for each project
    const calls = this.jobs.map(job =>
      this.proposalService.getProposalsByProject(job.id)
        .pipe(catchError(() => of([])))
    );

    const sub = forkJoin(calls).subscribe({
      next: (results: any[]) => {
        results.forEach((proposals, index) => {
          this.jobs[index].proposalCount = proposals.length;
        });
        this.filteredJobs = [...this.jobs];
        this.isLoading = false;
      },
      error: () => { this.isLoading = false; }
    });

    this.subscriptions.add(sub);
  }

  filterJobs(): void {
  this.filteredJobs = this.jobs.filter(job => {
    const matchSearch = !this.searchTerm ||
      job.title.toLowerCase().includes(this.searchTerm.toLowerCase());

    const matchStatus =
      !this.statusFilter || job.status === this.statusFilter;

    return matchSearch && matchStatus;
  });

  this.currentPage = 1;
}

  viewProposals(jobId: number): void {
    this.router.navigate([`/client/proposals-on-job/${jobId}`]);
  }

  async deleteJob(id: number): Promise<void> {
    const confirmed = await this.alertService.showConfirm(
      'Are you sure you want to cancel this job?',
      'Confirm cancellation'
    );
    if (!confirmed) return;

    this.projectService.deleteProject(id).subscribe({
      next: () => {
        this.jobs = this.jobs.filter(j => j.id !== id);
        this.filterJobs();
      },
      error: () => {
        this.alertService.showAlert('Failed to delete job. Please try again.', 'Delete failed', 'error');
      }
    });
  }

  onPostJob(): void {
    this.postJob.emit(); //  tell parent to switch to post-job view
  }

  getInitials(title: string): string {
    return (title || 'PJ').split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();
  }

  getDaysLeft(deadline: Date): number {
    const diffTime = deadline.getTime() - new Date().getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  retryLoad(): void {
    this.loadPostedJobs();
  }
  onPageChange(page: number): void {
    this.currentPage = page;
  }

  onPageSizeChange(event: Event): void {
    const value = +(event.target as HTMLSelectElement).value;
    this.pageSize = value;
    this.currentPage = 1;
  }

  get startItem(): number {
    return this.filteredJobs.length === 0 ? 0 : (this.currentPage - 1) * this.pageSize + 1;
  }

  get endItem(): number {
    return Math.min(this.filteredJobs.length, this.currentPage * this.pageSize);
  }

  get totalJobs(): number {
    return this.filteredJobs.length;
  }

  currentPage = 1;
  pageSize = 5;
  pageSizeOptions = [5, 10, 15, 20];

  get paginatedJobs(): PostedJob[] {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    return this.filteredJobs.slice(start, end);
  }
}