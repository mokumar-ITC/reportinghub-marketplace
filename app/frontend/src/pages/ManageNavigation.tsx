import { useEffect, useState, useMemo } from "react";
import {
  DndContext,
  closestCenter,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import {
  Box,
  Typography,
  Button,
  IconButton,
  Paper,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Checkbox,
  FormControlLabel,
  TextField,
  OutlinedInput,
  ListSubheader,
  Collapse,
  Backdrop,
  CircularProgress,
} from "@mui/material";
import { Add, ExpandMore, ChevronRight, Delete } from "@mui/icons-material";
import {
  deleteReportInfoByNav,
  getGroupDetails,
  getNavigationDetialsAsync,
  getRefreshWorkspacesByOrg,
  getReportListAsync,
  getReportPagesListAsync,
  SaveNavigationDetialsAsync,
  SaveNavigationOrderAsync,
  // other services kept the same
} from "@/services/AdminService";
import type { INanavigationItems, IReport, IReportPages, IWorkspace } from "@/type/admin";
import SearchableSelect from "@/components/SearchableSelect";
import { resolveIcon } from "../components/utils";
import { waitForStoredUser } from "@/lib/utils";
import Http from '../services/HttpService'; // Adjust the import path as necessary
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

function SortableNavItem({ item, children, sortMode }: any) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: item.id, disabled: !sortMode });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...(sortMode ? attributes : {})}
      {...(sortMode ? listeners : {})}
    >
      {children}
    </div>
  );
}


interface ManageNavigationProps {
  isDarkMode: boolean;
}

export default function ManageNavigation({ isDarkMode }: ManageNavigationProps) {
  const [sortMode, setSortMode] = useState(false);

  // ---------------- THEME CLASSES (match MainContent) ----------------
  const textClasses = isDarkMode ? "text-gray-200" : "text-gray-800";
  const cardClasses = isDarkMode ? "bg-gray-800 shadow-xl border border-gray-700" : "bg-white shadow-lg border border-gray-100";
  const inputClasses = isDarkMode ? "bg-gray-700 border-gray-600 text-white" : "bg-gray-50 border-gray-300 text-gray-900";
  // const panelBg = isDarkMode ? "bg-gray-900" : "bg-gray-50";
  const sectionTitle = isDarkMode ? "text-gray-200" : "text-gray-800";

  // ---------------- STATE ----------------
  const [navigationItems, setNavigationItems] = useState<INanavigationItems[]>([]);
  const [workspaces, setWorkspaces] = useState<IWorkspace[]>([]);
  const [groups, setGroups] = useState<any[]>([]);
  const [reports, setReports] = useState<IReport[]>([]);
  const [reportPages, setReportPages] = useState<IReportPages[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [expandedItems, setExpandedItems] = useState<string[]>([]);
  const [user, setUser] = useState<any>(null);
  const [roles, setRoles] = useState<any[]>([]);

const [dataModel, setDataModel] = useState(() => ({
  id: 0,
  root: "Main",
  rootId: "Main",

  // 🔹 NEW
  roleId: 0,

  selectedWorkspace: "",
  selectedReport: "",
  type: "", // Report | PaginatedReport | RLSReport

  selectedContent: true,
  selectedPage: [] as string[],

  showFilterPane: false,
  showContentPane: false,
  showTitleDescription: false,

  reportSharingAllowed: false,
  reportExportAllowed: false,

  navigationName: "Home",
  description: "",
  enableDynamicBinding: false,

  embedUrl: "",
  datasetId: "",
  showDatasetHistoryPane: false,

  group: "",
  icon: "Home",
  order: 0,
}));
useEffect(() => {
  if (!user?.organizationId) return;
  Http.get(`/v1/roles/org/${user.organizationId}`)
    .then(res => setRoles(res.data || []));
}, [user]);
  const loadUser = async () => {
          let finalUser: any = null;
          console.log(user)
          // ✔ Case 1: MSAL user available
          // if (accounts && accounts[0]) {
          //     finalUser = accounts[0];
          //     setUser(finalUser);
          // }
          // else {
              // ✔ Case 2: Wait until localStorage loads
              finalUser = await waitForStoredUser();
              setUser(finalUser);
              await loadGroups(finalUser.organizationId);
          // }
  
          console.log("Final Loaded User:", finalUser);
  
      
      };
  // ---------------- LIFECYCLE ----------------
  useEffect(() => {
    const fetchInitial = async () => {
      setLoading(true)
      await refreshWorkspaces();
      await loadNavigationTree();
      await loadUser();
      setLoading(false)
    };
    fetchInitial();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------------- API helpers ----------------
  const loadGroups = async (organizationId:any) => {
    try {
      console.log("loadGroup ",organizationId)
      const res = await getGroupDetails();
      setGroups(res || []);
    } catch (e) {
      console.error("getGroupDetails", e);
    }
  };

  const refreshWorkspaces = async () => {
    try {
      const res = await getRefreshWorkspacesByOrg(user.organizationId);
      setWorkspaces(res || []);
    } catch (e) {
      console.error("getRefreshWorkspaces", e);
    }
  };

  const loadNavigationTree = async () => {
    try {
      const apiItems = await getNavigationDetialsAsync();
      // create map and tree like original but keep defaults safe
      const map: Record<string, any> = {};
      apiItems.forEach((it: INanavigationItems) => {
        map[it.id] = {
          ...it,
          children: [],
          active: false,
          reportPageName: it.reportPageName ?? [],
          reportPageNumber: it.reportPageNumber ?? "",
        };
      });
      const tree: INanavigationItems[] = [];
      apiItems.forEach((it: any) => {
        if (it.parentItem && it.parentItem !== "main" && map[it.parentItem]) {
          map[it.parentItem].children.push(map[it.id]);
        } else {
          tree.push(map[it.id]);
        }
      });
      setNavigationItems(tree);
    } catch (e) {
      console.error("loadNavigationTree", e);
    }
  };

  const loadReportsForWorkspace = async (workspaceId: string) => {
    try {
      if (!workspaceId) {
        setReports([]);
        return;
      }
      
      const res = await getReportListAsync(workspaceId);
      setReports(res || []);
    } catch (e) {
      console.error("getReportListAsync", e);
    }
  };

  const loadReportPages = async (workspaceId: string, reportId: string) => {
    try {
      if (!workspaceId || !reportId) {
        setReportPages([]);
        return;
      }
      const res = await getReportPagesListAsync(workspaceId, reportId);
      const pages = res?.value ? res.value.slice().sort((a: any, b: any) => (a.order ?? 0) - (b.order ?? 0)) : [];
      setReportPages(pages);
    } catch (e) {
      console.error("getReportPagesListAsync", e);
    }
  };

  // ---------------- UTILITIES ----------------
  const toggleExpand = (id: string) => {
    setExpandedItems(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]));
  };

  const findAndSetActive = (items: any[], id: number) => {
    console.log("Setting active for ID:", items, id);
    const recurse = (list: any[]): any[] =>
      list.map(it => {
        const updatedChildren = it.children ? recurse(it.children) : [];
        const isActive = it.id === id || updatedChildren.some((c: any) => c.active);
        return { ...it, active: isActive, children: updatedChildren };
      });
    setNavigationItems(prev => recurse(prev));
  };

  const handleActivate = (id: number) => {
    findAndSetActive(navigationItems, id);
    // after set active, find node and patch DataModel
    const find = (items: any[]): any | null => {
      for (const it of items) {
        if (it.id === id) return it;
        if (it.children) {
          const f = find(it.children);
          if (f) return f;
        }
      }
      return null;
    };
    const node = find(navigationItems);
    if (node) GetActiveDataModel(node);
  };

  // ---------------- DATA MODEL helpers ----------------
  const GetActiveDataModel = async (item: any) => {
    const rootName = item.parentItem === "Main" ? "Main" : item.parentItem || "Main";
    const selectedWorkspace = item.workspaceId || "";
    // first set DataModel workspace so dependent reports can load
    setDataModel(prev => ({ ...prev, root: rootName, selectedWorkspace }));
    setLoading(true)
    await loadReportsForWorkspace(selectedWorkspace);
    
    // then set report and pages
    setDataModel(prev => ({
      ...prev,
      id: item.id,
      rootId: item.parentItem,
      navigationName: item.name,
      selectedReport: item.reportId || "",
      selectedContent: item.showContentPane ?? true,
      selectedPage: item.reportPageNumber ? (item.reportPageNumber + "").split(",").map((p: string) => p.trim().replace(/^'|'$/g, '')) : [],
      showFilterPane: !!item.showFilterPane,
      showContentPane: !!item.showContentPane,
      showTitleDescription: !!item.showTitleDescription,
      reportSharingAllowed: !!item.reportSharingAllowed,
      reportExportAllowed: !!item.reportExportAllowed,
      // ✅ ADD THIS
      roleId: Number(item.roleId) || 0,
      description: item.description || "",
      enableDynamicBinding: !!item.isDynamicBinding,
      embedUrl: item.embedUrl || "",
      datasetId: item.datasetId || "",
      showDatasetHistoryPane: !!item.showDatasetHistoryPane,
      group: item.group || dataModel.group,
      type: item.type || dataModel.type,
      icon: item.icon || dataModel.icon,
      order: item.order ?? dataModel.order,
    }));

    // finally load pages for report if available
    if (item.workspaceId && item.reportId) {
      await loadReportPages(item.workspaceId, item.reportId);
    }
    setLoading(false)
  };

  // ---------------- CRUD ----------------
  const SaveAndUpdateClk = async () => {
    if(dataModel.group == "" || dataModel.navigationName == "" || dataModel.roleId == 0 || dataModel.type == "" || dataModel.selectedReport == "" || dataModel.selectedWorkspace == ""){
      alert("Please select mandatory fields");
      return;
    }
    try {
      setLoading(true)
      const payload = {
      id: dataModel.id,
      name: dataModel.navigationName,
      parentItem: dataModel.rootId,
      group: dataModel.group,

      // ✅ NEW
      roleId: dataModel.roleId,
      type: dataModel.type,

      icon: dataModel.icon,
      order: dataModel.order,
      description: dataModel.description,

      workspaceId: dataModel.selectedWorkspace,
      reportId: dataModel.selectedReport,
      reportPageNumber: dataModel.selectedPage.toString(),

      embedUrl: dataModel.embedUrl,
      datasetId: dataModel.datasetId,

      showDatasetHistoryPane: dataModel.showDatasetHistoryPane,
      showFilterPane: dataModel.showFilterPane,
      showContentPane: dataModel.showContentPane,
      showTitleDescription: dataModel.showTitleDescription,

      reportSharingAllowed: dataModel.reportSharingAllowed,
      reportExportAllowed: dataModel.reportExportAllowed,
    };

      
      await SaveNavigationDetialsAsync(payload);
      // After save, refresh tree
      await loadNavigationTree();
      setLoading(false)
      alert("Navigation Saved SuccessFully");
      setTimeout(() => {
              window.location.reload();
          }, 300);
    } catch (e) {
      console.error("SaveAndUpdateClk", e);
      alert("Save failed");
    }
  };
  const handleDelete = async (e: any, id: number) => {
    
      e.stopPropagation();

    if (!window.confirm("Are you sure you want to delete this item?")) return;

    
      try {
          // Hit your API
          setLoading(true)
          await deleteReportInfoByNav(id.toString());

          // Remove item from UI
          setNavigationItems(prev => prev.filter(p => p.id !== id));
          setLoading(false)
          console.log("Deleted navigation item:", id);
          // 🔥 Reload after short delay (smooth user experience)
          setTimeout(() => {
              window.location.reload();
          }, 300);
      } catch (error: any) {
          console.error("Delete failed:", error);
          alert("Failed to delete. Please try again.");
      }
  };

  const addNewPage = () => {
    
    setDataModel({
      id: 0,
      root: "Main",
      rootId: "Main",
      selectedWorkspace: "",
      selectedReport: "",
      selectedContent: true,
      selectedPage: [],
      showFilterPane: false,
      showContentPane: false,
      showTitleDescription: false,
      reportSharingAllowed: false,
      reportExportAllowed: false,
      navigationName: "New Page",
      description: "",
      enableDynamicBinding: false,
      embedUrl: "",
      datasetId: "",
      showDatasetHistoryPane: false,
      group: "Data_Plexus_Read.Read",
      type: "",
      icon: "Home",
      order: 0,
      roleId: 0,
    });
  };

  // const addNewSubPage = (parent: any) => {
  //   setDataModel(prev => ({
  //     ...prev,
  //     id: 0,
  //     root: parent.name,
  //     rootId: parent.id,
  //     navigationName: `Sub ${parent.name}`,
  //     selectedWorkspace: "",
  //     selectedReport: "",
  //     selectedPage: [],
  //   }));
  // };

  const handleSaveOrder = async () => {
  try {
    setLoading(true);

    const payload = navigationItems.map(item => ({
      id: item.id,
      order: item.order,
    }));

    // 🔥 ONE API CALL (BEST PRACTICE)
    await SaveNavigationOrderAsync(payload);

    setSortMode(false);
    alert("Navigation order saved successfully");
  } catch (err) {
    console.error(err);
    alert("Failed to save order");
  } finally {
    setLoading(false);
  }
};


const handleWorkspaceChange = async (workspaceId: string) => {
  setDataModel(prev => ({
    ...prev,
    selectedWorkspace: workspaceId,
    selectedReport: "",
    selectedPage: [],
    type: "",
    embedUrl: "",
    datasetId: ""
  }));

  await loadReportsForWorkspace(workspaceId);
  setReportPages([]);
};


const handleReportChange = async (reportId: string) => {
  const report:any = reports.find(r => r.id === reportId);

  let reportType = "Report";

  // 🔹 Auto detect
  if (report?.reportType === "PaginatedReport") {
    reportType = "PaginatedReport";
  } else if (report?.isRlsEnabled) {
    reportType = "RLSReport";
  }

  setDataModel(prev => ({
    ...prev,
    selectedReport: reportId,
    selectedPage: [],
    type: reportType,
    embedUrl: report?.embedUrl || "",
    datasetId: report?.datasetId || ""
  }));

  await loadReportPages(dataModel.selectedWorkspace, reportId);
};


  // ---------------- RENDER NAV ITEMS ----------------
  const renderNavigationItem = (item: INanavigationItems, level = 0) => {
  const hasChildren = item.children && item.children.length > 0;
  const isExpanded = expandedItems.includes(item.id.toString());
  const Icon = resolveIcon(item.icon) || (() => <Box />);

  return (
    <Box key={item.id}>
      {/* 🔥 DRAGGABLE WRAPPER */}
      <SortableNavItem item={item} sortMode={sortMode}>

        <ListItem
          sx={{
            border: item.active
              ? "2px solid #2196f3"
              : "1px solid rgba(0,0,0,0.06)",
            borderRadius: 1,
            mb: 1,
            bgcolor: item.active
              ? isDarkMode
                ? "rgba(33,150,243,0.08)"
                : "#f3f9ff"
              : isDarkMode
              ? "#111827"
              : "#fff",
            pl: 2 + level * 2,
            cursor: sortMode ? "grab" : "pointer",
            alignItems: "center",
          }}
          onClick={() => {
            if (sortMode) return;

            if (hasChildren) {
              toggleExpand(item.id.toString());
            }
            handleActivate(item.id);
          }}
        >
          {/* ▶ Expand / Icon */}
          <ListItemIcon sx={{ minWidth: 36 }}>
            {hasChildren ? (
              isExpanded ? <ExpandMore /> : <ChevronRight />
            ) : (
              <Icon />
            )}
          </ListItemIcon>

          <ListItemText primary={item.name} />

          {/* ➕ ADD SUB PAGE
          {!sortMode && (
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                addNewSubPage(item);
              }}
            >
              <Add fontSize="small" />
            </IconButton>
          )} */}

          {/* 🗑 DELETE */}
          {!sortMode && (
            <IconButton
              size="small"
              onClick={(e) => handleDelete(e, item.id)}
            >
              <Delete fontSize="small" />
            </IconButton>
          )}
        </ListItem>
      </SortableNavItem>

      {/* 🌳 CHILDREN */}
      {hasChildren && (
        <Collapse in={isExpanded} timeout="auto" unmountOnExit>
          <List disablePadding>
            {item.children!.map(child =>
              renderNavigationItem(child, level + 1)
            )}
          </List>
        </Collapse>
      )}
    </Box>
  );
};


  // ---------------- MEMOIZED OPTIONS FOR SELECTS ----------------
  const workspaceOptions = useMemo(() => (workspaces || []).map(w => ({ id: w.id, name: w.name })), [workspaces]);
  const reportOptions = useMemo(() => (reports || []).map(r => ({ id: r.id, name: r.name })), [reports]);
  const groupOptions = useMemo(() => (groups || []), [groups]);
  
  // ---------------- LAYOUT ----------------
  return (
    <main className={`min-h-screen p-6 md:p-8 ${isDarkMode ? 'bg-gray-900' : 'bg-gray-100'}`}>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Panel */}
        <aside className="lg:col-span-4">
          <div className={`p-4 rounded-xl ${cardClasses}`}>
            <div className="flex items-center justify-between mb-3">
              <Typography className={`font-semibold ${sectionTitle}`}>
                Menu Structure
              </Typography>

              <div className="flex items-center gap-2">
                {!sortMode && (
                  <Button
                    variant="contained"
                    size="small"
                    startIcon={<Add />}
                    sx={{ textTransform: "none" }}
                    onClick={addNewPage}
                  >
                    Add New
                  </Button>
                )}

                <Button
                  variant={sortMode ? "contained" : "text"}
                  size="small"
                  sx={{ textTransform: "none" }}
                  onClick={() => {
                    if (sortMode) {
                      handleSaveOrder();
                    } else {
                      setSortMode(true);
                    }
                  }}
                >
                  {sortMode ? "Save Order" : "Change Sort Order"}
                </Button>

                {sortMode && (
                  <Button
                    variant="outlined"
                    size="small"
                    sx={{ textTransform: "none" }}
                    onClick={() => {
                      setSortMode(false);
                    }}
                  >
                    Cancel
                  </Button>
                )}
              </div>
            </div>



            {/* <Button variant="text" sx={{ textTransform: 'none', color: '#2196f3', mb: 2, p: 0 }} onClick={refreshWorkspaces}>Change Sort Order</Button> */}

            <Paper elevation={0} className={`p-2 rounded ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
              <DndContext
                collisionDetection={closestCenter}
                onDragEnd={(event) => {
                  if (!sortMode) return;

                  const { active, over } = event;
                  if (!over || active.id === over.id) return;

                  setNavigationItems((items) => {
                    const oldIndex = items.findIndex(i => i.id === active.id);
                    const newIndex = items.findIndex(i => i.id === over.id);

                    const reordered = arrayMove(items, oldIndex, newIndex);

                    // Update order locally
                    return reordered.map((item, idx) => ({
                      ...item,
                      order: idx + 1,
                    }));
                  });
                }}
              >
                <SortableContext
                  items={navigationItems.map(i => i.id)}
                  strategy={verticalListSortingStrategy}
                >
                  <List>
                    {navigationItems.length === 0 && (
                      <Typography className={`${textClasses} p-2`}>
                        No navigation items
                      </Typography>
                    )}

                    {navigationItems.map(item =>
                      renderNavigationItem(item)
                    )}
                  </List>
                </SortableContext>
              </DndContext>
            </Paper>

          </div>
        </aside>

        {/* Right Panel */}
        <section className="lg:col-span-8">
          <div className={`p-4 rounded-xl ${cardClasses}`}>
            <div className="flex items-start justify-between mb-4">
              <div>
                <Typography variant="h6" className={`font-semibold ${sectionTitle}`}>Edit Navigation Option</Typography>
                <Typography variant="body2" className={isDarkMode ? 'text-gray-400' : 'text-gray-600'}>Edit the details for your navigation option</Typography>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <Button variant="outlined" onClick={refreshWorkspaces}>
                  Refresh
                </Button>

                <Button variant="outlined">
                  Cancel
                </Button>

                <Button variant="contained" onClick={SaveAndUpdateClk}>
                  Save
                </Button>
              </div>

            </div>

            <div className="mb-4">
              <Typography className={`font-medium ${sectionTitle}`}>Parent Item : {dataModel.root}</Typography>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <TextField 
              label="Name" 
              fullWidth size="small" 
              value={dataModel.navigationName} 
              InputProps={{ className: inputClasses }}
              InputLabelProps={{ style: { color: isDarkMode ? "#e5e7eb" : "#374151" } }}
                onChange={(e) => setDataModel(prev => ({ ...prev, navigationName: e.target.value }))} />
              
              <FormControl fullWidth size="small">
                <InputLabel
                  sx={{
                    color: isDarkMode ? "#e5e7eb" : "#374151",
                    "&.Mui-focused": {
                      color: isDarkMode ? "#e5e7eb" : "#374151",
                    },
                  }}
                >
                  Group
                </InputLabel>

                <Select
                  value={dataModel.group}
                  label="Group"
                  onChange={(e) =>
                    setDataModel((prev) => ({ ...prev, group: e.target.value }))
                  }
                  sx={{
                    color: isDarkMode ? "#e5e7eb" : "#111827",
                    backgroundColor: isDarkMode ? "#374151" : "#F3F4F6",
                    borderRadius: "8px",
                    ".MuiOutlinedInput-notchedOutline": {
                      borderColor: isDarkMode ? "#4B5563" : "#D1D5DB",
                    },
                    "&:hover .MuiOutlinedInput-notchedOutline": {
                      borderColor: isDarkMode ? "#9CA3AF" : "#4B5563",
                    },
                    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                      borderColor: "#3B82F6",
                    },
                  }}
                >
                  {groupOptions.map((g: any) => (
                    <MenuItem key={g.value || g} value={g.value || g}>
                      {g.value || g}
                    </MenuItem>
                  ))}
                  {/* {groupOptions.map((g: any) => (
                    <MenuItem key={g.id} value={g.name}>
                      {g.value || g}
                    </MenuItem>
                  ))} */}
                </Select>
              </FormControl>


              {/* <div>
                <Typography variant="body2" className="mb-2">Icon</Typography>
                <Button variant="outlined" className="!justify-start" sx={{ width: 200 }}>Choose Icon</Button>
              </div> */}

              <div>
                <Typography variant="body2" className={`mb-2 ${textClasses}`}>
                  Description
                </Typography>

                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  size="small"
                  value={dataModel.description}
                  onChange={(e) =>
                    setDataModel((prev) => ({ ...prev, description: e.target.value }))
                  }
                  InputProps={{
                    sx: {
                      backgroundColor: isDarkMode ? "#374151" : "#F3F4F6",
                      borderRadius: "8px",
                      color: isDarkMode ? "#e5e7eb" : "#111827",
                      "& fieldset": {
                        borderColor: isDarkMode ? "#4B5563" : "#D1D5DB",
                      },
                      "&:hover fieldset": {
                        borderColor: isDarkMode ? "#9CA3AF" : "#4B5563",
                      },
                      "&.Mui-focused fieldset": {
                        borderColor: "#3B82F6",
                      },
                    },
                  }}
                  InputLabelProps={{
                    sx: {
                      color: isDarkMode ? "#e5e7eb" : "#374151",
                      "&.Mui-focused": {
                        color: isDarkMode ? "#e5e7eb" : "#374151",
                      },
                    },
                  }}
                />
              </div>


              <div>
                <SearchableSelect
                  label="Power BI Workspace"
                  options={workspaceOptions}
                  value={dataModel.selectedWorkspace}
                  disabled={!dataModel.group}
                  onChange={(v: any) => handleWorkspaceChange(v)}
                />

              </div>


              <div>
                <SearchableSelect
                  label="Power BI Report"
                  options={reportOptions}
                  value={dataModel.selectedReport}
                  disabled={!dataModel.selectedWorkspace}
                  onChange={(v: any) => handleReportChange(v)}
                />


              </div>
              <div>
              <FormControl fullWidth size="small">
                <InputLabel
                  sx={{
                    color: isDarkMode ? "#e5e7eb" : "#374151",
                    "&.Mui-focused": {
                      color: isDarkMode ? "#e5e7eb" : "#374151",
                    },
                  }}
                >
                  Type
                </InputLabel>

                <Select
                  value={dataModel.type}
                  label="Type"
                  disabled={!dataModel.selectedReport}
                  onChange={(e) =>
                    setDataModel((prev) => ({
                      ...prev,
                      type: e.target.value,
                    }))
                  }
                  sx={{
                    backgroundColor: isDarkMode ? "#374151" : "#F3F4F6",
                    color: isDarkMode ? "#e5e7eb" : "#111827",
                    borderRadius: "8px",
                    ".MuiOutlinedInput-notchedOutline": {
                      borderColor: isDarkMode ? "#4B5563" : "#D1D5DB",
                    },
                    "&:hover .MuiOutlinedInput-notchedOutline": {
                      borderColor: isDarkMode ? "#9CA3AF" : "#4B5563",
                    },
                    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                      borderColor: "#3B82F6",
                    },
                  }}
                >
                  <MenuItem value="Report">Report</MenuItem>
                  <MenuItem value="PaginatedReport">Paginated Report</MenuItem>
                  <MenuItem value="RLSReport">RLS Report</MenuItem>
                </Select>
              </FormControl>
            </div>


              <div className="md:col-span-2">
                <FormControl fullWidth size="small">
                  <InputLabel
                    sx={{
                      color: isDarkMode ? "#e5e7eb" : "#374151",
                      "&.Mui-focused": {
                        color: isDarkMode ? "#e5e7eb" : "#374151",
                      },
                    }}
                  >
                    Select Report Page
                  </InputLabel>

                  <Select
                    multiple
                    disabled={!dataModel.selectedReport}
                    value={dataModel.selectedPage}
                    onChange={(e) => {
                      const value = e.target.value as string[];

                      if (value.includes("all")) {
                        setDataModel((prev) => ({
                          ...prev,
                          selectedPage:
                            prev.selectedPage.length === reportPages.length
                              ? []
                              : reportPages.map((p) => p.name),
                        }));
                      } else {
                        setDataModel((prev) => ({ ...prev, selectedPage: value }));
                      }
                    }}
                    input={<OutlinedInput label="Select Report Page" />}
                    renderValue={(selected) =>
                      reportPages
                        .filter((r) => (selected as string[]).includes(r.name))
                        .map((r) => r.displayName)
                        .join(", ")
                    }
                    sx={{
                      backgroundColor: isDarkMode ? "#374151" : "#F3F4F6",
                      color: isDarkMode ? "#e5e7eb" : "#111827",
                      borderRadius: "8px",
                      ".MuiOutlinedInput-notchedOutline": {
                        borderColor: isDarkMode ? "#4B5563" : "#D1D5DB",
                      },
                      "&:hover .MuiOutlinedInput-notchedOutline": {
                        borderColor: isDarkMode ? "#9CA3AF" : "#4B5563",
                      },
                      "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                        borderColor: "#3B82F6",
                      },
                    }}
                  >
                    <ListSubheader
                      sx={{
                        bgcolor: isDarkMode ? "#1F2937" : "#fff",
                        color: isDarkMode ? "#e5e7eb" : "#111827",
                      }}
                    >
                      <TextField
                        placeholder="Search pages..."
                        size="small"
                        autoFocus
                        fullWidth
                        value={searchText}
                        onChange={(e) => setSearchText(e.target.value)}
                        onKeyDown={(e) => e.stopPropagation()}
                        sx={{
                          input: {
                            backgroundColor: isDarkMode ? "#374151" : "#F3F4F6",
                            color: isDarkMode ? "#e5e7eb" : "#111827",
                          },
                        }}
                      />
                    </ListSubheader>

                    <MenuItem value="all">
                      <Checkbox
                        checked={dataModel.selectedPage.length === reportPages.length}
                        indeterminate={
                          dataModel.selectedPage.length > 0 &&
                          dataModel.selectedPage.length < reportPages.length
                        }
                      />
                      <ListItemText primary="All Pages" />
                    </MenuItem>

                    {reportPages
                      .filter((r) =>
                        r.displayName.toLowerCase().includes(searchText.toLowerCase())
                      )
                      .map((r) => (
                        <MenuItem key={r.name} value={r.name}>
                          <Checkbox checked={dataModel.selectedPage.includes(r.name)} />
                          <ListItemText primary={r.displayName} />
                        </MenuItem>
                      ))}
                  </Select>
                </FormControl>
              </div>

              <div className="md:col-span-2">
                <FormControl fullWidth size="small">
                <InputLabel>Role</InputLabel>
                <Select
                  value={dataModel.roleId}
                  label="Role"
                  disabled={!dataModel.selectedReport}
                  onChange={(e) =>
                    setDataModel(prev => ({
                      ...prev,
                      roleId: Number(e.target.value)
                    }))
                  }
                >
                  {roles.map(role => (
                    <MenuItem key={role.id} value={role.id}>
                      {role.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              </div>


            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
              <div>
                <Typography variant="h6" className={`mb-2 ${sectionTitle}`}>Filter and Content Pane</Typography>
                <FormControlLabel control={<Checkbox checked={dataModel.showFilterPane} onChange={(e) => setDataModel(prev => ({ ...prev, showFilterPane: e.target.checked }))} />} label="Show Filter Pane" />
                <FormControlLabel control={<Checkbox checked={dataModel.showContentPane} onChange={(e) => setDataModel(prev => ({ ...prev, showContentPane: e.target.checked }))} />} label="Show Content Pane" />
                <FormControlLabel control={<Checkbox checked={dataModel.showTitleDescription} onChange={(e) => setDataModel(prev => ({ ...prev, showTitleDescription: e.target.checked }))} />} label="Show Title and Description" />
              </div>

              <div>
                <Typography variant="h6" className={`mb-2 ${sectionTitle}`}>Report Sharing</Typography>
                <FormControlLabel control={<Checkbox checked={dataModel.reportSharingAllowed} onChange={(e) => setDataModel(prev => ({ ...prev, reportSharingAllowed: e.target.checked }))} />} label="Report Sharing Allowed" />
                <FormControlLabel control={<Checkbox checked={dataModel.reportExportAllowed} onChange={(e) => setDataModel(prev => ({ ...prev, reportExportAllowed: e.target.checked }))} />} label="Report Export Allowed" />
              </div>
            </div>

          </div>
        </section>
        <Backdrop open={loading} sx={{ color: "#fff", zIndex: 9999 }}>
            <CircularProgress color="inherit" />
        </Backdrop>
      </div>

    </main>
  );
}
