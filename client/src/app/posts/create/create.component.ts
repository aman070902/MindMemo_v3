import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { PostService } from '../../core/services/post.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-create',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="create-container">
      <div class="container">
        <h1>Create Post</h1>
        <form [formGroup]="postForm" (ngSubmit)="onSubmit()" novalidate>
          <label>
            Title
            <input formControlName="title" type="text" placeholder="Give your post a title" />
          </label>
          <div class="error" *ngIf="postForm.get('title')?.touched && postForm.get('title')?.invalid">
            Title is required.
          </div>

          <label>
            Content
            <textarea formControlName="content" rows="6" placeholder="Share your thoughts..."></textarea>
          </label>
          <div class="error" *ngIf="postForm.get('content')?.touched && postForm.get('content')?.invalid">
            Content is required.
          </div>

          <label>
            Tags <small>(comma separated)</small>
            <input formControlName="tags" type="text" placeholder="e.g. anxiety, coping, exams" />
          </label>

          <div class="image-upload-section">
            <label class="upload-label">
              Image <small>(optional)</small>
            </label>
            <div class="upload-options">
              <button type="button" class="upload-btn" (click)="fileInput.click()" [disabled]="isUploading">
                <svg class="icon" viewBox="0 0 24 24">
                  <path d="M19 7v2.99s-1.99.01-2 0V7h-3s.01-1.99 0-2h3V2h2v3h3v2h-3zm-3 4V8h-3V5H5c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2v-8h-3zM5 19l3-4 2 3 3-4 4 5H5z"/>
                </svg>
                {{ selectedFileName || 'Choose Image File' }}
              </button>
              <span class="or-divider">OR</span>
              <input 
                formControlName="imageUrl" 
                type="url" 
                class="url-input"
                placeholder="Paste image URL" 
              />
            </div>
            <input 
              #fileInput 
              type="file" 
              accept="image/*" 
              (change)="onFileSelected($event)"
              style="display: none"
            />
            <div class="upload-status" *ngIf="isUploading">
              <div class="upload-spinner"></div>
              <span>Uploading image...</span>
            </div>
            <div class="image-preview" *ngIf="imagePreviewUrl">
              <img [src]="imagePreviewUrl" alt="Preview" />
              <button type="button" class="remove-image-btn" (click)="removeImage()">
                <svg viewBox="0 0 24 24">
                  <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
                </svg>
              </button>
            </div>
          </div>

          <label class="toggle">
            <input type="checkbox" formControlName="isPublic" />
            <span>Make this post public</span>
          </label>

          <button type="submit" [disabled]="postForm.invalid || isSubmitting">
            {{ isSubmitting ? 'Posting...' : 'Publish Post' }}
          </button>
        </form>

        <p class="status success" *ngIf="statusMessage && statusMessage.type === 'success'">
          {{ statusMessage.text }}
        </p>
        <p class="status error" *ngIf="statusMessage && statusMessage.type === 'error'">
          {{ statusMessage.text }}
        </p>
      </div>
    </div>
  `,
  styles: [`
    .create-container {
      padding: 20px;
      background-color: var(--bg-primary);
      color: var(--text-primary);
      min-height: 100vh;
    }
    .container {
      max-width: 700px;
      margin: 0 auto;
    }
    h1 {
      margin-bottom: 1.5rem;
    }
    form {
      display: flex;
      flex-direction: column;
      gap: 1rem;
      background: var(--bg-secondary);
      border: 1px solid var(--border-color);
      padding: 1.5rem;
      border-radius: 12px;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
    }
    label {
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
      font-weight: 500;
    }
    input, textarea {
      padding: 0.75rem;
      border-radius: 8px;
      border: 1px solid var(--border-color);
      background: var(--bg-tertiary);
      color: var(--text-primary);
      font-size: 1rem;
    }
    input:focus, textarea:focus {
      outline: none;
      border-color: #7c8ff0;
    }
    .toggle {
      flex-direction: row;
      align-items: center;
      gap: 0.5rem;
      font-weight: 400;
    }
    button {
      padding: 0.85rem;
      border-radius: 8px;
      border: none;
      background: var(--primary-gradient);
      color: white;
      font-size: 1rem;
      font-weight: 600;
      cursor: pointer;
      transition: transform 0.2s;
    }
    button:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
    button:not(:disabled):hover {
      transform: translateY(-1px);
    }
    .error {
      color: var(--error-color);
      font-size: 0.9rem;
    }
    .status {
      margin-top: 1rem;
      font-weight: 500;
    }
    .status.success {
      color: #34d399;
    }
    .status.error {
      color: var(--error-color);
    }
    .image-upload-section {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }
    .upload-label {
      font-weight: 500;
      margin: 0;
    }
    .upload-options {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      flex-wrap: wrap;
    }
    .upload-btn {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.75rem 1rem;
      border: 2px dashed var(--border-color);
      border-radius: 8px;
      background: var(--bg-tertiary);
      color: var(--text-primary);
      cursor: pointer;
      transition: all 0.2s;
      font-size: 0.95rem;
      font-weight: 500;
      flex: 1;
      min-width: 200px;
    }
    .upload-btn:hover:not(:disabled) {
      border-color: var(--blue-green);
      background: rgba(33, 158, 188, 0.05);
    }
    .upload-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
    .upload-btn .icon {
      width: 20px;
      height: 20px;
      fill: currentColor;
    }
    .or-divider {
      color: var(--text-secondary);
      font-size: 0.9rem;
      font-weight: 500;
    }
    .url-input {
      flex: 1;
      min-width: 200px;
      padding: 0.75rem;
      border-radius: 8px;
      border: 1px solid var(--border-color);
      background: var(--bg-tertiary);
      color: var(--text-primary);
      font-size: 1rem;
    }
    .upload-status {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      color: var(--blue-green);
      font-size: 0.9rem;
    }
    .upload-spinner {
      width: 16px;
      height: 16px;
      border: 2px solid var(--border-color);
      border-top-color: var(--blue-green);
      border-radius: 50%;
      animation: spin 0.6s linear infinite;
    }
    @keyframes spin {
      to { transform: rotate(360deg); }
    }
    .image-preview {
      position: relative;
      width: 100%;
      max-width: 400px;
      border-radius: 12px;
      overflow: hidden;
      border: 2px solid var(--border-color);
    }
    .image-preview img {
      width: 100%;
      height: auto;
      display: block;
    }
    .remove-image-btn {
      position: absolute;
      top: 8px;
      right: 8px;
      width: 32px;
      height: 32px;
      border-radius: 50%;
      background: rgba(0, 0, 0, 0.7);
      border: none;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background 0.2s;
    }
    .remove-image-btn:hover {
      background: rgba(0, 0, 0, 0.9);
    }
    .remove-image-btn svg {
      width: 18px;
      height: 18px;
      fill: white;
    }
  `]
})
export class CreateComponent {
  private fb = inject(FormBuilder);
  private postService = inject(PostService);
  private router = inject(Router);

  postForm = this.fb.group({
    title: ['', [Validators.required, Validators.maxLength(150)]],
    content: ['', [Validators.required]],
    tags: [''],
    imageUrl: [''],
    isPublic: [true],
  });

  isSubmitting = false;
  isUploading = false;
  statusMessage: { type: 'success' | 'error'; text: string } | null = null;
  selectedFileName = '';
  imagePreviewUrl = '';
  selectedFile: File | null = null;

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      
      // Validate file type
      if (!file.type.startsWith('image/')) {
        this.statusMessage = { type: 'error', text: 'Please select a valid image file' };
        return;
      }

      // Validate file size (5MB max)
      if (file.size > 5 * 1024 * 1024) {
        this.statusMessage = { type: 'error', text: 'Image size must be less than 5MB' };
        return;
      }

      this.selectedFile = file;
      this.selectedFileName = file.name;
      
      // Clear URL input if file is selected
      this.postForm.patchValue({ imageUrl: '' });
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        this.imagePreviewUrl = e.target?.result as string;
      };
      reader.readAsDataURL(file);

      // Upload immediately
      this.uploadImage();
    }
  }

  uploadImage(): void {
    if (!this.selectedFile) return;

    this.isUploading = true;
    this.statusMessage = null;

    this.postService.uploadPostImage(this.selectedFile).subscribe({
      next: (response) => {
        // imageUrl from S3 is already a full URL, use it as-is
        // If it's a relative URL, it would be from local uploads (legacy)
        const fullImageUrl = response.imageUrl.startsWith('http') 
          ? response.imageUrl 
          : `${environment.apiUrl}${response.imageUrl}`;
        this.postForm.patchValue({ imageUrl: fullImageUrl });
        this.isUploading = false;
      },
      error: (err) => {
        this.statusMessage = {
          type: 'error',
          text: err.error?.message || 'Failed to upload image',
        };
        this.removeImage();
        this.isUploading = false;
      },
    });
  }

  removeImage(): void {
    this.selectedFile = null;
    this.selectedFileName = '';
    this.imagePreviewUrl = '';
    this.postForm.patchValue({ imageUrl: '' });
  }

  onSubmit(): void {
    if (this.postForm.invalid || this.isSubmitting) {
      this.postForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    this.statusMessage = null;

    const { title, content, tags, imageUrl, isPublic } = this.postForm.value;
    const payload = {
      title: title!.trim(),
      content: content!.trim(),
      tags: this.parseTags(tags),
      imageUrl: imageUrl?.trim() || undefined,
      isPublic: isPublic ?? true,
    };

    this.postService.createPost(payload).subscribe({
      next: (res) => {
        this.isSubmitting = false;
        this.statusMessage = { type: 'success', text: res.message || 'Post created!' };
        this.postForm.reset({ title: '', content: '', tags: '', imageUrl: '', isPublic: true });
        this.removeImage();
        this.router.navigate(['/feed']);
      },
      error: (err) => {
        this.isSubmitting = false;
        this.statusMessage = {
          type: 'error',
          text: err.error?.message || 'Unable to create post. Please try again.',
        };
      },
    });
  }

  private parseTags(raw?: string | null): string[] {
    if (!raw) return [];
    return raw
      .split(',')
      .map((tag) => tag.trim())
      .filter((tag) => tag.length > 0);
  }
}
