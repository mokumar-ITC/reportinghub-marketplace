export interface PowerBIReport {
  id: string;
  name: string;
  datasetId: string | null;
  appId: string | null;
  description: string | null;
  reportType: "PowerBIReport" | "PaginatedReport";
  originalReportId: string | null;
  isOwnedByMe: boolean;
  webUrl: string;
  embedUrl: string;
  users: any[];             // If you know structure, I can strongly type it
  subscriptions: any[];     // Replace with Subscription[] if typed
}

export interface PowerBIWorkspace {
  id: string;
  name: string;
  isReadOnly: boolean;
  isOnDedicatedCapacity: boolean;
  capacityId: string | null;
  dataflowStorageId: string | null;
  defaultDatasetStorageFormat: string;
  logAnalyticsWorkspace: string | null;
}
