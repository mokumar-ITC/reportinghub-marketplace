// Admin related types

export interface IWorkspace {
    id: string;
    name: string;
    email: string;
    capacityId: string;
    dataflowStorageId: string;
    defaultDatasetStorageFormat: string;
    isOnDedicatedCapacity: boolean;
    isReadOnly: boolean;
    logAnalyticsWorkspace: string;
}
export interface IReport {
    id: string;
    name: string;
    datasetId: string;
    appId: string;
    description: string;
    originalReportId: string;
    isOwnedByMe: string;
    webUrl: string;
    embedUrl: string;
    reportType?: "Report" | "PaginatedReport";
    isRlsEnabled?: boolean;
  }
export interface IReportPages {
    displayName: string;
    name: string;
    order: number;

}

export interface INanavigationItems {
    active: boolean;
    expanded?: boolean;
    children?: INanavigationItems[];
    id: number;
    name: string;
    parentItem: string;
    group: string;
    type: string;
    icon: string;//React.ElementType;
    order: number;
    description: string;
    isDynamicBinding: boolean;
    workspaceId: string;
    reportId: string;
    reportPageNumber: string;
    reportPageName: string;
    embedUrl: string;
    datasetId: string;
    showDatasetHistoryPane: boolean;
    showFilterPane: boolean;
    showContentPane: boolean;
    showTitleDescription: boolean;
    reportSharingAllowed: boolean;
    reportExportAllowed: boolean;
    isActive: boolean;
    createdDate: string;
    createdBy: string;
    updateDate: string;
    updateBy: string;
}
export interface IUserAccess {
  showDatasetPane: boolean;
  showEdit: boolean;
  showBookmark: boolean;
  shareReport: boolean;
  exportReport: boolean;
  scheduleReport: boolean;
  scheduleSemantic: boolean;
  isActive: boolean;
}

export interface NavigationAccessCreate extends IUserAccess {
  userId: string;
  userEmail: string;
  nagivationId: number;
  createdBy: string;
  organizationId: number;
}

export interface NavigationAccessUpdate extends NavigationAccessCreate {
  id: number;
}

export interface Iuser {
    userName: string;
    email: string;
    role: string;
    group: string;
}