import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { UserService } from '../../../services/user.service';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-profile-admin',
  standalone: false,
  templateUrl: './profile-admin.component.html',
  styleUrl: './profile-admin.component.css'
})
export class ProfileAdminComponent implements OnInit, OnDestroy {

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

  // ===================== GET PROFILE =====================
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

        // IMPORTANT FIX: no merging
        this.user = {
  ...fetchedUser,
  name:
    fetchedUser.name ||
    fetchedUser.fullName ||
    fetchedUser.username ||
    ''
};

this.originalUser = { ...this.user };

        this.imagePreview = fetchedUser?.image || this.imagePreview;

        this.isLoading = false;
      },
      error: (err) => {
        console.log(err);
        this.isLoading = false;
      }
    });

    this.subscriptions.add(userSub);
  }


  // ===================== IMAGE =====================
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

  // ===================== FORM =====================
  isFormDirty(): boolean {
    return (
      this.user.name !== this.originalUser.name ||
      this.user.bio !== this.originalUser.bio ||
      this.selectedImage !== null
    );
  }

  resetForm() {
    this.user = { ...this.originalUser };
    this.selectedImage = null;
    this.imagePreview = this.user?.image || null;

    this.saveSuccess = false;
    this.saveError = false;
  }

  // ===================== UPDATE =====================
  updateProfile() {
    if (!this.user?._id && !this.user?.id) {
      this.showError('User not loaded yet');
      return;
    }

    if (!this.user.name?.trim()) {
      this.showError('Name is required');
      return;
    }

    if (this.user.bio?.length > 500) {
      this.showError('Bio must be 500 characters or less');
      return;
    }

    const hasNameChange = this.user.name.trim() !== this.originalUser.name?.trim();
    const hasBioChange = this.user.bio !== this.originalUser.bio;
    const hasImageChange = this.selectedImage !== null;

    if (!hasNameChange && !hasBioChange && !hasImageChange) {
      this.showError('No changes detected. Update at least one field.');
      return;
    }

    this.isSaving = true;
    this.saveSuccess = false;
    this.saveError = false;

    const formData = new FormData();
    if (hasNameChange) {
      formData.append('name', this.user.name.trim());
    }
    if (hasBioChange) {
      formData.append('bio', this.user.bio || '');
    }
    if (hasImageChange) {
      formData.append('image', this.selectedImage as File);
    }

    const id = this.user._id || this.user.id;

    const sub = this.userService.updateUser(id, formData).subscribe({
      next: (res: any) => {
        const updatedUser = res?.user || res?.data?.user || res;

        this.user = {
          ...updatedUser,
          name:
            updatedUser.name ||
            updatedUser.fullName ||
            updatedUser.username ||
            ''
        };

        this.originalUser = { ...this.user };
        this.authService.setCurrentUser(this.user);
        this.imagePreview = updatedUser?.image || this.imagePreview;
        this.selectedImage = null;
        this.isSaving = false;
        this.saveSuccess = true;
        this.clearAlertAfterDelay();
      },
      error: (err) => {
        this.isSaving = false;
        this.showError(err?.error?.message || 'Update failed');
      }
    });

    this.subscriptions.add(sub);
  }

  // ===================== ERROR =====================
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
    }, 4000);
  }

  // ===================== BIO =====================
  get bioLength(): number {
    return this.user?.bio?.length || 0;
  }
}