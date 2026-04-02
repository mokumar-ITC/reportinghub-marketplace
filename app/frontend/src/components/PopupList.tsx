import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  CircularProgress,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Typography,
  Paper,
} from "@mui/material";

interface PopupProps {
  open: boolean;
  onClose: () => void;
  title: string;
  data: any[];   // expects an array of JSON logs
  loading?: boolean;
}

const PopupList: React.FC<PopupProps> = ({ open, onClose, title, data, loading }) => {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="lg">
      <DialogTitle>{title}</DialogTitle>
      <DialogContent dividers>
        {loading ? (
          <div style={{ display: "flex", justifyContent: "center", padding: 20 }}>
            <CircularProgress />
          </div>
        ) : (
          <>
            {data.map((log: any, index: number) => (
              <div key={index} style={{ marginBottom: 40 }}>
                {/* Parent Info */}
                <Paper style={{ padding: 16, marginBottom: 10 }}>
                  <Typography variant="subtitle1">
                    <strong>Status:</strong> {log.status}
                  </Typography>
                  <Typography variant="subtitle1">
                    <strong>Request ID:</strong> {log.requestId}
                  </Typography>
                  <Typography variant="subtitle2">
                    <strong>Duration:</strong> {log.startTime} → {log.endTime}
                  </Typography>
                </Paper>

                {/* Attempts Table */}
                <TableContainer component={Paper}>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell><strong>Attempt ID</strong></TableCell>
                        <TableCell><strong>Start Time</strong></TableCell>
                        <TableCell><strong>End Time</strong></TableCell>
                        <TableCell><strong>Service Exception</strong></TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {log.refreshAttempts?.map((attempt: any, idx: number) => (
                        <TableRow key={idx}>
                          <TableCell>{attempt.attemptId}</TableCell>
                          <TableCell>{attempt.startTime}</TableCell>
                          <TableCell>{attempt.endTime}</TableCell>
                          <TableCell>{attempt.serviceExceptionJson ?? "None"}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </div>
            ))}
          </>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} variant="contained" color="primary">
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default PopupList;
