import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TagTypeService } from '../services/tag-type.service';
import { TagType } from '../models/tag-type.model';

@Component({
  selector: 'app-tag-type-form',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="page-header">
      <h2>{{ isEdit() ? 'Edit Tag Type' : 'New Tag Type' }}</h2>
      <button class="btn" (click)="goBack()">Back</button>
    </div>

    @if (error()) {
      <div class="error">{{ error() }}</div>
    }

    <form class="form" (ngSubmit)="save()">
      <div class="form-group">
        <label>Name *</label>
        <input type="text" [(ngModel)]="name" name="name" required maxlength="100" placeholder="Enter tag type name">
      </div>
      <div class="form-group">
        <label>Description</label>
        <input type="text" [(ngModel)]="description" name="description" maxlength="500" placeholder="Optional description">
      </div>
      <div class="form-row">
        <label class="checkbox-label">
          <input type="checkbox" [(ngModel)]="multiValue" name="multiValue">
          Multi-Value
        </label>
        <label class="checkbox-label">
          <input type="checkbox" [(ngModel)]="required" name="required">
          Required
        </label>
      </div>
      <div class="form-actions">
        <button type="submit" class="btn btn-primary" [disabled]="saving()">
          {{ saving() ? 'Saving...' : 'Save' }}
        </button>
        <button type="button" class="btn" (click)="goBack()">Cancel</button>
      </div>
    </form>
  `,
  styles: [`
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
    .page-header h2 { margin: 0; }
    .form { max-width: 500px; }
    .form-group { margin-bottom: 16px; }
    .form-group label { display: block; margin-bottom: 4px; font-weight: 600; }
    .form-group input[type="text"] { width: 100%; padding: 8px 12px; border: 1px solid #ccc; border-radius: 4px; font-size: 14px; box-sizing: border-box; }
    .form-row { margin-bottom: 16px; display: flex; gap: 24px; }
    .checkbox-label { display: flex; align-items: center; gap: 6px; cursor: pointer; }
    .form-actions { display: flex; gap: 8px; margin-top: 20px; }
    .error { background: #fee; border: 1px solid #fcc; color: #c00; padding: 10px; border-radius: 4px; margin-bottom: 16px; }
  `]
})
export class TagTypeFormComponent implements OnInit {
  private service = inject(TagTypeService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  isEdit = signal(false);
  saving = signal(false);
  error = signal('');

  name = '';
  description = '';
  multiValue = false;
  required = false;
  private tagType: TagType | null = null;

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit.set(true);
      this.service.findById(id).subscribe({
        next: (data) => {
          this.tagType = data;
          this.name = data.name;
          this.description = data.description || '';
          this.multiValue = data.multiValue;
          this.required = data.required;
        },
        error: () => this.error.set('Tag type not found')
      });
    }
  }

  save() {
    if (!this.name.trim()) {
      this.error.set('Name is required');
      return;
    }
    this.saving.set(true);
    this.error.set('');

    const request = {
      name: this.name.trim(),
      description: this.description.trim(),
      multiValue: this.multiValue,
      required: this.required
    };

    if (this.isEdit() && this.tagType) {
      this.service.update(this.tagType.id, { ...request, version: this.tagType.version }).subscribe({
        next: () => this.router.navigate(['/tag-types']),
        error: (err) => { this.error.set(err.error?.message || 'Update failed'); this.saving.set(false); }
      });
    } else {
      this.service.create(request).subscribe({
        next: () => this.router.navigate(['/tag-types']),
        error: (err) => { this.error.set(err.error?.message || 'Create failed'); this.saving.set(false); }
      });
    }
  }

  goBack() {
    this.router.navigate(['/tag-types']);
  }
}
