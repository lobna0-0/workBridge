import { Component } from '@angular/core';
import { NgForm } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-forget-password',
  standalone: false,
  templateUrl: './forget-password.component.html',
  styleUrl: './forget-password.component.css'
})
export class ForgetPasswordComponent {
  isLoading = false;
  errorMessage = '';
  successMessage = '';

  constructor(private authService: AuthService, private router: Router) {}

  requestReset(form: NgForm): void {
    if (form.invalid) {
      this.errorMessage = 'Please enter a valid email.';
      return;
    }

    const email = form.value.email;

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.authService.forgotPassword(email).subscribe({
      next: (res) => {
        // backend returns { token } (for your demo). In real apps you'd email the link.
        const token = res?.token;
        this.successMessage = 'Reset link generated. Redirecting...';

        setTimeout(() => {
          this.isLoading = false;
          if (token) {
            this.router.navigate(['/reset-password'], {
              queryParams: { token }
            });
          } else {
            // if backend doesn't send token, just stay
            this.router.navigate(['/login']);
          }
        }, 1200);
      },
      error: (err) => {
        this.errorMessage = err?.error?.message || err?.error || 'Request failed. Please try again.';
        this.isLoading = false;
      }
    });
  }
}

