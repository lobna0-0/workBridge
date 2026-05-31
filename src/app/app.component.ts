import { Component, Inject, PLATFORM_ID } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';
import { Observable } from 'rxjs';
import { AlertService, AlertDialogState } from './services/alert.service';
import { NotificationService } from './services/notification.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  standalone: false,
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'WorkBridge';

  alertState$: Observable<AlertDialogState>;
  showNavbar = true;
  showHeader = false;
  isLoginPage = false;
  dialogState!: AlertDialogState;

  // Keep backward compatibility with existing toggles that used wb-dark-mode,
  // but the actual theme selector uses wb-theme (dark | light).
  private readonly storageKey = 'wb-dark-mode';

  // Use wb-theme (dark|light) as the source of truth for the CSS selectors.
  // wb-dark-mode is kept only for compatibility.
  private readonly themeKey = 'wb-theme';



  constructor(
    private router: Router,
    public alertService: AlertService,
    private notificationService: NotificationService,
    @Inject(PLATFORM_ID) private platformId: object
  ) {
    this.alertState$ = this.alertService.dialog$;

    this.applySavedTheme();

    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        const url = event.urlAfterRedirects.toLowerCase();

        this.isLoginPage =
          url.includes('/reset-password') ||
          url.includes('/forget-password') ||
          url.includes('/login') ||
          url.includes('/sign-up');

        // كل الداشبوردات
        const isDashboard =
          url.includes('/client') || url.includes('/freelancer') || url.includes('/admin');

        // إظهار الهيدر
        this.showHeader = isDashboard || this.isLoginPage;

        // إخفاء النافبار العادي
        this.showNavbar = !(isDashboard || this.isLoginPage);
      }
    });
  }

  ngOnInit(): void {
    this.alertService.dialog$.subscribe((state) => {
      this.dialogState = state;
      console.log('DIALOG:', state);
    });
    const saved = localStorage.getItem(this.themeKey);

    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const isDark = saved === 'dark' || (!saved && prefersDark);
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
  }

  private applySavedTheme() {
    if (!isPlatformBrowser(this.platformId)) return;

    const saved = window.localStorage.getItem(this.storageKey);
    const darkEnabled = saved === 'true';

    // Keep legacy class-based selector (if any), but the main theme is driven by data-theme.
    document.documentElement.classList.toggle('dark-mode', darkEnabled);

    // Also set data-theme so global dark CSS applies immediately.
    document.documentElement.setAttribute('data-theme', darkEnabled ? 'dark' : 'light');
  }

}

