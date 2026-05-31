import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-reports',
  standalone: false,
  templateUrl: './reports.component.html',
  styleUrl: './reports.component.css'
})
export class ReportsComponent {
  constructor(private router: Router) {}

  goToFindWork() {
    this.router.navigate(['/find-work']);
  }

  goToFindFreelancers() {
    this.router.navigate(['/find-freelancers']);
  }
}
