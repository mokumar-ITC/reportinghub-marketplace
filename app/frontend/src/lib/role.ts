export interface RoleDto {
  id: number;
  name: string;
  organizationId: number;
  isActive: boolean;
}

export interface RoleCreateRequest {
  name: string;
  organizationId: number;
  createdBy?: number;
}

export interface RoleUpdateRequest {
  name: string;
  isActive: boolean;
  updatedBy?: number;
}

export interface RoleBulkUpdateRequest {
  roleIds: number[];
  isActive: boolean;
  updatedBy?: number;
}

export interface RoleBulkCreateRequest {
  roles: {
    name: string;
    organizationId: number;
    createdBy?: number;
  }[];
}
