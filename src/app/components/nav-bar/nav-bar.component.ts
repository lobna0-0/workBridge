import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { NotificationsComponent } from '../notifications/notifications.component';

@Component({
  selector: 'app-nav-bar',
  standalone: false,
  templateUrl: './nav-bar.component.html',
  styleUrls: ['./nav-bar.component.css']
})
export class NavBarComponent implements OnInit {
  
@ViewChild('notifComponent') notifComponent!: NotificationsComponent;

  isLoggedIn = false;
  userName = '';
  userInitials = '';
  dashboardRoute = '';
  profileRoute = '';
  showNotifications = false;

  

  constructor(private authService: AuthService, private router: Router) {}

  ngOnInit(): void {
    this.checkAuth();
  }

  checkAuth() {
    this.isLoggedIn = this.authService.isLoggedin();
    if (!this.isLoggedIn) return;

    const user = this.authService.getCurrentUser();
    if (!user) return;

    const safeName = user.name?.trim() ? user.name.trim() : 'Unknown User';
    this.userName = safeName;
    this.userInitials = safeName
      .split(' ')
      .filter(Boolean)
      .map((n: string) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

    if (user.role === 'admin') {
      this.dashboardRoute = '/admin/admin-dashboard';
      this.profileRoute = '/admin/admin-profile';
    } else if (user.role === 'freelancer') {
      this.dashboardRoute = '/freelancer/freelancer-dashboard';
      this.profileRoute = '/freelancer/freelancer-profile';
    } else {
      this.dashboardRoute = '/client/client-dashboard';
      this.profileRoute = '/client/client-profile';
    }
  }

  toggleNotifications() {
    this.showNotifications = !this.showNotifications;
  }

  logout() {
    this.authService.logout();
    this.showNotifications = false;
    this.router.navigate(['/login']);
  }
}