import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Subscription, catchError, of } from 'rxjs';
import { ReportService } from '../../../services/report.service';
import { AuthService } from '../../../services/auth.service';
import { AlertService } from '../../../services/alert.service';

interface AdminReport {
  id: number;
  reason: string;
  type: string;
  status: string;
  date: string;
  reporterName: string;
}

@Component({
  selector: 'app-all-reports',
  standalone: false,
  templateUrl: './all-reports.component.html',
  styleUrl: './all-reports.component.css'
})
export class AllReportsComponent implements OnInit, OnDestroy {
  allReports: AdminReport[] = [];
  filteredReports: AdminReport[] = [];
  isLoading = true;
  hasError = false;
  reportSearch = '';
  reportStatusFilter = '';

  reportsPage = 1;
  pageSize = 10;


  private subscriptions = new Subscription();

  constructor(
    private reportService: ReportService,
    private authService: AuthService,
    private router: Router,
    private alertService: AlertService
  ) {}

  stats = [
  { label: 'Reports', value: '0', sub: '0 pending' }
];

  ngOnInit(): void {
    const user = this.authService.getCurrentUser();
    if (!user?.id) {
      this.router.navigate(['/login']);
      return;
    }
    this.loadReports();
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  private loadReports(): void {
    this.isLoading = true;
    this.hasError = false;

    const sub = this.reportService.getAllReports()
      .pipe(catchError(() => of([])))
      .subscribe((reports: any[]) => {
        this.allReports = reports.map(r => ({
          id: r.id,
          reason: r.reason || 'No reason provided',
          type: r.type || 'general',
          status: r.status || 'pending',
          date: r.created_at ? this.formatDate(new Date(r.created_at)) : 'Unknown',
          reporterName: r.reporter?.name || `User #${r.reporter_id}`
        }));
        this.stats[0].value = this.allReports.length.toString();
        this.stats[0].sub = `${this.allReports.filter(r => r.status === 'pending').length} pending`;
        this.filteredReports = [...this.allReports];
        this.isLoading = false;
        
      });

    this.subscriptions.add(sub);
  }

  filterReports(): void {
    this.reportsPage = 1;
    this.filteredReports = this.allReports.filter(r => {
      const matchSearch =
        !this.reportSearch ||
        r.reason.toLowerCase().includes(this.reportSearch.toLowerCase()) ||
        r.reporterName.toLowerCase().includes(this.reportSearch.toLowerCase());
      const matchStatus = !this.reportStatusFilter || r.status === this.reportStatusFilter;
      return matchSearch && matchStatus;
    });
  }

  get paginatedReports(): AdminReport[] {
    const start = (this.reportsPage - 1) * this.pageSize;
    return this.filteredReports.slice(start, start + this.pageSize);
  }


resolveReport(id: number) {
  this.reportService.updateReport(id, { status: 'resolved' }).subscribe({
    next: () => {
      const r = this.allReports.find(r => r.id === id);
      if (r) r.status = 'resolved';

      this.applyFilters(); // 👈 بدل filterReports مباشرة
    }
  });
}

ignoreReport(id: number) {
  this.reportService.updateReport(id, { status: 'ignored' }).subscribe({
    next: () => {
      const r = this.allReports.find(r => r.id === id);
      if (r) r.status = 'ignored';

      this.applyFilters();
    }
  });
}
private applyFilters(): void {
  this.filteredReports = this.allReports.filter(r => {
    const matchSearch =
      !this.reportSearch ||
      r.reason.toLowerCase().includes(this.reportSearch.toLowerCase()) ||
      r.reporterName.toLowerCase().includes(this.reportSearch.toLowerCase());

    const matchStatus =
      !this.reportStatusFilter || r.status === this.reportStatusFilter;

    return matchSearch && matchStatus;
  });
}

  async deleteReport(id: number): Promise<void> {
    const confirmed = await this.alertService.showConfirm(
      'Delete this report?',
      'Confirm deletion'
    );
    if (!confirmed) return;

    this.reportService.deleteReport(id).subscribe({
      next: () => {
        this.allReports = this.allReports.filter(r => r.id !== id);
        this.filterReports();
      },
      error: () => {
        this.alertService.showAlert('Delete failed', 'Delete failed', 'error');
      }
    });
  }

  private formatDate(date: Date): string {
    const diffDays = Math.floor((new Date().getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  }

  retryLoad(): void {
    this.loadReports();
  }
}
