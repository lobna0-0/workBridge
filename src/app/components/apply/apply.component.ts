import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ProposalService } from '../../services/proposal.service';
import { ProjectService } from '../../services/project.service';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-apply',
  standalone: false,
  templateUrl: './apply.component.html',
  styleUrl: './apply.component.css'
})
export class ApplyComponent implements OnInit {

  // Form Data
  coverLetter = '';
  isHourly = false;
  bidAmount: number | null = null;
  hourlyRate: number | null = null;
  deliveryTime: number | null = null;
  projectSkills: string[] = [];
  selectedSkills: string[] = [];
  attachments: File[] = [];
  previewMode = false;
  showSuccess = false;

  // State
  projectId = 0;
  project: any = null;
  loading = false;
  error: string | null = null;
  isSubmitting = false;
  messages: string[] = [];
  formValid = false;

  // Letter Quality
  letterQuality = 'poor';
  letterCharCount = 0;

  // Bid Info
  minRecommendedBid = 0;
  maxRecommendedBid = 0;
  bidCompetitiveness = 'normal';

  // Templates
  templates: string[] = [
    'Hi, I am interested in your project and I would love to help you achieve your goals.',
    'Hello, I have strong experience in this field and can deliver high-quality results on time.',
    'Dear client, I can deliver high quality work with clear communication and reliable updates.',
    'Hi! Based on your requirements, I\'m confident I can provide a great solution. Here\'s how I would approach it...',
    'Hello — I\'ve worked on similar projects before. I\'ll focus on quality, speed, and maintainability.',
    'Dear client, I\'m ready to start immediately and deliver a professional outcome tailored to your needs.'
  ];

  selectedTemplate = 0;

  // ✅ ltr by default — not rtl
  direction = 'ltr';

  private clientIdForNotification: number | null = null;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private authService: AuthService,
    private proposalService: ProposalService,
    private projectService: ProjectService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    if (!this.authService.isLoggedin()) {
      this.router.navigate(['/login']);
      return;
    }
    this.route.params.subscribe(params => {
      this.projectId = +params['id'];
      this.loadProject();
    });
    this.computeFormValid();
  }

  loadProject(): void {
    console.log('🔍 Apply loading project ID:', this.projectId);
    console.log('🔑 Token:', localStorage.getItem('token') ? 'Present' : 'MISSING');
    console.log('👤 User:', this.authService.getCurrentUser());
    
    this.loading = true;
    this.error = null;

    this.projectService.getProjectById(this.projectId).subscribe({
      next: (project: any) => {
        console.log('✅ Apply project loaded:', project);
        this.project = project;
        this.clientIdForNotification = project?.client_id ?? null;
        this.loading = false;

        const budget = typeof project?.budget === 'string'
          ? parseFloat(project.budget)
          : (project?.budget ?? 0);

        this.minRecommendedBid = Math.round(budget * 0.6);
        this.maxRecommendedBid = Math.round(budget * 0.9);
        this.bidAmount = Math.round(budget * 0.75);

        // ✅ Load skills from project if available
        this.projectSkills = Array.isArray(project?.skills) ? project.skills : [];

        const count = project?.proposals_count || 0;
        if (count < 5) this.bidCompetitiveness = 'low';
        else if (count < 20) this.bidCompetitiveness = 'normal';
        else this.bidCompetitiveness = 'high';

        this.computeFormValid();
      },
      error: (err) => {
        console.error('❌ Apply project load error:', err);
        this.error = err.message || 'Failed to load project';
        this.loading = false;
      }
    });
  }


  onCoverInput(event: any): void {
    this.coverLetter = event.target.innerText || event.target.innerHTML || '';
    this.updateLetterQuality();
    this.computeFormValid();
  }

  updateLetterQuality(): void {
    const len = this.coverLetter.trim().length;
    this.letterCharCount = len;
    if (len < 50) this.letterQuality = 'poor';
    else if (len < 150) this.letterQuality = 'fair';
    else if (len < 300) this.letterQuality = 'good';
    else this.letterQuality = 'excellent';
  }

  getQualityProgressPercent(): number {
    const len = this.letterCharCount;
    if (len <= 50) return Math.min(40, Math.round((len / 50) * 40));
    if (len <= 150) return Math.round(40 + ((len - 50) / 100) * 20);
    if (len <= 300) return Math.round(60 + ((len - 150) / 150) * 15);
    if (len <= 500) return Math.round(75 + ((len - 300) / 200) * 10);
    return 100;
  }

  insertTemplate(): void {
    const editor = document.querySelector('.cover-letter-input') as HTMLElement;
    if (editor) {
      editor.innerText = this.templates[this.selectedTemplate];
    }
    this.coverLetter = this.templates[this.selectedTemplate];
    this.updateLetterQuality();
    this.computeFormValid();
  }

  onBidToggle(): void {
    this.bidAmount = null;
    this.hourlyRate = null;
    this.computeFormValid();
  }

  onFileSelect(event: any): void {
    const files: FileList = event.target.files;
    for (let i = 0; i < files.length; i++) {
      if (files[i].size <= 10 * 1024 * 1024) {
        this.attachments.push(files[i]);
      }
    }
    this.computeFormValid();
  }

  removeAttachment(index: number): void {
    this.attachments.splice(index, 1);
  }

  computeFormValid(): void {
    const hasCover = this.coverLetter.trim().length >= 50;
    const hasBid = this.isHourly
      ? (this.hourlyRate ?? 0) > 0
      : (this.bidAmount ?? 0) > 0;
    const hasDelivery = (this.deliveryTime ?? 0) > 0;
    this.formValid = hasCover && hasBid && hasDelivery;
  }

  applyToJob(): void {
    this.messages = [];

    if (!this.formValid) {
      this.messages = ['Please complete all required fields (cover letter min 50 chars, bid, delivery days).'];
      return;
    }

    const user = this.authService.getCurrentUser();

    // ✅ Fixed — no unconditional message assignment
    if (!user) {
      this.messages = ['You must be logged in to apply.'];
      this.router.navigate(['/login']);
      return;
    }

    if (user.role !== 'freelancer') {
      this.messages = ['Only freelancers can submit proposals.'];
      return;
    }

    this.isSubmitting = true;

    const proposal = {
      project_id: this.projectId,
      freelancer_id: user.id,
      cover_letter: this.coverLetter,
      is_hourly: this.isHourly,
      bid_amount: this.isHourly ? (this.hourlyRate ?? 0) : (this.bidAmount ?? 0),
      hourly_rate: this.isHourly ? this.hourlyRate : null,
      delivery_time: this.deliveryTime,
      skills: this.selectedSkills,
      attachments: this.attachments.map(f => ({
        name: f.name, size: f.size, type: f.type
      }))
    };

    this.proposalService.createProposal(proposal).subscribe({
      next: () => {
        this.showSuccess = true;
        this.isSubmitting = false;

        // ✅ Notify client
        if (this.clientIdForNotification) {
          this.notificationService.createNotification({
            user_id: this.clientIdForNotification,
            title: 'New Proposal Received',
            type: 'proposal',
            message: `You received a new proposal on your project.`
          }).subscribe();
        }

        setTimeout(() => {
          this.router.navigate(['/freelancer/proposals']);
        }, 2000);
      },
      error: (err) => {
        this.messages = [err.message || 'Failed to submit proposal. Please try again.'];
        this.isSubmitting = false;
      }
    });
  }

  previewProposal(): void { this.previewMode = true; }

  // ✅ Fixed — go back to job details, not client page
  goBack(): void {
    if (this.projectId) {
      this.router.navigate([`/freelancer/job-details/${this.projectId}`]);
    } else {
      this.router.navigate(['/freelancer/find-work']);
    }
  }

  toggleSkill(skill: string): void {
    const idx = this.selectedSkills.indexOf(skill);
    if (idx > -1) this.selectedSkills.splice(idx, 1);
    else this.selectedSkills.push(skill);
  }

  isSkillSelected(skill: string): boolean {
    return this.selectedSkills.includes(skill);
  }

  getCompetitivenessColor(): string {
    const colors: Record<string, string> = { low: '#33c581', normal: '#f59e0b', high: '#ef4444' };
    return colors[this.bidCompetitiveness] || '#6b7280';
  }

  formatText(command: string): void {
    document.execCommand(command);
  }
}