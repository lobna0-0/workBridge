import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { catchError, of } from 'rxjs';
import { ProjectService } from '../../../services/project.service';
import { ProposalService } from '../../../services/proposal.service';
import { ReportService } from '../../../services/report.service';
import { AuthService } from '../../../services/auth.service';
import { UserService } from '../../../services/user.service';
import { AlertService } from '../../../services/alert.service';

interface Job {
  id: number;
  title: string;
  category: string;
  description: string;
  budget: string | number;
  duration: string;
  location: string;
  proposalsCount: number;
  skills: string[];
  deadline?: string;
  created_at?: string;
  status?: string; // open | in_progress | completed | cancelled
}

interface ClientInfo {
  name?: string;
  username?: string;
  bio?: string;
  total_hired?: number;
  rating?: number;
}

@Component({
  selector: 'app-job-details',
  standalone: false,
  templateUrl: './job-details.component.html',
  styleUrl: './job-details.component.css'
})
export class JobDetailsComponent implements OnInit {

  jobId: number | null = null;
  job: Job | null = null;
  clientInfo: ClientInfo | null = null;
  clientUserId: number | null = null;

  loading = false;
  error: string | null = null;

  submittingReport = false;

  currentTab: 'overview' | 'description' | 'skills' = 'overview';

  isSaved = false;

  constructor(
    private route: ActivatedRoute,
    public router: Router,
    private projectService: ProjectService,
    private proposalService: ProposalService,
    private reportService: ReportService,
    private authService: AuthService,
    private userService: UserService,
    private alertService: AlertService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');

    this.jobId = id ? Number(id) : null;

    if (!this.jobId) {
      this.error = 'Invalid job ID';
      return;
    }

    this.loadJob();
    this.loadSavedStatus();
  }

  loadJob(): void {
    if (!this.jobId) return;

    this.loading = true;
    this.error = null;

    this.projectService.getProjectById(this.jobId).subscribe({
      next: (res: any) => {

        this.job = {
  id: res.id,
  title: res.title || 'Untitled Job',

  category:
    typeof res.category === 'string'
      ? res.category
      : res.category?.name ||
        res.category_name ||
        'General',

  description: res.description || '',

  budget: res.budget || res.budget_max || 0,

  duration: res.duration || '',

  location: res.location || 'Remote',

  proposalsCount:
    res.proposals?.length ||
    res.proposals_count ||
    0,

  status: res.status,

  skills: (
  res.skills ||
  res.project_skills ||
  res.skill_names ||
  []
)
  .map((s: any) => {

    // string مباشرة
    if (typeof s === 'string') return s;

    // object مباشر
    if (s?.name) return s.name;

    // nested skill object
    if (s?.skill?.name) return s.skill.name;

    // PostgreSQL join result
    if (s?.skills?.name) return s.skills.name;

    // fallback
    return s?.title || null;
  })
  .filter(Boolean),

  deadline: res.deadline,
  created_at: res.created_at
};

        if (res.client_id) {
          this.clientUserId = res.client_id;

          this.userService.getUserById(res.client_id)
            .pipe(catchError(() => of(null)))
            .subscribe((client: any) => {

              if (!client) return;

              const u = client?.user || client;

              this.clientInfo = {
                name: u.name || u.username,
                username: u.username,
                bio: u.bio,
                total_hired: u.total_hired || 0,
                rating: u.rating
              };
            });
        }

        this.loading = false;
      },

      error: (err) => {
        console.error(err);

        this.error = 'Failed to load job';

        this.loading = false;
      }
    });
  }

  setTab(tab: 'overview' | 'description' | 'skills'): void {
    this.currentTab = tab;
  }

  shareJob(): void {
    const url = window.location.href;

    if (navigator.share) {
      navigator.share({
        title: this.job?.title ?? '',
        url
      });
    } else {
      navigator.clipboard.writeText(url).then(() => {
        this.alertService.showAlert('Link copied to clipboard!', 'Copied', 'success');
      });
    }
  }

  toggleSaved(): void {
    this.isSaved = !this.isSaved;

    localStorage.setItem(
      `job-${this.jobId}`,
      JSON.stringify(this.isSaved)
    );
  }

  loadSavedStatus(): void {
    this.isSaved = JSON.parse(
      localStorage.getItem(`job-${this.jobId}`) || 'false'
    );
  }

  applyFull(): void {
    this.router.navigate(['/apply', this.jobId]);
  }

  async reportProject(): Promise<void> {

    const userId = this.authService.getCurrentUser()?.id;

    if (!userId || !this.jobId) return;

    const confirmed = await this.alertService.showConfirm(
      'Report this job as inappropriate?',
      'Confirm report'
    );
    if (!confirmed) return;

    this.submittingReport = true;

    this.reportService.createReport({
      reporter_id: userId,
      project_id: this.jobId,
      reason: 'Inappropriate job posting'
    }).subscribe({

      next: () => {
        this.submittingReport = false;

        this.alertService.showAlert('Report submitted successfully', 'Report sent', 'success');
      },

      error: () => {
        this.submittingReport = false;

        this.alertService.showAlert('Failed to submit report', 'Report failed', 'error');
      }
    });
  }

  getDaysLeft(deadline?: string): number {

    if (!deadline) return 0;

    const diff =
      new Date(deadline).getTime() -
      new Date().getTime();

    return Math.max(
      0,
      Math.ceil(diff / 86400000)
    );
  }

  formatBudget(budget: string | number): string {

    const n = Number(budget);

    if (isNaN(n)) return String(budget);

    return `$${n.toLocaleString()}`;
  }
}
