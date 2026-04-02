import type { User } from "@/type/type";
import Http from './HttpService'; // Adjust the import path as necessary



/**
 * User Service
 * This service handles API calls related to user management.
 */
export const addMapping = async (data: any): Promise<any> => {
const response = await Http.post<any>('/v1/Configuration/bulk-save', data );
  return response.data;
};

export const addTableStructure = async (data: any): Promise<any> => {
const response = await Http.post<any>('/v1/Configuration/table-structure', data );
  return response.data;
};

export const createTableInDB = async (data: any): Promise<any> => {
const response = await Http.post<any>('/v1/Configuration/create-table-db', data );
  return response.data;
};
export const getMappingTable = async (): Promise<any> => {
  const response = await Http.get<any>('/v1/Configuration/get-tables');
  return response.data;
};
export const fetchMappingTableColumns = async (tableName:any): Promise<any> => {
  const response = await Http.get<any>('/v1/Configuration/get-tables-columns/?tableName='+ tableName);
  return response.data;
};
export const fetchMappingTableData = async (tableName:any): Promise<any> => {
  const response = await Http.get<any>('/v1/Configuration/get-tables-data/?tableName='+ tableName);
  return response.data;
};
export const fetchEdgeMappingTable = async (tableName:any): Promise<any> => {
  const response = await Http.get<any>('/v1/Configuration/getEdgeMappingList?tableName='+ tableName);
  return response.data;
};

export const getUsers = async (): Promise<any> => {
  const response = await Http.get<User[]>('/users');
  return response.data;
};

export const getUserById = async (id: number): Promise<User> => {
  const response = await Http.get<User>(`/users/${id}`);
  return response.data;
};

export const createUser = async (data: Omit<User, 'id'>): Promise<User> => {
  const response = await Http.post<User>('/users', data);
  return response.data;
};

export const updateUser = async (id: number, data: Partial<User>): Promise<User> => {
  const response = await Http.put<User>(`/users/${id}`, data);
  return response.data;
};

export const deleteUser = async (id: number): Promise<void> => {
  await Http.delete(`/users/${id}`);
};