import { Component, Input, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { PortfolioService } from '../../services/portfolio.service';
import { Portfolio } from '../../interface/portfolio';
import { catchError, of } from 'rxjs';
import { SkillsService } from '../../services/skills.service';

@Component({
  selector: 'app-portfolio-section',
  standalone: false,
  templateUrl: './portfolio-section.component.html',
  styleUrl: './portfolio-section.component.css'
})
export class PortfolioSectionComponent implements OnInit, OnChanges {

  @Input() freelancerId!: number;
  @Input() canAdd = false;
  @Input() canDelete = false;

  portfolios: Portfolio[] = [];
  loading = false;
  showForm = false;
  isSubmitting = false;
  deleteConfirmId: number | null = null;

  toast: { msg: string; type: 'success' | 'error' } | null = null;

  // skills from DB
  skillsList: { id: number; name: string }[] = [];

  // form
  form = {
    title: '',
    description: '',
    github_url: '',
    live_demo: '',
    techInput: '',
    skills: [] as number[],
    image: null as File | null,
    file: null as File | null
  };

  imagePreview: string | null = null;

  constructor(private portfolioService: PortfolioService, private skillsService: SkillsService) {}

  ngOnInit(): void {
    if (this.freelancerId) this.load();
    this.loadSkills();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['freelancerId'] && this.freelancerId) this.load();
  }

  // ---------------- LOAD PORTFOLIO ----------------
  load(): void {
    this.loading = true;

    this.portfolioService.getFreelancerPortfolio(this.freelancerId)
      .pipe(catchError(() => of([])))
      .subscribe(data => {
        this.portfolios = data;
        this.loading = false;
      });
  }

  // ---------------- LOAD SKILLS ----------------
  loadSkills(): void {
    this.skillsService.getAllSkills().subscribe(data =>{
      this.skillsList = data
    })
  }

  // ---------------- SKILLS ----------------
  onTechKey(e: KeyboardEvent): void {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      // this.addTechFromInput();
    }
  }

// addTechFromInput(): void {
//   const input = this.form.techInput.trim().toLowerCase();

//   const skill = this.skillsList.find(
//     s => s.name.toLowerCase() === input
//   );

//   if (!skill) {
//     this.showToast('Skill not found', 'error');
//     return;
//   }

//   if (!this.form.skills.includes(skill.id)) {
//     this.form.skills.push(skill.id);
//   }

//   this.form.techInput = '';
// }

addSkillById(event: any): void {
  const id = Number(event.target.value);

  if (!id) return;

  if (!this.form.skills.includes(id)) {
    this.form.skills.push(id);
  }

  event.target.value = '';
}

removeTech(id: number): void {
  this.form.skills = this.form.skills.filter(s => s !== id);
}

  getSkillName(id: number): string {
    return this.skillsList.find(s => s.id === id)?.name || '';
  }

  // ---------------- IMAGE ----------------
  onImageSelect(e: any): void {
    const file = e.target.files?.[0];
    if (!file) return;

    this.form.image = file;

    const reader = new FileReader();
    reader.onload = () => {
      this.imagePreview = reader.result as string;
    };

    reader.readAsDataURL(file);
  }

  onFileSelect(e: any): void {
    const file = e.target.files?.[0];
    if (file) this.form.file = file;
  }

  removeImage(): void {
    this.form.image = null;
    this.imagePreview = null;
  }

  // ---------------- SUBMIT ----------------
  submit(): void {
    if (!this.form.title.trim()) {
      this.showToast('Title is required', 'error');
      return;
    }

    this.isSubmitting = true;

    this.portfolioService.createPortfolio({
      title: this.form.title.trim(),
      description: this.form.description.trim() || undefined,
      github_url: this.form.github_url.trim() || undefined,
      live_demo: this.form.live_demo.trim() || undefined,
      skills: this.form.skills,
      image: this.form.image,
      file: this.form.file
    }).subscribe({
      next: (portfolio) => {
        this.portfolios.unshift(portfolio);
        this.resetForm();
        this.isSubmitting = false;
        this.showToast('Portfolio item added!', 'success');
      },
      error: (err) => {
        this.isSubmitting = false;
        this.showToast(err.message || 'Failed to add portfolio', 'error');
      }
    });
  }

  // ---------------- DELETE ----------------
  confirmDelete(id: number): void {
    this.deleteConfirmId = id;
  }

  cancelDelete(): void {
    this.deleteConfirmId = null;
  }

  doDelete(): void {
    if (!this.deleteConfirmId) return;

    const id = this.deleteConfirmId;

    this.portfolioService.deletePortfolio(id).subscribe({
      next: () => {
        this.portfolios = this.portfolios.filter(p => p.id !== id);
        this.deleteConfirmId = null;
        this.showToast('Portfolio item deleted', 'success');
      },
      error: () => this.showToast('Failed to delete', 'error')
    });
  }

  // ---------------- RESET ----------------
  resetForm(): void {
    this.form = {
      title: '',
      description: '',
      github_url: '',
      live_demo: '',
      techInput: '',
      skills: [],
      image: null,
      file: null
    };

    this.imagePreview = null;
    this.showForm = false;
  }

  // ---------------- TOAST ----------------
  showToast(msg: string, type: 'success' | 'error'): void {
    this.toast = { msg, type };
    setTimeout(() => this.toast = null, 3500);
  }
}