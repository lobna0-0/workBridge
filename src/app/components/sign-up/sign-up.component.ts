import { Component, ElementRef, HostListener, OnInit, ViewChild } from '@angular/core';
import { NgForm } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';
import { SkillsService } from '../../services/skills.service';

declare const google: any;

@Component({
  selector: 'app-sign-up',
  standalone: false,
  templateUrl: './sign-up.component.html',
  styleUrl: './sign-up.component.css'
})
export class SignUpComponent implements OnInit {

  showPassword = false;
  showConfirmPassword = false;
  isLoading = false;
  successMessage = '';
  errorMessage = '';
  showTermsModal = false;
  termsAccepted = false;
  userRole = 'client';

  passwordStrength = 0;
  passwordFeedback = '';

  // Skills
  allSkills: any[] = [];
  selectedSkills: number[] = [];
  skillSearch: string = '';
  showSkillsDropdown: boolean = false;

  constructor(private authService: AuthService, private router: Router, private skillService: SkillsService) {}


  @ViewChild('skillsWrapper') skillsWrapper!: ElementRef;
  @HostListener('document:click', ['$event'])
  handleClickOutside(event: Event) {
    if (this.skillsWrapper && !this.skillsWrapper.nativeElement.contains(event.target)) {
      this.showSkillsDropdown = false;
    }
  }
  ngOnInit(): void {
    if (typeof google === 'undefined') return;

    google.accounts.id.initialize({
      client_id: '636007715372-146qq42avb4mjibhh94obos69oofs60c.apps.googleusercontent.com',
      callback: (response: any) => this.handleLogin(response)
    });

    const btn = document.getElementById('googleBtn');
    if (btn && btn.childElementCount === 0) {
      google.accounts.id.renderButton(btn, {
        theme: 'outline',
        size: 'large'
      });
    }

    this.loadSkills();
  }

  loadSkills() {
    this.skillService.getAllSkills().subscribe({
      next: (res: any) => {
        this.allSkills = res;
      },
      error: () => {
        this.allSkills = [];
      }
    });
  }

  get filteredSkills() {
    return this.allSkills.filter(s =>
      s.name.toLowerCase().includes(this.skillSearch.toLowerCase())
    );
  }

  toggleSkill(skillId: number) {
    if (this.selectedSkills.includes(skillId)) {
      this.selectedSkills = this.selectedSkills.filter(id => id !== skillId);
    } else {
      this.selectedSkills.push(skillId);
    }
  }

  removeSkill(skillId: number) {
    this.selectedSkills = this.selectedSkills.filter(id => id !== skillId);
  }

  handleLogin(response: any) {
  this.isLoading = true;

  this.authService.loginWithGoogle(response.credential).subscribe({
    next: (res) => {
      this.successMessage = 'Login successful!';

      const role = res.role || this.userRole;

      setTimeout(() => {
        if (role === 'admin') this.router.navigate(['/admin']);
        else if (role === 'freelancer') this.router.navigate(['/freelancer']);
        else this.router.navigate(['/client']);
      }, 1200);
    },
    error: () => {
      this.errorMessage = 'Google login failed';
      this.isLoading = false;
    }
  });
}

  signup(form: NgForm): void {
    if (form.invalid) {
      this.errorMessage = 'Please fill all fields correctly';
      return;
    }

    if (!this.termsAccepted) {
      this.errorMessage = 'Accept terms first';
      return;
    }

    const data = form.value;

    const userData = new FormData();
    userData.append('name', data.firstName + ' ' + data.lastName);
    userData.append('email', data.email);
    userData.append('password', data.password);
    userData.append('role', this.userRole);
    userData.append('bio', '');
    userData.append('skills', JSON.stringify(this.selectedSkills));

    this.isLoading = true;

    this.authService.register(userData).subscribe({
      next: () => {
        this.successMessage = 'Account created successfully';
        setTimeout(() => this.router.navigate(['/login']), 1200);
      },
      error: (err) => {
        this.errorMessage = err?.error?.message || 'Error occurred';
        this.isLoading = false;
      }
    });
  }
openDropdown() {
  this.showSkillsDropdown = true;
}

closeDropdown() {
  this.showSkillsDropdown = false;
}

skipSkills() {
  this.selectedSkills = [];
  this.showSkillsDropdown = false;
}


  togglePassword() { this.showPassword = !this.showPassword; }
  toggleConfirmPassword() { this.showConfirmPassword = !this.showConfirmPassword; }

  checkPasswordStrength(password: string) {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;

    this.passwordStrength = strength;

    this.passwordFeedback =
      strength <= 1 ? 'Weak' :
      strength === 2 ? 'Medium' :
      strength === 3 ? 'Good' : 'Strong';
  }

  getSkillName(skillId: number): string {
    const skill = this.allSkills.find(s => s.id === skillId);
    return skill ? skill.name : '';
  }

  openTermsModal() { this.showTermsModal = true; }
  closeTermsModal() { this.showTermsModal = false; }
}