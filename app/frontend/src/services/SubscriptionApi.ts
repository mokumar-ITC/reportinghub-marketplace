import api from "./HttpService";

export const getOrgSubscriptions = (orgId: number) => api.get<any>(`/v1/OrganizationSubscription/org/${orgId}`);
export const getOrgSubscriptionById = (id: number) => api.get<any>(`/v1/OrganizationSubscription/${id}`);
export const createOrgSubscription = (payload: any) => api.post<any>(`/v1/OrganizationSubscription`, payload);
export const updateOrgSubscription = (id: number, payload: any) => api.put<any>(`/v1/OrganizationSubscription/${id}`, payload);
export const deleteOrgSubscription = (id: number) => api.delete<any>(`/v1/OrganizationSubscription/${id}`);

export const assignUserToSubscription = (payload: any) => api.post<any>(`/v1/UserSubscription`, payload);
export const getUsersInOrgsub = (orgSubId: number) => api.get<any>(`/v1/UserSubscription/orgsub/${orgSubId}`);
export const unassignUser = (id: number) => api.delete<any>(`/v1/UserSubscription/${id}`);
