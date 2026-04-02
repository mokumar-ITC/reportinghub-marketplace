import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Button,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack
} from "@mui/material";
import Http from "../services/HttpService";
import { getRefreshWorkspacesByOrg, getReportListAsync } from "../services/AdminService";
import type { PowerBIReport, PowerBIWorkspace } from "@/components/WorkSpaceAndReportFormate";
import SubscriptionDialog from "@/components/SubscriptionDialog";
import { useAuth } from "@/context/AuthContext";
interface Subscription {
  id: string;
  subscriptionName: string;
  recipients: string[];
  scheduleStartDate: string;
  scheduleEndDate?: string;
  repeatType: string;
  scheduleHour: number;
  scheduleMinute: number;
  scheduleAMPM: string;
  timeZone: string;
  isActive: boolean;
  createdBy?: number;
}

export function mapWorkspace(data: any): PowerBIWorkspace {
  return {
    id: data.id ?? "",
    name: data.name ?? "",
    isReadOnly: data.isReadOnly ?? false,
    isOnDedicatedCapacity: data.isOnDedicatedCapacity ?? false,
    capacityId: data.capacityId ?? null,
    dataflowStorageId: data.dataflowStorageId ?? null,
    defaultDatasetStorageFormat: data.defaultDatasetStorageFormat ?? "",
    logAnalyticsWorkspace: data.logAnalyticsWorkspace ?? null,
  };
}

interface Props {
  isDarkMode: boolean;
}

const SubscriptionManager: React.FC<Props> = ({ isDarkMode }) => {
  const { user } = useAuth();
  const [workspaces, setWorkspaces] = useState<PowerBIWorkspace[]>([]);
  const [reports, setReports] = useState<PowerBIReport[]>([]);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);

  const [selectedWorkspace, setSelectedWorkspace] = useState<string>("");
  const [selectedReport, setSelectedReport] = useState<string>("");

  const [loading, setLoading] = useState(false);
  const [editData, setEditData] = useState<Subscription | null>(null);

  const [openSubscriptionDialog, setOpenSubscriptionDialog] = useState(false);
  const [viewMySubs, setViewMySubs] = useState(false);

  const formatDateOnly = (isoDate: string) => {
  if (!isoDate) return "-";
  return new Date(isoDate).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const formatScheduleTime = (
  hour?: number,
  minute?: number,
  ampm?: string
) => {
  if (!hour || minute === undefined || !ampm) return "-";

  const paddedMinute = minute.toString().padStart(2, "0");
  return `${hour}:${paddedMinute} ${ampm}`;
};


  // initial load of workspaces
  
  // ------------------------------------
// FETCH WORKSPACES (WHEN USER READY)
// ------------------------------------
useEffect(() => {
  if (!user?.organizationId) return;

  const loadWorkspaces = async () => {
    try {
      setLoading(true);
      const res = await getRefreshWorkspacesByOrg(user.organizationId);
      setWorkspaces(Array.isArray(res) ? res.map(mapWorkspace) : []);
    } catch (err) {
      console.error("Error loading workspaces:", err);
      setWorkspaces([]);
    } finally {
      setLoading(false);
    }
  };

  loadWorkspaces();
}, [user?.organizationId]); // ✅ FIX


  // fetch reports for workspace


  // main fetchSubscriptions - switches by viewMySubs
  const fetchSubscriptions = useCallback(async () => {
    try {
      setLoading(true);

      // If user-view, require userId
      if (viewMySubs) {
        if (!user?.userId) {
          setSubscriptions([]);
          return;
        }
        const res = await Http.get(`/v1/subscriptions/user/${user.userId}`);
        setSubscriptions(res?.data || []);
        return;
      }

      // Normal workspace + report based view
      if (!selectedWorkspace || !selectedReport) {
        setSubscriptions([]);
        return;
      }

      const res = await Http.get(`/v1/subscriptions/${selectedWorkspace}/${selectedReport}`);
      setSubscriptions(res?.data || []);
    } catch (err) {
      console.error("Failed to load subscriptions:", err);
      setSubscriptions([]);
    } finally {
      setLoading(false);
    }
  }, [selectedWorkspace, selectedReport, user, viewMySubs]);

  // toggle active flag
  const handleToggle = useCallback(
    async (sub: Subscription) => {
      try {
        // backend expects correct property name (case-insensitive), adapt payload if needed
        await Http.put(`/v1/subscriptions/${sub.id}`, {
          ...sub,
          isActive: !sub.isActive,
        });
        await fetchSubscriptions();
      } catch (err) {
        console.error("Toggle failed:", err);
        alert("Failed to toggle subscription.");
      }
    },
    [fetchSubscriptions]
  );

  // delete
  const handleDelete = useCallback(
    async (id: string) => {
      if (!window.confirm("Delete this subscription?")) return;
      try {
        await Http.delete(`/v1/subscriptions/${id}`);
        await fetchSubscriptions();
      } catch (err) {
        console.error("Delete failed:", err);
        alert("Failed to delete subscription.");
      }
    },
    [fetchSubscriptions]
  );

  // open edit dialog
  const handleOpenEdit = useCallback(
    (sub: Subscription) => {
      setEditData(sub);
      setOpenSubscriptionDialog(true);
    },
    []
  );

  // handle save from dialog - call backend to create/update and refresh
  const handleDialogSave = useCallback(
    async (savedSub: Subscription) => {
      try {
        // If id exists -> update, otherwise create
        if (savedSub.id) {
          await Http.put(`/v1/subscriptions/${savedSub.id}`, savedSub);
        } else {
          // set createdBy if API accepts it
          const payload = {
            ...savedSub,
            createdBy: user?.userId ?? null,
          };
          await Http.post(`/v1/subscriptions`, payload);
        }
        setOpenSubscriptionDialog(false);
        setEditData(null);
        await fetchSubscriptions();
      } catch (err) {
        console.error("Save failed:", err);
        alert("Failed to save subscription.");
      }
    },
    [fetchSubscriptions, user]
  );

// ------------------------------------
// FETCH WORKSPACES (WHEN USER READY)
// ------------------------------------
useEffect(() => {
  if (!user?.organizationId) return;

  const loadWorkspaces = async () => {
    try {
      setLoading(true);
      const res = await getRefreshWorkspacesByOrg(user.organizationId);
      setWorkspaces(Array.isArray(res) ? res.map(mapWorkspace) : []);
    } catch (err) {
      console.error("Error loading workspaces:", err);
      setWorkspaces([]);
    } finally {
      setLoading(false);
    }
  };

  loadWorkspaces();
}, [user?.organizationId]); // ✅ FIX


  // fetch reports when workspace selected
// ------------------------------------
// FETCH REPORTS (WHEN WORKSPACE CHANGES)
// ------------------------------------
useEffect(() => {
  if (!selectedWorkspace) {
    setReports([]);
    return;
  }

  const loadReports = async () => {
    try {
      const res = await getReportListAsync(selectedWorkspace);
      setReports(res || []);
    } catch (err) {
      console.error("Error fetching reports:", err);
      setReports([]);
    }
  };

  loadReports();
}, [selectedWorkspace]); // ✅ FIX


  // fetch subscriptions when deps change or when view mode toggles
  useEffect(() => {
    fetchSubscriptions();
  }, [fetchSubscriptions]);

  const tableHeader = useMemo(
    () => (isDarkMode ? "bg-gray-700 text-blue-400" : "bg-gray-100 text-blue-600"),
    [isDarkMode]
  );
  const tableBody = useMemo(
    () => (isDarkMode ? "bg-gray-800 divide-gray-700 text-gray-200" : "bg-white divide-gray-200 text-gray-800"),
    [isDarkMode]
  );

  return (
    <div
      className={`mt-8 p-6 rounded-lg border ${
        isDarkMode ? "border-gray-700 bg-gray-900 text-gray-200" : "border-gray-200 bg-white"
      }`}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-semibold text-blue-500">Report Subscriptions</h3>

        <Stack direction="row" spacing={2}>
          <Button
            variant={viewMySubs ? "outlined" : "contained"}
            onClick={() => {
              setViewMySubs((v) => !v);
            }}
          >
            {viewMySubs ? "Show Report Subscriptions" : "Show My Subscriptions"}
          </Button>

          {/* <Button
            variant="outlined"
            onClick={() => {
              // open create dialog (no id)
              setEditData(null);
              setOpenSubscriptionDialog(true);
            }}
          >
            Create Subscription
          </Button> */}
        </Stack>
      </div>

      {/* Filters (only show when not viewing My Subscriptions) */}
      {!viewMySubs && (
        <Stack direction="row" spacing={3} sx={{ mb: 3 }}>
          <FormControl fullWidth>
            <InputLabel sx={{ color: isDarkMode ? "#A5B4FC" : "#374151" }}>Workspace</InputLabel>
            <Select
              value={selectedWorkspace}
              label="Workspace"
              onChange={(e) => {
                setSelectedWorkspace(e.target.value);
                setSelectedReport("");
                setSubscriptions([]);
              }}
              sx={{
                color: isDarkMode ? "#E5E7EB" : "#111827",
                ".MuiSvgIcon-root": { color: isDarkMode ? "white" : "black" },
              }}
            >
              <MenuItem value="">-- Select workspace --</MenuItem>
              {workspaces.map((ws) => (
                <MenuItem key={ws.id} value={ws.id}>
                  {ws.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl fullWidth>
            <InputLabel sx={{ color: isDarkMode ? "#A5B4FC" : "#374151" }}>Report</InputLabel>
            <Select
              value={selectedReport}
              label="Report"
              onChange={(e) => setSelectedReport(e.target.value)}
              sx={{
                color: isDarkMode ? "#E5E7EB" : "#111827",
              }}
            >
              <MenuItem value="">-- Select report --</MenuItem>
              {reports.map((rp) => (
                <MenuItem key={rp.id} value={rp.id}>
                  {rp.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Stack>
      )}

      {/* Loading */}
      {loading && (
        <div className="flex justify-center py-4">
          <CircularProgress />
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto rounded-lg border border-gray-700 shadow-md">
        <table className="min-w-full divide-y divide-gray-600">
          <thead className={tableHeader}>
            <tr>
              {["Name", "Recipients", "Repeat", "Start", "Time", "Active", "Actions"].map((h) => (
                <th key={h} className="px-6 py-3 text-left text-xs font-bold uppercase tracking-wider">
                  {h}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className={tableBody}>
            {subscriptions.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-3 text-center italic text-gray-400">
                  No subscriptions found.
                </td>
              </tr>
            ) : (
              subscriptions.map((sub) => {
                const isEditing = editData?.id === sub.id;
                return (
                  <tr key={sub.id} className="hover:bg-indigo-500/10 transition">
                    <td className="px-6 py-3">{sub.subscriptionName}</td>
                    <td className="px-6 py-3">{(sub.recipients || []).join(", ")}</td>
                    <td className="px-6 py-3">{sub.repeatType}</td>
                    <td className="px-6 py-3">
                      {formatDateOnly(sub.scheduleStartDate)}
                    </td>

                    <td className="px-6 py-3">
                      {formatScheduleTime(
                        sub.scheduleHour,
                        sub.scheduleMinute,
                        sub.scheduleAMPM
                      )}
                    </td>

                    <td className="px-6 py-3">
                      <Button
                        size="small"
                        variant="contained"
                        onClick={() => handleToggle(sub)}
                        sx={{
                          backgroundColor: sub.isActive ? "#16A34A" : "#6B7280",
                        }}
                      >
                        {sub.isActive ? "Active" : "Inactive"}
                      </Button>
                    </td>
                    <td className="px-6 py-3">
                      {!isEditing ? (
                        <Stack direction="row" spacing={1}>
                          <Button
                            size="small"
                            variant="outlined"
                            sx={{ color: "#3B82F6", borderColor: "#3B82F6" }}
                            onClick={() => handleOpenEdit(sub)}
                          >
                            Edit
                          </Button>

                          <Button size="small" variant="outlined" color="error" onClick={() => handleDelete(sub.id)}>
                            Delete
                          </Button>
                        </Stack>
                      ) : (
                        <Stack direction="row" spacing={1}>
                          <Button size="small" variant="contained" onClick={() => handleDialogSave(sub as Subscription)}>
                            Save
                          </Button>
                          <Button size="small" variant="outlined" onClick={() => setEditData(null)}>
                            Cancel
                          </Button>
                        </Stack>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>

        <SubscriptionDialog
          open={openSubscriptionDialog}
          onClose={() => {
            setOpenSubscriptionDialog(false);
            setEditData(null);
            fetchSubscriptions();
          }}
          workspaceId={selectedWorkspace}
          reportId={selectedReport}
          updatedBy={user?.name ?? user?.fullName ?? "Unknown User"}
          action={editData ? "edit" : "create"}
          userId={user?.userId ?? 0}
          OrganizationId={user?.organizationId ?? 0}
          id={editData?.id}
          // you can add onSave callback prop that returns saved object if your dialog supports it
          // onSave={(saved) => handleDialogSave(saved)}
        />
      </div>
    </div>
  );
};

export default SubscriptionManager;
