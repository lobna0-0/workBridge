import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-reset-password',
  standalone: false,
  templateUrl: './reset-password.component.html',
  styleUrl: './reset-password.component.css'
})
export class ResetPasswordComponent implements OnInit {
  token: string | null = null;
  isLoading = false;
  errorMessage = '';
  successMessage = '';

  newPasswordMinLength = 6;

  constructor(
    private route: ActivatedRoute,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.token = this.route.snapshot.queryParamMap.get('token');
    console.log('RESET TOKEN:', this.token);
  }

reset(form: NgForm): void {
  const token = this.route.snapshot.queryParamMap.get('token');

  if (!token) {
    this.errorMessage = 'Missing token';
    return;
  }

  const cleanToken = token.trim();

  const newPassword = form.value.newPassword;

  this.authService.resetPassword(cleanToken, newPassword).subscribe({
    next: () => {
      this.successMessage = 'Success';
      this.router.navigate(['/login']);
    },
    error: (err) => {
      console.log(err);
      this.errorMessage = err?.error?.message;
    }
  });
}
}

