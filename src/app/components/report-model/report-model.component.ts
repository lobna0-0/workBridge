import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ReportService } from '../../services/report.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-report-model',
  standalone: false,
  templateUrl: './report-model.component.html',
  styleUrl: './report-model.component.css'
})
export class ReportModalComponent {
  @Input() visible = false;
  @Input() type: 'project' | 'user' = 'project';
  @Input() reportedUserId: number = 0;
  @Input() projectId?: number;
  @Input() targetName: string = '';
  @Input() reportedRole: 'client' | 'freelancer' | '' = '';

  @Output() close = new EventEmitter<void>();
  @Output() submitted = new EventEmitter<void>();

  reason = '';
  description = '';
  isSubmitting = false;
  submitSuccess = false;
  submitError = false;
  errorMessage = '';

  reasons = [
    'Spam or misleading content',
    'Harassment or abusive behavior',
    'Fraud or scam',
    'Inappropriate content',
    'Violation of terms',
    'Payment issue',
    'Other'
  ];

  constructor(
    private reportService: ReportService,
    private authService: AuthService
  ) {}

  get isLoggedIn(): boolean {
    return this.authService.isLoggedin();
  }

  get currentUserId(): number {
    const user = this.authService.getCurrentUser();
    return user?.id || 0;
  }

  onClose(): void {
    this.resetForm();
    this.close.emit();
  }

  onSubmit(): void {
    if (!this.isLoggedIn) {
      this.showError('You must be logged in to submit a report.');
      return;
    }

    if (!this.reason) {
      this.showError('Please select a reason for your report.');
      return;
    }

    if (!this.description || this.description.trim().length < 10) {
      this.showError('Please provide a description of at least 10 characters.');
      return;
    }

    this.isSubmitting = true;
    this.submitSuccess = false;
    this.submitError = false;

    const reportData: Partial<any> = {
      reporter_id: this.currentUserId,
      reported_user_id: this.reportedUserId,
      reason: this.reason,
      type: this.type,
      description: this.description.trim(),
      status: 'pending',
      reported_role: this.reportedRole || undefined
    };

    if (this.projectId) {
      reportData['project_id'] = this.projectId;
    }

    this.reportService.createReport(reportData).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.submitSuccess = true;
        this.reason = '';
        this.description = '';
        setTimeout(() => {
          this.submitted.emit();
          this.onClose();
        }, 1500);
      },
      error: (err: any) => {
        this.isSubmitting = false;
        const msg = err?.error?.message || 'Failed to submit report. Please try again.';
        this.showError(msg);
      }
    });
  }

  private showError(message: string): void {
    this.submitError = true;
    this.errorMessage = message;
    setTimeout(() => {
      this.submitError = false;
      this.errorMessage = '';
    }, 5000);
  }

  private resetForm(): void {
    this.reason = '';
    this.description = '';
    this.isSubmitting = false;
    this.submitSuccess = false;
    this.submitError = false;
    this.errorMessage = '';
  }
}
