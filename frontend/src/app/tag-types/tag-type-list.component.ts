import { Component, inject, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { TagTypeService } from '../services/tag-type.service';
import { TagType } from '../models/tag-type.model';

@Component({
  selector: 'app-tag-type-list',
  standalone: true,
  template: `
    <div class="page-header">
      <h2>Tag Types</h2>
      <button class="btn btn-primary" (click)="goToCreate()">+ New Tag Type</button>
    </div>

    @if (loading()) {
      <p class="loading">Loading...</p>
    } @else if (tagTypes().length === 0) {
      <p class="empty">No tag types found. Create one to get started.</p>
    } @else {
      <table class="data-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Description</th>
            <th>Multi-Value</th>
            <th>Required</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          @for (tagType of tagTypes(); track tagType.id) {
            <tr>
              <td><strong>{{ tagType.name }}</strong></td>
              <td>{{ tagType.description || '-' }}</td>
              <td>{{ tagType.multiValue ? 'Yes' : 'No' }}</td>
              <td>{{ tagType.required ? 'Yes' : 'No' }}</td>
              <td class="actions">
                <button class="btn btn-sm" (click)="goToEdit(tagType)">Edit</button>
                <button class="btn btn-sm btn-tag-values" (click)="viewTagValues(tagType)">Tag Values</button>
                <button class="btn btn-sm btn-danger" (click)="deleteTagType(tagType)">Delete</button>
              </td>
            </tr>
          }
        </tbody>
      </table>
    }
  `,
  styles: [`
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
    .page-header h2 { margin: 0; }
    .loading, .empty { color: #666; padding: 20px; text-align: center; }
  `]
})
export class TagTypeListComponent implements OnInit {
  private service = inject(TagTypeService);
  private router = inject(Router);

  tagTypes = signal<TagType[]>([]);
  loading = signal(true);

  ngOnInit() {
    this.load();
  }

  load() {
    this.loading.set(true);
    this.service.findAll().subscribe({
      next: (data) => { this.tagTypes.set(data); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  goToCreate() {
    this.router.navigate(['/tag-types/new']);
  }

  goToEdit(tagType: TagType) {
    this.router.navigate(['/tag-types', tagType.id, 'edit']);
  }

  viewTagValues(tagType: TagType) {
    this.router.navigate(['/tag-values'], { queryParams: { tagTypeId: tagType.id, tagTypeName: tagType.name } });
  }

  deleteTagType(tagType: TagType) {
    if (confirm(`Delete "${tagType.name}"? This will also delete all its tag values.`)) {
      this.service.delete(tagType.id).subscribe(() => this.load());
    }
  }
}
