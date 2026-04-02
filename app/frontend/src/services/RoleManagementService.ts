import Http from './HttpService'; // Adjust the import path as necessary
// import type { User } from '../type/type';

export const getRole = async (): Promise<any> => {
  const response = await Http.get<any>('/v1/RoleManagement/get-role');
  return response.data;
};

export const saveRole = async (data: any): Promise<any> => {
const response = await Http.post<any>('/v1/RoleManagement/save-role', data );
  return response.data;
};

export const getGroup = async (): Promise<any> => {
  const response = await Http.get<any>('/v1/RoleManagement/get-group');
  return response.data;
};
export const getRoleByGroup = async (groupId : string): Promise<any> => {
  const response = await Http.get<any>('/v1/RoleManagement/get-role-by-group/?groupId='+ groupId);
  return response.data;
};
export const saveGroup = async (data: any): Promise<any> => {
const response = await Http.post<any>('/v1/RoleManagement/save-group', data );
  return response.data;
};

export const saveAppUser = async (data: any): Promise<any> => {
const response = await Http.post<any>('/v1/RoleManagement/save-appUser', data );
  return response.data;
};

export const getAppUser = async (): Promise<any> => {
  const response = await Http.get<any>('/v1/RoleManagement/get-appUser');
  return response.data;
};


export const saveAppUserRoleMapping = async (data: any): Promise<any> => {
const response = await Http.post<any>('/v1/RoleManagement/save-appUserRoleMapping', data );
  return response.data;
};

export const getAppUserRoleMapping = async (): Promise<any> => {
  const response = await Http.get<any>('/v1/RoleManagement/get-appUserRoleMapping');
  return response.data;
};