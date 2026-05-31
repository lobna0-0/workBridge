import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { UserService } from '../../../services/user.service';
import { ProposalService } from '../../../services/proposal.service';
import { AuthService } from '../../../services/auth.service';
import { ProjectService } from '../../../services/project.service';
import { SkillsService } from '../../../services/skills.service';

@Component({
  selector: 'app-view-freelancer-profile',
  standalone: false,
  templateUrl: './view-freelancer-profile.component.html',
  styleUrls: ['./view-freelancer-profile.component.css']
})
export class ViewFreelancerProfileComponent implements OnInit, OnDestroy {

  freelancer: any = null;
  freelancerSkills: Array<{ id?: number; name: string }> = [];
  freelancerProposals: any[] = [];

  isLoading = true;
  errorLoading = false;
  errorMessage = '';
  freelancerId: number | null = null;

  showAlert = false;
  alertTitle = '';
  alertMessage = '';
  alertType: 'success' | 'error' | 'warning' | 'info' = 'info';

  private subscriptions = new Subscription();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private userService: UserService,
    private proposalService: ProposalService,
    private authService: AuthService,
    private projectService: ProjectService,
    private skillsService: SkillsService
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      // route is /client/view-freelancer-profile/:id
      const id = params.get('id');
      if (!id) {
        this.showError('Invalid freelancer ID');
        return;
      }

      this.freelancerId = Number(id);
      if (!this.freelancerId) {
        this.showError('Invalid freelancer ID');
        return;
      }

      this.loadFreelancerProfile(this.freelancerId);
    });
  }


ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  loadFreelancerProfile(id: number): void {
  this.isLoading = true;
  this.errorLoading = false;

  const sub = this.userService.getUserById(id).subscribe({
    next: (userData: any) => {

      if (userData?.id) {
        this.freelancer = userData;

        this.loadFreelancerSkills(id);
        this.loadFreelancerProposals(id);

      } else {
        this.showError('Freelancer not found');
      }

      this.isLoading = false;
    },

    error: (err) => {
      console.error(err);
      this.showError('Failed to load freelancer profile');
    }
  });

  this.subscriptions.add(sub);
}

  loadFreelancerSkills(userId: number): void {
    const sub = this.skillsService.getUserSkills(userId).subscribe({
      next: (res: any) => {
        const raw = Array.isArray(res) ? res : (res?.data ?? res ?? []);
        this.freelancerSkills = raw
          .map((item: any) => this.normalizeSkill(item))
          .filter((s: any) => Boolean(s?.name));
      },
      error: () => {
        this.freelancerSkills = [];
      }
    });

    this.subscriptions.add(sub);
  }

  private normalizeSkill(item: any): { id?: number; name: string } | null {
    if (!item) return null;

    // Common shapes we might get from backend:
    // - { id, name }
    // - { skills: { id, name } }
    // - { skill: { id, name } }
    // - { name: string } with ids nested differently
    const name =
      item.name ??
      item.skill?.name ??
      item.skills?.name ??
      item.skills?.skill?.name ??
      item.skills?.title ??
      item.skills?.label ??
      '';

    if (!name) return null;

    const id =
      item.id ??
      item.skill_id ??
      item.skill?.id ??
      item.skills?.id ??
      item.skills?.skill_id ??
      item.skills?.skill?.id ??
      undefined;

    return { id, name: String(name) };
  }

  loadFreelancerProposals(userId: number): void {
    const sub = this.proposalService.getFreelancerProposals(userId).subscribe({
      next: (res: any) => {
        this.freelancerProposals = (res || [])
          .filter((p: any) => p.status === 'accepted' || p.status === 'completed')
          .slice(0, 5);
      },
      error: () => {
        this.freelancerProposals = [];
      }
    });

    this.subscriptions.add(sub);
  }

  // Create/get project and navigate to chat
contactFreelancer(): void {

  const clientId = this.authService.getCurrentUser()?.id;
  const freelancerId = this.freelancerId;

  // Not logged in
  if (!clientId) {

    this.openAlert(
      'Login Required',
      'Please login first to contact freelancers.',
      'warning'
    );

    return;
  }

  // Freelancer missing
  if (!freelancerId) {

    this.openAlert(
      'Freelancer Not Found',
      'Unable to load freelancer information.',
      'error'
    );

    return;
  }

  // Check existing project/chat
  const sub = this.projectService
    .getOrCreateProject(clientId, freelancerId)
    .subscribe({

      next: (project: any) => {

        const projectId =
          project?.id ??
          project?.data?.id ??
          project?.project?.id ??
          project?.project_id;

        // لو مفيش بروجيكت
        if (!projectId) {

          this.openAlert(
            'Cannot Start Chat',
            'You cannot contact this freelancer because there is no active project between you yet.',
            'warning'
          );

          return;
        }

        // Success
        this.openAlert(
          'Chat Ready',
          'Opening chat...',
          'success'
        );

        setTimeout(() => {

          this.router.navigate(['/freelancer/chat', projectId]);

        }, 1000);
      },

      error: (err) => {

        console.error(err);

        this.openAlert(
          'Access Denied',
          'You cannot contact this freelancer because there is no project between you yet.',
          'warning'
        );
      }
    });

  this.subscriptions.add(sub);
}

  onBack(): void {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      this.router.navigate(['/client/find-freelancers']);
    }
  }

  private showError(message: string): void {
    this.errorLoading = true;
    this.errorMessage = message;
    this.isLoading = false;
  }

  get bioLength(): number {
    return this.freelancer?.bio?.length || 0;
  }

  get completedJobsCount(): number {
    return this.freelancerProposals?.length || 0;
  }

  getStarArray(rating: number): boolean[] {
    const rounded = Math.round(rating || 0);
    return Array(5).fill(false).map((_, i) => i < rounded);
  }

  getInitials(name: string): string {
    if (!name) return '?';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  }

  getAvatarColor(name: string): string {
    if (!name) return '#33c581';
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    const colors = ['#33c581', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#f97316'];
    return colors[Math.abs(hash) % colors.length];
  }

  formatRating(rating: number): string {
    if (!rating && rating !== 0) return '0.0';
    return Number(rating).toFixed(1);
  }

  formatDate(
  dateStr: string | Date | undefined,
  format: 'short' | 'long' = 'short'
): string {

  if (!dateStr) return '—';

  const date = new Date(dateStr);

  if (isNaN(date.getTime())) return '—';

  if (format === 'long') {
    return date.toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric'
    });
  }

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}
openAlert(
  title: string,
  message: string,
  type: 'success' | 'error' | 'warning' | 'info' = 'info'
): void {

  this.alertTitle = title;
  this.alertMessage = message;
  this.alertType = type;
  this.showAlert = true;
}

closeAlert(): void {
  this.showAlert = false;
}
}

