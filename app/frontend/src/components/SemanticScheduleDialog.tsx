import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Stack,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
} from "@mui/material";
import Http from "../services/HttpService";
import { logAction } from "@/services/UserTracking";

interface Props {
  open: boolean;
  onClose: () => void;
  workspaceId: string;
  datasetId: string;
  action: "create" | "edit";
  id?: number;
  userId: string;
  OrganizationId: string;
}

const timezones = [
  "(UTC+05:30) Chennai, Kolkata, Mumbai",
  "UTC",
  "UTC+01:00",
  "UTC+08:00",
  "UTC-05:00",
];

const repeatTypes = ["Daily", "Weekly", "Monthly"];

const SemanticScheduleDialog: React.FC<Props> = ({
  open,
  onClose,
  workspaceId,
  datasetId,
  action,
  id,
  userId,
  OrganizationId,
}) => {
  const [workspaceIdState, setWorkspaceId] = useState(workspaceId);
  const [datasetIdState, setDatasetId] = useState(datasetId);
  const [schedulerName, setSchedulerName] = useState("");
  const [description, setDescription] = useState("");

  const [isIncrementalRefresh, setIsIncrementalRefresh] = useState(false);
  const [refreshTables, setRefreshTables] = useState("");

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [repeatType, setRepeatType] = useState("Daily");

  const [hour, setHour] = useState("8");
  const [minute, setMinute] = useState("00");
  const [ampm, setAmpm] = useState("AM");
  const [timezone, setTimezone] = useState(timezones[0]);

  const [loading, setLoading] = useState(false);

  // ---------------------------------
  // LOAD DATA ON EDIT
  // ---------------------------------
  useEffect(() => {
    if (!open) return;

    if (action === "create") {
      resetForm();
    }

    if (action === "edit" && id) {
      fetchSchedulerById();
    }
  }, [open]);

  const fetchSchedulerById = async () => {
    try {
      
      setLoading(true);
      const resp: any = await Http.get(`/v1/semantic-schedulers/${id}`);
      const res = resp.data;
      setWorkspaceId(res.workspaceId);
      setDatasetId(res.datasetId);
      setSchedulerName(res.schedulerName);
      setDescription(res.description || "");
      setIsIncrementalRefresh(res.isIncrementalRefresh);
      setRefreshTables(res.refreshTables || "");
      setStartDate(res.scheduleStartDate.split("T")[0]);
      setEndDate(res.scheduleEndDate ? res.scheduleEndDate.split("T")[0] : "");
      setRepeatType(res.repeatType);
      setHour(res.scheduleHour.toString());
      setMinute(res.scheduleMinute.toString().padStart(2, "0"));
      setAmpm(res.scheduleAMPM);
      setTimezone(res.timeZone);
    } finally {
      setLoading(false);
    }
  };

  // ---------------------------------
  // RESET
  // ---------------------------------
  const resetForm = () => {
    setSchedulerName("");
    setDescription("");
    setIsIncrementalRefresh(false);
    setRefreshTables("");
    setStartDate("");
    setEndDate("");
    setRepeatType("Daily");
    setHour("8");
    setMinute("00");
    setAmpm("AM");
    setTimezone(timezones[0]);
  };

  // ---------------------------------
  // SUBMIT
  // ---------------------------------
  const handleSubmit = async () => {
    ;
    try {
      logAction(
        "Semantic Scheduler Create",
        workspaceId,
        datasetId,
        userId,
        OrganizationId
      );
      if(datasetIdState === null || datasetIdState === ""){
        alert("Dataset ID is missing. Cannot create scheduler for this report.");
        return;
      }
      if(workspaceIdState === null || workspaceIdState === ""){
        alert("Workspace ID is missing. Cannot create scheduler.");
        return;
      }

      const payload = {
        workspaceId: workspaceIdState,
        datasetId: datasetIdState,

        schedulerName,
        description,

        isIncrementalRefresh,
        refreshTables: refreshTables || null,

        scheduleStartDate: new Date(startDate).toISOString(),
        scheduleEndDate: endDate ? new Date(endDate).toISOString() : null,

        repeatType,
        scheduleHour: Number(hour),
        scheduleMinute: Number(minute),
        scheduleAMPM: ampm,
        timeZone: timezone,
      };

      setLoading(true);

      if (action === "edit" && id) {
        logAction(
        "Semantic Scheduler Edit",
        workspaceId,
        datasetId,
        userId,
        OrganizationId
      );
        await Http.put(`/v1/semantic-schedulers/${id}/${userId}`, payload);
        alert("Semantic Scheduler updated successfully!");
      } else {
        await Http.post(`/v1/semantic-schedulers/${userId}`, payload);
        alert("Semantic Scheduler created successfully!");
      }

      resetForm();
      onClose();
    } catch (err) {
      console.error("❌ Error saving semantic scheduler:", err);
      alert("Failed to save semantic scheduler");
    } finally {
      setLoading(false);
    }
  };

  // ---------------------------------
  // UI
  // ---------------------------------
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        {action === "edit" ? "Edit Semantic Scheduler" : "Create Semantic Scheduler"}
      </DialogTitle>

      <DialogContent>
        <Stack spacing={2} sx={{ mt: 2 }}>
          <TextField
            label="Scheduler Name"
            value={schedulerName}
            onChange={(e) => setSchedulerName(e.target.value)}
            fullWidth
          />

          <TextField
            label="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            fullWidth
          />

          {/* <FormControlLabel
            control={
              <Switch
                checked={isIncrementalRefresh}
                onChange={(e) => setIsIncrementalRefresh(e.target.checked)}
              />
            }
            label="Incremental Refresh"
          />

          {isIncrementalRefresh && (
            <TextField
              label="Refresh Tables (comma separated)"
              value={refreshTables}
              onChange={(e) => setRefreshTables(e.target.value)}
              fullWidth
            />
          )} */}

          <TextField
            type="date"
            label="Start Date"
            InputLabelProps={{ shrink: true }}
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />

          <TextField
            type="date"
            label="End Date"
            InputLabelProps={{ shrink: true }}
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />

          <FormControl fullWidth>
            <InputLabel>Repeat</InputLabel>
            <Select
              value={repeatType}
              label="Repeat"
              onChange={(e) => setRepeatType(e.target.value)}
            >
              {repeatTypes.map((r) => (
                <MenuItem key={r} value={r}>
                  {r}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <Stack direction="row" spacing={2}>
            <TextField select label="Hour" value={hour} onChange={(e) => setHour(e.target.value)}>
              {[...Array(12)].map((_, i) => (
                <MenuItem key={i + 1} value={i + 1}>{i + 1}</MenuItem>
              ))}
            </TextField>

            <TextField select label="Minute" value={minute} onChange={(e) => setMinute(e.target.value)}>
              {["00", "15", "30", "45"].map((m) => (
                <MenuItem key={m} value={m}>{m}</MenuItem>
              ))}
            </TextField>

            <TextField select label="AM/PM" value={ampm} onChange={(e) => setAmpm(e.target.value)}>
              <MenuItem value="AM">AM</MenuItem>
              <MenuItem value="PM">PM</MenuItem>
            </TextField>
          </Stack>

          <FormControl fullWidth>
            <InputLabel>Time Zone</InputLabel>
            <Select
              value={timezone}
              label="Time Zone"
              onChange={(e) => setTimezone(e.target.value)}
            >
              {timezones.map((tz) => (
                <MenuItem key={tz} value={tz}>{tz}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Stack>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" onClick={handleSubmit} disabled={loading}>
          Save
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default SemanticScheduleDialog;
