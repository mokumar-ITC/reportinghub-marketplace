import {
  Drawer,
  Stack,
  TextField,
  Typography,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Switch,
  IconButton,
  CircularProgress,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { useEffect, useState } from "react";
import { getRefreshWorkspaces } from "@/services/AdminService";
import Http from "../services/HttpService"; 
import { mapToFabricCapacity } from "@/pages/FabricCapacityManager";

interface TenantDrawerProps {
  open: boolean;
  onClose: () => void;
  mode: "add" | "edit";
  tenant?: any;
  isDarkMode: boolean;
}
// const DefaultResourceGroup = "rg-itc-fabric-wus";
const DefaultSubscriptionId = "054afeda-f1ba-4f7a-81bb-85da2f7a1203";
interface WorkspaceData {
  id: string;
  name: string;
  isReadOnly: boolean;
  isOnDedicatedCapacity: boolean;
  capacityId: string;
  dataflowStorageId: string | null;
  defaultDatasetStorageFormat: string;
  logAnalyticsWorkspace: string | null;
}
const languages = [
  { code: "en-US", name: "English" },
  { code: "fr-FR", name: "French" },
  { code: "de-DE", name: "German" },
  { code: "es-ES", name: "Spanish" },
  { code: "it-IT", name: "Italian" },
  { code: "ja-JP", name: "Japanese" },
];

const AuthenticationSchemes = [
  { value: "ReportingPOC", label: "ReportingPOC" },
  { value: "MicrosoftSSO", label: "Microsoft SSO" },
];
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


const TenantDrawer: React.FC<TenantDrawerProps> = ({
  open,
  onClose,
  mode,
  tenant,
  isDarkMode,
}) => {
  console.log("TenantDrawer props:", { open, mode, tenant });
  const [tenantName, setTenantName] = useState<string>(tenant?.name || "");
  const [displayName, setDisplayName] = useState<string>(tenant?.displayName || "");
  const [domainUrl, setDomainUrl] = useState<string>(tenant?.domainUrl || "");
  const [workspaces, setWorkspaces] = useState<WorkspaceData[]>([]);
  const [selectedWorkspaceId, setSelectedWorkspaceId] = useState<string>("");
  const [selectedCapacity, setSelectedCapacity] = useState<string>("");
  const [capacities, setCapacities] = useState<FabricCapacity[]>([]);
  const [loading, setLoading] = useState(false);
  const [licenseType, setLicenseType] = useState<string>(
    tenant?.licenseType || ""
  );
  const [language, setLanguage] = useState<string>(
    tenant?.language || "en-US"
  );
  const [status, setStatus] = useState<boolean>(false);
  const refreshWorkspaces = async () => {
      try {
        const res = await getRefreshWorkspaces();
        setWorkspaces(res || []);
        // setSelectedWorkspaceId(res?.[0]?.id || "");
      } catch (e) {
        console.error("getRefreshWorkspaces", e);
      }
    };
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
      // setSelectedCapacity(mapped[0] || null);
    } catch (err) {
      console.error("Error fetching capacities:", err);
    } finally {
      setLoading(false);
    }
  };
  const fetchTenantDetails = async (tenantId: Number) => {
    try {
      setLoading(true);
      
      const response = await Http.get<any>(
        `/v1/organizations/${tenantId}`
      );
      const tenantDetails = response.data;
      console.log("Fetched tenant details:", tenantDetails);
      setTenantName(tenantDetails.name);
      setDisplayName(tenantDetails.displayName);
      setDomainUrl(tenantDetails.domain);
      setLicenseType(tenantDetails.authScheme);
      setLanguage(tenantDetails.language);
      setSelectedCapacity(tenantDetails.embeddedCapacityName || null);
      setSelectedWorkspaceId(tenantDetails.workspaceId || "");
      setStatus(tenantDetails.isActive ? true : false);
      setLoading(false);
      // Process tenant details as needed
    }
    catch (err) {
      console.error("Error fetching tenant details:", err);
    }

    finally {
      setLoading(false);
    }

  };
  useEffect(() => {
    setTenantName("");
    setDisplayName("");
    setDomainUrl("");
    setLicenseType("");
    setLanguage("en-US");
    setSelectedCapacity("");
    setSelectedWorkspaceId("");
    // setStatus(false);
    console.log("TenantDrawer opened with mode:", mode, "and tenant:", tenant);
    if(open && mode === "edit" && tenant) {
      fetchTenantDetails(tenant.organizationId);
      refreshWorkspaces();
      fetchCapacities();
    }
    }, [open, mode, tenant]);
  
  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: 520,
          backgroundColor: isDarkMode ? "#111827" : "#ffffff",
          color: isDarkMode ? "#E5E7EB" : "#111827",
        },
      }}
    >
      {/* Header */}
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        p={3}
        borderBottom={`1px solid ${isDarkMode ? "#374151" : "#E5E7EB"}`}
      >
        <Typography variant="h6" fontWeight={600}>
          {mode === "add" ? "Add Tenant" : "Edit Organization"}
        </Typography>
        <IconButton onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </Stack>

      {/* Content */}
      <Stack spacing={2.5} p={3} flex={1} overflow="auto">
        <TextField
          label="Tenant Name"
          value={tenantName}
          onChange={(e) => setTenantName(e.target.value)}
          fullWidth
          required
        />

        <TextField
          label="Display Name"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          fullWidth
          required
        />

       <TextField
          label="Domain URL"
          value={domainUrl}
          onChange={(e) => setDomainUrl(e.target.value)}
          fullWidth
          required
        />

        
        <FormControl fullWidth>
          <InputLabel>Authentication Scheme</InputLabel>
          <Select
            label="Authentication Scheme"
            value={licenseType}
            onChange={(e) => setLicenseType(e.target.value)}
          >
            {AuthenticationSchemes.map((scheme) => (
              <MenuItem key={scheme.value} value={scheme.value}>
                {scheme.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>


        <FormControl fullWidth>
          <InputLabel>Language</InputLabel>
          <Select
            label="Language"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
          >
            {languages.map((lang) => (
              <MenuItem key={lang.code} value={lang.code}>
                {lang.name}
              </MenuItem>
            ))}
          </Select>
          
        </FormControl>
        

        {/* <TextField
          label="Parent Group"
          defaultValue="ReportingHubAdmin"
          fullWidth
          required
        /> */}

        {/* <TextField
          label="Google Analytics Code"
          defaultValue="UA-176138040-1"
          fullWidth
        /> */}

        {/* <TextField
          label="Administrator Group"
          defaultValue="ReportingHubAdmin"
          fullWidth
        /> */}

        <FormControl fullWidth>
          <InputLabel>Power BI Embedded Capacity</InputLabel>
          {loading ? (
            <CircularProgress size={20} />
          ) : (
            <Select
              label="Power BI Embedded Capacity"
              value={selectedCapacity || ""}
              onChange={(e) => {
                
                const capacity:any = capacities.find(c => c.name === e.target.value);
                setSelectedCapacity(capacity?.name || null);
              }}
            >
              {capacities.map((capacity) => (
                <MenuItem
                  key={capacity.name}
                  value={capacity.name}
                >
                  {capacity.name}
                </MenuItem>
              ))}
                  
            </Select>
          )}
        </FormControl>

        <FormControl fullWidth>
          <InputLabel>Power BI Workspaces</InputLabel>
          <Select
              label="Power BI Workspaces"
              value={selectedWorkspaceId}
              onChange={(e) => {
                setSelectedWorkspaceId(e.target.value);
              }}
            >
              {workspaces.map((workspace) => (
                <MenuItem
                  key={workspace.id}
                  value={workspace.id}
                >
                  {workspace.name}
                </MenuItem>
              ))}
                  
            </Select>
        </FormControl>

        {/* <TextField
          label="Power BI Workspaces"
          placeholder="Select multiple workspaces"
          fullWidth
        /> */}

        {/* Toggles */}
        <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Typography>Status</Typography>
            <Switch
              checked={status}
              onChange={(e) => setStatus(e.target.checked)}
            />
        </Stack>
      </Stack>
      
      {/* Footer */}
      <Stack
        direction="row"
        spacing={2}
        p={3}
        borderTop={`1px solid ${isDarkMode ? "#374151" : "#E5E7EB"}`}
        justifyContent="flex-end"
      >
        <Button onClick={onClose}>Cancel</Button>
        <Button
          variant="contained"
          onClick={async () => {
            
            const payload = {
              name: tenantName,
              displayName,
              domainUrl,
              authenticationScheme: licenseType,
              language: language,
              isActive: status,
              powerBI: {
                capacityId: selectedCapacity,
                workspaceId: selectedWorkspaceId
              }
            };
            if(mode === "add") {
              await Http.post(`/v1/organizations/create`, payload);
              onClose();
              return;
            }
            else{
              await Http.post(`/v1/organizations/create/${tenant.organizationId}`, payload);
            }
            onClose();
          }}
        >
          Save
        </Button>

      </Stack>
    </Drawer>
  );
};

export default TenantDrawer;
