// services/TrackingService.ts
import Http from "../services/HttpService";

export const getTrackingHistory = (
  organizationId: number,
  pageNumber: number,
  pageSize: number,
  search: string
) => {
  return Http.get("/v1/tracking/history", {
    params: {
      organizationId,
      pageNumber,
      pageSize,
      search
    }
  });
};
