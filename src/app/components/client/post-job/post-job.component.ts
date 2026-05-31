import { Component, EventEmitter, Output, OnInit, inject } from '@angular/core';
import { NgForm } from '@angular/forms';
import { ProjectService } from '../../../services/project.service';
import { AuthService } from '../../../services/auth.service';
import { CategoriesService } from '../../../services/categries.service';
import { SkillsService } from '../../../services/skills.service';

type ProjectStatus = 'open' | 'in_progress' | 'completed' | 'cancelled';

@Component({
  selector: 'app-post-job',
  standalone: false,
  templateUrl: './post-job.component.html',
  styleUrls: ['./post-job.component.css']
})
export class PostJobComponent implements OnInit {

  @Output() jobPosted = new EventEmitter<void>();

  isLoading = false;
  successMessage = '';
  errorMessage = '';

  categories: any[] = []; // ✅ FIXED (objects not strings)

  durations = [
    'Less than 1 week', '1-2 weeks', '2-4 weeks',
    '1-3 months', '3-6 months', 'More than 6 months'
  ];

  skillInput = '';
  skills: string[] = [];

  job = {
    title: '',
    description: '',
    category_id: null as number | null, // ✅ FIXED
    budget: null as number | null,
    duration: '',
    deadline: null as string | null,
    location: 'Remote'
  };

  private categoriesService = inject(CategoriesService);
  private projectService = inject(ProjectService);
  private authService = inject(AuthService);
  private skillService = inject(SkillsService);

  ngOnInit() {
    this.loadCategories();
    this.loadSkills();
  }
    allSkills: any[] = [];

    loadSkills() {
      this.skillService.getAllSkills().subscribe(res => {
        this.allSkills = res;
      });
    }
  loadCategories() {
    this.categoriesService.getCategories().subscribe({
      next: (cats) => {
        this.categories = cats; // {id, name}
      },
      error: () => {
        this.categories = [];
      }
    });
  }

  addSkill() {
    const skill = this.skillInput.trim();
    if (skill && !this.skills.includes(skill)) {
      this.skills.push(skill);
      this.skillInput = '';
    }
  }

  removeSkill(skill: string) {
    this.skills = this.skills.filter(s => s !== skill);
  }

  onSkillKeydown(event: KeyboardEvent) {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      this.addSkill();
    }
  }

  getTomorrowDate(): string {
    const t = new Date();
    t.setDate(t.getDate() + 1);
    return t.toISOString().split('T')[0];
  }

  submitJob(form: NgForm) {

    if (form.invalid || this.skills.length === 0) {
      this.errorMessage = 'Fill all fields + skills';
      return;
    }

    this.isLoading = true;

    const user = this.authService.getCurrentUser();

    if (!user?.id) {
      this.errorMessage = "User not logged in";
      this.isLoading = false;
      return;
    }

    const skillIds = this.skills.map(skillName => {
      const found = this.allSkills.find(s =>
        s.name.toLowerCase() === skillName.toLowerCase()
      );
      return found ? found.id : null;
    }).filter(id => id !== null);

    //  FINAL FIXED PAYLOAD
    const jobData = {
      title: this.job.title,
      description: this.job.description,
      budget: Number(this.job.budget),
      category_id: Number(this.job.category_id),
      // client_id: Number(user.id),
      // status: 'open',
      deadline: this.job.deadline,
      skills: skillIds//  IMPORTANT
    };

    console.log("🔥 FINAL JOB DATA:", jobData);

    // ❌ prevent NaN crash
    if (isNaN(jobData.category_id)) {
      this.errorMessage = "Invalid category selected";
      this.isLoading = false;
      return;
    }

    this.projectService.createProject(jobData).subscribe({
      next: () => {
        this.successMessage = "Job posted successfully!";
        this.isLoading = false;
        form.resetForm();
        this.skills = [];
      },
      error: (err) => {
        console.error(err);
        this.errorMessage = err.error?.message || "Failed to post job";
        this.isLoading = false;
      }
    });
  }

  trackBySkill(index: number, skill: string): string {
    return skill;
  }

  cancel() {
    this.jobPosted.emit();
  }
}