import Http from "./HttpService";
import type {
  RoleCreateRequest,
  RoleUpdateRequest,
  RoleBulkUpdateRequest
} from "../lib/role";

export const getRolesByOrg = (orgId: number, page: number = 1, pageSize: number = 10, search: string = "") =>
  Http.get(`/v1/roles/org/`, {
    params: {
      organizationId: orgId,
      page,
      pageSize,
      search
    }
  });


export const createRole = (payload: RoleCreateRequest) =>
  Http.post("/v1/roles", payload);

export const updateRole = (id: number, payload: RoleUpdateRequest) =>
  Http.put(`/v1/roles/${id}`, payload);

export const deleteRole = (id: number, updatedBy?: number) =>
  Http.delete(`/v1/roles/${id}?updatedBy=${updatedBy}`);

export const bulkUpdateRoles = (payload: RoleBulkUpdateRequest) =>
  Http.put("/v1/roles/bulk", payload);


export const bulkUploadRoles = (formData: FormData) =>
  Http.post("/v1/roles/bulk", formData, {
    headers: {
      "Content-Type": "multipart/form-data"
    }
  });
