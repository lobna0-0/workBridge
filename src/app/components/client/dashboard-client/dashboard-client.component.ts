import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription, forkJoin, map } from 'rxjs';
import { catchError, of } from 'rxjs';
import { AuthService } from '../../../services/auth.service';
import { ProjectService } from '../../../services/project.service';
import { ProposalService } from '../../../services/proposal.service';
import { PaymentService } from '../../../services/payment.service';
import { MessageService } from '../../../services/message.service';
import { UserService } from '../../../services/user.service';
import { NotificationService } from '../../../services/notification.service';
import { SubmissionService } from '../../../services/submissions.service';
import { Notification } from '../../../interface/notification';

interface DashboardProject {
  id: number;
  title: string;
  client: string;

  freelancer?: string;

  budget: string;

  progress: number;

  initials: string;

  deadline: Date;

  status: string;

  freelancerId?: number;
  createdAt?: string;
}

interface DashboardProposal {
  id: number;
  projectTitle: string;
  freelancerName: string;
  freelancerId: number;
  bidAmount: string;
  status: 'pending' | 'accepted' | 'rejected';
  date: string;
}

interface RecentMessage {
  id: number;
  projectId: number;
  projectTitle: string;
  senderId: number;
  senderName: string;
  senderImage?: string;
  content: string;
  createdAt: string;
  isRead: boolean;
}

//  Add post-job to ViewType
type ViewType = 'dashboard' | 'post-job' | 'posted-jobs' | 'project' | 'freelancers' | 'payments' | 'profile' | 'messages' | 'notifications';
@Component({
  selector: 'app-dashboard-client',
  standalone: false,
  templateUrl: './dashboard-client.component.html',
  styleUrl: './dashboard-client.component.css'
})
export class DashboardClientComponent implements OnInit, OnDestroy {

  user: any = null;
  isLoading = true;
  hasError = false;
  currentView: ViewType = 'dashboard';

  stats = [
    {
      label: 'Total Spent',
      value: '$0',
      sub: 'No payments yet',
      icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>`
    },
    {
      label: 'Active Projects',
      value: '0',
      sub: '0 completed total',
      icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>`
    },
    {
      label: 'Posted Jobs',
      value: '0',
      sub: 'No open jobs',
      icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>`
    },
    {
      label: 'Pending Proposals',
      value: '0',
      sub: 'No proposals yet',
      icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>`
    }
  ];

activeProjects: DashboardProject[] = [];
  recentProposals: DashboardProposal[] = [];
  postedJobs: DashboardProject[] = [];
  clientProjectIds: number[] = []; //  track client's project IDs
  recentMessages: RecentMessage[] = []; // Recent messages for messages view
   freelancerProjectIds: number[] = []; // Track freelancer's project IDs
  messagesLoading = false;

showReportModal = false;
  reportTarget: any = null;

//_notification badge
  unreadNotificationsCount = 0;
  recentNotifications: any[] = [];
  allNotifications: any[] = [];
  notificationTab: 'all' | 'unread' | 'read' = 'all';
  notificationFilterType = 'all';
  notificationTypes = [
    'all',
    'message',
    'proposal',
    'project',
    'payment',
    'submission',
    'review',
    'system'
  ];
sidebarLinks: { label: string; action: ViewType; icon: string; badge: number | null }[] = [
    { label: 'Dashboard', action: 'dashboard' as ViewType, icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>`, badge: null },
    { label: 'Posted Jobs', action: 'posted-jobs' as ViewType, icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>`, badge: null },
    {label: 'Active Projects', action: 'project' as ViewType, icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>`, badge: null },
    { label: 'Find Freelancers', action: 'freelancers' as ViewType, icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>`, badge: null },
    { label: 'Messages', action: 'messages' as ViewType, icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>`, badge: null },
    { label: 'Notifications', action: 'notifications' as ViewType, icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>`, badge: null },
    { label: 'Payments', action: 'payments' as ViewType, icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect><line x1="1" y1="10" x2="23" y2="10"></line></svg>`, badge: null },
    { label: 'Profile', action: 'profile' as ViewType, icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>`, badge: null },
  ];

  private subscriptions = new Subscription();

constructor(
    private authService: AuthService,
    private router: Router,
    private projectService: ProjectService,
    private proposalService: ProposalService,
    private paymentService: PaymentService,
    private messageService: MessageService,
    private userService: UserService,
    private notificationService: NotificationService,
    private submissionService: SubmissionService
  ) {}

ngOnInit(): void {

    this.user = this.authService.getCurrentUser();

    if (!this.user?.id) {
      this.router.navigate(['/login']);
      return;
    }

    this.loadDashboardData();

    this.notificationService.init();

    // unified stream
    this.subscriptions.add(
      this.notificationService.notifications$.subscribe(list => {
        this.allNotifications = list;
        this.recentNotifications = list.slice(0, 10);
        this.ensureNotificationsPageWithinBounds();
      })
    );

    this.subscriptions.add(
      this.notificationService.unreadCount$.subscribe(count => {
        this.unreadNotificationsCount = count;
        this.updateNotificationBadge();
      })
    );

    //  FIX: removed duplicate manual loadNotifications()

    this.subscriptions.add(
      this.messageService.onSeen().subscribe((seen: any) => {
        const projectId = seen?.project_id;
        if (!projectId) return;

        if (!this.recentMessages?.length) {
          this.loadMessages();
          return;
        }

        this.recentMessages = this.recentMessages.map(m =>
          Number(m.projectId) === Number(projectId)
            ? { ...m, isRead: true }
            : m
        );

        this.loadMessages();
      })
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  switchView(view: any): void {
    this.currentView = view;

    if (view === 'messages') {
      this.loadMessages();
    }

    if (view === 'notifications') {
      this.currentView = 'notifications';
    }
  }



private updateNotificationBadge(): void {
  const link = this.sidebarLinks.find(l => l.action === 'notifications');
  if (link) {
    link.badge =
      this.unreadNotificationsCount > 0
        ? this.unreadNotificationsCount
        : null;
  }
}
  // Format relative time for notifications
  formatRelativeTime(date: string | Date): string {
    if (!date) return '';

  const hasTimezone =
    /[zZ]$/.test(date as string) || /[+-]\d{2}:\d{2}$/.test(date as string);

  const normalized = hasTimezone ? date : `${date}Z`;

  const d = new Date(normalized);
  if (isNaN(d.getTime())) return '';

  return d.toLocaleTimeString('en-GB', {
    timeZone: 'Africa/Cairo',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });
  }

  // Mark all notifications as read
markAllNotificationsAsRead(): void {
  this.notificationService.markAllAsRead().subscribe();
}
  // Handle notification click
onNotificationClick(notification: Notification): void {

  if (!notification) return;

  if (!notification.is_read) {
    this.notificationService
      .markAsRead(notification.id)
      .subscribe();
  }

  const projectId = notification.project_id;

  switch (notification.type) {

    case 'message':

      if (projectId) {
        this.router.navigate([
          `/client/chat/${projectId}`
        ]);
      }

      break;

    case 'proposal':

      if (projectId) {
        this.router.navigate([
          `/client/proposals-on-job/${projectId}`
        ]);
      }

      break;

    case 'project':

    case 'submission':

      if (projectId) {
        this.router.navigate([
          `/client/project/${projectId}`
        ]);
      }

      break;

    case 'payment':

      this.router.navigate([
        `/client/payments`
      ]);

      break;
  }
}
  private loadDashboardData(): void {
    this.isLoading = true;
    this.hasError = false;

    const clientId = this.user.id;

    //  Load projects first then proposals (need project IDs)
    const projectsSub = this.projectService.getClientProjects(clientId)
      .pipe(catchError(() => of([])))
      .subscribe({
        next: (projects: any[]) => {
          const activeProjects = projects.filter(p => p.status === 'in_progress');
          const openProjects = projects.filter(p => p.status === 'open');
          const completedCount = projects.filter(p => p.status === 'completed').length;

          //  store client project IDs for proposal filtering
          this.clientProjectIds = projects.map(p => p.id);

          this.stats[1].value = activeProjects.length.toString();
          this.stats[1].sub = `${completedCount} completed total`;
          this.stats[2].value = openProjects.length.toString();
          this.stats[2].sub = openProjects.length > 0 ? 'Currently hiring' : 'No open jobs';

          this.activeProjects = activeProjects.slice(0, 3).map(p => ({
            id: p.id,
            title: p.title,
            client: 'You',
            budget: `$${(p.budget || 0).toLocaleString()}`,
            progress: this.calculateProgress(p.status),
            initials: this.getInitials(p.title),
            deadline: new Date(p.deadline),
            status: p.status
          }));
          this.clientProjectIds = projects.map(p => p.id);

          this.clientProjectIds.forEach(id => {
            this.subscriptions.add(
              this.submissionService.listenToSubmissions(id, () => {
                this.loadDashboardData();
              })
            );
          });
          this.postedJobs = openProjects
            .sort((a: any, b: any) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())
            .slice(0, 4)
            .map((p: any) => ({
              id: p.id,
              title: p.title,
              client: 'You',
              budget: `$${(p.budget || 0).toLocaleString()}`,
              progress: 0,
              initials: this.getInitials(p.title),
              deadline: new Date(p.deadline),
              status: p.status
            }));

          //  Now load proposals filtered by client's projects
          this.loadProposals();
        },
        error: () => {
          this.hasError = true;
          this.isLoading = false;
        }
      });

    //  Load payments for this client only
    const paymentsSub = this.paymentService.getClientPayments(clientId)
      .pipe(catchError(() => of([])))
      .subscribe({
        next: (payments: any[]) => {
          const paidPayments = payments.filter(p => p.status === 'paid');
          const totalSpent = paidPayments.reduce((sum: number, p: any) => sum + (p.amount || 0), 0);
          const now = new Date();
          const thisMonth = paidPayments.filter((p: any) => {
            const d = new Date(p.created_at);
            return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
          });
          const thisMonthSpent = thisMonth.reduce((sum: number, p: any) => sum + (p.amount || 0), 0);

          this.stats[0].value = `$${totalSpent.toLocaleString()}`;
          this.stats[0].sub = thisMonthSpent > 0
            ? `+$${thisMonthSpent.toLocaleString()} this month`
            : 'No payments this month';
        }
      });

    this.subscriptions.add(projectsSub);
    this.subscriptions.add(paymentsSub);
  }

  private loadProposals(): void {
    if (this.clientProjectIds.length === 0) {
      this.stats[3].value = '0';
      this.stats[3].sub = 'No proposals yet';
      this.isLoading = false;
      return;
    }

    //  Get proposals for each client project
    forkJoin(this.clientProjectIds.map(id => this.proposalService.getProposalsByProject(id))).pipe(
      map(results => results.flat()),
      catchError(() => of([]))
    ).subscribe({
        next: (proposals: any[]) => {
          const pendingCount = proposals.filter(p => p.status === 'pending').length;
          const acceptedCount = proposals.filter(p => p.status === 'accepted').length;

          this.stats[3].value = pendingCount.toString();
          this.stats[3].sub = acceptedCount > 0
            ? `${acceptedCount} accepted total`
            : 'No proposals yet';

          this.recentProposals = proposals
  .sort((a: any, b: any) =>
    new Date(b.created_at || b.createdAt).getTime() -
    new Date(a.created_at || a.createdAt).getTime()
  )
  .slice(0, 5)
  .map((p: any) => ({
    id: p.id,

    projectTitle:
      p.project?.title ||
      p.projectTitle ||
      'Untitled Project',

    freelancerName:
      p.freelancer?.name ||
      p.freelancerName ||
      `Freelancer #${p.freelancer_id || p.freelancerId}`,

    freelancerId:
      p.freelancer_id ||
      p.freelancerId,

    bidAmount: `$${(p.bid_amount || p.bidAmount || 0).toLocaleString()}`,

    status: p.status,

    date: this.formatDate(p.created_at || p.createdAt)
  }));

          this.isLoading = false;
        },
        error: () => {
          this.stats[3].value = '0';
          this.stats[3].sub = 'Unable to load proposals';
          this.isLoading = false;
        }
      });

    // this.subscriptions.add(proposalsSub);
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
    return (name || 'PJ')
      .split(' ')
      .map(n => n.charAt(0).toUpperCase())
      .slice(0, 2)
      .join('');
  }

formatDate(date: Date | string): string {
    if (!date) return '';

  const hasTimezone =
    /[zZ]$/.test(date as string) || /[+-]\d{2}:\d{2}$/.test(date as string);

  const normalized = hasTimezone ? date : `${date}Z`;

  const d = new Date(normalized);
  if (isNaN(d.getTime())) return '';

  return d.toLocaleTimeString('en-GB', {
    timeZone: 'Africa/Cairo',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });
  }

  getDaysLeft(deadline: Date): number {
    const diffTime = new Date(deadline).getTime() - new Date().getTime();
    return Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
  }

  retryLoad(): void {
    this.loadDashboardData();
  }

//  Replace loadMessages() in both dashboards with this cleaner version
loadMessages(): void {
  const projectIds = this.clientProjectIds || this.freelancerProjectIds || [];

  if (projectIds.length === 0) {
    this.recentMessages = [];
    return;
  }

  this.messagesLoading = true;

  const requests = projectIds.map(id =>
    this.messageService.getMessages(id.toString()).pipe(catchError(() => of([])))
  );

  forkJoin(requests).subscribe({
    next: (results: any[]) => {
      const allMessages: any[] = results.flat();

      //  Get most recent message per project
      const conversationMap = new Map<number, any>();
      allMessages
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        .forEach((msg: any) => {
          if (!conversationMap.has(msg.project_id)) {
            conversationMap.set(msg.project_id, {
              id: msg.id,
              projectId: msg.project_id,
              projectTitle: msg.project?.title || `Project #${msg.project_id}`,
              senderId: msg.sender_id,
              senderName: msg.sender?.name || 'User',
              senderImage: msg.sender?.image || '',
              content: msg.content,
              createdAt: this.formatDate(new Date(msg.created_at)),
              isRead: msg.is_read || false
            });
          }
        });

      this.recentMessages = Array.from(conversationMap.values());
      this.messagesLoading = false;
    },
    error: () => {
      this.recentMessages = [];
      this.messagesLoading = false;
    }
  });
}

  navigateTo(route: string): void {
    this.router.navigate([`/client/${route}`]);
  }

  navigateToChat(projectId: number): void {
    this.router.navigate([`/client/chat/${projectId}`]);
  }

  navigateToProject(projectId: number): void {
  this.router.navigate([`/client/project/${projectId}`]);
}

navigateToProposals(projectId: number): void {
  this.router.navigate([`/client/proposals-on-job/${projectId}`]);
}

navigateToFreelancerProfile(freelancerId: number): void {
  this.router.navigate([`/client/view-freelancer-profile/${freelancerId}`]);
}

onJobPosted(): void {
  // refresh dashboard after job posted
  this.switchView('posted-jobs');
  this.loadDashboardData();
}
  openReportModal(target: any, event?: Event): void {
    event?.stopPropagation();
    this.reportTarget = target;
    this.showReportModal = true;
  }

  closeReportModal(): void {
    this.showReportModal = false;
    this.reportTarget = null;
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/home']);
  }

   // Notifications Pagination
notificationsPage = 1;
notificationsPageSize = 5;

get filteredNotifications() {
  return this.allNotifications
    .slice()
    .sort((a: any, b: any) =>
      new Date(b.created_at).getTime() -
      new Date(a.created_at).getTime()
    )
    .filter((notification: any) => {
      if (this.notificationTab === 'unread' && notification.is_read) {
        return false;
      }
      if (this.notificationTab === 'read' && !notification.is_read) {
        return false;
      }
      if (
        this.notificationFilterType &&
        this.notificationFilterType !== 'all' &&
        notification.type !== this.notificationFilterType
      ) {
        return false;
      }
      return true;
    });
  }

  get paginatedNotifications() {
    const start =
      (this.notificationsPage - 1) * this.notificationsPageSize;
    const end = start + this.notificationsPageSize;
    return this.filteredNotifications.slice(start, end);
}

onNotificationsPageChange(page: number) {
  this.notificationsPage = page;
}

onNotificationTabChange(tab: 'all' | 'unread' | 'read') {
  this.notificationTab = tab;
  this.notificationsPage = 1;
}

onNotificationFilterChange(event: Event) {
  const select = event.target as HTMLSelectElement;
  this.notificationFilterType = select?.value || 'all';
  this.notificationsPage = 1;
}

private ensureNotificationsPageWithinBounds(): void {
  const totalPages = Math.max(1, Math.ceil(this.filteredNotifications.length / this.notificationsPageSize));
  if (this.notificationsPage > totalPages) {
    this.notificationsPage = totalPages;
  }
}

trackByNotification(_: number, notification: Notification) {
  return notification.id;
}
// Messages Pagination
messagesPage = 1;
messagesPageSize = 5;

get paginatedMessages() {
  const start =
    (this.messagesPage - 1) * this.messagesPageSize;

  const end = start + this.messagesPageSize;

  return this.recentMessages.slice(start, end);
}

onMessagesPageChange(page: number) {
  this.messagesPage = page;
}
}
