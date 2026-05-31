import { Component, OnInit } from '@angular/core';
import { NgForm } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';

declare const google: any;

@Component({
  selector: 'app-login',
  standalone: false,
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent implements OnInit {

  showPassword = false;
  isLoading = false;
  successMessage = '';
  errorMessage = '';
  showTermsModal = false;
  rememberMe = false;

  constructor(private authService: AuthService, private router: Router) {}

  ngOnInit(): void {
    // Load remembered email if exists
    const remembered = localStorage.getItem('rememberedEmail');
    if (remembered) {
      this.rememberMe = true;
    }

    google.accounts.id.initialize({
      client_id: '636007715372-146qq42avb4mjibhh94obos69oofs60c.apps.googleusercontent.com',
      callback: (response: any) => this.handleLogin(response)
    });

    const btn = document.getElementById('googleBtn');
      if (btn && btn.childElementCount === 0) {
          google.accounts.id.renderButton(btn, { theme: 'outline', size: 'large' });
      }
    }

  // Google Login Handler
  handleLogin(response: any) {
    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.authService.loginWithGoogle(response.credential).subscribe({
      next: (res) => {
          this.successMessage = 'Login successful! Redirecting...';
          setTimeout(() => {
              this.isLoading = false;
              const role = res.user?.role;
              this.router.navigate(['/home']);
          }, 1500);
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Google login failed. Please try again.';
        this.isLoading = false;
      }
    });
  }

  googleLogin() {
    google.accounts.id.prompt();
  }

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  // Email validation
  isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Normal Login
  login(form: NgForm): void {
    if (form.invalid) {
        this.errorMessage = 'Please fill in all fields correctly';
        return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    this.authService.login(form.value.email, form.value.password).subscribe({
        next: (res) => {
            if (this.rememberMe) {
              localStorage.setItem('rememberedEmail', form.value.email);
            }


            this.successMessage = 'Login successful! Redirecting...';
            setTimeout(() => {
                this.isLoading = false;
                const role = res.user?.role;
                //  redirect based on role
                this.router.navigate(['/home']);
            }, 1500);
        },
        error: (err) => {
            this.errorMessage = err.error?.error || 'Login failed. Please check your credentials.';
            this.isLoading = false;
        }
    });
  }


  openTermsModal(): void {
    this.showTermsModal = true;
  }

  closeTermsModal(): void {
    this.showTermsModal = false;
  }
}

