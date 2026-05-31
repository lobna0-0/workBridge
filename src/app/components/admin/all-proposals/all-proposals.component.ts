import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription, catchError, of } from 'rxjs';
import { ProposalService } from '../../../services/proposal.service';
import { AuthService } from '../../../services/auth.service';
import { AlertService } from '../../../services/alert.service';

interface AdminProposal {
  id: number;
  project_title: string;
  freelancer: string;
  freelancer_id: number;
  bid_amount: number;
  delivery_time: string;
  status: string;
  initials: string;
  cover_letter?: string;
  project_id: number;
  created_at?: string;
}

@Component({
  selector: 'app-all-proposals',
  standalone: false,
  templateUrl: './all-proposals.component.html',
  styleUrl: './all-proposals.component.css'
})
export class AllProposalsComponent implements OnInit, OnDestroy {
  allProposals: AdminProposal[] = [];
  filteredProposals: AdminProposal[] = [];

  isLoading = true;
  hasError = false;

  proposalSearch = '';
  proposalStatusFilter = '';

  proposalsPage = 1;
  pageSize = 10;

  private subscriptions = new Subscription();

  constructor(
    private proposalService: ProposalService,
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

    this.loadProposals();
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  private loadProposals(): void {
    this.isLoading = true;
    this.hasError = false;

    const sub = this.proposalService
      .getAllProposals()
      .pipe(
        catchError((err) => {
          console.error(err);
          this.hasError = true;
          return of({ data: [] });
        })
      )
      .subscribe((res: any) => {
        const proposals = res?.data?.data || res?.data || [];

        this.allProposals = (proposals as any[]).map((p: any) => ({
          id: p.id,
          project_title: p.project_title || `Project #${p.project_id}`,
          freelancer: p.freelancer_name || `Freelancer #${p.freelancer_id}`,
          freelancer_id: p.freelancer_id,
          bid_amount: p.bid_amount || 0,
          delivery_time: p.delivery_time || 'N/A',
          status: p.status || 'pending',
          initials: this.getInitials(p.freelancer_name || 'UF'),
          cover_letter: p.cover_letter || '',
          project_id: p.project_id,
          created_at: p.created_at
        }));

        this.filteredProposals = [...this.allProposals];
        this.isLoading = false;
      });

    this.subscriptions.add(sub);
  }

  filterProposals(): void {
    this.proposalsPage = 1;

    this.filteredProposals = this.allProposals.filter((p) => {
      const matchSearch =
        !this.proposalSearch ||
        p.project_title.toLowerCase().includes(this.proposalSearch.toLowerCase()) ||
        p.freelancer.toLowerCase().includes(this.proposalSearch.toLowerCase()) ||
        p.cover_letter?.toLowerCase().includes(this.proposalSearch.toLowerCase());

      const matchStatus =
        !this.proposalStatusFilter || p.status === this.proposalStatusFilter;

      return matchSearch && matchStatus;
    });
  }

  getProjectInitials(title: string): string {
    return title.split(' ').slice(0, 2).map((w) => w[0]).join('');
  }

  private getInitials(name: string): string {
    return (name || 'UF')
      .split(' ')
      .map((n) => n.charAt(0).toUpperCase())
      .slice(0, 2)
      .join('');
  }

  async acceptProposal(id: number): Promise<void> {
    const confirmed = await this.alertService.showConfirm(
      'Accept this proposal? This will assign the freelancer.',
      'Confirm acceptance'
    );
    if (!confirmed) return;

    this.proposalService.updateProposal(id, { status: 'accepted' }).subscribe({
      next: () => {
        const prop = this.allProposals.find((p) => p.id === id);
        if (prop) prop.status = 'accepted';
        this.filterProposals();
      },
      error: () => {
        this.alertService.showAlert('Accept failed', 'Action failed', 'error');
      }
    });
  }

  async rejectProposal(id: number): Promise<void> {
    const confirmed = await this.alertService.showConfirm(
      'Reject this proposal?',
      'Confirm rejection'
    );
    if (!confirmed) return;

    this.proposalService.updateProposal(id, { status: 'rejected' }).subscribe({
      next: () => {
        const prop = this.allProposals.find((p) => p.id === id);
        if (prop) prop.status = 'rejected';
        this.filterProposals();
      },
      error: () => {
        this.alertService.showAlert('Reject failed', 'Action failed', 'error');
      }
    });
  }

  async deleteProposal(id: number): Promise<void> {
    const confirmed = await this.alertService.showConfirm(
      'Delete this proposal?',
      'Confirm deletion'
    );
    if (!confirmed) return;

    this.proposalService.deleteProposal(id).subscribe({
      next: () => {
        this.allProposals = this.allProposals.filter((p) => p.id !== id);
        this.filterProposals();
      },
      error: () => {
        this.alertService.showAlert('Delete failed', 'Delete failed', 'error');
      }
    });
  }

  retryLoad(): void {
    this.loadProposals();
  }

  get paginatedProposals(): AdminProposal[] {
    const start = (this.proposalsPage - 1) * this.pageSize;
    return this.filteredProposals.slice(start, start + this.pageSize);
  }
}

