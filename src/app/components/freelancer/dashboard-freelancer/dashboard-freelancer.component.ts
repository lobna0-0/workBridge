import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription, forkJoin } from 'rxjs';
import { catchError, of } from 'rxjs';
import { AuthService } from '../../../services/auth.service';
import { ProjectService } from '../../../services/project.service';
import { ProposalService } from '../../../services/proposal.service';
import { PaymentService } from '../../../services/payment.service';
import { MessageService } from '../../../services/message.service';
import { NotificationService } from '../../../services/notification.service';
import { Notification } from '../../../interface/notification';
import { ReviewsService } from '../../../services/reviews.service';

interface DashboardProject {
  id: number;
  title: string;
  client: string;
  budget: string;
  progress: number;
  initials: string;
  deadline: Date;
  status: string;
}

interface DashboardProposal {
  id: number;
  projectTitle: string;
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

type ViewType = 'dashboard' | 'projects' | 'proposals' | 'earnings' | 'profile' | 'messages' | 'find-work' | 'notifications';

@Component({
  selector: 'app-dashboard-freelancer',
  standalone: false,
  templateUrl: './dashboard-freelancer.component.html',
  styleUrl: './dashboard-freelancer.component.css'
})
export class DashboardFreelancerComponent implements OnInit, OnDestroy {

  user: any = null;
  isLoading = true;
  hasError = false;
  currentView: ViewType = 'dashboard';

  stats = [
    {
      label: 'Total Earnings',
      value: '$0',
      sub: 'No earnings yet',
      icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>`
    },
    {
      label: 'Active Projects',
      value: '0',
      sub: '0 completed total',
      icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>`
    },
    {
      label: 'Client Rating',
      value: '0.0',
      sub: 'No reviews yet',
      icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>`
    },
    {
      label: 'Proposals Sent',
      value: '0',
      sub: 'Keep applying!',
      icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>`
    }
  ];

  activeProjects: DashboardProject[] = [];
  recentProposals: DashboardProposal[] = [];
  upcomingDeadlines: DashboardProject[] = [];
  freelancerProjectIds: number[] = [];
  recentMessages: RecentMessage[] = [];
  messagesLoading = false;

  //  notifications
  allNotifications: any[] = [];
  unreadNotificationsCount = 0;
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
    { label: 'Dashboard', action: 'dashboard', icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>`, badge: null },
    { label: 'Find Work', action: 'find-work', icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>`, badge: null },
    { label: 'My Projects', action: 'projects', icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>`, badge: null },
    { label: 'Proposals', action: 'proposals', icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>`, badge: null },
    { label: 'Messages', action: 'messages', icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>`, badge: null },
    { label: 'Notifications', action: 'notifications', icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>`, badge: null },
    { label: 'Earnings', action: 'earnings', icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>`, badge: null },
    { label: 'Profile', action: 'profile', icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>`, badge: null },
  ];

  private subscriptions = new Subscription();

  constructor(
    private authService: AuthService,
    private router: Router,
    private projectService: ProjectService,
    private proposalService: ProposalService,
    private paymentService: PaymentService,
    private messageService: MessageService,
    private notificationService: NotificationService,
    private reviewService: ReviewsService
  ) {}

  ngOnInit(): void {

    this.user = this.authService.getCurrentUser();

    if (!this.user?.id) {
      this.router.navigate(['/login']);
      return;
    }

    this.loadDashboardData();

    this.notificationService.init();

    this.subscriptions.add(
      this.notificationService.notifications$.subscribe(list => {
        this.allNotifications = list;
        this.ensureNotificationsPageWithinBounds();
      })
    );

    this.subscriptions.add(
      this.notificationService.unreadCount$.subscribe(count => {
        this.unreadNotificationsCount = count;
        this.updateBadge('notifications', count > 0 ? count : null);
      })
    );

    // FIX: removed duplicate loadNotifications()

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
      })
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  switchView(view: any) {
    this.currentView = view;

    if (view === 'messages') this.loadMessages();
    if (view === 'notifications') {
    this.currentView = 'notifications';
  }
  }


  private loadDashboardData(): void {
    this.isLoading = true;
    this.hasError = false;
    const freelancerId = this.user.id;

    // Payments
    const paymentsSub = this.paymentService.getFreelancerPayments(freelancerId)
      .pipe(catchError(() => of([])))
      .subscribe((payments: any[]) => {
        const paid = payments.filter(p => p.status === 'paid');
        const total = paid.reduce((sum: number, p: any) => sum + (p.amount || 0), 0);
        const now = new Date();
        const thisMonth = paid.filter((p: any) => {
          const d = new Date(p.created_at);
          return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
        });
        const thisMonthTotal = thisMonth.reduce((sum: number, p: any) => sum + (p.amount || 0), 0);
        this.stats[0].value = `$${total.toLocaleString()}`;
        this.stats[0].sub = thisMonthTotal > 0 ? `+$${thisMonthTotal.toLocaleString()} this month` : 'No earnings this month';
      });

    // Proposals
    const proposalsSub = this.proposalService.getFreelancerProposals(freelancerId)
      .pipe(catchError(() => of([])))
      .subscribe((proposals: any[]) => {
        const accepted = proposals.filter(p => p.status === 'accepted').length;
        const pending = proposals.filter(p => p.status === 'pending').length;
        this.stats[3].value = proposals.length.toString();
        this.stats[3].sub = accepted > 0 ? `${accepted} accepted` : 'Keep applying!';
        this.updateBadge('proposals', pending > 0 ? pending : null);
        this.recentProposals = proposals
          .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
          .slice(0, 5)
          .map(p => ({
            id: p.id,
            projectTitle: p.project?.title || `Project #${p.project_id}`,
            bidAmount: `$${(p.bid_amount || 0).toLocaleString()}`,
            status: p.status,
            date: this.formatDate(new Date(p.created_at))
          }));
      });

    //  Use getFreelancerProjects — not getAllProject
    const projectsSub = this.projectService.getFreelancerProjects(freelancerId)
      .pipe(catchError(() => of([])))
      .subscribe((projects: any[]) => {
        const active = projects.filter(p => p.status === 'in_progress');
        const completed = projects.filter(p => p.status === 'completed').length;
        this.stats[1].value = active.length.toString();
        this.stats[1].sub = `${completed} completed total`;
        this.updateBadge('projects', active.length > 0 ? active.length : null);
        this.freelancerProjectIds = projects.map((p: any) => p.id).filter(Boolean);

        this.activeProjects = active.slice(0, 3).map(p => ({
          id: p.id,
          title: p.title,
          client: p.client?.name || `Client #${p.client_id}`,
          budget: `$${(p.budget || 0).toLocaleString()}`,
          progress: this.calculateProgress(p.status),
          initials: this.getInitials(p.client?.name || 'UC'),
          deadline: new Date(p.deadline),
          status: p.status
        }));

        this.upcomingDeadlines = projects
          .filter(p => p.status === 'in_progress')
          .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())
          .slice(0, 4)
          .map(p => ({
            id: p.id,
            title: p.title,
            client: p.client?.name || `Client #${p.client_id}`,
            budget: `$${(p.budget || 0).toLocaleString()}`,
            progress: this.calculateProgress(p.status),
            initials: this.getInitials(p.client?.name || 'UC'),
            deadline: new Date(p.deadline),
            status: p.status
          }));
      });

      // Reviews / Rating
const reviewsSub = this.reviewService.getUserReviews(freelancerId)
  .pipe(catchError(() => of([])))
  .subscribe((reviews: any[]) => {

    if (!reviews.length) {
      this.stats[2].value = '0.0';
      this.stats[2].sub = 'No reviews yet';
      return;
    }

    const avg =
      reviews.reduce((sum, r) => sum + (r.rating || 0), 0) / reviews.length;

    this.stats[2].value = avg.toFixed(1);
    this.stats[2].sub = `${reviews.length} review(s)`;
  });

this.subscriptions.add(reviewsSub);

    this.subscriptions.add(paymentsSub);
    this.subscriptions.add(proposalsSub);
    this.subscriptions.add(projectsSub);
    this.subscriptions.add(reviewsSub);
    setTimeout(() => { this.isLoading = false; }, 500);
  }



markAllNotificationsAsRead(): void {
  this.notificationService.markAllAsRead().subscribe();
}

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
          `/freelancer/chat/${projectId}`
        ]);
      }

      break;

    case 'proposal':

      this.router.navigate([
        `/freelancer/proposals`
      ]);

      break;

    case 'project':

    case 'submission':

      if (projectId) {
        this.router.navigate([
          `/freelancer/projects/${projectId}`
        ]);
      }

      break;

    case 'payment':

      this.router.navigate([
        `/freelancer/earnings`
      ]);

      break;
  }
}
  //  Messages using freelancerProjectIds
  loadMessages(): void {
    if (this.freelancerProjectIds.length === 0) {
      this.recentMessages = [];
      return;
    }
    this.messagesLoading = true;
    const requests = this.freelancerProjectIds.map(id =>
      this.messageService.getMessages(id.toString()).pipe(catchError(() => of([])))
    );
    forkJoin(requests).subscribe({
      next: (results: any[]) => {
        const allMessages: any[] = results.flat();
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
            console.log(msg)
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

  private updateBadge(action: ViewType, count: number | null) {
    const link = this.sidebarLinks.find(l => l.action === action);
    if (link) link.badge = count;
  }

  private calculateProgress(status: string): number {
    const map: Record<string, number> = { open: 10, in_progress: 50, completed: 100, cancelled: 0 };
    return map[status] ?? 0;
  }

  private getInitials(name: string): string {
    return (name || 'UC').split(' ').map(n => n.charAt(0).toUpperCase()).slice(0, 2).join('');
  }
formatNotificationTime(date: string | Date): string {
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

  retryLoad() { this.loadDashboardData(); }

  navigateToChat(projectId: number) { this.router.navigate([`/freelancer/chat/${projectId}`]); }
  goToFindWork(view: ViewType) { this.router.navigate([`/freelancer/${view}`]); }
  logout() { this.authService.logout(); this.router.navigate(['/home']); }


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
