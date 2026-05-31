import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Submission } from '../../interface/submission';
import { SubmissionService } from '../../services/submissions.service';
import { AuthService } from '../../services/auth.service';
import { ProjectService } from '../../services/project.service';
import { firstValueFrom } from 'rxjs/internal/firstValueFrom';

@Component({
  selector: 'app-submit-work',
  standalone: false,
  templateUrl: './submit-work.component.html',
  styleUrl: './submit-work.component.css'
})
export class SubmitWorkComponent implements OnInit {

  projectId!: number;
  freelancerId!: number;
  project: any = null;

  selectedFile: File | null = null;
  description = '';
  isUploading = false;
  successMessage = '';
  errorMessage = '';

  //  drag and drop state
  isDragging = false;

  constructor(
    private submissionService: SubmissionService,
    private authService: AuthService,
    private projectService: ProjectService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.projectId = Number(this.route.snapshot.paramMap.get('id'));
    const user = this.authService.getCurrentUser();
    if (user?.id) {
      this.freelancerId = user.id;
    }

//  Load project details with client info via Supabase direct
    console.log('Loading project ID:', this.projectId);
    
    this.projectService.getProjectById(this.projectId).subscribe({
      next: (project) => {
        console.log('✅ Project loaded:', project);
        this.project = project;
        // Extract client_id if nested (safe navigation)
        this.project.client_id = project.client_id || (project.client?.id || null);
        console.log('🔗 Client ID extracted:', this.project.client_id);
        console.log('Client ID set:', this.project.client_id);
      },
      error: (err) => {
        console.error('❌ Project load failed:', err);
        this.errorMessage = `Failed to load project #${this.projectId}: ${err.message || 'Unknown error'}. Please try again.`;
      }
    });
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) this.setFile(file);
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragging = true;
  }

  onDragLeave(): void {
    this.isDragging = false;
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragging = false;
    const file = event.dataTransfer?.files[0];
    if (file) this.setFile(file);
  }

  private setFile(file: File): void {
    //  validate size (10MB max)
    if (file.size > 10 * 1024 * 1024) {
      this.errorMessage = 'File size must be under 10MB';
      return;
    }
    this.selectedFile = file;
    this.errorMessage = '';
  }

  removeFile(): void {
    this.selectedFile = null;
  }

  getFileSize(bytes: number): string {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }

  get canSubmit(): boolean {
    return !!this.selectedFile && this.description.trim().length >= 10 && !this.isUploading;
  }

  async submit(): Promise<void> {
    if (!this.canSubmit) return;

    this.isUploading = true;
    this.errorMessage = '';
    this.successMessage = '';

    try {
      const result = await firstValueFrom(
        this.submissionService.uploadFile(this.selectedFile!)
      );

      const fileUrl = result.url;

      // client_id optional - only include if available
      const submission: Partial<Submission> = {
        project_id: this.projectId,
        freelancer_id: this.freelancerId,
        client_id: this.project?.client_id,
        file_url: fileUrl,
        message: this.description,
        status: 'pending' as const
      };
      this.submissionService.createSubmission(submission).subscribe({
        next: () => {
          this.successMessage = 'Work submitted successfully! The client will review it shortly.';
          this.isUploading = false;
          setTimeout(() => {
            this.router.navigate(['/freelancer/projects']);
          }, 2000);
        },
        error: (err) => {
          this.errorMessage = err.error?.message || 'Failed to submit work. Please try again.';
          this.isUploading = false;
        }
      });

    } catch (err: any) {
      this.errorMessage = err.message || 'Failed to upload file.';
      this.isUploading = false;
    }
  }

  goBack(): void {
    this.router.navigate(['/freelancer/projects']);
  }
}