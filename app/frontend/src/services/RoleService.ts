import Http from './HttpService'; // Adjust the import path as necessary
// import type { User } from '../type/type';

export const getTable = async (): Promise<any> => {
  const response = await Http.post<any>('/api/v1/Rule');
  return response.data;
};
export const saveRule = async (data: any): Promise<any> => {
const response = await Http.post<any>('/v1/Rule/save-rule', data );
  return response.data;
};
export const fetchRuleByTable = async (tableName:any): Promise<any> => {
  const response = await Http.get<any>('/v1/Rule/get-rule?tableName='+ tableName);
  return response.data;
};
export const getErrorLog = async (): Promise<any> => {
  const response = await Http.get<any>('/v1/Rule/get-error-log');
  return response.data;
};
// export const getTableData = async (tableName: string): Promise<any> => {
//   const response = await Http.get<any>('/v1/fabric-lakehouse/table/' + tableName + '?topN=100');
//   return response.data;
// };
// export const getTableColumn = async (tableName: string): Promise<any> => {
//   const response = await Http.get<any>('/v1/fabric-lakehouse/GetTableColumn/?tableName=' + tableName);
//   return response.data;
// };
// export const getHeader = async (): Promise<any> => {
//   const response = await Http.get<any>('/v1/Home/GetHeaderInfo');
//   return response.data;
// };