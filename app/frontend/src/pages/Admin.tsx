import ManageNavigation from "./ManageNavigation";
import { ArrowBack, Help, Info } from "@mui/icons-material";
import { Box, Typography, Button, IconButton, Container } from "@mui/material";
import { useNavigate } from "react-router-dom";

interface AdminProps {
  isDarkMode: boolean;
}

const Admin = ({ isDarkMode }: AdminProps) => {
  const navigate = useNavigate(); // <-- add this

  return (
    <Container maxWidth={false} sx={{ bgcolor: "#f5f5f5", minHeight: "100vh", p: 0 }}>
      {/* Header */}
      <Box sx={{ bgcolor: "white", p: 2, borderBottom: "1px solid #e0e0e0" }}>
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <IconButton onClick={() => navigate("/")}>   {/* ← Go Home */}
              <ArrowBack />
            </IconButton>

            <Box>
              <Typography variant="h5" sx={{ fontWeight: 500, color: "#333" }}>
                Manage Navigation
              </Typography>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1, mt: 0.5 }}>
                <Typography variant="body2" color="text.secondary">
                  Create and manage side navigation options
                </Typography>
                <Info sx={{ fontSize: 16, color: "#2196f3" }} />
              </Box>
            </Box>
          </Box>

          <Button variant="outlined" startIcon={<Help />} sx={{ textTransform: "none" }}>
            Get Help
          </Button>
        </Box>
      </Box>

      <ManageNavigation isDarkMode={isDarkMode} />
    </Container>
  );
};

export default Admin;
