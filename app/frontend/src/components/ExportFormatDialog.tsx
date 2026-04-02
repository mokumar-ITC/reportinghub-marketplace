import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button
} from "@mui/material";

interface ExportFormatDialogProps {
  open: boolean;
  onClose: () => void;
  onSelect: (format: number) => void;
}

export default function ExportFormatDialog({
  open,
  onClose,
  onSelect
}: ExportFormatDialogProps) {
  return (
    <Dialog open={open} onClose={onClose}>
      <DialogTitle>Select Export Format</DialogTitle>
      <DialogContent>
        Choose the file format for export.
      </DialogContent>

      <DialogActions>
        <Button onClick={() => onSelect(1)} variant="contained">
          PDF
        </Button>
        <Button disabled onClick={() => onSelect(2)} variant="outlined">
          PNG
        </Button>
      </DialogActions>
    </Dialog>
  );
}
