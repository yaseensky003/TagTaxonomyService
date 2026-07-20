import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { TagValue, TagValueRequest, UpdateTagValueRequest } from '../models/tag-value.model';

@Injectable({ providedIn: 'root' })
export class TagValueService {
  private http = inject(HttpClient);
  private url = '/api/tag-values';

  findAllByTagType(tagTypeId: string) {
    return this.http.get<TagValue[]>(this.url, { params: { tagTypeId } });
  }

  findRootsByTagType(tagTypeId: string) {
    return this.http.get<TagValue[]>(`${this.url}/roots`, { params: { tagTypeId } });
  }

  findById(id: string) {
    return this.http.get<TagValue>(`${this.url}/${id}`);
  }

  create(request: TagValueRequest) {
    return this.http.post<TagValue>(this.url, request);
  }

  update(id: string, request: UpdateTagValueRequest) {
    return this.http.put<TagValue>(`${this.url}/${id}`, request);
  }

  delete(id: string) {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
