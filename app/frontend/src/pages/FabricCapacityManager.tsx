import React, { useEffect, useState } from "react";
import {
  Button,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Stack,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
} from "@mui/material";
import Http from "../services/HttpService";
import { logAction } from "@/services/UserTracking";
import { waitForStoredUser } from "@/lib/utils";
interface FabricCapacity {
  id: string;
  name: string;
  subscriptionId: string;
  resourceGroup: string;
  status: string;
  state: string;
  region: string;
  skuName: string;
  administrationMembers: string[];
}

const DefaultResourceGroup = "rg-itc-fabric-wus";
const DefaultSubscriptionId = "054afeda-f1ba-4f7a-81bb-85da2f7a1203";

interface FabricCapacityManagerProps {
  isDarkMode: boolean;
}

// 👇 Define what each schedule item looks like
interface CapacityScheduler {
  id: number;
  capacityName: string;
  start_time: string;
  end_time?: string | null;
  duration?: number;
  last_run_time?: string | null;
  status: string;
}


export const mapToFabricCapacity = (data: any): FabricCapacity => {
  const idParts = data.id?.split("/") || [];
  const subscriptionId = idParts[2] ?? "";
  const resourceGroup = idParts[4] ?? "";

  return {
    id: data.id ?? "",
    name: data.name ?? "",
    subscriptionId,
    resourceGroup,
    status: data.properties?.provisioningState ?? "Unknown",
    state: data.properties?.state ?? "Unknown",
    region: data.location ?? "Unknown",
    skuName: data.sku?.name ?? "N/A",
    administrationMembers: data.properties?.administration?.members ?? [],
  };
};

const FabricCapacityManager: React.FC<FabricCapacityManagerProps> = ({
  isDarkMode,
}) => {
  const [capacities, setCapacities] = useState<FabricCapacity[]>([]);
  const [loading, setLoading] = useState(false);

  // SKU Dialog
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedCapacity, setSelectedCapacity] =
    useState<FabricCapacity | null>(null);
  const [selectedSku, setSelectedSku] = useState("");
  const [skuOptions, setSkuOptions] = useState<{ name: string; tier: string }[]>(
    []
  );
  const [editRowId, setEditRowId] = useState<number | null>(null);


  // Add Capacity Dialog
  const [openAddDialog, setOpenAddDialog] = useState(false);
  const [newName, setNewName] = useState("");
  const [newLocation, setNewLocation] = useState("");
  const [newAdmins, setNewAdmins] = useState("");
  const [newSku, setNewSku] = useState("");
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);

  const [skuOptionsLocation, setSkuOptionsLocation] = useState<
    { name: string; location: string; displayName: string }[]
  >([]);
  const [availableSkuOptions, setAvailableSkuOptions] = useState<
    { name: string; location: string }[]
  >([]);
  const [user, setUser] = useState<any>(null);
  // Name check states
  const [checkingName, setCheckingName] = useState(false);
  const [nameAvailable, setNameAvailable] = useState<boolean | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);

  //add scheduler states
  const [startTime, setStartTime] = useState("");
  // const [durationHours, setDurationHours] = useState("");
  const [endTime, setEndTime] = useState("");


  const [schedules, setSchedules] = useState<CapacityScheduler[]>([]);
  const [tableLoading, setTableLoading] = useState(false);
  
  const [savingRow, setSavingRow] = useState<number | null>(null);
  const [deletingRow, setDeletingRow] = useState<number | null>(null);
  const [togglingRow, setTogglingRow] = useState<number | null>(null);


  // ✅ Update schedule (Edit/Save)
  const handleSaveSchedule = async (item: CapacityScheduler) => {
    if (!selectedCapacity) return;
    try {
      
      setSavingRow(item.id);
      // Preserve local time in ISO-like format (no timezone conversion)
      const formatLocalISO = (dateStr?: string | null): string | null => {
        if (!dateStr) return null; // covers undefined and null
        const date = new Date(dateStr);
        const local = new Date(
          date.getFullYear(),
          date.getMonth(),
          date.getDate(),
          date.getHours(),
          date.getMinutes(),
          date.getSeconds()
        );
        return local.toLocaleString("sv-SE").replace(" ", "T"); // "2025-11-11T18:00:00"
      };


      await Http.put(`/v1/capacities/scheduler/${item.id}`, {
        status: item.status,
        start_time: formatLocalISO(item.start_time),
        end_time: formatLocalISO(item.end_time),
        last_run_time: formatLocalISO(item.last_run_time),
      });
      logAction("Capacity Schedule Changed", "-", "-", user.userId || 0, user.organizationId || 0);
      setEditRowId(null);
      fetchSchedules(selectedCapacity.name);
    } catch (err) {
      console.error("❌ Error saving schedule:", err);
      alert("Failed to update schedule.");
    } finally {
      setSavingRow(null);
    }
  };

  // ✅ Toggle status (Active/Inactive)
  const handleToggleStatus = async (item: CapacityScheduler) => {
    if (!selectedCapacity) return;
    try {
      setTogglingRow(item.id);
      const newStatus = item.status === "Active" ? "Inactive" : "Active";
      await Http.put(`/v1/capacities/scheduler/${item.id}`, {
        status: newStatus,
      });
      logAction("Status Capacity Schedule Changed", "-", "-", user.userId || 0, user.organizationId || 0);
      fetchSchedules(selectedCapacity.name);
    } catch (err) {
      console.error("❌ Error toggling schedule:", err);
      alert("Failed to toggle schedule.");
    } finally {
      setTogglingRow(null);
    }
  };

  // ✅ Delete schedule
  const handleDeleteSchedule = async (item: CapacityScheduler) => {
    if (!selectedCapacity) return;
    if (!window.confirm("Are you sure you want to delete this schedule?")) return;
    try {
      setDeletingRow(item.id);
      await Http.delete(`/v1/capacities/scheduler/${item.id}`);
      logAction("Delete Capacity Schedule", "-", "-", user.userId || 0, user.organizationId || 0);
    
      fetchSchedules(selectedCapacity.name);
    } catch (err) {
      console.error("❌ Error deleting schedule:", err);
      alert("Failed to delete schedule.");
    } finally {
      setDeletingRow(null);
    }
  };

  const handleAddSchedule = async () => {
  if (!selectedCapacity || !startTime || !endTime) {
    alert("Please fill both start and end times.");
    return;
  }

  try {
    setLoading(true);

    const now = new Date();
    const today = now.toISOString().split("T")[0];

    // Create proper Date objects for local times
    const startDateTime = new Date(`${today}T${startTime}`);
    const endDateTime = new Date(`${today}T${endTime}`);

    if (endDateTime <= startDateTime) {
      alert("End time must be after start time.");
      return;
    }

    // Build request payload
    const payload = {
      capacityName: selectedCapacity.name,
      start_time: startDateTime.toLocaleString("sv-SE").replace(" ", "T"),
      end_time: endDateTime.toLocaleString("sv-SE").replace(" ", "T"),
      status: "Inactive",
      last_run_time: startDateTime.toISOString(),
    };

    console.log("📤 Sending payload:", payload);

    const response = await Http.post(`/v1/capacities/scheduler`, payload);

    alert("✅ Schedule added successfully!");
    console.log("Response:", response.data);

    // Reset form
    setStartTime("");
    setEndTime("");

    // Refresh table
    fetchSchedules(selectedCapacity.name);
  } catch (error) {
    console.error("❌ Error adding schedule:", error);
    alert("Failed to add schedule. Please try again.");
  } finally {
    setLoading(false);
  }
};


  // 🧠 Debounced Name Check
  useEffect(() => {
    if (!newName.trim()) {
      setNameAvailable(null);
      setNameError(null);
      return;
    }

    const delay = setTimeout(async () => {
      try {
        setCheckingName(true);
        setNameError(null);
        const response = await Http.post(
          `/v1/capacities/subscriptions/${DefaultSubscriptionId}/location/${newLocation}/checkNameAvailability`,
          { name: newName }
        );

        if (response?.data?.nameAvailable === true) {
          setNameAvailable(true);
        } else {
          setNameAvailable(false);
          setNameError(response?.data?.message || "Name is already taken. Please choose another.");
        }
      } catch (err) {
        console.error("Error checking name availability:", err);
        setNameAvailable(false);
        setNameError("Could not validate name availability.");
      } finally {
        setCheckingName(false);
      }
    }, 600);

    return () => clearTimeout(delay);
  }, [newName]);

    // 🔁 Fetch schedules when selected capacity changes
  useEffect(() => {
    if (selectedCapacity) {
      fetchSchedules(selectedCapacity.name);
    }
  }, [selectedCapacity]);
// 🧠 Function: Fetch schedules from API
  const fetchSchedules = async (capacityName:any) => {
    try {
      setTableLoading(true);
      const res = await Http.get<CapacityScheduler[]>(`/v1/capacities/scheduler/${capacityName}`);
      setSchedules(res.data || []);
    } catch (err) {
      console.error("❌ Failed to load schedules:", err);
      setSchedules([]);
    } finally {
      setTableLoading(false);
    }
  };
  // Fetch Capacities
  const fetchCapacities = async () => {
    try {
      setLoading(true);
      const response = await Http.get<any>(
        `/v1/capacities/subscriptions/${DefaultSubscriptionId}`
      );
      const mapped = Array.isArray(response.data)
        ? response.data.map((item) => mapToFabricCapacity(item))
        : [];
      setCapacities(mapped);
    } catch (err) {
      console.error("Error fetching capacities:", err);
    } finally {
      setLoading(false);
    }
  };

  // Resume / Suspend / Delete
  const handleResume = async (sub: string, rg: string, name: string) => {
    await Http.post(
      `/v1/capacities/subscriptions/${sub}/resourceGroups/${rg}/capacities/${name}/resume`
    );
    logAction("Resume Capacity", "-", "-", user.userId || 0, user.organizationId || 0);
    fetchCapacities();
  };

  const handleSuspend = async (sub: string, rg: string, name: string) => {
    await Http.post(
      `/v1/capacities/subscriptions/${sub}/resourceGroups/${rg}/capacities/${name}/suspend`
    );
    logAction("Suspend Capacity", "-", "-", user.userId || 0, user.organizationId || 0);
    fetchCapacities();
  };

  const handleDelete = async (cap: FabricCapacity) => {
    try {
      await Http.delete(
        `/v1/capacities/subscriptions/${cap.subscriptionId}/resourceGroups/${cap.resourceGroup}/capacities/${cap.name}`
      );
      logAction("Delete Capacity", "-", "-", user.userId || 0, user.organizationId || 0);
      fetchCapacities();
    } catch (err) {
      console.error("Error deleting capacity:", err);
    }
  };

  // Open SKU Dialog
  const handleOpenSkuDialog = async (cap: FabricCapacity) => {
    setSelectedCapacity(cap);
    setOpenDialog(true);
    try {
      const response = await Http.post(
        `/v1/capacities/subscriptions/${cap.subscriptionId}/resourceGroups/${cap.resourceGroup}/capacities/${cap.name}/listSkus`
      );
      if (Array.isArray(response.data)) {
        const sorted = response.data.sort(
          (a, b) =>
            parseInt(a.name.replace(/\D/g, ""), 10) -
            parseInt(b.name.replace(/\D/g, ""), 10)
        );
        setSkuOptions(sorted);
      }
    } catch (err) {
      console.error("Error fetching SKUs:", err);
      setSkuOptions([]);
    }
  };

  // Save SKU
  const handleUpdateSku = async () => {
    if (!selectedCapacity || !selectedSku) return;
    try {
      await Http.patch(
        `/v1/capacities/subscriptions/${selectedCapacity.subscriptionId}/resourceGroups/${selectedCapacity.resourceGroup}/capacities/${selectedCapacity.name}`,
        {
          skuName: selectedSku,
          admins: selectedCapacity.administrationMembers ?? [],
          tags: {},
        }
      );
      logAction("Update Capacity", "-", "-", user.userId || 0, user.organizationId || 0);
      setOpenDialog(false);
      fetchCapacities();
    } catch (err) {
      console.error("Error updating SKU:", err);
    }
  };

  // Open Add Dialog
  const handleOpenAddDialog = async () => {
    setOpenAddDialog(true);
    try {
      const response = await Http.get(`/v1/capacities/skus`);
      if (Array.isArray(response.data)) {
        const flattened = response.data.flatMap((sku: any) =>
          sku.locations.map((loc: any) => ({
            name: sku.name,
            location: loc.name,
            displayName: loc.displayName,
          }))
        );

        const sorted = flattened.sort(
          (a, b) =>
            parseInt(a.name.replace(/\D/g, ""), 10) -
            parseInt(b.name.replace(/\D/g, ""), 10)
        );

        setSkuOptionsLocation(sorted);
      }
    } catch (err) {
      console.error("Error fetching SKU list:", err);
      setSkuOptionsLocation([]);
    }
  };

  // Add Capacity
  const handleAddCapacity = async () => {
    setConfirmDialogOpen(true);
  };

  // Confirm Create
  const handleConfirmCreate = async () => {
    try {
      
      const adminsArray = newAdmins
      .split(",")
      .map((a) => a.trim())
      .filter((a) => a);
      await Http.put(
        `/v1/capacities/subscriptions/${DefaultSubscriptionId}/resourceGroups/${DefaultResourceGroup}/capacities/${newName}`,
        {
          name: newName,
          location: newLocation,
          skuName: newSku,
          admins: adminsArray,
        }
      );
      logAction("Create Capacity", "-", "-", user.userId || 0, user.organizationId || 0);
      setOpenAddDialog(false);
      setConfirmDialogOpen(false);
      setNewName("");
      setNewLocation("");
      setNewAdmins("");
      setNewSku("");
      fetchCapacities();
    } catch (err) {
      console.error("Error creating capacity:", err);
    }
  };
const loadUser = async () => {
        let finalUser: any = null;

        // ✔ Case 1: MSAL user available
        // if (accounts && accounts[0]) {
        //     finalUser = accounts[0];
        //     setUser(finalUser);
        // }
        // else {
            // ✔ Case 2: Wait until localStorage loads
            finalUser = await waitForStoredUser();
            setUser(finalUser);
        // }

        console.log("Final Loaded User:", finalUser);

    
    };
    
  useEffect(() => {
    loadUser();   
    fetchCapacities();
  }, []);

  const tableHeader = isDarkMode
    ? "bg-gray-700 text-blue-400"
    : "bg-gray-100 text-blue-600";
  const tableBody = isDarkMode
    ? "bg-gray-800 divide-gray-700"
    : "bg-white divide-gray-200";

  return (
    <div
      className={`p-6 ${
        isDarkMode ? "bg-gray-900" : "bg-gray-50"
      } min-h-screen`}
    >
      <h2 className="text-2xl font-bold mb-4 text-blue-500">
        Fabric Capacity Manager
      </h2>

      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={2}
        sx={{ mb: 3 }}
      >

        <Button
          variant="contained"
          sx={{
            textTransform: "none",
            background: isDarkMode
              ? "linear-gradient(90deg, #6366F1, #8B5CF6)"
              : "linear-gradient(90deg, #3B82F6, #60A5FA)",
          }}
          onClick={fetchCapacities}
          disabled={loading}
        >
          {loading ? <CircularProgress size={22} color="inherit" /> : "Refresh"}
        </Button>

        <Button 
          variant="contained"
          sx={{
            textTransform: "none",
            background: isDarkMode
              ? "linear-gradient(90deg, #10B981, #34D399)"
              : "linear-gradient(90deg, #16A34A, #22C55E)",
          }}
          onClick={handleOpenAddDialog}
        >
          Add Capacity
        </Button>
      </Stack>

      {/* Table */}
      <div className="overflow-x-auto rounded-lg border border-gray-700 shadow-md">
        <table className="min-w-full divide-y divide-gray-600">
          <thead className={tableHeader}>
            <tr>
              {[
                "Name",
                "Subscription",
                "Resource Group",
                "Status",
                "State",
                "Region",
                "SKU",
                "Actions",
              ].map((head) => (
                <th
                  key={head}
                  className="px-6 py-3 text-left text-xs font-bold uppercase tracking-wider"
                >
                  {head}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className={tableBody}>
            {capacities.map((cap) => (
              <tr
                key={cap.id}
                className="hover:bg-indigo-500/10 transition-colors duration-200"
              >
                <td className="px-6 py-3 whitespace-nowrap">{cap.name}</td>
                <td className="px-6 py-3">{cap.subscriptionId}</td>
                <td className="px-6 py-3">{cap.resourceGroup}</td>
                <td
                  className={`px-6 py-3 font-medium ${
                    cap.status?.toLowerCase() === "updating"
                      ? "text-gray-500"
                      : cap.status?.toLowerCase() === "succeeded"
                      ? "text-green-600"
                      : cap.status?.toLowerCase() === "paused"
                      ? "text-gray-500"
                      : "text-green-600"
                  }`}
                >
                  {cap.status}
                </td>

                <td
                  className={`px-6 py-3 font-medium ${
                    cap.state?.toLowerCase() === "updating"
                      ? "text-gray-500"
                      : cap.state?.toLowerCase() === "succeeded"
                      ? "text-green-600"
                      : cap.state?.toLowerCase() === "paused"
                      ? "text-gray-500"
                      : "text-green-600"
                  }`}
                >
                  {cap.state}
                </td>

                <td className="px-6 py-3">{cap.region}</td>
                <td className="px-6 py-3 text-indigo-400">{cap.skuName}</td>
                <td className="px-6 py-3">
                  <Stack direction="row" spacing={1} alignItems="stretch">
                    <Button
                      size="small"
                      sx={{ backgroundColor: "#22C55E", color: "white" }}
                      onClick={() =>
                        handleResume(
                          cap.subscriptionId,
                          cap.resourceGroup,
                          cap.name
                        )
                      }
                    >
                      Resume
                    </Button>
                    <Button
                      size="small"
                      sx={{ backgroundColor: "#F59E0B", color: "white" }}
                      onClick={() =>
                        handleSuspend(
                          cap.subscriptionId,
                          cap.resourceGroup,
                          cap.name
                        )
                      }
                    >
                      Suspend
                    </Button>
                    <Button
                      size="small"
                      sx={{ backgroundColor: "#3B82F6", color: "white" }}
                      onClick={() => handleOpenSkuDialog(cap)}
                    >
                      Update SKU
                    </Button>
                    <Button disabled={true}
                      size="small"
                      sx={{
                        backgroundColor: "#EF4444",
                        color: "white",
                        "&:hover": { backgroundColor: "#DC2626" },
                      }}
                      onClick={() => handleDelete(cap)}
                    >
                      Delete
                    </Button>
                  </Stack>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* SKU Update Dialog */}
      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        fullWidth
        maxWidth="xs"
        fullScreen={window.innerWidth < 600}
      >

        <DialogTitle>Update Capacity SKU</DialogTitle>
        <DialogContent>
          {skuOptions.length === 0 ? (
            <Stack direction="row" alignItems="center" spacing={2} sx={{ mt: 2 }}>
              <CircularProgress size={22} />
              <Typography>Loading available SKUs...</Typography>
            </Stack>
          ) : (
            <FormControl fullWidth sx={{ mt: 2 }}>
              <InputLabel>SKU</InputLabel>
              <Select
                value={selectedSku}
                label="SKU"
                onChange={(e) => setSelectedSku(e.target.value)}
              >
                {skuOptions.map((sku) => (
                  <MenuItem key={sku.name} value={sku.name}>
                    {sku.name} — {sku.tier}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleUpdateSku}
            disabled={!selectedSku}
          >
            Update
          </Button>
        </DialogActions>
      </Dialog>

      {/* Add Capacity Dialog */}
      <Dialog
        open={openAddDialog}
        onClose={() => setOpenAddDialog(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Add New Capacity</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 2 }}>
            <FormControl fullWidth>
              <InputLabel>Location</InputLabel>
              <Select
                value={newLocation}
                label="Location"
                onChange={(e) => {
                  const selectedLoc = e.target.value;
                  setNewLocation(selectedLoc);
                  setNewSku("");
                  setNewName("");
                  setNameAvailable(null);
                  setNameError(null);
                  const filtered = skuOptionsLocation.filter(
                    (sku) => sku.location === selectedLoc
                  );
                  const mapped = filtered.map((sku) => ({
                    name: sku.name,
                    location: sku.location,
                  }));
                  setAvailableSkuOptions(mapped);
                }}
              >
                {Array.from(
                  new Map(
                    skuOptionsLocation.map((s) => [s.location, s.displayName])
                  )
                ).map(([location, displayName]) => (
                  <MenuItem key={displayName} value={location}>
                    {displayName}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl fullWidth>
              <InputLabel>SKU</InputLabel>
              <Select
                value={newSku}
                label="SKU"
                onChange={(e) => setNewSku(e.target.value)}
              >
                {availableSkuOptions.length > 0 ? (
                  availableSkuOptions.map((sku) => (
                    <MenuItem key={sku.name} value={sku.name}>
                      {sku.name}
                    </MenuItem>
                  ))
                ) : (
                  <MenuItem disabled>Select location first</MenuItem>
                )}
              </Select>
            </FormControl>
            <TextField
              label="Name"
              fullWidth
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              error={!!nameError}
              helperText={
                checkingName
                  ? "Checking name availability..."
                  : nameError
                  ? nameError
                  : nameAvailable === true
                  ? "✅ Name is available."
                  : ""
              }
            />
            <TextField
              label="Administrators (comma-separated)"
              fullWidth
              value={newAdmins}
              onChange={(e) => setNewAdmins(e.target.value)}
            />

            
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenAddDialog(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleAddCapacity}
            disabled={
              !newName ||
              !newLocation ||
              !newSku ||
              checkingName ||
              nameAvailable === false
            }
          >
            Submit
          </Button>
        </DialogActions>
      </Dialog>

      {/* Confirm Dialog */}
      <Dialog
        open={confirmDialogOpen}
        onClose={() => setConfirmDialogOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Confirm Creation</DialogTitle>
        <DialogContent>
          <Typography color="warning.main" sx={{ mt: 1 }}>
            ⚠️ Once created, the <strong>location cannot be changed</strong>.
            Do you wish to proceed with creating this capacity?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" color="primary" onClick={handleConfirmCreate}>
            Confirm
          </Button>
        </DialogActions>
      </Dialog>
      {/* Embedded Capacity Schedule Section */}
      <div
      className={`mt-8 p-6 rounded-lg border ${
        isDarkMode
          ? "border-gray-700 bg-gray-800"
          : "border-gray-200 bg-white"
      }`}
    >
      <h3 className="text-xl font-semibold mb-4 text-blue-500">
        Embedded Capacity Schedule
      </h3>

      <Typography
        variant="body2"
        sx={{ mb: 2, color: isDarkMode ? "#A5B4FC" : "#4B5563" }}
      >
        Set the different schedules for the embedded capacity as per your needs.
      </Typography>

      {/* Add Schedule Form */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={2}
        alignItems="stretch"
        sx={{
          mb: 3,
          color: isDarkMode ? "#A5B4FC" : "#4B5563",
        }}
      >

        <FormControl sx={{ minWidth: 220, color: isDarkMode ? "#A5B4FC" : "#4B5563" }}>
          <InputLabel sx={{color: isDarkMode ? "#A5B4FC" : "#4B5563"}}>Capacity</InputLabel>
          <Select
            label="Capacity"
            value={selectedCapacity?.name || ""}
            onChange={(e) => {
              const cap = capacities.find((c) => c.name === e.target.value);
              setSelectedCapacity(cap || null);
            }}
          >
            {capacities.map((cap) => (
              <MenuItem key={cap.name} value={cap.name}>
                {cap.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <TextField
          label="Start Time"
          type="time"
          sx={{ width: 150, color: isDarkMode ? "#A5B4FC" : "#4B5563" }}
          InputLabelProps={{ shrink: true }}
          inputProps={{ step: 300 }}
          value={startTime}
          onChange={(e) => setStartTime(e.target.value)}
        />

        <TextField
          label="End Time"
          type="time"
          sx={{ width: 150, color: isDarkMode ? "#A5B4FC" : "#4B5563" }}
          InputLabelProps={{ shrink: true }}
          inputProps={{ step: 300 }}
          value={endTime}
          onChange={(e) => setEndTime(e.target.value)}
        />


        <Button
          variant="contained"
          disabled={loading}
          sx={{
            background: isDarkMode
              ? "linear-gradient(90deg, #3B82F6, #8B5CF6)"
              : "linear-gradient(90deg, #2563EB, #60A5FA)",
            color: "white",
          }}
          startIcon={<i className="ri-add-circle-line"></i>}
          onClick={handleAddSchedule}
        >
          {loading ? "Adding..." : "Add Schedule"}
        </Button>
      </Stack>

      {/* Schedule Table */}
      <div className="overflow-x-auto rounded-lg border border-gray-600">
        {tableLoading ? (
          <div className="flex justify-center p-4">
            <CircularProgress size={28} />
          </div>
        ) : (
          <table className="min-w-full divide-y divide-gray-600">
            <thead
              className={
                isDarkMode
                  ? "bg-gray-700 text-blue-400"
                  : "bg-gray-100 text-blue-600"
              }
            >
              <tr>
                {["Start At", "End At","Duration(min)","Enabled", "Last Run Time", "Action"].map(
                  (head) => (
                    <th
                      key={head}
                      className="px-6 py-3 text-left text-xs font-bold uppercase tracking-wider"
                    >
                      {head}
                    </th>
                  )
                )}
              </tr>
            </thead>
            <tbody
                className={
                  isDarkMode ? "bg-gray-800 divide-gray-700" : "bg-white divide-gray-200"
                }
              >
                {schedules.length > 0 ? (
                  schedules.map((item) => {
                    const start = item.start_time ? new Date(item.start_time) : null;
                    const lastRun = item.last_run_time ? new Date(item.last_run_time) : null;

                    // ✅ Format start and last run times in LOCAL time (user timezone)
                    const startFormatted =
                      start && !isNaN(start.getTime())
                        ? start.toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                            hour12: true,
                          })
                        : "—";
                    
                    const lastRunFormatted =
                      lastRun && !isNaN(lastRun.getTime())
                        ? lastRun.toLocaleString([], {
                            year: "numeric",
                            month: "short",
                            day: "2-digit",
                            hour: "2-digit",
                            minute: "2-digit",
                            hour12: true,
                          })
                        : "—";

                    const isEditing = editRowId === item.id;

                    return (
                      <tr key={item.id}>
                        {/* ✅ START TIME */}
                        <td className="px-6 py-3">
                          {isEditing ? (
                            <TextField
                              type="time"
                              size="small"
                              // Convert stored UTC -> Local time for the input field
                              value={
                                item.start_time
                                  ? new Date(item.start_time).toLocaleTimeString("en-GB", {
                                      hour: "2-digit",
                                      minute: "2-digit",
                                      hour12: false,
                                    })

                                  : ""
                              }
                              onChange={(e) => {
                                const updated = schedules.map((s) =>
                                  s.id === item.id
                                    ? {
                                        ...s,
                                        // Combine today's date with selected time and convert back to UTC ISO
                                        start_time: new Date(
                                          new Date().toISOString().split("T")[0] +
                                            "T" +
                                            e.target.value
                                        ).toISOString(),
                                      }
                                    : s
                                );
                                setSchedules(updated);
                              }}
                            />
                          ) : (
                            startFormatted // 👈 show local formatted time like "08:10 AM"
                          )}
                        </td>
                        {/* ✅ END TIME */}
                        <td className="px-6 py-3">
                          {isEditing ? (
                            <TextField
                              type="time"
                              size="small"
                              value={
                                item.end_time
                                  ? new Date(item.end_time).toLocaleTimeString("en-GB", {
                                      hour: "2-digit",
                                      minute: "2-digit",
                                      hour12: false,
                                    })
                                  : ""
                              }
                              onChange={(e) => {
                              const updated = schedules.map((s) => {
                                if (s.id !== item.id) return s;

                                const existingStart = new Date(s.start_time);
                                const [hours, minutes] = e.target.value.split(":").map(Number);

                                // ✅ Keep the same date as start_time
                                const updatedEnd = new Date(existingStart);
                                updatedEnd.setHours(hours, minutes, 0, 0);

                                return {
                                  ...s,
                                  end_time: updatedEnd.toISOString(),
                                };
                              });

                              setSchedules(updated);
                            }}

                            />
                          ) : (
                            item.end_time
                              ? new Date(item.end_time).toLocaleTimeString([], {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                  hour12: true,
                                })
                              : "—"
                          )}
                        </td>
  
                        {/* ✅ DURATION */}
                        <td className="px-6 py-3">
                          {item.duration}
                        </td>

                        {/* ✅ STATUS TOGGLE */}
                        <td className="px-6 py-3">
                          <Button
                            size="small"
                            variant="contained"
                            disabled={togglingRow === item.id}
                            onClick={() => handleToggleStatus(item)}
                            sx={{
                              backgroundColor:
                                item.status === "Active" ? "#16A34A" : "#6B7280",
                              "&:hover": {
                                backgroundColor:
                                  item.status === "Active" ? "#15803D" : "#4B5563",
                              },
                            }}
                          >
                            {togglingRow === item.id
                              ? "..."
                              : item.status === "Active"
                              ? "Active"
                              : "Inactive"}
                          </Button>
                        </td>

                        {/* ✅ LAST RUN TIME (LOCAL) */}
                        <td className="px-6 py-3 text-gray-400">{lastRunFormatted}</td>

                        {/* ✅ ACTIONS */}
                        <td className="px-6 py-3">
                          {isEditing ? (
                            <Stack direction="row" spacing={1} alignItems="stretch">
                              <Button
                                size="small"
                                variant="contained"
                                disabled={savingRow === item.id}
                                sx={{
                                  backgroundColor: "#3B82F6",
                                  color: "white",
                                  "&:hover": { backgroundColor: "#2563EB" },
                                }}
                                onClick={() => handleSaveSchedule(item)}
                              >
                                {savingRow === item.id ? "Saving..." : "Save"}
                              </Button>
                              <Button
                                size="small"
                                variant="outlined"
                                color="inherit"
                                onClick={() => setEditRowId(null)}
                              >
                                Cancel
                              </Button>
                            </Stack>
                          ) : (
                            <Stack direction="row" spacing={1} alignItems="stretch">
                              <Button
                                size="small"
                                variant="outlined"
                                sx={{
                                  color: "#3B82F6",
                                  borderColor: "#3B82F6",
                                  "&:hover": {
                                    borderColor: "#2563EB",
                                    backgroundColor: "#DBEAFE",
                                  },
                                }}
                                onClick={() => setEditRowId(item.id)}
                              >
                                Edit
                              </Button>
                              <Button
                                size="small"
                                variant="outlined"
                                color="error"
                                disabled={deletingRow === item.id}
                                onClick={() => handleDeleteSchedule(item)}
                              >
                                {deletingRow === item.id ? "Deleting..." : "Delete"}
                              </Button>
                            </Stack>
                          )}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-6 py-3 text-center text-gray-500 italic"
                    >
                      No schedules found.
                    </td>
                  </tr>
                )}

              </tbody>



          </table>
        )}
      </div>
    </div>

    </div>
  );
};

export default FabricCapacityManager;
