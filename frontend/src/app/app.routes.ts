import { Routes } from '@angular/router';
import { TagTypeListComponent } from './tag-types/tag-type-list.component';
import { TagTypeFormComponent } from './tag-types/tag-type-form.component';
import { TagValueListComponent } from './tag-values/tag-value-list.component';
import { TagValueFormComponent } from './tag-values/tag-value-form.component';

export const routes: Routes = [
  { path: '', redirectTo: 'tag-types', pathMatch: 'full' },
  { path: 'tag-types', component: TagTypeListComponent },
  { path: 'tag-types/new', component: TagTypeFormComponent },
  { path: 'tag-types/:id/edit', component: TagTypeFormComponent },
  { path: 'tag-values', component: TagValueListComponent },
  { path: 'tag-values/new', component: TagValueFormComponent },
  { path: 'tag-values/:id/edit', component: TagValueFormComponent },
];
