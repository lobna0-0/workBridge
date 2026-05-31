import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ProjectService } from '../../services/project.service';
import { CategoriesService } from '../../services/categries.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-find-work',
  standalone: false,
  templateUrl: './find-work.component.html',
  styleUrl: './find-work.component.css'
})
export class FindWorkComponent implements OnInit {
  Math = Math; // expose Math to template

  searchQuery = '';
  selectedCategory: string = 'All Categories';
  selectedBudget: string = 'All Budgets';
  sortBy = 'newest';

  savedJobs: number[] = [];
  loading = false;
  error: string | null = null;

  categories: any[] = [];
  allSkills: any[] = [];
  selectedSkills: number[] = [];

  // Pagination
  jobsPage = 1;
  pageSize = 9;

  currentUser: any;

  budgets = [
    'All Budgets',
    'Under $500',
    '$500 - $1,000',
    '$1,000 - $5,000',
    '$5,000 - $10,000',
    '$10,000+'
  ];

  allJobs: any[] = [];
  filteredJobs: any[] = [];

  constructor(
    private router: Router,
    private projectService: ProjectService,
    private categoriesService: CategoriesService,
    public authService: AuthService
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser(); 
    this.loadCategories();
    this.loadJobs();
    window.scrollTo(0, 0);
  }

  loadCategories() {
    this.categoriesService.getCategories().subscribe({
      next: (data) => (this.categories = data),
      error: () => (this.categories = [])
    });
  }

  loadJobs(): void {
    this.loading = true;

    this.projectService.getAllProjects().subscribe({
      next: (projects: any[]) => {
        this.allJobs = projects.map((p) => ({
          id: p.id,
          title: p.title,
          description: p.description,
          budget: Number(p.budget),
          duration: p.duration,
          location: p.location,

          category_id: p.category_id,
          category: p.category?.name || 'General',

          client: p.client?.name || 'Unknown',
          rating: p.rating || 4,
          reviews: p.reviews || 0,
          proposals: p.proposals?.[0]?.count || 0,
          verified: p.verified || false,
          submissions: p.submissions?.[0]?.count || 0,
          created_at: p.created_at,

          deadline: p.deadline,

          skills: (p.project_skills || [])
            .map((ps: any) => ps.skills?.name)
            .filter(Boolean)
        }));

        this.filterJobs();
        this.loading = false;
      },

      error: () => {
        this.error = 'Failed to load jobs';
        this.loading = false;
      }
    });
  }

  isDeadlinePassed(deadline: string | Date): boolean {
    if (!deadline) return false;

    const deadlineDate = new Date(deadline);
    const now = new Date();

    deadlineDate.setHours(23, 59, 59, 999);
    return now > deadlineDate;
  }

resetPagination() {
  this.jobsPage = 1;
}
filterJobs() {
  let jobs = [...this.allJobs];

  // SEARCH
  if (this.searchQuery.trim()) {
    const q = this.searchQuery.toLowerCase();
    jobs = jobs.filter(
      (j) =>
        j.title?.toLowerCase().includes(q) ||
        j.description?.toLowerCase().includes(q) ||
        j.skills?.some((s: string) => s.toLowerCase().includes(q))
    );
  }

  // CATEGORY
  if (this.selectedCategory !== 'All Categories') {
    const cat = this.categories.find((c) => c.name === this.selectedCategory);
    if (cat) {
      jobs = jobs.filter((j) => j.category_id === cat.id);
    }
  }

  // SKILLS
  if (this.selectedSkills.length > 0) {
    jobs = jobs.filter((job) =>
      job.skills?.some((s: any) =>
        this.selectedSkills.includes(Number(s.id))
      )
    );
  }

  // BUDGET
  if (this.selectedBudget !== 'All Budgets') {
    jobs = jobs.filter((j) =>
      this.matchBudget(j.budget, this.selectedBudget)
    );
  }

  // SORT
  jobs.sort((a, b) => {
    if (this.sortBy === 'newest') {
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    }
    if (this.sortBy === 'oldest') {
      return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
    }
    if (this.sortBy === 'budget_high') {
      return b.budget - a.budget;
    }
    if (this.sortBy === 'budget_low') {
      return a.budget - b.budget;
    }
    return 0;
  });

  this.filteredJobs = jobs;

  // 🔥 أهم سطرين الحل الحقيقي
  this.jobsPage = 1; // رجّع أول صفحة
}

  matchBudget(budget: number, filter: string): boolean {
    const amount = Number(budget) || 0;

    if (filter === 'Under $500') return amount < 500;
    if (filter === '$500 - $1,000') return amount >= 500 && amount <= 1000;
    if (filter === '$1,000 - $5,000') return amount >= 1000 && amount <= 5000;
    if (filter === '$5,000 - $10,000') return amount >= 5000 && amount <= 10000;
    if (filter === '$10,000+') return amount > 10000;

    return true;
  }

  toggleSave(job: any, event: Event) {
    event.stopPropagation();
    job.saved = !job.saved;

    if (job.saved) {
      this.savedJobs.push(job.id);
    } else {
      this.savedJobs = this.savedJobs.filter((id) => id !== job.id);
    }
  }

  isSaved(id: number) {
    return this.savedJobs.includes(id);
  }

  applyNow(job: any) {

  if (!this.isFreelancer) {
    return;
  }

  this.router.navigate(['/freelancer/apply', job.id]);
}

  viewDetails(job: any) {
    this.router.navigate(['/freelancer/job-details', job.id]);
  }

  goBack() {
    this.router.navigate(['/home']);
  }

get paginatedJobs(): any[] {
  const maxPage = Math.ceil(this.filteredJobs.length / this.pageSize);

  if (this.jobsPage > maxPage) {
    this.jobsPage = 1;
  }

  const start = (this.jobsPage - 1) * this.pageSize;
  return this.filteredJobs.slice(start, start + this.pageSize);
}
  get isClient(): boolean {
  return this.currentUser?.role?.toLowerCase()?.trim() === 'client';
}

get isFreelancer(): boolean {
  return this.currentUser?.role?.toLowerCase()?.trim() === 'freelancer';
}

get isAdmin(): boolean {
  return this.currentUser?.role?.toLowerCase()?.trim() === 'admin';
}
}

