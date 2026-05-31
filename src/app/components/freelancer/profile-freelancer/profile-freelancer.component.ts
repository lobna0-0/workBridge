import { Component, OnInit, OnDestroy } from '@angular/core';
import { of, Subscription } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { UserService } from '../../../services/user.service';
import { SkillsService } from '../../../services/skills.service';
import { AuthService } from '../../../services/auth.service';
import { ReviewsService } from '../../../services/reviews.service';

@Component({
  selector: 'app-profile-freelancer',
  standalone: false,
  templateUrl: './profile-freelancer.component.html',
  styleUrls: ['./profile-freelancer.component.css']
})
export class ProfileFreelancerComponent implements OnInit, OnDestroy {

  constructor(
    private userService: UserService,
    private skillService: SkillsService,
    private authService: AuthService,
    private reviewsService: ReviewsService
  ) {}

  user: any = {};
  originalUser: any = {};
  allSkills: any[] = [];
  selectedSkills: number[] = [];
  originalSkills: number[] = [];
  selectedImage: File | null = null;
  imagePreview: string | null = null;

  isLoading = true;
  isSaving = false;
  saveSuccess = false;
  saveError = false;
  errorMessage = '';



  selectedProjectId: number | null = null;

  private subscriptions: Subscription = new Subscription();

  ngOnInit() {
    console.log('Profile Component Loaded');
  this.getProfile();
  this.loadSkills();
  }

  ngOnDestroy() {
    this.subscriptions.unsubscribe();
  }

  getProfile() {
    console.log('2- getProfile called');
    this.isLoading = true;
    this.saveSuccess = false;
    this.saveError = false;

    // 1) local fallback
    const localUser = this.authService.getCurrentUser();
    console.log('3- local user:', localUser);
    if (localUser) {
      this.user = localUser;
      this.originalUser = { ...localUser };
      this.imagePreview = localUser.image || null;
      // Load skills from local user if available
      if (this.user?.id) {
        this.loadUserSkills(this.user.id);
      }
    }

    // 2) API source (main truth)
    const userSub = this.userService.getCurrentUser().subscribe({
  next: (res: any) => {

    const apiUser = res?.user || res?.data?.user || res;

    if (!apiUser) return;

    // ما تبوّظش الداتا لو API رجع فاضي
    if (!apiUser.name && !apiUser.bio && !apiUser.image) {
      return;
    }

    this.user = apiUser;
    this.originalUser = structuredClone(apiUser);
    this.imagePreview = apiUser.image || null;

    this.isLoading = false;
  },
      error: (err) => {
        console.log(err);
            console.log('4- API error:', err)
        this.isLoading = false;
      }
    });

    this.subscriptions.add(userSub);
  }

  loadUserSkills(userId: number) {
    const skillsSub = this.skillService.getUserSkills(userId).subscribe({
      next: (res: any) => {
        this.selectedSkills = res.map((s: any) => s.skills?.id ?? s.id);
        this.originalSkills = [...this.selectedSkills];
      },
      error: () => {
        this.selectedSkills = [];
        this.originalSkills = [];
      }
    });
    this.subscriptions.add(skillsSub);
  }

  loadSkills() {
    const allSkillsSub = this.skillService.getAllSkills().subscribe({
      next: (res: any) => {
        this.allSkills = res;
      },
      error: () => {
        this.allSkills = [];
      }
    });
    this.subscriptions.add(allSkillsSub);
  }

  onImageChange(event: any) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      this.showError('Please select a valid image file.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      this.showError('Image size must be less than 5MB.');
      return;
    }

    this.selectedImage = file;

    const reader = new FileReader();
    reader.onload = () => {
      this.imagePreview = reader.result as string;
    };
    reader.readAsDataURL(file);
  }

  removeImage() {
    this.selectedImage = null;
    this.imagePreview = this.user?.image || null;
  }

  onSkillToggle(skillId: number) {
    if (this.selectedSkills.includes(skillId)) {
      this.selectedSkills = this.selectedSkills.filter(id => id !== skillId);
    } else {
      this.selectedSkills = [...this.selectedSkills, skillId];
    }
  }

  isFormDirty(): boolean {
    const userChanged = this.user?.name !== this.originalUser?.name ||
                        this.user?.bio !== this.originalUser?.bio;
    const imageChanged = this.selectedImage !== null;
    const skillsChanged = JSON.stringify(this.selectedSkills.sort()) !== JSON.stringify(this.originalSkills.sort());
    return userChanged || imageChanged || skillsChanged;
  }

  resetForm() {
    this.user = { ...this.originalUser };
    this.selectedSkills = [...this.originalSkills];
    this.selectedImage = null;
    this.imagePreview = this.user?.image || null;
    this.saveSuccess = false;
    this.saveError = false;
  }

  updateProfile() {
    if (!this.user?.id) {
      this.showError('User data is not loaded yet. Please try again.');
      return;
    }

    if (!this.user.name || this.user.name.trim().length === 0) {
      this.showError('Name is required.');
      return;
    }

    if (this.user.bio && this.user.bio.length > 500) {
      this.showError('Bio must be 500 characters or less.');
      return;
    }

    this.isSaving = true;
    this.saveSuccess = false;
    this.saveError = false;

    const formData = new FormData();
    const hasUserChanges = this.user.name.trim() !== this.originalUser.name?.trim() ||
      this.user.bio !== this.originalUser.bio ||
      this.selectedImage !== null;

    if (this.user.name.trim() !== this.originalUser.name?.trim()) {
      formData.append('name', this.user.name.trim());
    }
    if (this.user.bio !== this.originalUser.bio) {
      formData.append('bio', this.user.bio || '');
    }
    if (this.selectedImage) {
      formData.append('image', this.selectedImage);
    }

    const skillsChanged = JSON.stringify(this.selectedSkills.sort()) !== JSON.stringify(this.originalSkills.sort());

    if (!hasUserChanges && !skillsChanged) {
      this.isSaving = false;
      this.showError('No changes detected. Update at least one field.');
      return;
    }

    let saveRequest = of({ user: null, skills: null });

    if (hasUserChanges) {
      saveRequest = this.userService.updateUser(this.user.id, formData).pipe(
        map((res: any) => ({ user: res?.user || res, skills: null }))
      );
    }

    if (skillsChanged) {
      saveRequest = saveRequest.pipe(
        switchMap((result: any) =>
          this.skillService.updateUserSkills(this.user.id, this.selectedSkills).pipe(
            map((skillsRes) => ({ ...result, skills: skillsRes }))
          )
        )
      );
    }

    const updateSub = saveRequest.subscribe({
      next: (result: any) => {
        if (result?.user) {
          const updatedUser = result.user;
          this.user = updatedUser;
          this.originalUser = structuredClone(updatedUser);
          this.authService.setCurrentUser(updatedUser);
          if (updatedUser.image) {
            this.imagePreview = updatedUser.image;
          }
        }

        if (skillsChanged) {
          this.originalSkills = [...this.selectedSkills];
        }

        this.selectedImage = null;
        this.isSaving = false;
        this.saveSuccess = true;
        this.clearAlertAfterDelay();
      },
      error: (err: any) => {
        this.isSaving = false;
        const msg = err?.error?.message || 'Failed to update profile. Please try again.';
        this.showError(msg);
      }
    });

    this.subscriptions.add(updateSub);
  }

  private showError(message: string) {
    this.saveError = true;
    this.errorMessage = message;
    this.saveSuccess = false;
    this.clearAlertAfterDelay();
  }

  private clearAlertAfterDelay() {
    setTimeout(() => {
      this.saveSuccess = false;
      this.saveError = false;
      this.errorMessage = '';
    }, 5000);
  }

  getStarArray(rating: number): boolean[] {
    const stars = [];
    const rounded = Math.round(rating || 0);
    for (let i = 1; i <= 5; i++) {
      stars.push(i <= rounded);
    }
    return stars;
  }

  get bioLength(): number {
    return this.user?.bio?.length || 0;
  }
  isReviewsOpen = false;

toggleReviews() {
  this.isReviewsOpen = !this.isReviewsOpen;
}
}
