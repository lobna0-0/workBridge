import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Subscription, catchError, of } from 'rxjs';
import { ProjectService } from '../../../services/project.service';
import { AuthService } from '../../../services/auth.service';
import { AlertService } from '../../../services/alert.service';

interface AdminProject {
  id: number;
  title: string;
  client: string;
  budget: string;
  status: string;
  initials: string;
  client_name?: string;
  created_at?: string;
}

@Component({
  selector: 'app-all-projects',
  standalone: false,
  templateUrl: './all-projects.component.html',
  styleUrl: './all-projects.component.css'
})
export class AllProjectsComponent implements OnInit, OnDestroy {
  allProjects: AdminProject[] = [];
  filteredProjects: AdminProject[] = [];
  isLoading = true;
  hasError = false;
  projectSearch = '';
  projectStatusFilter = '';

  projectsPage = 1;
  pageSize = 10;

  private subscriptions = new Subscription();

  constructor(
    private projectService: ProjectService,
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
    this.loadProjects();
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  private loadProjects(): void {
    this.isLoading = true;
    this.hasError = false;

    const sub = this.projectService.getAllProjects()
      .pipe(catchError(() => of([])))
      .subscribe((projects: any[]) => {
        this.allProjects = projects.map(p => ({
          id: p.id,
          title: p.title || 'Untitled',
          client: p.client_name || 'Unknown Client',
          budget: `$${ (p.budget || 0).toLocaleString() }`,
          status: p.status || 'open',
          initials: this.getInitials(p.client_name || 'UC'),
          client_name: p.client_name,
          created_at: p.created_at
        }));
        this.filteredProjects = [...this.allProjects];
        this.isLoading = false;
      });

    this.subscriptions.add(sub);
  }

  filterProjects(): void {
    this.projectsPage = 1;
    this.filteredProjects = this.allProjects.filter(p => {
      const matchSearch =
        !this.projectSearch ||
        p.title.toLowerCase().includes(this.projectSearch.toLowerCase()) ||
        p.client.toLowerCase().includes(this.projectSearch.toLowerCase());
      const matchStatus = !this.projectStatusFilter || p.status === this.projectStatusFilter;
      return matchSearch && matchStatus;
    });
  }

  get paginatedProjects(): AdminProject[] {
    const start = (this.projectsPage - 1) * this.pageSize;
    return this.filteredProjects.slice(start, start + this.pageSize);
  }


  async deleteProject(id: number): Promise<void> {
    const confirmed = await this.alertService.showConfirm(
      'Are you sure you want to delete this project?',
      'Confirm deletion'
    );
    if (!confirmed) return;

    this.projectService.deleteProject(id).subscribe({
      next: () => {
        this.allProjects = this.allProjects.filter(p => p.id !== id);
        this.filterProjects();
      },
      error: () => {
        this.alertService.showAlert('Delete failed', 'Delete failed', 'error');
      }
    });
  }

  private getInitials(name: string): string {
    return (name || 'UC').split(' ').map(n => n.charAt(0).toUpperCase()).slice(0, 2).join('');
  }

  retryLoad(): void {
    this.loadProjects();
  }
}
