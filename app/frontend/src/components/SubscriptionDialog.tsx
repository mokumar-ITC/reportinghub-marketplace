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
  Chip
} from "@mui/material";
import Http from "../services/HttpService";
import { logAction } from "@/services/UserTracking";

interface Props {
  open: boolean;
  onClose: () => void;
  workspaceId: string;
  reportId: string;
  updatedBy?: string;
  action: "create" | "edit";
  id?: any;
  shareLink?: string;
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

const SubscriptionDialog: React.FC<Props> = ({
  open,
  onClose,
  workspaceId,
  reportId,
  updatedBy,
  action,
  id,
  shareLink,
  userId,
  OrganizationId
}) => {
  const [workspaceIdState, setWorkspaceId] = useState(workspaceId);
  const [reportIdState, setReportId] = useState(reportId);
  const [subscriptionName, setSubscriptionName] = useState("");
  const [recipients, setRecipients] = useState<string[]>([]);
  const [emailInput, setEmailInput] = useState("");
  const [attachFullReport, setAttachFullReport] = useState("None");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [repeatType, setRepeatType] = useState("Daily");

  const [hour, setHour] = useState("8");
  const [minute, setMinute] = useState("00");
  const [ampm, setAmpm] = useState("AM");
  const [loading, setLoading] = useState(false);

  const [timezone, setTimezone] = useState(timezones[0]);
  console.log(updatedBy)
  useEffect(() => {
    
    console.log("Dialog action:", loading);
    if (action=="create" && open) {
      resetForm();
    }
    else if (action=="edit" && open) {
      // Load existing subscription data here and populate form
      // For example:
      //get the subcription details by Id

      fetchSubscriptionsById();
      console.log("workspaceId:", workspaceId, "reportId:", reportId, "id:", id);
    }
  }, [open]);

  const fetchSubscriptionsById = async () => {
    
    try {
      setLoading(true);
      const resp:any = await Http.get(
        `/v1/subscriptions/${id}`
      );
      const res = resp.data;
      // Populate form fields with fetched data
      setWorkspaceId(res.workspaceId);
      setReportId(res.reportId);
      setSubscriptionName(res.subscriptionName);
      setRecipients(res.recipients);
      setAttachFullReport(res.attachFullReport ? "PDF" : "None");
      setStartDate(res.scheduleStartDate.split("T")[0]);
      setEndDate(res.scheduleEndDate ? res.scheduleEndDate.split("T")[0] : "");
      setRepeatType(res.repeatType);
      setHour(res.scheduleHour.toString());
      setMinute(res.scheduleMinute.toString().padStart(2, '0'));
      setAmpm(res.scheduleAMPM);
      setTimezone(res.timeZone);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setSubscriptionName("");
    setRecipients([]);
    setEmailInput("");
    setAttachFullReport("None");
    setStartDate("");
    setEndDate("");
    setRepeatType("Daily");
    setHour("8");
    setMinute("00");
    setAmpm("AM");
    setTimezone(timezones[0]);
  };

  const handleAddEmail = () => {
    if (!emailInput) return;
    setRecipients([...recipients, emailInput.trim()]);
    setEmailInput("");
  };

  const handleRemoveEmail = (email: string) => {
    setRecipients(recipients.filter((e) => e !== email));
  };

  const handleSubmit = async () => {
    try {
      logAction("Report Subcription", workspaceId, reportId, userId, OrganizationId); 
      const payload = {
        id: null, // backend will generate Guid

        workspaceId: workspaceIdState,                 // must be Guid string
        reportId: reportIdState,                       // must be Guid string

        subscriptionName: subscriptionName,
        recipients: recipients,                   // List<string>

        attachFullReport: attachFullReport !== "None",

        scheduleStartDate: new Date(startDate).toISOString(),
        scheduleEndDate: endDate ? new Date(endDate).toISOString() : null,

        repeatType: repeatType,                   // "Daily" | "Weekly" | "Monthly"

        scheduleHour: Number(hour),
        scheduleMinute: Number(minute),
        scheduleAMPM: ampm,                       // "AM" or "PM"

        timeZone: timezone,                       // string

        isActive: true,
        createdDate: new Date().toISOString(),    // optional – backend can handle
        CreatedBy: userId.toString(),
        updatedDate: new Date().toISOString(), 
        shareLink: shareLink|| null
        };

        
        if (action === "edit") {
          setLoading(true);
          payload.id = id;
          console.log("✅ Subscription Updated:", payload);
          await Http.put(`/v1/subscriptions/${id}`, payload);
          setLoading(false);
          alert("Subscription Updated successfully!");
        }
        else{
          setLoading(true);
          console.log("✅ Subscription created/updated:", payload);
          await Http.post("/v1/subscriptions", payload);
          setLoading(false);
          alert("Subscription created successfully!");
        }
        
        
      resetForm();
      onClose();
    } catch (err) {
      console.error("❌ Error creating subscription:", err);
      alert("Failed to create subscription");
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Create Power BI Subscription</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 2 }}>
          {/* Subscription Name */}
          <TextField
            label="Subscription Name"
            value={subscriptionName}
            onChange={(e) => setSubscriptionName(e.target.value)}
            fullWidth
          />

          {/* Recipients */}
          <TextField
            label="Add Recipient Email"
            value={emailInput}
            onChange={(e) => setEmailInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleAddEmail();
              }
            }}
          />
          <Stack direction="row" spacing={1} flexWrap="wrap">
            {recipients.map((email) => (
              <Chip
                key={email}
                label={email}
                color="primary"
                onDelete={() => handleRemoveEmail(email)}
              />
            ))}
          </Stack>

          {/* Attach Report */}
          <FormControl fullWidth>
            <InputLabel>Attach Full Report</InputLabel>
            <Select
              value={attachFullReport}
              label="Attach Full Report"
              onChange={(e) => setAttachFullReport(e.target.value)}
            >
              <MenuItem value="None">None</MenuItem>
              <MenuItem value="PDF">PDF</MenuItem>
            </Select>
          </FormControl>

          {/* Dates */}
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

          {/* Repeat */}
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

          {/* Time */}
          <Stack direction="row" spacing={2}>
            <TextField
              label="Hour"
              select
              value={hour}
              onChange={(e) => setHour(e.target.value)}
              sx={{ width: "100px" }}
            >
              {[...Array(12)].map((_, i) => (
                <MenuItem key={i + 1} value={i + 1}>
                  {i + 1}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              label="Minute"
              select
              value={minute}
              onChange={(e) => setMinute(e.target.value)}
              sx={{ width: "100px" }}
            >
              {["00", "15", "30", "45"].map((m) => (
                <MenuItem key={m} value={m}>
                  {m}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              label="AM/PM"
              select
              value={ampm}
              onChange={(e) => setAmpm(e.target.value)}
              sx={{ width: "100px" }}
            >
              <MenuItem value="AM">AM</MenuItem>
              <MenuItem value="PM">PM</MenuItem>
            </TextField>
          </Stack>

          {/* Timezone */}
          <FormControl fullWidth>
            <InputLabel>Time Zone</InputLabel>
            <Select
              value={timezone}
              label="Time Zone"
              onChange={(e) => setTimezone(e.target.value)}
            >
              {timezones.map((tz) => (
                <MenuItem key={tz} value={tz}>
                  {tz}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Stack>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" onClick={handleSubmit}>
          Save
        </Button>
        {/* {loading ? <CircularProgress size={22} color="inherit" /> : "Refresh"} */}
      </DialogActions>
    </Dialog>
  );
};

export default SubscriptionDialog;
