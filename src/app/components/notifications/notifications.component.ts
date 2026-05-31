import {
  Component,
  ElementRef,
  HostListener,
  Input,
  OnDestroy,
  OnInit,
  ViewChild
} from '@angular/core';
import { Router } from '@angular/router';
import { interval, Subscription } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { NotificationService } from '../../services/notification.service';
import { Notification } from '../../interface/notification';

@Component({
  selector: 'app-notifications',
  standalone: false,
  templateUrl: './notifications.component.html',
  styleUrl: './notifications.component.css'
})
export class NotificationsComponent implements OnInit, OnDestroy {

  @Input() isOpen = false;
  @ViewChild('dropdownRoot', { read: ElementRef }) dropdownRoot?: ElementRef;

  notifications: Notification[] = [];
  unreadCount = 0;
  loading = false;

  hiddenNotifications: (number | string)[] = [];

  private subs = new Subscription();
  private isClosing = false;
  private initialized = false;
  private navigating = false;

  private tick = Date.now();

  get visibleNotifications(): Notification[] {
    return this.notifications.filter(
      n => !this.hiddenNotifications.includes(n.id) && !n.hidden
    );
  }

  get latestNotifications(): Notification[] {
    return this.visibleNotifications.slice(0, 5);
  }

  constructor(
    private notificationService: NotificationService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const user = this.authService.getCurrentUser();
    if (!user?.id) return;

    // Subscribe to notifications from service
    this.subs.add(
      this.notificationService.notifications$.subscribe(list => {
        this.notifications = list;
      })
    );

    this.subs.add(
      this.notificationService.unreadCount$.subscribe(count => {
        this.unreadCount = count;
      })
    );

    this.subs.add(
      this.notificationService.loading$.subscribe(isLoading => {
        this.loading = isLoading;
      })
    );

    // Update relative time every minute
    this.subs.add(
      interval(60_000).subscribe(() => {
        this.tick = Date.now();
      })
    );

    // // Initialize notification service
    this.notificationService.init();
  }

  toggleDropdown(): void {
    if (this.isClosing) return;
    this.isOpen = !this.isOpen;
  }

  closeDropdown(): void {
    if (!this.isOpen) return;

    this.isClosing = true;
    this.isOpen = false;

    setTimeout(() => {
      this.isClosing = false;
    }, 200);
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(ev: MouseEvent): void {
    if (!this.isOpen) return;

    const target = ev.target as HTMLElement;
    const root = this.dropdownRoot?.nativeElement;

    if (root?.contains(target)) return;

    this.closeDropdown();
  }

  markAsRead(notification: Notification): void {
    if (!notification || notification.is_read) return;

    // Optimistically update UI
    this.notifications = this.notifications.map(n =>
      n.id === notification.id ? { ...n, is_read: true } : n
    );

    this.recalculateUnread();

    // Sync with backend
    this.notificationService.markAsRead(notification.id).subscribe({
      error: () => {
        // Revert on error
        this.notifications = this.notifications.map(n =>
          n.id === notification.id ? { ...n, is_read: false } : n
        );
        this.recalculateUnread();
      }
    });
  }

  markAllAsRead(): void {
    if (this.unreadCount === 0) return;

    // Optimistically update UI
    this.notifications = this.notifications.map(n => ({
      ...n,
      is_read: true
    }));

    this.unreadCount = 0;

    // Sync with backend
    this.notificationService.markAllAsRead().subscribe({
      error: () => {
        // Revert on error - reload notifications
        this.notificationService.loadNotifications().subscribe();
      }
    });
  }

  deleteNotification(id: number | string, event: Event): void {
    event.stopPropagation();

    this.hiddenNotifications.push(id);
    this.recalculateUnread();

    // Sync with backend
    this.notificationService.deleteNotification(String(id)).subscribe({
      error: () => {
        // Remove from hidden list if delete fails
        this.hiddenNotifications = this.hiddenNotifications.filter(x => x !== id);
        this.recalculateUnread();
      }
    });
  }

onNotificationClick(notification: Notification): void {
  this.markAsRead(notification);
  this.closeDropdown();

  const user = this.authService.getCurrentUser();
  const role = user?.role;
  const projectId = Number(notification.project_id);

  // 1) If backend sends direct route → use it
  if (notification.redirect_url) {
    this.router.navigateByUrl(notification.redirect_url);
    return;
  }

  let route = '';

  switch (notification.type) {

    case 'proposal':
      route = role === 'client'
        ? `/client/proposals-on-job/${projectId}`
        : `/freelancer/projects/${projectId}`;
      break;

    case 'submission':
      route = role === 'client'
        ? `/client/project/${projectId}`
        : `/freelancer/projects/${projectId}`;
      break;

    case 'message':
      route = role === 'client'
        ? `/client/chat/${projectId}`
        : `/freelancer/chat/${projectId}`;
      break;

    case 'payment':
      route = role === 'client'
        ? `/client/payment-list`
        : `/freelancer/earnings`;
      break;

    default:
      route = `/home`;
  }

  this.router.navigateByUrl(route);
}
  private recalculateUnread(): void {
    this.unreadCount = this.visibleNotifications.filter(n => !n.is_read).length;
  }

  trackByNotification(_: number, notification: Notification): number | string {
    return notification.id;
  }

  /**
   * Format relative time using the service method
   */
  formatNotificationTime(dateStr: string): string {
    return this.notificationService.formatNotificationTime(dateStr);
  }
  formatRelativeTime(dateStr: string): string {
    return this.notificationService.getRelativeTime(dateStr);
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }
}
