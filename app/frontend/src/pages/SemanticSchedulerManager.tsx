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
import { getRefreshWorkspacesByOrg } from "../services/AdminService";
import type { PowerBIReport, PowerBIWorkspace } from "@/components/WorkSpaceAndReportFormate";
import SemanticScheduleDialog from "@/components/SemanticScheduleDialog";
import { getReportListAsync } from "@/services/AdminService";
import { logAction } from "@/services/UserTracking";
import { useAuth } from "@/context/AuthContext";
// ------------------------------------
// TYPES
// ------------------------------------
interface SemanticScheduler {
  id: number;
  schedulerName: string;
  repeatType: string;
  scheduleStartDate: string;
  scheduleHour: number;
  scheduleMinute: number;
  scheduleAMPM: string;
  timeZone: string;
  isActive: boolean;
  createdBy?: number;
}

// ------------------------------------
// MAP WORKSPACE
// ------------------------------------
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

const SemanticScheduleManager: React.FC<Props> = ({ isDarkMode }) => {
  const { user } = useAuth();
  const [workspaces, setWorkspaces] = useState<PowerBIWorkspace[]>([]);
  const [schedulers, setSchedulers] = useState<SemanticScheduler[]>([]);

  const [selectedWorkspace, setSelectedWorkspace] = useState("");
  const [reports, setReports] = useState<PowerBIReport[]>([]);
  const [selectedReport, setSelectedReport] = useState<string>("");
  const [selectedDatasetId, setSelectedDatasetId] = useState<string>("");
  
  const [loading, setLoading] = useState(false);
  const [editData, setEditData] = useState<SemanticScheduler | null>(null);

  const [openDialog, setOpenDialog] = useState(false);
  const [viewMySchedulers, setViewMySchedulers] = useState(false);

  // const [user, setUser] = useState<any>(null);

  const fetchReports = useCallback(async (workspaceId: string) => {
  if (!workspaceId) {
    setReports([]);
    return;
  }
  try {
    const res = await await getReportListAsync(workspaceId);
    setReports(res || []);
  } catch (err) {
    console.error("Error fetching reports:", err);
    setReports([]);
  }
}, []);

const handleReportChange = (reportId: string) => {
  setSelectedReport(reportId);
  const report = reports.find(r => r.id === reportId);
  setSelectedDatasetId(report?.datasetId || "");
};

  // ------------------------------------
  // LOAD USER
  // ------------------------------------
  // const loadUser = useCallback(async () => {
  //   const finalUser = await waitForStoredUser();
  //   setUser(finalUser);
  // }, []);

  // ------------------------------------
  // FORMATTERS
  // ------------------------------------
  const formatDateOnly = (iso: string) =>
    new Date(iso).toLocaleDateString();

  const formatTime = (h: number, m: number, a: string) =>
    `${h}:${m.toString().padStart(2, "0")} ${a}`;

  // ------------------------------------
  // FETCH WORKSPACES
  // ------------------------------------
  const fetchWorkspaces = useCallback(async (orgId: number) => {
  try {
    setLoading(true);
    const res = await getRefreshWorkspacesByOrg(orgId.toString());
    setWorkspaces(Array.isArray(res) ? res.map(mapWorkspace) : []);
  } finally {
    setLoading(false);
  }
}, []);


  // ------------------------------------
  // FETCH SCHEDULERS
  // ------------------------------------
const fetchSchedulers = useCallback(async () => {
  try {
    
    setLoading(true);

    if (viewMySchedulers) {
      if (!user?.userId) {
        setSchedulers([]);
        return;
      }
      const res = await Http.get(
        `/v1/semantic-schedulers/user/${user.userId}`
      );
      setSchedulers(res?.data || []);
      return;
    }

    if (!selectedWorkspace || !selectedDatasetId) {
      setSchedulers([]);
      return;
    }

    const res = await Http.get(
      `/v1/semantic-schedulers/${selectedWorkspace}/${selectedDatasetId}`
    );
    setSchedulers(res?.data || []);
  } finally {
    setLoading(false);
  }
}, [selectedWorkspace, selectedDatasetId, user, viewMySchedulers]);

  // ------------------------------------
  // TOGGLE ACTIVE
  // ------------------------------------
  const handleToggle = useCallback(
    async (row: SemanticScheduler) => {
        logAction(
                "Semantic Scheduler toggle",
                selectedWorkspace,
                selectedDatasetId,
                user?.userId,
                user?.organizationId
              );
      await Http.patch(`/v1/semantic-schedulers/${row.id}/status/${user?.userId}`, {
        isActive: !row.isActive,
      });
      fetchSchedulers();
    },
    [fetchSchedulers, user]
  );

  // ------------------------------------
  // DELETE
  // ------------------------------------
  const handleDelete = useCallback(
    async (id: number) => {
        logAction(
                "Semantic Scheduler delete",
                selectedWorkspace,
                selectedDatasetId,
                user?.userId,
                user?.organizationId
              );
      if (!confirm("Delete this scheduler?")) return;
      await Http.delete(`/v1/semantic-schedulers/${id}`);
      fetchSchedulers();
    },
    [fetchSchedulers]
  );

  // ------------------------------------
  // EFFECTS
  // ------------------------------------
useEffect(() => {
  if (!user?.organizationId) return;
  fetchWorkspaces(user.organizationId);
}, [user?.organizationId]);




  useEffect(() => {
    if (selectedWorkspace) fetchReports(selectedWorkspace);
  }, [selectedWorkspace]);

useEffect(() => {
  if (!user) return;

  if (viewMySchedulers) {
    fetchSchedulers();
    return;
  }

  if (selectedWorkspace && selectedDatasetId) {
    fetchSchedulers();
  }
}, [user, selectedWorkspace, selectedDatasetId, viewMySchedulers]);


  // ------------------------------------
  // STYLES
  // ------------------------------------
  const tableHeader = useMemo(
    () => (isDarkMode ? "bg-gray-700 text-blue-400" : "bg-gray-100 text-blue-600"),
    [isDarkMode]
  );

  const tableBody = useMemo(
    () => (isDarkMode ? "bg-gray-800 divide-gray-700 text-gray-200" : "bg-white divide-gray-200 text-gray-800"),
    [isDarkMode]
  );

  // ------------------------------------
  // RENDER
  // ------------------------------------
  return (
    <div className={`mt-8 p-6 rounded-lg border ${isDarkMode ? "bg-gray-900 border-gray-700" : "bg-white border-gray-200"}`}>
      <div className="flex justify-between mb-4">
        <h3 className="text-xl font-semibold text-blue-500">Semantic Schedulers</h3>

        <Stack direction="row" spacing={2}>
          <Button
            variant={viewMySchedulers ? "outlined" : "contained"}
            onClick={() => setViewMySchedulers(v => !v)}
          >
            {viewMySchedulers ? "Show All Schedulers" : "Show My Schedulers"}
          </Button>
        </Stack>
      </div>

      {!viewMySchedulers && (
        <Stack direction="row" spacing={3} mb={3}>
          <FormControl fullWidth>
            <InputLabel>Workspace</InputLabel>
            <Select value={selectedWorkspace} 
            onChange={(e) => {
                setSelectedWorkspace(e.target.value);
                setSelectedReport("");
                setSelectedDatasetId("");
                setSchedulers([]);
                }}>
              <MenuItem value="">-- Select workspace --</MenuItem>
              {workspaces.map(w => (
                <MenuItem key={w.id} value={w.id}>{w.name}</MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl fullWidth>
            <InputLabel sx={{ color: isDarkMode ? "#A5B4FC" : "#374151" }}>
                Report
            </InputLabel>
            <Select
                value={selectedReport}
                label="Report"
                onChange={(e) => handleReportChange(e.target.value)}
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

      {loading && <CircularProgress />}

      <div className="overflow-x-auto rounded-lg border border-gray-700">
        <table className="min-w-full divide-y divide-gray-600">
          <thead className={tableHeader}>
            <tr>
              {["Name", "Repeat", "Start", "Time", "Active", "Actions"].map(h => (
                <th key={h} className="px-6 py-3 text-xs font-bold uppercase">{h}</th>
              ))}
            </tr>
          </thead>

          <tbody className={tableBody}>
            {schedulers.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-3 text-center italic text-gray-400">
                  No Semantic Schedulers found.
                </td>
              </tr>
            ) : (
            
              schedulers.map(s => (
              <tr key={s.id}>
                <td className="px-6 py-3">{s.schedulerName}</td>
                <td className="px-6 py-3">{s.repeatType}</td>
                <td className="px-6 py-3">{formatDateOnly(s.scheduleStartDate)}</td>
                <td className="px-6 py-3">{formatTime(s.scheduleHour, s.scheduleMinute, s.scheduleAMPM)}</td>
                <td className="px-6 py-3">
                  <Button size="small" variant="contained" onClick={() => handleToggle(s)}
                    sx={{
                          backgroundColor: s.isActive ? "#16A34A" : "#6B7280",
                        }}
                >
                    
                    {s.isActive ? "Active" : "Inactive"}
                  </Button>
                </td>
                <td className="px-6 py-3">
                  <Stack direction="row" spacing={1}>
                    <Button size="small" variant="outlined" onClick={() => { setEditData(s); setOpenDialog(true); }} sx={{ color: "#3B82F6", borderColor: "#3B82F6" }}>Edit</Button>
                    <Button size="small" variant="outlined" color="error" onClick={() => handleDelete(s.id)}>Delete</Button>
                  </Stack>
                </td>
              </tr>
            ))
            )}
          </tbody>
        </table>
      </div>

      <SemanticScheduleDialog
        open={openDialog}
        onClose={() => {
          setOpenDialog(false);
          setEditData(null);
          fetchSchedulers();
        }}
        workspaceId={selectedWorkspace}
        datasetId={selectedDatasetId}
        action={editData ? "edit" : "create"}
        id={editData?.id}
        userId={user?.userId ?? 0}
        OrganizationId={user?.organizationId ?? 0}
      />
    </div>
  );
};

export default SemanticScheduleManager;
