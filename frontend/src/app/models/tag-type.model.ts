export interface TagType {
  id: string;
  name: string;
  description: string;
  multiValue: boolean;
  required: boolean;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface TagTypeRequest {
  name: string;
  description: string;
  multiValue: boolean;
  required: boolean;
}

export interface UpdateTagTypeRequest extends TagTypeRequest {
  version: number;
}
