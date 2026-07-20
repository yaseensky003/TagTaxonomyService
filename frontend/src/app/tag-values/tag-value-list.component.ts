import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TagValueService } from '../services/tag-value.service';
import { TagValue } from '../models/tag-value.model';

@Component({
  selector: 'app-tag-value-list',
  standalone: true,
  template: `
    <div class="page-header">
      <h2>Tag Values @if (tagTypeName()) { <span class="subtitle">for {{ tagTypeName() }}</span> }</h2>
      <div class="header-actions">
        <button class="btn" (click)="goBack()">Back to Tag Types</button>
        <button class="btn btn-primary" (click)="goToCreate()">+ New Tag Value</button>
      </div>
    </div>

    @if (loading()) {
      <p class="loading">Loading...</p>
    } @else if (tagValues().length === 0) {
      <p class="empty">No tag values found. Create one to get started.</p>
    } @else {
      <table class="data-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Description</th>
            <th>Depth</th>
            <th>Parent</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          @for (tv of tagValues(); track tv.id) {
            <tr [style.paddingLeft]="(tv.depth * 20) + 'px'">
              <td>
                <strong>
                  @for (i of getIndent(tv.depth); track i) { &nbsp;&nbsp; }{{ tv.name }}
                </strong>
              </td>
              <td>{{ tv.description || '-' }}</td>
              <td>{{ tv.depth }}</td>
              <td>{{ getParentName(tv) || 'Root' }}</td>
              <td class="actions">
                <button class="btn btn-sm" (click)="goToEdit(tv)">Edit</button>
                <button class="btn btn-sm btn-danger" (click)="deleteTagValue(tv)">Delete</button>
              </td>
            </tr>
          }
        </tbody>
      </table>
    }
  `,
  styles: [`
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; flex-wrap: wrap; gap: 10px; }
    .page-header h2 { margin: 0; }
    .subtitle { font-weight: normal; color: #666; font-size: 16px; }
    .header-actions { display: flex; gap: 8px; }
    .loading, .empty { color: #666; padding: 20px; text-align: center; }
  `]
})
export class TagValueListComponent implements OnInit {
  private service = inject(TagValueService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  tagValues = signal<TagValue[]>([]);
  loading = signal(true);
  tagTypeId = '';
  tagTypeName = signal('');

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      this.tagTypeId = params['tagTypeId'] || '';
      this.tagTypeName.set(params['tagTypeName'] || '');
      if (this.tagTypeId) {
        this.load();
      }
    });
  }

  load() {
    this.loading.set(true);
    this.service.findAllByTagType(this.tagTypeId).subscribe({
      next: (data) => { this.tagValues.set(data); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  getParentName(tv: TagValue): string {
    if (!tv.parentId) return '';
    const parent = this.tagValues().find(v => v.id === tv.parentId);
    return parent?.name || '';
  }

  getIndent(depth: number): number[] {
    return Array.from({ length: depth }, (_, i) => i);
  }

  goToCreate() {
    this.router.navigate(['/tag-values/new'], { queryParams: { tagTypeId: this.tagTypeId } });
  }

  goToEdit(tv: TagValue) {
    this.router.navigate(['/tag-values', tv.id, 'edit']);
  }

  goBack() {
    this.router.navigate(['/tag-types']);
  }

  deleteTagValue(tv: TagValue) {
    if (confirm(`Delete "${tv.name}"? This will also delete all its children.`)) {
      this.service.delete(tv.id).subscribe(() => this.load());
    }
  }
}
