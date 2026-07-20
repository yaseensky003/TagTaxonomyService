import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TagValueService } from '../services/tag-value.service';
import { TagTypeService } from '../services/tag-type.service';
import { TagValue } from '../models/tag-value.model';
import { TagType } from '../models/tag-type.model';

@Component({
  selector: 'app-tag-value-form',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="page-header">
      <h2>{{ isEdit() ? 'Edit Tag Value' : 'New Tag Value' }}</h2>
      <button class="btn" (click)="goBack()">Back</button>
    </div>

    @if (error()) {
      <div class="error">{{ error() }}</div>
    }

    <form class="form" (ngSubmit)="save()">
      <div class="form-group">
        <label>Tag Type *</label>
        <select [(ngModel)]="tagTypeId" name="tagTypeId" required [disabled]="isEdit()">
          <option value="">Select a tag type</option>
          @for (tt of tagTypes(); track tt.id) {
            <option [value]="tt.id">{{ tt.name }}</option>
          }
        </select>
      </div>
      <div class="form-group">
        <label>Parent</label>
        <select [(ngModel)]="parentId" name="parentId">
          <option value="">None (Root level)</option>
          @for (pv of parentValues(); track pv.id) {
            <option [value]="pv.id">{{ getIndent(pv.depth) }}{{ pv.name }}</option>
          }
        </select>
      </div>
      <div class="form-group">
        <label>Name *</label>
        <input type="text" [(ngModel)]="name" name="name" required maxlength="100" placeholder="Enter tag value name">
      </div>
      <div class="form-group">
        <label>Description</label>
        <input type="text" [(ngModel)]="description" name="description" maxlength="500" placeholder="Optional description">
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
    .form-group input[type="text"], .form-group select { width: 100%; padding: 8px 12px; border: 1px solid #ccc; border-radius: 4px; font-size: 14px; box-sizing: border-box; }
    .form-actions { display: flex; gap: 8px; margin-top: 20px; }
    .error { background: #fee; border: 1px solid #fcc; color: #c00; padding: 10px; border-radius: 4px; margin-bottom: 16px; }
  `]
})
export class TagValueFormComponent implements OnInit {
  private tagValueService = inject(TagValueService);
  private tagTypeService = inject(TagTypeService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  isEdit = signal(false);
  saving = signal(false);
  error = signal('');
  tagTypes = signal<TagType[]>([]);
  parentValues = signal<TagValue[]>([]);

  name = '';
  description = '';
  tagTypeId = '';
  parentId = '';
  private tagValue: TagValue | null = null;

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    const qttagTypeId = this.route.snapshot.queryParamMap.get('tagTypeId');

    this.tagTypeService.findAll().subscribe(data => this.tagTypes.set(data));

    if (id) {
      this.isEdit.set(true);
      this.tagValueService.findById(id).subscribe({
        next: (data) => {
          this.tagValue = data;
          this.name = data.name;
          this.description = data.description || '';
          this.tagTypeId = data.tagTypeId;
          this.parentId = data.parentId || '';
          this.loadParentValues(data.tagTypeId, data.id);
        },
        error: () => this.error.set('Tag value not found')
      });
    } else if (qttagTypeId) {
      this.tagTypeId = qttagTypeId;
      this.loadParentValues(qttagTypeId, null);
    }
  }

  loadParentValues(tagTypeId: string, excludeId: string | null) {
    this.tagValueService.findAllByTagType(tagTypeId).subscribe(data => {
      const filtered = excludeId ? data.filter(v => v.id !== excludeId && v.depth < 5) : data.filter(v => v.depth < 5);
      this.parentValues.set(filtered);
    });
  }

  getIndent(depth: number): string {
    return '  '.repeat(depth);
  }

  save() {
    if (!this.name.trim()) { this.error.set('Name is required'); return; }
    if (!this.tagTypeId) { this.error.set('Tag type is required'); return; }
    this.saving.set(true);
    this.error.set('');

    if (this.isEdit() && this.tagValue) {
      this.tagValueService.update(this.tagValue.id, {
        name: this.name.trim(),
        description: this.description.trim(),
        version: this.tagValue.version
      }).subscribe({
        next: () => this.router.navigate(['/tag-values'], { queryParams: { tagTypeId: this.tagTypeId } }),
        error: (err) => { this.error.set(err.error?.message || 'Update failed'); this.saving.set(false); }
      });
    } else {
      this.tagValueService.create({
        name: this.name.trim(),
        description: this.description.trim(),
        tagTypeId: this.tagTypeId,
        parentId: this.parentId || null
      }).subscribe({
        next: () => this.router.navigate(['/tag-values'], { queryParams: { tagTypeId: this.tagTypeId } }),
        error: (err) => { this.error.set(err.error?.message || 'Create failed'); this.saving.set(false); }
      });
    }
  }

  goBack() {
    this.router.navigate(['/tag-values'], { queryParams: { tagTypeId: this.tagTypeId } });
  }
}
