import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { UserService } from '../../services/user.service';
import { SkillsService } from '../../services/skills.service';
import { ProjectService } from '../../services/project.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-find-freelancers',
  standalone: false,
  templateUrl: './find-freelancers.component.html',
  styleUrl: './find-freelancers.component.css'
})
export class FindFreelancersComponent implements OnInit, OnDestroy {
  searchQuery = '';
  selectedSkill = 'All Skills';
  selectedRate = 'All Rates';
  selectedAvailability = 'All';

  sortBy = 'highest_rated';
  likedFreelancers: number[] = [];

  showFilters = false;
  showReportModal = false;
  reportTarget: any = null;

  allFreelancers: any[] = [];
  filteredFreelancers: any[] = [];
  allSkills: any[] = [];

  isLoading = true;
  errorLoading = false;
  errorMessage = '';

  // Pagination
  freelancersPage = 1;
  pageSize = 9;

projectId: number | null = null;
currentProject: any = null;
showChatPopup = false;
  pendingProjectId: number | null = null;

  showAlert = false;
alertTitle = '';
alertMessage = '';
alertType: 'success' | 'error' | 'warning' | 'info' = 'info';

  sortOptions = [
    { value: 'highest_rated', label: 'Highest Rated' },
    { value: 'most_jobs', label: 'Most Jobs' },
    { value: 'rate_low', label: 'Rate: Low to High' },
    { value: 'rate_high', label: 'Rate: High to Low' }
  ];

  avatarColors = [
    '#33c581',
    '#3b82f6',
    '#f59e0b',
    '#ef4444',
    '#8b5cf6',
    '#ec4899',
    '#06b6d4',
    '#f97316'
  ];

  rates = [
    'All Rates',
    'Under $25/hr',
    '$25 - $50/hr',
    '$50 - $100/hr',
    '$100+/hr'
  ];

  availabilities = ['All', 'Available Now', 'Available This Week', 'Busy'];

  private subscriptions: Subscription = new Subscription();

  constructor(
    private router: Router,
    private userService: UserService,
    private skillService: SkillsService,
    private projectService: ProjectService,
    public authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadFreelancers();
    this.loadSkills();
    window.scrollTo(0, 0);
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  loadFreelancers(): void {
    this.isLoading = true;
    this.errorLoading = false;

    const usersSub = this.userService.getAllUsers().subscribe({
      next: (res: any) => {
        const users = Array.isArray(res.data) ? res.data : Array.isArray(res) ? res : [];

        this.allFreelancers = users
          .filter((user: any) => user.role === 'freelancer')
          .map((user: any) => {
            const userSkills = (user.skills || []).map((s: any) => (typeof s === 'string' ? { name: s } : s));

            return {
              id: user.id,
              name: user.name,
              title: user.title || 'Freelancer',
              location: user.location || 'Remote',
              rating: user.rating || 0,
              reviews: user.reviews || 0,
              rate: user.hourlyRate ? `$${user.hourlyRate}/hr` : 'Negotiable',
              rateNum: user.hourlyRate || 0,
              bio: user.bio || '',
              skills: userSkills,
              jobs: user.completedJobs || 0,
              success: user.successRate || 0,
              responseTime: user.responseTime || 'N/A',
              online: user.isOnline || false,
              availability: user.availability || 'Available This Week',
              initials: this.getInitials(user.name)
            };
          });

        this.filteredFreelancers = [...this.allFreelancers];
        this.filterFreelancers();
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error loading freelancers:', err);
        this.errorLoading = true;
        this.errorMessage = 'Failed to load freelancers. Please try again.';
        this.isLoading = false;
      }
    });

    this.subscriptions.add(usersSub);
  }

  loadSkills(): void {
    const skillsSub = this.skillService.getAllSkills().subscribe({
      next: (res: any) => {
        this.allSkills = res || [];
      },
      error: () => {
        this.allSkills = [];
      }
    });

    this.subscriptions.add(skillsSub);
  }

  get skills(): string[] {
    return ['All Skills', ...this.allSkills.map((s: any) => s.name)];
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
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return this.avatarColors[Math.abs(hash) % this.avatarColors.length];
  }

  resetFilters(): void {
    this.searchQuery = '';
    this.selectedSkill = 'All Skills';
    this.selectedRate = 'All Rates';
    this.selectedAvailability = 'All';
    this.sortBy = 'highest_rated';
    this.filterFreelancers();
  }

  filterFreelancers(): void {
    this.freelancersPage = 1;

    let list = [...this.allFreelancers];

    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase();
      list = list.filter(
        (f) =>
          f.name?.toLowerCase().includes(q) ||
          f.title?.toLowerCase().includes(q) ||
          f.bio?.toLowerCase().includes(q) ||
          f.skills?.some((s: any) => s.name?.toLowerCase().includes(q))
      );
    }

    if (this.selectedSkill && this.selectedSkill !== 'All Skills') {
      list = list.filter((f) => f.skills?.some((s: any) => s.name === this.selectedSkill));
    }

    if (this.selectedRate && this.selectedRate !== 'All Rates') {
      list = list.filter((f) => this.matchRate(f.rateNum, this.selectedRate));
    }

    if (this.selectedAvailability && this.selectedAvailability !== 'All') {
      list = list.filter((f) => f.availability === this.selectedAvailability);
    }

    if (this.sortBy === 'highest_rated') {
      list = list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else if (this.sortBy === 'most_jobs') {
      list = list.sort((a, b) => (b.jobs || 0) - (a.jobs || 0));
    } else if (this.sortBy === 'rate_low') {
      list = list.sort((a, b) => (a.rateNum || 0) - (b.rateNum || 0));
    } else if (this.sortBy === 'rate_high') {
      list = list.sort((a, b) => (b.rateNum || 0) - (a.rateNum || 0));
    }

    this.filteredFreelancers = list;
  }

  matchRate(rate: number, filter: string): boolean {
    if (filter === 'Under $25/hr') return rate < 25;
    if (filter === '$25 - $50/hr') return rate >= 25 && rate <= 50;
    if (filter === '$50 - $100/hr') return rate >= 50 && rate <= 100;
    if (filter === '$100+/hr') return rate > 100;
    return true;
  }

  getSkillName(skill: any): string {
    return skill?.name || skill || '';
  }

  toggleLike(id: number, event: Event): void {
    event.stopPropagation();
    if (this.likedFreelancers.includes(id)) {
      this.likedFreelancers = this.likedFreelancers.filter((f) => f !== id);
    } else {
      this.likedFreelancers.push(id);
    }
  }

  isLiked(id: number): boolean {
    return this.likedFreelancers.includes(id);
  }

contact(f: any) {

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const clientId = user.id;
  const freelancerId = f.id;

  this.projectService
    .getOrCreateProject(clientId, freelancerId)
    .subscribe({

      next: (res: any) => {

        console.log(res);

        this.projectId = res.data?.id;

        // No project exists
        if (!this.projectId) {

          this.openAlert(
            'Access Denied',
            'You cannot contact this freelancer because there is no active project between you yet.',
            'warning'
          );

          return;
        }

        // Success
        this.showChatPopup = true;
      },

      error: (err) => {

        console.error(err);

        this.openAlert(
          'Cannot Start Chat',
          'You cannot contact this freelancer because there is no project between you yet.',
          'warning'
        );
      }
    });
}
openChat() {
  if (!this.projectId) {
    this.openAlert(
      'Oops!',
      'Something went wrong',
      'warning'
    );
    return;
  }

  this.router.navigate(['/chat', this.projectId]);
}
closePopup(): void {
  this.showChatPopup = false;
  this.pendingProjectId = null;
}

  viewProfile(freelancer: any): void {
    this.router.navigate(['/client/view-freelancer-profile', freelancer.id]);
  }

  openReportModal(freelancer: any, event: Event): void {
    event.stopPropagation();
    this.reportTarget = freelancer;
    this.showReportModal = true;
  }

  closeReportModal(): void {
    this.showReportModal = false;
    this.reportTarget = null;
  }

  get paginatedFreelancers(): any[] {
    const start = (this.freelancersPage - 1) * this.pageSize;
    return this.filteredFreelancers.slice(start, start + this.pageSize);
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

