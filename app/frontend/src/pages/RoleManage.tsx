import  { useEffect, useState } from "react";
import {
    Box, Typography, TextField, Button, MenuItem, Paper, List, ListItem, ListItemText, 
} from "@mui/material";
// import Grid from '@mui/material/Grid';
// import axios from "axios";
import { getAppUser, getAppUserRoleMapping, getGroup, getRoleByGroup, saveAppUserRoleMapping, saveGroup, saveRole } from "@/services/RoleManagementService";



export default function RoleManager() {
    const [groups, setGroups] = useState<{ id: string; name: string }[]>([]);
    const [roles, setRoles] = useState<{ id: string; name: string; level: number }[]>([]);
    const [users, setUser] = useState<{ id: string; userId: string; email: string }[]>([]);
    const [mappings, setMappings] = useState<{ id: string; userId: string; roleName: string; level: string ;groupName:string}[]>([]);

    const [selectedGroupId, setSelectedGroupId] = useState("");
    const [groupName, setGroupName] = useState("");
    const [roleName, setRoleName] = useState("");
    const [roleLevel, setRoleLevel] = useState(1);
    const [userId, setUserId] = useState("");
    const [selectedRoleId, setSelectedRoleId] = useState("");
    // const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });

    const fetchGroups = async () => {
        const res = await getGroup();
        setGroups(res);
    };

    const fetchRoles = async (groupId: string) => {
        const res = await getRoleByGroup(groupId);
        setRoles(res);
    };

    const fetchMappings = async () => {
        const res = await getAppUserRoleMapping()
        setMappings(res);
    };
    const fetchUser = async () => {
        const res = await getAppUser();
        setUser(res);
    };
    useEffect(() => {
        
        fetchGroups();
        fetchMappings();
        fetchUser();
    }, []);

    // const showSnackbar = (message: any, severity = "success") => {
    //     setSnackbar({ open: true, message, severity });
    // };


    const handleCreateGroup = async () => {
        if (!groupName) return;
        var res = await saveGroup({ name: groupName });
        alert(res);
        //showSnackbar(res);
        setGroupName("");
        fetchGroups();
    };

    const handleCreateRole = async () => {
        if (!roleName || !selectedGroupId) return;
        var res = await saveRole({
            name: roleName,
            level: roleLevel,
            groupId: selectedGroupId,
        });
        alert(res);
        setRoleName("");
        fetchRoles(selectedGroupId);
    };

    const handleAssignRole = async () => {
        if (!userId || !selectedRoleId) return;
        var res = await saveAppUserRoleMapping({
            userId,
            roleId: selectedRoleId,
        });
        alert(res);
        // alert("Role Assigned!");
        setUserId("");
        setSelectedRoleId("");
        fetchMappings();
    };

    return (
        <Box sx={{ maxWidth: 1400, mx: "auto", mt: 4 }}>
            <Typography variant="h4" mb={3}>Role & Group Management</Typography>

            {/* Form Sections */}
            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginBottom: '24px' }}>
                {/* Create Group */}
                <div style={{ flex: '1 1 32%' }}>
                    <Paper sx={{ p: 2 }}>
                        <Typography variant="h6" mb={2}>Create Group</Typography>
                        <TextField
                            label="Group Name"
                            fullWidth
                            value={groupName}
                            onChange={(e) => setGroupName(e.target.value)}
                            sx={{ mb: 2 }}
                        />
                        <Button fullWidth variant="contained" onClick={handleCreateGroup}>
                            Create Group
                        </Button>
                    </Paper>
                </div>

                {/* Create Role */}
                <div style={{ flex: '1 1 32%' }}>
                    <Paper sx={{ p: 2 }}>
                        <Typography variant="h6" mb={2}>Create Role</Typography>
                        <TextField
                            select
                            label="Group"
                            fullWidth
                            value={selectedGroupId}
                            onChange={(e) => {
                                setSelectedGroupId(e.target.value);
                                fetchRoles(e.target.value);
                            }}
                            sx={{ mb: 2 }}
                        >
                            {groups.map((g) => (
                                <MenuItem key={g.id} value={g.id}>{g.name}</MenuItem>
                            ))}
                        </TextField>
                        <TextField
                            label="Role Name"
                            fullWidth
                            value={roleName}
                            onChange={(e) => setRoleName(e.target.value)}
                            sx={{ mb: 2 }}
                        />
                        <TextField
                            label="Level"
                            type="number"
                            fullWidth
                            value={roleLevel}
                            onChange={(e) => setRoleLevel(parseInt(e.target.value))}
                            sx={{ mb: 2 }}
                        />
                        <Button fullWidth variant="contained" onClick={handleCreateRole}>
                            Create Role
                        </Button>
                    </Paper>
                </div>

                {/* Assign Role */}
                <div style={{ flex: '1 1 32%' }}>
                    <Paper sx={{ p: 2 }}>
                        <Typography variant="h6" mb={2}>Assign Role to User</Typography>
                       
                        <TextField
                            select
                            label="User ID"
                            fullWidth
                            value={userId}
                            onChange={(e) => setUserId(e.target.value)}
                            sx={{ mb: 2 }}
                        >
                            {users.map((g) => (
                                <MenuItem key={g.id} value={g.userId}>{g.email}</MenuItem>
                            ))}
                        </TextField>
                          <TextField
                            select
                            label="Group"
                            fullWidth
                            value={selectedGroupId}
                            onChange={(e) => {
                                setSelectedGroupId(e.target.value);
                                fetchRoles(e.target.value);
                            }}
                            sx={{ mb: 2 }}
                        >
                            {groups.map((g) => (
                                <MenuItem key={g.id} value={g.id}>{g.name}</MenuItem>
                            ))}
                        </TextField>
                        <TextField
                            select
                            label="Role"
                            fullWidth
                            value={selectedRoleId}
                            onChange={(e) => setSelectedRoleId(e.target.value)}
                            sx={{ mb: 2 }}
                            disabled={!roles.length}
                        >
                            {Array.isArray(roles) && roles.map((r) => (
                                <MenuItem key={r.id} value={r.id}>
                                    {r.name} (Level {r.level})
                                </MenuItem>
                            ))}
                        </TextField>
                        <Button fullWidth variant="contained" onClick={handleAssignRole}>
                            Assign Role
                        </Button>
                    </Paper>
                </div>
            </div>

            {/* Lists Section */}
            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                {/* Groups List */}
                <div style={{ flex: '1 1 32%' }}>
                    <Paper sx={{ p: 2 }}>
                        <Typography variant="h6">Groups</Typography>
                        <List>
                            {groups.map((g) => (
                                <ListItem key={g.id}>
                                    <ListItemText primary={g.name} />
                                </ListItem>
                            ))}
                        </List>
                    </Paper>
                </div>

                {/* Roles List */}
                <div style={{ flex: '1 1 32%' }}>
                    <Paper sx={{ p: 2 }}>
                        <Typography variant="h6">Roles</Typography>
                        <List>
                            {roles.map((r) => (
                                <ListItem key={r.id}>
                                    <ListItemText primary={`${r.name} (Level ${r.level})`} />
                                </ListItem>
                            ))}
                        </List>
                    </Paper>
                </div>

                {/* User-Role Mappings */}
                <div style={{ flex: '1 1 32%' }}>
                    <Paper sx={{ p: 2 }}>
                        <Typography variant="h6">User-Role-Level Mappings</Typography>
                        <List>
                            {mappings.map((m) => (
                                <ListItem key={m.id}>
                                    <ListItemText primary={`${m.userId} → ${m.groupName} → ${m.roleName} → ${m.level}`} />
                                </ListItem>
                            ))}
                        </List>
                    </Paper>
                </div>
            </div>
        </Box>

    );
}
