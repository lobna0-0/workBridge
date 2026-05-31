import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { UserService } from '../../../services/user.service';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-profile-client',
  standalone: false,
  templateUrl: './profile-client.component.html',
  styleUrl: './profile-client.component.css'
})
export class ProfileClientComponent implements OnInit, OnDestroy {

  constructor(
    private userService: UserService,
    private authService: AuthService
  ) {}

  user: any = {};
  originalUser: any = {};
  selectedImage: File | null = null;
  imagePreview: string | null = null;

  isLoading = true;
  isSaving = false;
  saveSuccess = false;
  saveError = false;
  errorMessage = '';

  private subscriptions: Subscription = new Subscription();

  ngOnInit() {
    this.getProfile();
  }

  ngOnDestroy() {
    this.subscriptions.unsubscribe();
  }

  getProfile() {
    this.isLoading = true;
    this.saveSuccess = false;
    this.saveError = false;

    // 1) local fallback
    const localUser = this.authService.getCurrentUser();
    if (localUser) {
      this.user = localUser;
      this.originalUser = { ...localUser };
      this.imagePreview = localUser.image || null;
    }

    // 2) API source (main truth)
    const userSub = this.userService.getCurrentUser().subscribe({
      next: (res: any) => {

        const fetchedUser = res?.user || res?.data?.user || res?.data || res;

const mappedUser = {
  id: fetchedUser?.id,
  name: fetchedUser?.name || '',
  bio: fetchedUser?.bio || '',
  email: fetchedUser?.email || '',
  company_name: fetchedUser?.company_name || '',
  location: fetchedUser?.location || '',
  company_website: fetchedUser?.company_website || '',
  image: fetchedUser?.image || ''
};

this.user = mappedUser;
this.originalUser = structuredClone(mappedUser);
        
        this.imagePreview = fetchedUser?.image || this.imagePreview;
        
        this.isLoading = false;
        console.log("USER FROM API:", fetchedUser);
      },
      error: (err) => {
        console.log(err);
        this.isLoading = false;
      }
    });

    this.subscriptions.add(userSub);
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

isFormDirty(): boolean {
    const userChanged = this.user.name !== this.originalUser.name ||
                        this.user.bio !== this.originalUser.bio ||
                        this.user.company_name !== this.originalUser.company_name ||
                        this.user.location !== this.originalUser.location ||
                        this.user.company_website !== this.originalUser.company_website;
    const imageChanged = this.selectedImage !== null;
    return userChanged || imageChanged;
  }

  resetForm() {
    this.user = { ...this.originalUser };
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
    const hasNameChange = this.user.name.trim() !== this.originalUser.name?.trim();
    const hasBioChange = this.user.bio !== this.originalUser.bio;
    const hasCompanyNameChange = this.user.company_name !== this.originalUser.company_name;
    const hasLocationChange = this.user.location !== this.originalUser.location;
    const hasWebsiteChange = this.user.company_website !== this.originalUser.company_website;
    const hasImageChange = this.selectedImage !== null;

    if (hasNameChange) {
      formData.append('name', this.user.name.trim());
    }
    if (hasBioChange) {
      formData.append('bio', this.user.bio || '');
    }
    if (hasCompanyNameChange) {
      formData.append('company_name', this.user.company_name || '');
    }
    if (hasLocationChange) {
      formData.append('location', this.user.location || '');
    }
    if (hasWebsiteChange) {
      formData.append('company_website', this.user.company_website || '');
    }
    if (hasImageChange) {
      formData.append('image', this.selectedImage as File);
    }

    if (!hasNameChange && !hasBioChange && !hasCompanyNameChange && !hasLocationChange && !hasWebsiteChange && !hasImageChange) {
      this.isSaving = false;
      this.showError('No changes detected. Update at least one field.');
      return;
    }

    const updateSub = this.userService.updateUser(this.user.id, formData).subscribe({
      next: (res: any) => {
        if (res.user) {
          const updated = {
            ...this.user,
            ...res.user
          };

          this.user = updated;
          this.originalUser = { ...updated };
          this.authService.setCurrentUser(updated);

          if (updated.image) {
            this.imagePreview = updated.image;
          }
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

  get bioLength(): number {
    return this.user?.bio?.length || 0;
  }

  reviewsOpen = false;

toggleReviews(): void {
  this.reviewsOpen = !this.reviewsOpen;
}
}

