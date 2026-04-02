import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Stack,
  Divider,
  Chip,
} from "@mui/material";

interface Props {
  open: boolean;
  onClose: () => void;
  shareUrl: string;
  onSend: (emails: string[], message: string) => Promise<void>;
}

const ReportShareDialog: React.FC<Props> = ({ open, onClose, shareUrl, onSend }) => {
  const [emailInput, setEmailInput] = useState("");
  const [emails, setEmails] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!open) {
      setEmailInput("");
      setEmails([]);
      setMessage("");
      setSending(false);
    }
  }, [open]);

  const isValidEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handleAddEmail = () => {
    const email = emailInput.trim();
    if (!email) return;

    if (!isValidEmail(email)) return alert("Invalid email format");
    if (emails.includes(email)) return alert("Email already added");

    setEmails([...emails, email]);
    setEmailInput("");
  };

  const handleRemoveEmail = (email: string) => {
    setEmails(emails.filter((e) => e !== email));
  };

  const handleSend = async () => {
    if (emails.length === 0) return alert("Please add at least one email.");
    setSending(true);
    await onSend(emails, message);
    setSending(false);
    onClose();
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    alert("Link copied!");
  };

  return (
    <Dialog
    open={open}
    onClose={onClose}
    fullWidth
    maxWidth="sm"
    slotProps={{
      backdrop: {
        sx: { zIndex: 20000 },   // ensure backdrop is above header
      },
      paper: {
        sx: { zIndex: 21000 },   // dialog itself above everything
      }
    }}
  >
      <DialogTitle>Share Report</DialogTitle>

      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          {/* Email Input */}
          <TextField
            label="Add Recipient Email"
            value={emailInput}
            onChange={(e) => setEmailInput(e.target.value)}
            fullWidth
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleAddEmail();
              }
            }}
          />

          {/* Show added emails */}
          <Stack direction="row" spacing={1} flexWrap="wrap">
            {emails.map((email) => (
              <Chip
                key={email}
                label={email}
                color="primary"
                onDelete={() => handleRemoveEmail(email)}
              />
            ))}
          </Stack>

          {/* Message */}
          <TextField
            label="Message (optional)"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            fullWidth
            multiline
            rows={3}
          />

          <Divider />

          <Button variant="outlined" onClick={handleCopyLink}>
            Copy Link
          </Button>
        </Stack>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" onClick={handleSend} disabled={sending}>
          {sending ? "Sending..." : "Send"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ReportShareDialog;
