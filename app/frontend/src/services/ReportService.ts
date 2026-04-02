import Http from './HttpService'; // Adjust the import path as necessary
// import type { User } from '../type/type';

export const getReportEmbed = async (reportId: string, workspaceId: string, userId: string, type: string, datasetId: string): Promise<any> => {
  const additionalParams = datasetId == "" ? crypto.randomUUID() : datasetId;
  const response = await Http.get<any>(`/v1/Report/embedinfo/${reportId}/${workspaceId}/${userId}/${type}/${additionalParams}`);
  return response;
};
export const getRefreshTime = async (reportId: string, workspaceId: string, userId: string): Promise<any> => {
  const response = await Http.get<any>(`/v1/tracking/refresh/${workspaceId}/${reportId}/${userId}`);
  return response;
};

export const getReportEmbedPost = async (
  reportId: string,
  workspaceId: string,
  userId: string,
  token: string
): Promise<any> => {

  const body = {
    token: token
  };

  const response = await Http.post<any>(
    `/v1/Report/embedinfo/${reportId}/${workspaceId}/${userId}`,
    body
  );

  return response;
};


export const exportReportEmbed = async (
  reportId: string,
  workspaceId: string = '',
  request: Object = { format: 1 }
): Promise<any> => {
  // Build URL with proper query string separator and encode values
  const url = `/v1/Report/embedinfo/exportfile?ReportId=${encodeURIComponent(reportId)}&workspaceId=${encodeURIComponent(workspaceId)}`;

  // Request the file as an ArrayBuffer so we can reliably construct a Blob client-side
  const response = await Http.post(url, request, { responseType: 'arraybuffer' });
  return response;
};
export const getReportListAsync = async (): Promise<any> => {
  const response = await Http.get<any>('/v1/Report/getReportList');
  return response.data;
};
export const getDatasetRefreshAsync = async (datasetId: string): Promise<any> => {
  const response = await Http.get<any>('/v1/Report/getDatasetRefresh?datasetId=' + datasetId);
  return response.data;
};
export const getDatasetHistoryAsync = async (datasetId: string): Promise<any> => {
  const response = await Http.get<any>('/v1/Report/getDatasetHistory?datasetId=' + datasetId);
  return response.data;
};
export const getMenuInfoByUserRole = async (data: any): Promise<any> => {
  const response = await Http.post<any>('/v1/PBIManagement/get-userMenuByGroup', data);
  console.log("Menu Info Response:", response.data);
  return response.data;
};

export const getReportInfoByNav = async (navId: string): Promise<any> => {
  const response = await Http.get<any>('/v1/PBIManagement/get-navigationManagementById?Id=' + navId);
  return response.data;
};

export const getUserInfoByEmailAsync = async (userEmail: string): Promise<any> => {
  const response = await Http.get<any>('/v1/PBIManagement/get-navigationUserAccessByEmail?userEmail=' + userEmail);
  return response.data;
};