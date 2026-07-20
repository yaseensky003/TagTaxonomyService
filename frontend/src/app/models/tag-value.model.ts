export interface TagValue {
  id: string;
  name: string;
  description: string;
  tagTypeId: string;
  parentId: string | null;
  depth: number;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface TagValueRequest {
  name: string;
  description: string;
  tagTypeId: string;
  parentId: string | null;
}

export interface UpdateTagValueRequest {
  name: string;
  description: string;
  version: number;
}
