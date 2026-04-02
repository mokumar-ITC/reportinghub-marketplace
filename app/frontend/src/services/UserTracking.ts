import Http from "../services/HttpService";
export async function logAction(
  actionName: string,
  workspaceId: string,
  reportId: string,
  userId: string,
  organizationId: string
) {
  try {
    const payload = {
      userId,
      workspaceId,
      reportId,
      actionName,
      actionDescription: `${actionName} clicked`,
      timestamp: new Date().toISOString(),
      organizationId
    };
    
    const response = await Http.post<any>("/v1/tracking",payload);

    if (response.status != 200) {
      console.error("Tracking API failed:", response.statusText);
    }
  } catch (error) {
    console.error("Error logging action:", error);
  }
}


//how to implement in the component 
// logAction("Report Export", workspaceId, reportId, userId);
// logAction("Edit Report", workspaceId, reportId, userId);
// logAction("Report Sharing", workspaceId, reportId, userId);
// logAction("Refresh Visuals", workspaceId, reportId, userId);
// logAction("History", workspaceId, reportId, userId);

