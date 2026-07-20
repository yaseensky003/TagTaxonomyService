import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { TagType, TagTypeRequest, UpdateTagTypeRequest } from '../models/tag-type.model';

@Injectable({ providedIn: 'root' })
export class TagTypeService {
  private http = inject(HttpClient);
  private url = '/api/tag-types';

  findAll() {
    return this.http.get<TagType[]>(this.url);
  }

  findById(id: string) {
    return this.http.get<TagType>(`${this.url}/${id}`);
  }

  create(request: TagTypeRequest) {
    return this.http.post<TagType>(this.url, request);
  }

  update(id: string, request: UpdateTagTypeRequest) {
    return this.http.put<TagType>(`${this.url}/${id}`, request);
  }

  delete(id: string) {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
