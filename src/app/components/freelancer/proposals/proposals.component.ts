import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription, catchError, of } from 'rxjs';
import { AuthService } from '../../../services/auth.service';
import { ProposalService } from '../../../services/proposal.service';

interface FreelancerProposal {
  id: number;
  projectTitle: string;
  projectId: number;
  bidAmount: string;
  deliveryTime: number;
  status: 'pending' | 'accepted' | 'rejected';
  date: string;
  coverLetter: string;
}

@Component({
  selector: 'app-proposals',
  standalone: false,
  templateUrl: './proposals.component.html',
  styleUrl: './proposals.component.css'
})
export class ProposalsComponent implements OnInit, OnDestroy {

  user: any = null;
  isLoading = true;
  hasError = false;
  allProposals: FreelancerProposal[] = [];
  filteredProposals: FreelancerProposal[] = [];
  statusFilter: 'all' | 'pending' | 'accepted' | 'rejected' = 'all';

  proposalsPage = 1;
  pageSize = 9;


  statusFilters = [
    { key: 'all' as const, label: 'All' },
    { key: 'pending' as const, label: 'Pending' },
    { key: 'accepted' as const, label: 'Accepted' },
    { key: 'rejected' as const, label: 'Rejected' }
  ];

  private subscriptions = new Subscription();

  constructor(
    private authService: AuthService,
    private proposalService: ProposalService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.user = this.authService.getCurrentUser();
    if (!this.user?.id) {
      this.hasError = true;
      this.isLoading = false;
      return;
    }
    this.loadProposals();
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  private loadProposals(): void {
    this.isLoading = true;
    this.hasError = false;

    //  Use getFreelancerProposals — not getAllProposals
    const sub = this.proposalService.getFreelancerProposals(this.user.id)
      .pipe(catchError(() => of([])))
      .subscribe({
        next: (proposals: any[]) => {
          this.allProposals = proposals.map(p => ({
            id: p.id,
            //  get title from joined project object — not from Observable
            projectTitle: p.project?.title || `Project #${p.project_id}`,
            projectId: p.project_id,
            bidAmount: `$${(p.bid_amount || 0).toLocaleString()}`,
            deliveryTime: p.delivery_time || 0,
            status: p.status,
            date: p.created_at ? this.formatDate(new Date(p.created_at)) : 'Unknown',
            coverLetter: p.cover_letter || ''
          })).sort((a, b) => (b.id ?? 0) - (a.id ?? 0));
          this.applyFilter();
          this.isLoading = false;
        },
        error: () => {
          this.hasError = true;
          this.isLoading = false;
        }
      });

    this.subscriptions.add(sub);
  }

  applyFilter(): void {
    this.proposalsPage = 1;
     const base = this.statusFilter === 'all'
      ? this.allProposals
      : this.allProposals.filter(p => p.status === this.statusFilter);

    // keep newest order always stable
    this.filteredProposals = [...base]
      .sort((a, b) => (b.id ?? 0) - (a.id ?? 0));
  }

  get paginatedProposals(): FreelancerProposal[] {
    const start = (this.proposalsPage - 1) * this.pageSize;
    return this.filteredProposals.slice(start, start + this.pageSize);
  }


  setFilter(filter: 'all' | 'pending' | 'accepted' | 'rejected'): void {
    this.statusFilter = filter;
    this.applyFilter();
  }

  getProposalCount(status: 'all' | 'pending' | 'accepted' | 'rejected'): number {
    if (status === 'all') return this.allProposals.length;
    return this.allProposals.filter(p => p.status === status).length;
  }

  private formatDate(date: Date): string {
    const diffDays = Math.floor((new Date().getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return date.toLocaleDateString();
  }

  navigateToProject(projectId: number): void {
    this.router.navigate([`/freelancer/job-details/${projectId}`]);
  }

  retryLoad(): void { this.loadProposals(); }
}