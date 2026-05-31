import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { catchError, of } from 'rxjs';
import { AuthService } from '../../../services/auth.service';
import { ProjectService } from '../../../services/project.service';
import { ProposalService } from '../../../services/proposal.service';
import { PaymentService } from '../../../services/payment.service';
import { UserService } from '../../../services/user.service';
import { ReportService } from '../../../services/report.service';
import { ReviewsService } from '../../../services/reviews.service';
import { SubmissionService } from '../../../services/submissions.service';
import { NotificationService } from '../../../services/notification.service';
import { AlertService } from '../../../services/alert.service';
import { WithdrawalService } from '../../../services/withdrawal.service';
import { CategoriesService } from '../../../services/categries.service';
import { CategorySkillsService } from '../../../services/category-skills.service';
import { SkillsService } from '../../../services/skills.service';

type ViewType = 'dashboard' | 'users' | 'projects' | 'proposals' | 'payments' | 'reports' | 'reviews' | 'submissions' | 'notifications' | 'withdrawals' | 'categories' | 'profile';

interface DashboardUser {
  id: number;
  name: string;
  email: string;
  role: string;
  initials: string;
  status: string;
}

interface DashboardProject {
  id: number;
  title: string;
  client: string;
  budget: string;
  status: string;
  initials: string;
}

interface DashboardReport {
  id: number;
  reason: string;
  type: string;
  status: string;
  date: string;
  reporterName: string;
}

interface DashboardReview {
  id: number;
  projectTitle: string;
  reviewerName: string;
  revieweeName: string;
  rating: number;
  comment: string;
  date: string;
  initials: string;
}

interface DashboardSubmission {
  id: number;
  projectTitle: string;
  freelancerName: string;
  freelancerEmail: string;
  status: string;
  date: string;
  fileUrl: string;
  initials: string;
}

interface DashboardNotification {
  id: number;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  date: string;
  projectId: number | null;
}
interface DashboardWithdrawal {
  id: number;
  freelancerId: number;
  freelancerName: string;
  freelancerEmail: string;
  amount: number;
  status: string;
  date: string;
  accountDetails: string;
  initials: string;
}

interface DashboardCategory {
  id: number;
  name: string;
  skillCount: number;
}

interface DashboardCategorySkill {
  id: string;
  categoryId: number;
  categoryName: string;
  skillId: number;
  skillName: string;
}
@Component({
  selector: 'app-dashboard-admin',
  standalone: false,
  templateUrl: './dashboard-admin.component.html',
  styleUrl: './dashboard-admin.component.css'
})
export class DashboardAdminComponent implements OnInit, OnDestroy {

  user: any = null;
  isLoading = true;
  hasError = false;
  currentView: ViewType = 'dashboard';

  //  Search & filter for each view
  userSearch = '';
  userRoleFilter = '';
  projectSearch = '';
  projectStatusFilter = '';
  proposalSearch = '';
  proposalStatusFilter = '';
  paymentSearch = '';
  paymentStatusFilter = '';
  reportSearch = '';
  reportStatusFilter = '';
  reviewSearch = '';
  reviewRatingFilter = '';
  submissionSearch = '';
  submissionStatusFilter = '';
  notificationSearch = '';
  notificationTypeFilter = '';
  notificationReadFilter = '';
  withdrawalSearch = '';
  withdrawalStatusFilter = '';
  categorySearch = '';
  categorySkillSearch = '';
  categorySkillCategoryFilter = '';

  //  Full data lists
  allUsers: DashboardUser[] = [];
  allProjects: DashboardProject[] = [];
  allProposals: any[] = [];
  allPayments: any[] = [];
  allReports: DashboardReport[] = [];
  allReviews: DashboardReview[] = [];
  allSubmissions: DashboardSubmission[] = [];
  allNotifications: DashboardNotification[] = [];
  allWithdrawals: DashboardWithdrawal[] = [];
  allCategories: DashboardCategory[] = [];
  allCategorySkills: DashboardCategorySkill[] = [];

  //  Filtered lists
  filteredUsers: DashboardUser[] = [];
  filteredProjects: DashboardProject[] = [];
  filteredProposals: any[] = [];
  filteredPayments: any[] = [];
  filteredReports: DashboardReport[] = [];
  filteredReviews: DashboardReview[] = [];
  filteredSubmissions: DashboardSubmission[] = [];
  filteredNotifications: DashboardNotification[] = [];
  filteredWithdrawals: DashboardWithdrawal[] = [];
  filteredCategories: DashboardCategory[] = [];
  filteredCategorySkills: DashboardCategorySkill[] = [];

  //  Dashboard summary
  recentUsers: DashboardUser[] = [];
  recentProjects: DashboardProject[] = [];
  recentReports: DashboardReport[] = [];
  usersPage = 1;
  pageSize = 10;
selectedSkillId: number | null = null;
availableSkills: any[] = [];
get paginatedUsers() {
  const start = (this.usersPage - 1) * this.pageSize;
  return this.filteredUsers.slice(start, start + this.pageSize);
}
projectsPage = 1;

get paginatedProjects() {
  const start = (this.projectsPage - 1) * this.pageSize;
  return this.filteredProjects.slice(start, start + this.pageSize);
}
proposalsPage = 1;

get paginatedProposals() {
  const start = (this.proposalsPage - 1) * this.pageSize;
  return this.filteredProposals.slice(start, start + this.pageSize);
}
reportsPage = 1;

get paginatedReports() {
  const start = (this.reportsPage - 1) * this.pageSize;
  return this.filteredReports.slice(start, start + this.pageSize);
}
paymentsPage = 1;

get paginatedPayments() {
  const start = (this.paymentsPage - 1) * this.pageSize;
  return this.filteredPayments.slice(start, start + this.pageSize);
}
reviewsPage = 1;

get paginatedReviews() {
  const start = (this.reviewsPage - 1) * this.pageSize;
  return this.filteredReviews.slice(start, start + this.pageSize);
}
submissionsPage = 1;

get paginatedSubmissions() {
  const start = (this.submissionsPage - 1) * this.pageSize;
  return this.filteredSubmissions.slice(start, start + this.pageSize);
}
notificationsPage = 1;

get paginatedNotifications() {
  const start = (this.notificationsPage - 1) * this.pageSize;
  return this.filteredNotifications.slice(start, start + this.pageSize);
}
withdrawalsPage = 1;

get paginatedWithdrawals() {
  const start = (this.withdrawalsPage - 1) * this.pageSize;
  return this.filteredWithdrawals.slice(start, start + this.pageSize);
}
categoriesPage = 1;

get paginatedCategories() {
  const start = (this.categoriesPage - 1) * this.pageSize;
  return this.filteredCategories.slice(start, start + this.pageSize);
}
categorySkillsPage = 1;

  get paginatedCategorySkills() {
  const start = (this.categorySkillsPage - 1) * this.pageSize;
  return this.filteredCategorySkills.slice(start, start + this.pageSize);
}


  stats = [
    {
      label: 'Total Users',
      value: '0',
      sub: 'All registered users',
      icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>`
    },
    {
      label: 'Total Projects',
      value: '0',
      sub: 'All projects',
      icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>`
    },
    {
      label: 'Total Revenue',
      value: '$0',
      sub: 'All transactions',
      icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>`
    },
    {
      label: 'Pending Reports',
      value: '0',
      sub: 'Needs review',
      icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>`
    }
  ];

  sidebarLinks = [
    { label: 'Dashboard', action: 'dashboard' as ViewType, icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>`, badge: null },
    { label: 'Users', action: 'users' as ViewType, icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle></svg>`, badge: null },
    { label: 'Projects', action: 'projects' as ViewType, icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>`, badge: null },
    { label: 'Proposals', action: 'proposals' as ViewType, icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>`, badge: null },
    { label: 'Reviews', action: 'reviews' as ViewType, icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>`, badge: null },
    { label: 'Submissions', action: 'submissions' as ViewType, icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>`, badge: null },
    { label: 'Notifications', action: 'notifications' as ViewType, icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>`, badge: null },
    { label: 'Withdrawals', action: 'withdrawals' as ViewType, icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>`, badge: null },
    { label: 'Categories', action: 'categories' as ViewType, icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>`, badge: null },
    { label: 'Payments', action: 'payments' as ViewType, icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect><line x1="1" y1="10" x2="23" y2="10"></line></svg>`, badge: null },
    { label: 'Reports', action: 'reports' as ViewType, icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>`, badge: null },
    { label: 'Profile', action: 'profile' as ViewType, icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>`, badge: null },
  ];

  private subscriptions = new Subscription();

  constructor(
    private authService: AuthService,
    private router: Router,
    private projectService: ProjectService,
    private proposalService: ProposalService,
    private paymentService: PaymentService,
    private userService: UserService,
    private reportService: ReportService,
    private reviewsService: ReviewsService,
    private submissionService: SubmissionService,
    private notificationService: NotificationService,
    private withdrawalService: WithdrawalService,
    private categoriesService: CategoriesService,
    private categorySkillsService: CategorySkillsService,
    private alertService: AlertService,
    private skilsService: SkillsService
  ) {}

  ngOnInit(): void {
    this.user = this.authService.getCurrentUser();
    if (!this.user?.id) {
      this.router.navigate(['/login']);
      return;
    }
    this.loadDashboardData();
     this.loadSkills();
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  private loadDashboardData(): void {
    this.isLoading = true;
    this.hasError = false;

    // Users
    const usersSub = this.userService.getAllUsers()
      .pipe(catchError(() => of([])))
      .subscribe((users: any[]) => {
        this.stats[0].value = users.length.toString();
        this.stats[0].sub = `${users.filter((u: any) => u.role === 'freelancer').length} freelancers, ${users.filter((u: any) => u.role === 'client').length} clients`;
        this.allUsers = users.map((u: any) => ({
          id: u.id, name: u.name || 'Unknown',
          email: u.email || '', role: u.role || 'user',
          initials: this.getInitials(u.name || 'UN'),
          status: u.status || 'active'
        }));
        this.filteredUsers = [...this.allUsers];
        this.recentUsers = this.allUsers.slice(0, 5);
      });

    // Projects
    const projectsSub = this.projectService.getAllProjects()
      .pipe(catchError(() => of([])))
      .subscribe((projects: any[]) => {
        this.stats[1].value = projects.length.toString();
        this.stats[1].sub = `${projects.filter(p => p.status === 'in_progress').length} active, ${projects.filter(p => p.status === 'completed').length} completed`;
        this.allProjects = projects.map(p => ({
  id: p.id,
  title: p.title || 'Untitled Project',

  client:
    p.client?.name ||
    p.client_name ||
    p.user?.name ||
    p.owner?.name ||
    (typeof p.client === 'string' ? p.client : null) ||
    `Client #${p.client_id || ''}`,

  budget: `$${Number(p.budget || 0).toLocaleString()}`,

  status: p.status || 'open',

  initials: this.getInitials(
    p.client?.name ||
    p.client_name ||
    p.user?.name ||
    p.owner?.name ||
    'CL'
  )
}));
        this.filteredProjects = [...this.allProjects];
        this.recentProjects = this.allProjects.slice(0, 5);
      });

    // Payments
    const paymentsSub = this.paymentService.getAllPaymentsAdmin()
      .pipe(catchError(() => of([])))
      .subscribe((payments: any[]) => {
        const paid = payments.filter(p => p.status === 'paid');
        const total = paid.reduce((sum, p) => sum + Number(p.amount || 0), 0);
        this.stats[2].value = `$${total.toLocaleString()}`;
        this.stats[2].sub = `${payments.length} total transactions`;
        this.allPayments = payments;
        this.filteredPayments = [...payments];
      });

    // Proposals
    const proposalsSub = this.proposalService.getAllProposals()
      .pipe(catchError(() => of([])))
      .subscribe((proposals: any[]) => {
        this.allProposals = proposals;
        this.filteredProposals = [...proposals];
      });

    // Reports
    const reportsSub = this.reportService.getAllReports()
      .pipe(catchError(() => of([])))
      .subscribe((res: any) => {

  const reports = Array.isArray(res)
    ? res
    : (res?.data || []);

  if (!Array.isArray(reports)) {
    this.allReports = [];
    return;
  }

  this.allReports = reports.map((r: any) => ({
  id: r.id,
  reason: r.reason || 'No reason',
  type: r.type || 'user',
  status: r.status || 'pending',
  date: r.created_at
    ? this.formatDate(new Date(r.created_at))
    : 'Unknown',
  reporterName:
  r.reporter?.name ||
  r.user?.name ||
  r.reporter_name ||
  (r.reporter_id ? `User #${r.reporter_id}` : 'Unknown')
}));

this.filteredReports = [...this.allReports];
this.recentReports = this.allReports.slice(0, 5);

this.stats[3].value = reports.length.toString();
this.stats[3].sub = `${reports.filter((r: any) => r.status === 'pending').length} pending`;

  this.filteredReports = [...this.allReports];
  this.recentReports = this.allReports.slice(0, 5);
});

    // Reviews
    const reviewsSub = this.reviewsService.getAllReviews()
      .pipe(catchError(() => of([])))
      .subscribe((reviews: any[]) => {
        this.allReviews = reviews.map((r: any) => ({
          id: r.id,
          projectTitle: r.project?.title || 'Unknown Project',
          reviewerName: r.reviewer?.name || 'Unknown',
          revieweeName: r.reviewee?.name || 'Unknown',
          rating: r.rating || 0,
          comment: r.comment || '',
          date: r.created_at ? this.formatDate(new Date(r.created_at)) : 'Unknown',
          initials: this.getInitials(r.reviewer?.name || 'UN')
        }));
        this.filteredReviews = [...this.allReviews];
      });

    // Submissions
    const submissionsSub = this.submissionService.getAllSubmissions()
      .pipe(catchError(() => of([])))
      .subscribe((submissions: any[]) => {
        this.allSubmissions = submissions.map((s: any) => ({
          id: s.id,
          projectTitle: s.project?.title || 'Unknown Project',
          freelancerName: s.freelancer?.name || 'Unknown',
          freelancerEmail: s.freelancer?.email || 'Unknown',
          status: s.status || 'pending',
          date: s.created_at ? this.formatDate(new Date(s.created_at)) : 'Unknown',
          fileUrl: s.file_url || '',
          initials: this.getInitials(s.freelancer?.name || 'UN')
        }));
        this.filteredSubmissions = [...this.allSubmissions];
      });

    // Notifications
    const notificationsSub = this.notificationService.getAllNotifications()
      .pipe(catchError(() => of([])))
      .subscribe((notifications: any[]) => {
        this.allNotifications = notifications.map((n: any) => ({
          id: n.id,
          title: n.title || 'No Title',
          message: n.message || '',
          type: n.type || 'system',
          isRead: n.is_read || false,
          date: n.created_at ? this.formatDate(new Date(n.created_at)) : 'Unknown',
          projectId: n.project_id || null
        }));
        this.filteredNotifications = [...this.allNotifications];
      });

    // Withdrawals
    const withdrawalsSub = this.withdrawalService.getAllWithdrawals()
      .pipe(catchError(() => of([])))
      .subscribe((withdrawals: any[]) => {
        this.allWithdrawals = withdrawals.map((w: any) => ({
          id: w.id,
          freelancerId: w.freelancer_id,
          freelancerName: w.freelancer?.name || 'Unknown',
          freelancerEmail: w.freelancer?.email || 'Unknown',
          amount: w.amount || 0,
          status: w.status || 'pending',
          date: w.created_at ? this.formatDate(new Date(w.created_at)) : 'Unknown',
          accountDetails: w.account_details || 'N/A',
          initials: this.getInitials(w.freelancer?.name || 'UN')
        }));
        this.filteredWithdrawals = [...this.allWithdrawals];
      });

    // Categories
    const categoriesSub = this.categoriesService.getCategories()
      .pipe(catchError(() => of([])))
      .subscribe((categories: any[]) => {
        this.allCategories = categories.map((c: any) => ({
          id: c.id,
          name: c.name || 'Unnamed',
          skillCount: 0 // Will be updated after loading category-skills
        }));
        this.filteredCategories = [...this.allCategories];
      });

    // Category-Skills
    const categorySkillsSub = this.categorySkillsService.getAllCategorySkills()
      .pipe(catchError(() => of([])))
      .subscribe((links: any[]) => {
        this.allCategorySkills = links.map((link: any, idx: number) => ({
          id: `${link.category_id}-${link.skill_id}`,
          categoryId: link.category_id,
          categoryName: link.categories?.name || 'Unknown Category',
          skillId: link.skill_id,
          skillName: link.skills?.name || 'Unknown Skill'
        }));
        this.filteredCategorySkills = [...this.allCategorySkills];

        // Update skill counts in categories
        this.allCategories.forEach(cat => {
          cat.skillCount = this.allCategorySkills.filter(cs => cs.categoryId === cat.id).length;
        });
      });

    this.subscriptions.add(usersSub);
    this.subscriptions.add(projectsSub);
    this.subscriptions.add(paymentsSub);
    this.subscriptions.add(proposalsSub);
    this.subscriptions.add(reportsSub);
    this.subscriptions.add(reviewsSub);
    this.subscriptions.add(submissionsSub);
    this.subscriptions.add(notificationsSub);
    this.subscriptions.add(withdrawalsSub);
    this.subscriptions.add(categoriesSub);
    this.subscriptions.add(categorySkillsSub);

    setTimeout(() => { this.isLoading = false; }, 500);
  }

  //  Filter methods
  filterUsers() {
    this.filteredUsers = this.allUsers.filter(u => {
      const matchSearch = !this.userSearch || u.name.toLowerCase().includes(this.userSearch.toLowerCase()) || u.email.toLowerCase().includes(this.userSearch.toLowerCase());
      const matchRole = !this.userRoleFilter || u.role === this.userRoleFilter;
      return matchSearch && matchRole;
    });
  }

  filterWithdrawals() {
    this.filteredWithdrawals = this.allWithdrawals.filter(w => {
      const matchSearch = !this.withdrawalSearch ||
        (w.freelancerName || '').toLowerCase().includes(this.withdrawalSearch.toLowerCase()) ||
        (w.freelancerEmail || '').toLowerCase().includes(this.withdrawalSearch.toLowerCase()) ||
        w.id.toString().includes(this.withdrawalSearch);

      const matchStatus = !this.withdrawalStatusFilter || w.status === this.withdrawalStatusFilter;
      return matchSearch && matchStatus;
    });
  }

  // filterCategories() {
  //   this.filteredCategories = this.allCategories.filter(c => {
  //     const matchSearch = !this.categorySearch || (c.name || '').toLowerCase().includes(this.categorySearch.toLowerCase());
  //     return matchSearch;
  //   });
  // }

  async updateWithdrawalStatus(id: number, status: string) {
    const confirmed = await this.alertService.showConfirm(
      'Update this withdrawal status?',
      'Confirm update',
      'warning',
      'Update',
      'Cancel'
    );
    if (!confirmed) return;

    this.withdrawalService.updateWithdrawalStatus(id, status).subscribe({
      next: () => {
        const w = this.allWithdrawals.find(x => x.id === id);
        if (w) w.status = status;
        this.filterWithdrawals();
        this.alertService.showAlert('Withdrawal status updated', 'success');
      },
      error: () => {
        this.alertService.showAlert('Failed to update withdrawal status', 'danger');
      }
    });
  }

newCategoryName = '';
selectedCategoryId: number | null = null;
selectedSkills: number[] = [];

createCategory() {
  const name = this.newCategoryName?.trim();

  if (!name) {
    this.alertService.showAlert('Category name is required', 'warning');
    return;
  }

  this.categoriesService.createCategory(name).subscribe({
      next: (res: any) => {
        const c = res?.data;

        if (c?.id) {
          this.allCategories = [
            ...this.allCategories,
            { id: c.id, name: c.name, skillCount: 0 }
          ];

          this.filterCategories();

          this.alertService.showAlert('Category created', 'success');

          this.openAddSkillsModal(c.id);
          // Also open skills panel immediately (so the user sees assigned skills)
          this.openCategory({ id: c.id, name: c.name });
        }

        this.newCategoryName = '';
    },
    error: () => {
      this.alertService.showAlert('Failed to create category', 'danger');
    }
  });
}
openAddSkillsModal(categoryId: number) {
  this.selectedCategoryId = categoryId;
  this.selectedSkills = [];

  this.alertService.showAlert(
    'Now you can assign skills to this category',
    'info'
  );
}
assignSkill(skillId: number) {
  if (!this.selectedCategoryId) return;

  this.categorySkillsService
    .assignSkillToCategory(this.selectedCategoryId, skillId)
    .subscribe({
      next: () => {
        this.alertService.showAlert('Skill added', 'success');

        const cat = this.allCategories.find(c => c.id === this.selectedCategoryId);
        if (cat) cat.skillCount++;
      },
      error: () => {
        this.alertService.showAlert('Failed to add skill', 'danger');
      }
    });
}
async deleteCategory(id: number) {
  const ok = await this.alertService.showConfirm(
    'Delete this category?',
    'Warning',
    'warning',
    'Delete',
    'Cancel'
  );

  if (!ok) return;

  this.categoriesService.deleteCategory(id).subscribe({
    next: () => {
      this.allCategories = this.allCategories.filter(c => c.id !== id);
      this.filterCategories();

      this.alertService.showAlert('Category deleted', 'success');
    }
  });
}
selectedCategory: any = null;
categorySkills: any[] = [];

openCategory(c: any) {
  this.selectedCategory = c;
  this.selectedSkillId = null;
  this.categorySkills = [];

  this.categorySkillsService.getSkillsByCategory(c.id)
    .subscribe((res: any) => {
      const skills = Array.isArray(res) ? res : res?.data || [];
      // Ensure each skill has a skillName property for display
      this.categorySkills = skills.map((s: any) => ({
        ...s,
        skillName: s.skillName || s.name || s.skills?.name || s.title || 'Unnamed Skill'
      }));
    });
}
loadSkills() {
  this.skilsService.getAllSkills().subscribe({
    next: (res: any) => {
      this.availableSkills = Array.isArray(res) ? res : res?.data || [];
    }
  });
}
addSkill() {
  if (!this.selectedCategory?.id || !this.selectedSkillId) return;

  this.categorySkillsService.assignSkillToCategory(
    this.selectedCategory.id,
    this.selectedSkillId
  ).subscribe({
    next: () => {
      this.alertService.showAlert('Skill added', 'success');

      // refresh skills list
      this.openCategory(this.selectedCategory);
    },
    error: () => {
      this.alertService.showAlert('Failed to add skill', 'danger');
    }
  });
}
removeSkill(skillId: number) {
  if (!this.selectedCategory?.id) return;

  this.categorySkillsService.removeSkillFromCategory(
    this.selectedCategory.id,
    skillId
  ).subscribe({
    next: () => {
      this.alertService.showAlert('Skill removed', 'success');

      // refresh
      this.openCategory(this.selectedCategory);
    },
    error: () => {
      this.alertService.showAlert('Failed to remove skill', 'danger');
    }
  });
}
  filterCategories() {
    this.categoriesPage = 1;
    this.filteredCategories = this.allCategories.filter(c => {
      return (
        !this.categorySearch ||
        (c.name || '')
          .toLowerCase()
          .includes(this.categorySearch.toLowerCase())
      );
    });
  }

  filterProjects() {
    this.filteredProjects = this.allProjects.filter(p => {
      const matchSearch = !this.projectSearch || p.title.toLowerCase().includes(this.projectSearch.toLowerCase());
      const matchStatus = !this.projectStatusFilter || p.status === this.projectStatusFilter;
      return matchSearch && matchStatus;
    });
  }

  filterProposals() {
    this.filteredProposals = this.allProposals.filter(p => {
      const matchSearch = !this.proposalSearch || (p.cover_letter || '').toLowerCase().includes(this.proposalSearch.toLowerCase());
      const matchStatus = !this.proposalStatusFilter || p.status === this.proposalStatusFilter;
      return matchSearch && matchStatus;
    });
  }

  filterPayments() {
    this.filteredPayments = this.allPayments.filter(p => {
      const matchSearch = !this.paymentSearch || (p.id || '').toString().includes(this.paymentSearch);
      const matchStatus = !this.paymentStatusFilter || p.status === this.paymentStatusFilter;
      return matchSearch && matchStatus;
    });
  }

  filterReports() {
    this.filteredReports = this.allReports.filter(r => {
      const matchSearch = !this.reportSearch || r.reason.toLowerCase().includes(this.reportSearch.toLowerCase());
      const matchStatus = !this.reportStatusFilter || r.status === this.reportStatusFilter;
      return matchSearch && matchStatus;
    });
  }

  filterReviews() {
    this.filteredReviews = this.allReviews.filter(r => {
      const matchSearch = !this.reviewSearch || 
        r.projectTitle.toLowerCase().includes(this.reviewSearch.toLowerCase()) ||
        r.reviewerName.toLowerCase().includes(this.reviewSearch.toLowerCase()) ||
        r.revieweeName.toLowerCase().includes(this.reviewSearch.toLowerCase());
      const matchRating = !this.reviewRatingFilter || r.rating.toString() === this.reviewRatingFilter;
      return matchSearch && matchRating;
    });
  }

  filterSubmissions() {
    this.filteredSubmissions = this.allSubmissions.filter(s => {
      const matchSearch = !this.submissionSearch || 
        s.projectTitle.toLowerCase().includes(this.submissionSearch.toLowerCase()) ||
        s.freelancerName.toLowerCase().includes(this.submissionSearch.toLowerCase());
      const matchStatus = !this.submissionStatusFilter || s.status === this.submissionStatusFilter;
      return matchSearch && matchStatus;
    });
  }

  filterNotifications() {
    this.filteredNotifications = this.allNotifications.filter(n => {
      const matchSearch = !this.notificationSearch || 
        n.title.toLowerCase().includes(this.notificationSearch.toLowerCase()) ||
        n.message.toLowerCase().includes(this.notificationSearch.toLowerCase());
      const matchType = !this.notificationTypeFilter || n.type === this.notificationTypeFilter;
      const matchRead = !this.notificationReadFilter || 
        (this.notificationReadFilter === 'read' && n.isRead) ||
        (this.notificationReadFilter === 'unread' && !n.isRead);
      return matchSearch && matchType && matchRead;
    });
  }

  //  Actions
  async deleteUser(id: number) {
    const confirmed = await this.alertService.showConfirm(
      'Are you sure you want to delete this user?',
      'Confirm deletion',
      'warning',
      'Delete',
      'Cancel'
    );
    if (!confirmed) return;

    this.userService.deleteUser(id).subscribe({
      next: () => {
        this.allUsers = this.allUsers.filter(u => u.id !== id);
        this.filterUsers();
      }
    });
  }
async editUserRole(user: any) {

  const newRole = await this.alertService.showPrompt(
    'Enter new role (admin / client / freelancer)',
    'Edit User Role',
    'admin / client / freelancer',
    user.role,
    'info',
    'Update',
    'Cancel'
  );

  if (!newRole) return;

  const role = newRole.trim().toLowerCase();

  const allowedRoles = [
    'admin',
    'client',
    'freelancer'
  ];

  if (!allowedRoles.includes(role)) {

    this.alertService.showAlert(
      'Invalid role',
      'Error',
      'error'
    );

    return;
  }

  console.log('Updating role:', role);

  this.userService.updateUser(user.id, { role }).subscribe({

    next: () => {

      user.role = role;

      this.filterUsers();

      this.alertService.showAlert(
        'User role updated successfully',
        'Success',
        'success'
      );
    },

    error: (err) => {

      console.error(err);

      this.alertService.showAlert(
        err?.error?.error || 'Failed to update user role',
        'Error',
        'error'
      );
    }
  });
}

  async deleteProject(id: number) {
    const confirmed = await this.alertService.showConfirm(
      'Delete this project?',
      'Confirm deletion',
      'warning',
      'Delete',
      'Cancel'
    );
    if (!confirmed) return;

    this.projectService.deleteProject(id).subscribe({
      next: () => {
        this.allProjects = this.allProjects.filter(p => p.id !== id);
        this.filterProjects();
      }
    });
  }
resolveReport(id: number) {
  this.reportService.updateReport(id, { status: 'resolved' }).subscribe({
    next: () => {
      const r = this.allReports.find(r => r.id === id);
      if (r) r.status = 'resolved';

      this.filterReports();

      // optional: update stats live
      this.stats[3].sub = `${this.allReports.filter(r => r.status === 'pending').length} pending`;
    }
  });
}

ignoreReport(id: number) {
  this.reportService.updateReport(id, { status: 'ignored' }).subscribe({
    next: () => {
      const r = this.allReports.find(r => r.id === id);
      if (r) r.status = 'ignored';

      this.filterReports();

      this.stats[3].sub = `${this.allReports.filter(r => r.status === 'pending').length} pending`;
    }
  });
}

  async deleteReview(id: number) {
    const confirmed = await this.alertService.showConfirm(
      'Delete this review?',
      'Confirm deletion',
      'warning',
      'Delete',
      'Cancel'
    );
    if (!confirmed) return;

    this.reviewsService.deleteReview(id).subscribe({
      next: () => {
        this.allReviews = this.allReviews.filter(r => r.id !== id);
        this.filterReviews();
        this.alertService.showAlert('Review deleted successfully', 'success');
      },
      error: (err) => this.alertService.showAlert('Failed to delete review', 'danger')
    });
  }

  async deleteSubmission(id: number) {
    const confirmed = await this.alertService.showConfirm(
      'Delete this submission?',
      'Confirm deletion',
      'warning',
      'Delete',
      'Cancel'
    );
    if (!confirmed) return;

    this.submissionService.deleteSubmission(id).subscribe({
      next: () => {
        this.allSubmissions = this.allSubmissions.filter(s => s.id !== id);
        this.filterSubmissions();
        this.alertService.showAlert('Submission deleted successfully', 'success');
      },
      error: (err) => this.alertService.showAlert('Failed to delete submission', 'danger')
    });
  }

  async deleteNotification(id: number) {
    const confirmed = await this.alertService.showConfirm(
      'Delete this notification?',
      'Confirm deletion',
      'warning',
      'Delete',
      'Cancel'
    );
    if (!confirmed) return;

    this.notificationService.deleteNotification(String(id)).subscribe({
      next: () => {
        this.allNotifications = this.allNotifications.filter(n => n.id !== id);
        this.filterNotifications();
        this.alertService.showAlert('Notification deleted successfully', 'success');
      },
      error: (err) => this.alertService.showAlert('Failed to delete notification', 'danger')
    });
  }

  private getInitials(name: string): string {
    return (name || 'UN').split(' ').map(n => n.charAt(0).toUpperCase()).slice(0, 2).join('');
  }

  private formatDate(date: Date): string {
    const diffDays = Math.floor((new Date().getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  }
getCategoryInitials(name: string): string {
  if (!name) return 'UN';

  return name
    .split(' ')
    .map(word => word.charAt(0).toUpperCase())
    .slice(0, 2)
    .join('');
}
  retryLoad() { this.loadDashboardData(); }
  switchView(view: ViewType) { this.currentView = view; }
  logout() { this.authService.logout(); this.router.navigate(['/home']); }
}