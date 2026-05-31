import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Subscription, catchError, of } from 'rxjs';
import { NotificationService } from '../../../services/notification.service';
import { AuthService } from '../../../services/auth.service';
import { AlertService } from '../../../services/alert.service';
import { Notification } from '../../../interface/notification';

interface AdminNotification extends Notification {
  formattedDate: string;
  initials: string;
}

@Component({
  selector: 'app-all-notifications',
  standalone: false,
  templateUrl: './all-notifications.component.html',
  styleUrl: './all-notifications.component.css'
})
export class AllNotificationsComponent implements OnInit, OnDestroy {
  allNotifications: AdminNotification[] = [];
  filteredNotifications: AdminNotification[] = [];
  isLoading = true;
  hasError = false;
  notificationSearch = '';
  notificationTypeFilter = '';
  notificationsPage = 1;
pageSize = 10;

  private subscriptions = new Subscription();

  constructor(
    private notificationService: NotificationService,
    private authService: AuthService,
    private router: Router,
    private alertService: AlertService
  ) {}

  ngOnInit(): void {
    const user = this.authService.getCurrentUser();
    if (!user?.id) {
      this.router.navigate(['/login']);
      return;
    }
    this.loadNotifications();
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  private loadNotifications(): void {
    this.isLoading = true;
    this.hasError = false;

    const sub = this.notificationService.getNotificationsStream()
      .pipe(catchError(() => of([])))
      .subscribe((notifications: Notification[]) => {
        this.allNotifications = notifications.map(n => ({
          ...n,
          formattedDate: this.formatDate(new Date(n.created_at)),
          initials: this.getInitials(n.title)
        }));
        this.filteredNotifications = [...this.allNotifications];
        this.isLoading = false;
      });

    this.subscriptions.add(sub);
  }


  filterNotifications(): void {

  this.notificationsPage = 1;

  this.filteredNotifications = this.allNotifications.filter(n => {

    const matchSearch =
      !this.notificationSearch ||
      n.title.toLowerCase().includes(this.notificationSearch.toLowerCase()) ||
      n.message.toLowerCase().includes(this.notificationSearch.toLowerCase());

    const matchType =
      !this.notificationTypeFilter ||
      n.type === this.notificationTypeFilter;

    return matchSearch && matchType;
  });
}

  markAsRead(id: number): void {
    this.notificationService.markAsRead(id).subscribe({
      next: () => {
        const notif = this.allNotifications.find(n => n.id === id);
        if (notif) notif.is_read = true;
      },
      error: () => {
        this.alertService.showAlert('Mark as read failed', 'Error', 'error');
      }
    });
  }

  async deleteNotification(id: number): Promise<void> {
    const confirmed = await this.alertService.showConfirm(
      'Delete this notification?',
      'Confirm deletion',
      'warning',
      'Delete',
      'Cancel'
    );
    if (!confirmed) return;

    this.notificationService.deleteNotification(id.toString()).subscribe({
      next: () => {
        this.allNotifications = this.allNotifications.filter(n => n.id !== id);
        this.filterNotifications();
      },
      error: () => {
        this.alertService.showAlert('Delete failed', 'Error', 'error');
      }
    });
  }

  private formatDate(date: Date): string {
    const diffDays = Math.floor((new Date().getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return 'Today';
    return date.toLocaleDateString();
  }

  private getInitials(title: string): string {
    return title.split(' ').slice(0,2).map(w => w[0]).join('').toUpperCase();
  }

  retryLoad(): void {
    this.loadNotifications();
  }
  get paginatedNotifications(): AdminNotification[] {

  const start = (this.notificationsPage - 1) * this.pageSize;

  return this.filteredNotifications.slice(
    start,
    start + this.pageSize
  );
}
}
