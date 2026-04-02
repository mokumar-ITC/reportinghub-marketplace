import Http from './HttpService'; // Adjust the import path as necessary
// import type { User } from '../type/type';

export const getTable = async (): Promise<any> => {
  const response = await Http.get<any>('/v1/fabric-lakehouse/getTable');
  return response.data;
};
export const getTableData = async (tableName: string): Promise<any> => {
  const response = await Http.get<any>('/v1/fabric-lakehouse/table/' + tableName + '?topN=100');
  return response.data;
};
export const getTableColumn = async (tableName: string): Promise<any> => {
  const response = await Http.get<any>('/v1/fabric-lakehouse/GetTableColumn/?tableName=' + tableName);
  return response.data;
};
export const getHeader = async (): Promise<any> => {
  const response = await Http.get<any>('/v1/Home/GetHeaderInfo');
  return response.data;
};


// export const getUsers = async (): Promise<User[]> => {
//   const response = await Http.get<User[]>('/users');
//   return response.data;
// };

// export const getUserById = async (id: number): Promise<User> => {
//   const response = await Http.get<User>(`/users/${id}`);
//   return response.data;
// };

// export const createUser = async (data: Omit<User, 'id'>): Promise<User> => {
//   const response = await Http.post<User>('/users', data);
//   return response.data;
// };

// export const updateUser = async (id: number, data: Partial<User>): Promise<User> => {
//   const response = await Http.put<User>(`/users/${id}`, data);
//   return response.data;
// };

// export const deleteUser = async (id: number): Promise<void> => {
//   await Http.delete(`/users/${id}`);
// };