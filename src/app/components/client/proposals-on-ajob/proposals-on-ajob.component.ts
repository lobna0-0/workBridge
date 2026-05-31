import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ProposalService } from '../../../services/proposal.service';
import { ProjectService } from '../../../services/project.service';
import { AuthService } from '../../../services/auth.service';
import { AlertService } from '../../../services/alert.service';
import { catchError, forkJoin, of } from 'rxjs';

interface ProposalWithFreelancer {
  id: number;
  projectId: number;
  freelancerId: number;
  cover_letter: string;
  bid_amount: number;
  delivery_time: number;
  status: 'pending' | 'accepted' | 'rejected';
  freelancer_name: string;
  freelancer_avatar?: string;
  created_at: string | Date;
}

@Component({
  selector: 'app-proposals-on-ajob',
  standalone: false,
  templateUrl: './proposals-on-ajob.component.html',
  styleUrl: './proposals-on-ajob.component.css'
})
export class ProposalsOnAJobComponent implements OnInit {

  proposals: ProposalWithFreelancer[] = [];
  jobTitle = '';
  jobId!: number;
  loading = false;
  error = '';
  acceptingId: number | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private proposalService: ProposalService,
    private projectService: ProjectService,
    private authService: AuthService,
    private alertService: AlertService
  ) {}

  ngOnInit(): void {
    this.jobId = +this.route.snapshot.paramMap.get('id')!;

    if (!this.jobId) {
      this.error = 'Invalid job ID';
      return;
    }

    this.loadJobAndProposals();
  }

  loadJobAndProposals(): void {

    this.loading = true;
    this.error = '';

    forkJoin({
      proposalsRes: this.proposalService
        .getProposalsByProject(this.jobId)
        .pipe(catchError(() => of([]))),

      jobRes: this.projectService
        .getProjectById(this.jobId)
        .pipe(catchError(() => of(null)))
    }).subscribe({

      next: ({ proposalsRes, jobRes }) => {

        const proposals =
          (proposalsRes as any)?.data ||
          (proposalsRes as any)?.proposals ||
          proposalsRes ||
          [];

        this.proposals = proposals.map((p: any) => ({
          id: p.id,
          projectId: p.project_id,
          freelancerId: p.freelancer_id,
          cover_letter: p.cover_letter,
          bid_amount: p.bid_amount,
          delivery_time: p.delivery_time,
          status: p.status,
          freelancer_name:
            p.freelancer?.name ||
            p.freelancer_name ||
            'Unknown Freelancer',

          freelancer_avatar:
            p.freelancer?.avatar || '',

          created_at: new Date(
            p.created_at
          ).toLocaleDateString()
        }));

        this.jobTitle =
          jobRes?.title || 'Job Details';

        this.loading = false;
      },

      error: () => {
        this.error = 'Failed to load proposals';
        this.loading = false;
      }
    });
  }

  async acceptProposal(
    proposal: ProposalWithFreelancer
  ): Promise<void> {

    const confirmed =
      await this.alertService.showConfirm(
        'Accept this proposal?',
        'Confirm Acceptance',
        'warning',
        'Accept',
        'Cancel'
      );

    if (!confirmed) return;

    this.acceptingId = proposal.id;

    // IMPORTANT
    // use changeProposalStatus
    this.proposalService
      .changeProposalStatus(
        proposal.id,
        'accepted'
      )
      .subscribe({

        next: () => {

          // update UI
          this.proposals =
            this.proposals.map(p => {

              if (p.id === proposal.id) {
                return {
                  ...p,
                  status: 'accepted'
                };
              }

              // reject others visually
              if (
                p.projectId === proposal.projectId &&
                p.id !== proposal.id
              ) {
                return {
                  ...p,
                  status: 'rejected'
                };
              }

              return p;
            });

          this.acceptingId = null;

          this.alertService.showAlert(
            'Proposal accepted successfully',
            'Success',
            'success'
          );

          this.router.navigate([
            '/client/chat',
            this.jobId
          ]);
        },

        error: (err) => {

          console.error(err);

          this.acceptingId = null;

          this.alertService.showAlert(
            'Failed to accept proposal',
            'Error',
            'error'
          );
        }
      });
  }

  async rejectProposal(
    proposalId: number
  ): Promise<void> {

    const confirmed =
      await this.alertService.showConfirm(
        'Reject this proposal?',
        'Confirm Rejection',
        'warning',
        'Reject',
        'Cancel'
      );

    if (!confirmed) return;

    this.rejectProposalSilent(proposalId);
  }

  private rejectProposalSilent(
    proposalId: number
  ): void {

    // IMPORTANT
    // use changeProposalStatus
    this.proposalService
      .changeProposalStatus(
        proposalId,
        'rejected'
      )
      .subscribe({

        next: () => {

          const idx =
            this.proposals.findIndex(
              p => p.id === proposalId
            );

          if (idx > -1) {
            this.proposals[idx].status =
              'rejected';
          }
        },

        error: (err) => {
          console.error(err);
        }
      });
  }

  openChat(
    proposal: ProposalWithFreelancer
  ): void {

    this.router.navigate([
      '/client/chat',
      this.jobId
    ]);
  }

  goBack(): void {
    window.history.back();
  }
}