import Http from './HttpService'; // Adjust the import path as necessary
// import type { User } from '../type/type';

export const getRefreshWorkspaces = async (): Promise<any> => {
    const response = await Http.get<any>('/v1/Report/getWorkspaceInfo');
    return response.data;
};

export const getRefreshWorkspacesByOrg = async (orgId: string): Promise<any> => {
    const response = await Http.get<any>('/v1/Report/getWorkspaceInfoByOrg/' + orgId);
    return response.data;
};
export const getReportListAsync = async (workspace: any): Promise<any> => {
    const response = await Http.get<any>('/v1/Report/getReportListByWorkspace?workspaceId=' + workspace);
    return response.data;
};
export const getReportPagesListAsync = async (workspace: any, reportId: any): Promise<any> => {
    const response = await Http.get<any>('/v1/Report/getReportsPagesList?workspaceId=' + workspace + '&reportId=' + reportId);
    return response.data;
}

export const getNavigationDetialsAsync = async (): Promise<any> => {
    const response = await Http.get<any>('/v1/PBIManagement/get-navigationManagement');
    return response.data;
}
export const SaveNavigationDetialsAsync = async (data: any): Promise<any> => {
    const response = await Http.post<any>('/v1/PBIManagement/save-navigationManagement', data);
    return response.data;
}
export const SaveNavigationOrderAsync = async (data: any): Promise<any> => {
    const response = await Http.post<any>('/v1/PBIManagement/save-navigationManagement-order', data);
    return response.data;
}
export const deleteReportInfoByNav = async (navId: string): Promise<any> => {
  const response = await Http.delete<any>('/v1/PBIManagement/delete-navigationManagementById?Id=' + navId);
  
  return response.data;
};
export const getNavigationUserAccess = async (): Promise<any> => {
    const response = await Http.get<any>('/v1/PBIManagement/get-navigationUserAccess');
    return response.data;
}

export const getNavigationUserAccessByOrg = async (
  organizationId: number,
  pageNumber: number = 1,
  pageSize: number = 10,
  search: string = ""
): Promise<any> => {
  const response = await Http.get<any>(
    "/v1/PBIManagement/get-navigationUserAccessByOrg",
    {
      params: {
        organizationId,
        pageNumber,
        pageSize,
        search
      }
    }
  );

  return response.data;
};


export const saveNavigationUserAccess = async (data: any): Promise<any> => {
    const response = await Http.post<any>('/v1/PBIManagement/save-navigationUserAccess', data);
    return response.data;
}

export const bulkUpdateNavigationUserAccess = async (data: any): Promise<any> => {
    const response = await Http.put<any>('/v1/PBIManagement/bulk', data);
    return response.data;
}

export const getGroupDetails = async (): Promise<any> => {
    const response = await Http.get<any>('/v1/Home/getRolesList');
    return response.data;
}

// export const getGroupDetails = async (orgId:string): Promise<any> => {
//     const response = await Http.get<any>(`/v1/Home/getRolesListInHouse/${orgId}`);
//     return response.data;
// }
export const getUserInformation = async (): Promise<any> => {
    const response = await Http.get<any>('/v1/users');
    return response.data;
}
// export const getReportListAsync = async (): Promise<any> => {
//   const response = await Http.get<any>('/v1/Report/getReportList');
//   return response.data;
// };
// export const getDatasetRefreshAsync = async (datasetId:string): Promise<any> => {
//   const response = await Http.get<any>('/v1/Report/getDatasetRefresh?datasetId='+datasetId);
//   return response.data;
// };
// export const getDatasetHistoryAsync = async (datasetId:string): Promise<any> => {
//   const response = await Http.get<any>('/v1/Report/getDatasetHistory?datasetId='+datasetId)  ;
//   return response.data;
// };