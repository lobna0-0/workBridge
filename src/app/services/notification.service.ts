import { Injectable, NgZone } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {
  BehaviorSubject,
  Observable,
  Subscription,
  catchError,
  tap,
  throwError,
  map,
  of
} from 'rxjs';

import { SocketService } from './socket.service';
import { AuthService } from './auth.service';
import { Notification } from '../interface/notification';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {

  private apiUrl = 'https://workbridge-back-end-production.up.railway.app/api/notifications';

  notifications$ = new BehaviorSubject<Notification[]>([]);
  unreadCount$ = new BehaviorSubject<number>(0);
  loading$ = new BehaviorSubject<boolean>(false);

  private socketSub?: Subscription;
  private notificationKeys = new Set<string>();
  private initialized = false;

  constructor(
    private http: HttpClient,
    private socketService: SocketService,
    private authService: AuthService,
    private router: Router,
    private ngZone: NgZone
  ) {}

  // ====================== INIT ======================
  init(): void {

    if (this.initialized) return;

    const user = this.authService.getCurrentUser();

    if (!user?.id) return;

    this.initialized = true;

    // // join personal room
    this.joinUser(String(user.id));

    // load existing notifications
    this.loadNotifications().subscribe();

    // realtime notifications
    if (!this.socketSub) {

      this.socketSub = this.socketService
  .onNotification()
  .subscribe({

    next: (payload: any) => {

      this.ngZone.run(() => {

        if (!payload) return;

        if (
          payload.user_id &&
          Number(payload.user_id) !== Number(user.id)
        ) {
          return;
        }

        const normalized: Notification = {
          id: payload?.id ?? Date.now(),

          event_key:
            payload?.event_key ?? null,

          is_read:
            payload?.is_read ?? false,

          created_at:
            this.normalizeDate(payload?.created_at),

          type:
            payload?.type ?? 'system',

          project_id:
            payload?.project_id ?? null,

          redirect_url:
            payload?.redirect_url ?? null,

          title:
            payload?.title ?? '',

          message:
            payload?.message ?? '',

          sender_id:
            payload?.sender_id ?? null
        };

        const key = this.generateKey(normalized);

        if (this.notificationKeys.has(key)) {
          return;
        }

        this.notificationKeys.add(key);

        const updatedNotifications = [
          normalized,
          ...this.notifications$.value
        ].sort(
          (a, b) =>
            new Date(b.created_at).getTime() -
            new Date(a.created_at).getTime()
        );

        this.notifications$.next([...updatedNotifications]);

        this.unreadCount$.next(
          updatedNotifications.filter(n => !n.is_read).length
        );

        console.log(
          '[notification] received realtime',
          normalized
        );

        this.loadNotifications().subscribe();

      });
    },

    error: (err) => {
      console.error(
        '[notification] socket error',
        err
      );
    }
  });
    }
  }

  // ====================== LOAD ======================
loadNotifications(): Observable<{success:boolean,data:Notification[]}> {

  this.loading$.next(true);

  return this.http
    .get<{ success: boolean; data: Notification[] }>(this.apiUrl)
    .pipe(

      tap((response) => {

        const notifications = response.data || [];

        this.notificationKeys.clear();

        const unique = notifications
          .filter(n => {

            const key = this.generateKey(n);

            if (this.notificationKeys.has(key)) {
              return false;
            }

            this.notificationKeys.add(key);

            return true;

          })
          .sort(
            (a, b) =>
              new Date(b.created_at).getTime() -
              new Date(a.created_at).getTime()
          );

        this.notifications$.next(unique);

        this.unreadCount$.next(
          unique.filter(n => !n.is_read).length
        );

        this.loading$.next(false);

      }),

      catchError(err => {

        this.loading$.next(false);

        return throwError(() => err);

      })
    );
}
  // ====================== GETTERS ======================
  getNotifications(): Observable<Notification[]> {
    return this.loadNotifications().pipe(
      map(response => response.data)
    );
  }

  getNotificationsStream(): Observable<Notification[]> {
    return this.notifications$.asObservable();
  }

  onNotification(): Observable<Notification> {
    return this.socketService.onNotification();
  }

  // GET ALL NOTIFICATIONS (ADMIN)
  getAllNotifications(): Observable<Notification[]> {
    return this.http.get<any>(`${this.apiUrl}/admin/all`).pipe(
      map(res => res || []),
      catchError(() => of([]))
    );
  }

  // ====================== MARK AS READ ======================
  markAsRead(id: number): Observable<any> {

    return this.http
      .put(
        `${this.apiUrl}/mark-as-read/${id}`,
        {}
      )
      .pipe(

        tap(() => {

          const updated = this.notifications$.value.map(n =>
            n.id === id
              ? { ...n, is_read: true }
              : n
          );

          this.notifications$.next(updated);

          this.unreadCount$.next(
            updated.filter(n => !n.is_read).length
          );
        })
      );
  }

  // ====================== MARK ALL AS READ ======================
  markAllAsRead(): Observable<any> {

    return this.http
      .put(
        `${this.apiUrl}/mark-all-as-read`,
        {}
      )
      .pipe(

        tap(() => {

          const updated = this.notifications$.value.map(n => ({
            ...n,
            is_read: true
          }));

          this.notifications$.next(updated);

          this.unreadCount$.next(0);
        })
      );
  }

  // ====================== DELETE ======================
  deleteNotification(
    notificationId: string
  ): Observable<any> {

    return this.http
      .delete(`${this.apiUrl}/${notificationId}`)
      .pipe(

        tap(() => {

          const idNum = Number(notificationId);

          const updated = this.notifications$.value.filter(
            n => n.id !== idNum
          );

          this.notifications$.next(updated);

          this.unreadCount$.next(
            updated.filter(n => !n.is_read).length
          );
        })
      );
  }

  // ====================== CREATE ======================
  createNotification(data: {
    user_id: number;
    title: string;
    message: string;
    type?: string;
    project_id?: number;
  }): Observable<any> {

    return this.http.post(
      this.apiUrl,
      data
    );
  }

  // ====================== NAVIGATION ======================
  handleNotificationClick(
    notification: Notification
  ): void {

    if (!notification) return;

    if (notification.redirect_url) {
      this.router.navigateByUrl(
        notification.redirect_url
      );
    }

    if (!notification.is_read) {
      this.markAsRead(notification.id).subscribe();
    }
  }

  // ====================== SOCKET ======================
  joinUser(userId: string): void {

    if (!userId) return;

    this.socketService.joinUser(userId);
  }

  disconnect(): void {

    this.socketSub?.unsubscribe();

    this.socketSub = undefined;

    this.initialized = false;

    this.notificationKeys.clear();

    this.notifications$.next([]);

    this.unreadCount$.next(0);

    this.socketService.disconnect();
  }

  // ====================== HELPERS ======================
  getRelativeTime(date: string | Date): string {

    const d = new Date(date);

    if (isNaN(d.getTime())) return '';

    const seconds = Math.floor(
      (Date.now() - d.getTime()) / 1000
    );

    if (seconds < 60) return 'Just now';

    const minutes = Math.floor(seconds / 60);

    if (minutes < 60) {
      return `${minutes}m ago`;
    }

    const hours = Math.floor(minutes / 60);

    if (hours < 24) {
      return `${hours}h ago`;
    }

    const days = Math.floor(hours / 24);

    if (days === 1) return 'Yesterday';

    if (days < 7) {
      return `${days}d ago`;
    }

    return d.toLocaleDateString(
      'en-US',
      {
        month: 'short',
        day: 'numeric'
      }
    );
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

private normalizeDate(date: string | Date): string {
  if (!date) return new Date().toISOString();

  const d = new Date(date);

  return isNaN(d.getTime())
    ? new Date().toISOString()
    : d.toISOString();
}

 private generateKey(n: Notification): string {

  // strongest unique key
  if (n.event_key) {
    return String(n.event_key);
  }

  // fallback to id
  if (n.id) {
    return `notification:${n.id}`;
  }

  return [
    n.type ?? 'type',
    n.project_id ?? 'none',
    Date.now()
  ].join('|');
}
}