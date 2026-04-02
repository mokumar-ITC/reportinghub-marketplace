import { useEffect, useState } from "react";
import {
    Switch,
    Button,
    Typography,
    CircularProgress,
} from "@mui/material";
import { saveNavigationUserAccess, getNavigationUserAccessByOrg, bulkUpdateNavigationUserAccess } from "@/services/AdminService";
import SearchableSelect from "@/components/SearchableSelect";
import type { IUserAccess, NavigationAccessCreate, NavigationAccessUpdate } from "@/type/admin";
import { waitForStoredUser } from "@/lib/utils";
import Http from "../services/HttpService";
interface UserManagementProps {
    isDarkMode: boolean;
}

const UserManagement = ({ isDarkMode }: UserManagementProps) => {
    const PAGE_SIZE = 10;

    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [search, setSearch] = useState("");

    // THEME CLASSES
    const textClasses = isDarkMode ? "text-gray-200" : "text-gray-800";
    const cardClasses = isDarkMode
        ? "bg-gray-800 shadow-xl border border-gray-700"
        : "bg-white shadow-lg border border-gray-100";
    const tableHeadClasses = isDarkMode ? "bg-gray-700 text-gray-50" : "bg-gray-100 text-gray-700";
    const tableBodyClasses = isDarkMode ? "bg-gray-800 text-gray-100" : "bg-white text-gray-900";
    // STATE
    const [users, setUsers] = useState<NavigationAccessUpdate[]>([]);
    const [selectedUserIds, setSelectedUserIds] = useState<number[]>([]);
    const [bulkData, setBulkData] = useState<Partial<IUserAccess>>({});
    const [updateUser, setUpdateUser] = useState<any>(null);
    const [usersInfo, setUserInfo] = useState<any>([]);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState<NavigationAccessUpdate>({
        id: 0,
        userId: "",
        userEmail: "",
        nagivationId: 0,
        showDatasetPane: false,
        showEdit: false,
        showBookmark: false,

        // ✅ NEW
        shareReport: false,
        exportReport: false,
        scheduleReport: false,
        scheduleSemantic: false,

        isActive: false,
        createdBy: "",
        organizationId: 2
        });

    const [selectedUserId, setSelectedUserId] = useState<number | "">("");
    const [formDataAdd, setFormDataAdd] = useState<NavigationAccessCreate>({
    userId: "",
    userEmail: "",
    nagivationId: 0,
    showDatasetPane: false,
    showEdit: false,
    showBookmark: false,

    // ✅ NEW
    shareReport: false,
    exportReport: false,
    scheduleReport: false,
    scheduleSemantic: false,

    isActive: false,
    createdBy: "",
    organizationId: 2
    });


    const [editIndex, setEditIndex] = useState<number | null>(null);
    const isEditMode = editIndex !== null;
    useEffect(() => {
        //load users
        const loadUser = async () => {
            let finalUser: any = null;

            // // ✔ Case 1: MSAL user available
            // if (accounts && accounts[0]) {
            //   finalUser = accounts[0];
            // }
            // else {
                // ✔ Case 2: Wait until sessionStorage loads
                finalUser = await waitForStoredUser();
            // }
            console.log("Final Loaded User:", finalUser);
            setUpdateUser(finalUser);
        }
       
        loadUser();
    }, []);
    // Run only AFTER updateUser is available
    useEffect(() => {
        if (!updateUser) return; // wait until user loads
        
        const fetchData = async () => {
            await getNavigationUser();
        };
        fetchData();
    }, [updateUser]);

    useEffect(() => {
    if (!updateUser) return;
    getNavigationUser();
    }, [page, search]);

    const getNavigationUser = async () => {
        setLoading(true);

        try {
            // users dropdown (can stay non-paginated)
            const userInfoList: any = await Http.get(
            `/v1/users/org/${updateUser.organizationId}`
            );

            // 🔹 PAGINATED API
            const res = await getNavigationUserAccessByOrg(
            updateUser.organizationId,
            page,
            PAGE_SIZE,
            search
            );

            // ⛔ remove logged-in user
            const filtered = res.data.filter(
            (item: any) => item.userEmail !== updateUser.email
            );

            setUsers(filtered);
            setTotalPages(res.totalPages);

            const obj = userInfoList.data.map((item: any) => ({
            id: item.userId,
            name: `${item.fullName} - ${item.email}`,
            email: item.email,
            username: item.fullName,
            organizationId: item.organizationId
            }));

            setUserInfo(obj);
        } finally {
            setLoading(false);
        }
    };






    const handleChange = (selectedId: any) => {
        
    const id = Number(selectedId);
    setSelectedUserId(id); // ✅ THIS IS THE KEY FIX
    const selectedUser = usersInfo.find((u: any) => u.id === id);
    const existingUser = users.find(u => u.userEmail === selectedUser.email);
            
        if (existingUser) {
            // EDIT MODE
            setEditIndex(users.findIndex(u => u.id === id));
            setFormData({
            ...existingUser,
            createdBy: updateUser?.fullName || updateUser?.email
            });
        } else {
        // ADD MODE
        

            setEditIndex(null);
            setFormDataAdd({
            userId: selectedUser.username,
            userEmail: selectedUser?.email || "",
            nagivationId: 0,

            showDatasetPane: false,
            showEdit: false,
            showBookmark: false,

            // ✅ ADD THESE (IMPORTANT)
            shareReport: false,
            exportReport: false,
            scheduleReport: false,
            scheduleSemantic: false,

            isActive: true,
            createdBy: updateUser?.fullName || updateUser?.email,
            organizationId: selectedUser?.organizationId
            });

        }
    };
const handleBulkSave = async () => {
  if (!selectedUserIds.length) return;

  setLoading(true);
  try {
    var payload = JSON.stringify(   {
      userIds: selectedUserIds,
      nagivationId: 0, // or selected nav id
      organizationId: updateUser.organizationId,
      updatedBy: updateUser.email,
      ...bulkData
    });
    await bulkUpdateNavigationUserAccess(payload);

    // Refresh data
    await getNavigationUser();

    // Reset bulk state
    setSelectedUserIds([]);
    setBulkData({});
  } finally {
    setLoading(false);
  }
};

const handleSwitch = (name: keyof IUserAccess) => {
  if (isEditMode) {
    setFormData(prev => ({ ...prev, [name]: !prev[name] }));
  } else {
    setFormDataAdd(prev => ({ ...prev, [name]: !prev[name] }));
  }
};


    const handleSave = async () => {
  setLoading(true);

  try {
    if (isEditMode) {
      // UPDATE
      const payload: NavigationAccessUpdate = {
        ...formData,
        createdBy: updateUser?.fullName || updateUser?.email
      };

      await saveNavigationUserAccess(payload);

      const updated = [...users];
      updated[editIndex!] = payload;
      setUsers(updated);
    } else {
      // CREATE
      const payload: NavigationAccessCreate = {
        ...formDataAdd,
        createdBy: updateUser?.fullName || updateUser?.email
      };

      await saveNavigationUserAccess(payload);
      await getNavigationUser(); // reload fresh data
    }

    // RESET
    setEditIndex(null);
    setSelectedUserId("");
    setFormData({
  id: 0,
  userId: "",
  userEmail: "",
  nagivationId: 0,

  showDatasetPane: false,
  showEdit: false,
  showBookmark: false,

  shareReport: false,
  exportReport: false,
  scheduleReport: false,
  scheduleSemantic: false,

  isActive: false,
  createdBy: "",
  organizationId: 2
});


    setFormDataAdd({
    userId: "",
    userEmail: "",
    nagivationId: 0,

    showDatasetPane: false,
    showEdit: false,
    showBookmark: false,

    shareReport: false,
    exportReport: false,
    scheduleReport: false,
    scheduleSemantic: false,

    isActive: false,
    createdBy: "",
    organizationId: 2
    });

  } finally {
    setLoading(false);
  }
};


    const handleEdit = (selectedId: number) => {
  const existingUser: any = users.find(u => u.id === selectedId);
  if (!existingUser) return;

  // 🔑 Find matching user from dropdown list
  const matchedUser = usersInfo.find(
    (u: any) => u.email === existingUser.userEmail
  );

  if (matchedUser) {
    setSelectedUserId(matchedUser.id); // ✅ THIS sets name-email in select
  }

  setEditIndex(users.findIndex(u => u.id === selectedId));
  setFormData({
    ...existingUser,
    createdBy: updateUser?.fullName || updateUser?.email
  });
};


    return (
        <main className="p-6 md:p-10 min-h-screen pt-20">

            {/* HEADER */}
            <Typography
                variant="h5"
                className={`font-bold mb-6 text-center ${textClasses}`}
            >
                User Access Management
            </Typography>

            {/* FORM CARD */}
            <div className={`p-6 mb-8 rounded-xl ${cardClasses}`}>
                {/* 1. SELECT USER */}
                <div className="mb-6 flex gap-3 items-end">
                <div className="flex-1">
                    <SearchableSelect
                    label="Select User"
                    options={usersInfo}
                    value={selectedUserId ? selectedUserId.toString() : ""}
                    onChange={handleChange}
                    />
                </div>

                
            </div>


                {/* 2. PERMISSIONS */}
                <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-6">
                {[
                    { key: "showDatasetPane", label: "Dataset Pane" },
                    { key: "showEdit", label: "Edit" },
                    { key: "showBookmark", label: "Bookmark" },
                    { key: "shareReport", label: "Share" },
                    { key: "exportReport", label: "Export" },
                    { key: "scheduleReport", label: "Schedule Report" },
                    { key: "scheduleSemantic", label: "Schedule Semantic" },
                    { key: "isActive", label: "Is Active" }
                ].map(({ key, label }) => (
                    <div
                    key={key}
                    className="flex items-center justify-between p-2 rounded-lg bg-indigo-500/10"
                    >
                    <span className={textClasses}>{label}</span>
                    <Switch
                        checked={
                        isEditMode
                            ? (formData as any)[key]
                            : (formDataAdd as any)[key]
                        }
                        onChange={() => handleSwitch(key as keyof IUserAccess)}
                        color="primary"
                    />
                    </div>
                ))}

                <div className="flex items-center justify-between p-2 rounded-lg">
                    <Button
                    variant="contained"
                    color="primary"
                    onClick={handleSave}
                    disabled={
                        isEditMode
                        ? !formData.userEmail
                        : !formDataAdd.userEmail
                    }
                    >
                    {isEditMode ? "Update User" : "Add User"}
                    </Button>
                </div>

                </div>

                

                        
            </div>

            {/* BULK ACTIONS */}
            {selectedUserIds.length > 0 && (
            <div className={`p-4 mb-6 rounded-xl ${cardClasses}`}>
                <Typography className={`${textClasses} mb-3 font-semibold`}>
                Bulk Update Permissions ({selectedUserIds.length} users)
                </Typography>

                <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                {[
                    { key: "showDatasetPane", label: "Dataset Pane" },
                    { key: "showEdit", label: "Edit" },
                    { key: "showBookmark", label: "Bookmark" },
                    { key: "shareReport", label: "Share" },
                    { key: "exportReport", label: "Export" },
                    { key: "scheduleReport", label: "Schedule Report" },
                    { key: "scheduleSemantic", label: "Schedule Semantic" },
                    { key: "isActive", label: "Is Active" }
                ].map(({ key, label }) => (
                    <div
                    key={key}
                    className="flex items-center justify-between p-2 rounded-lg bg-indigo-500/10"
                    >
                    <span className={textClasses}>{label}</span>
                    <Switch
                        checked={(bulkData as any)[key] ?? false}
                        onChange={() =>
                        setBulkData(prev => ({
                            ...prev,
                            [key]: !(prev as any)[key]
                        }))
                        }
                    />
                    </div>
                ))}

                <Button
                    variant="contained"
                    color="secondary"
                    onClick={handleBulkSave}
                >
                    Apply to Selected
                </Button>
                </div>
            </div>
            )}

            {loading && (
                    <div className="flex justify-center py-4">
                      <CircularProgress />
                    </div>
                  )}

            <div className="flex justify-between items-center mb-3">
            <Typography className={textClasses} fontWeight={600}>
                Users
            </Typography>

            <input
                type="text"
                placeholder="Search by email or username"
                value={search}
                onChange={(e) => {
                setPage(1);          // 🔥 reset page
                setSearch(e.target.value);
                }}
                className="px-3 py-2 border rounded-md text-sm dark:bg-gray-700"
            />
            </div>

            {/* USERS TABLE (Styled like MainContent) */}
            <div className={`rounded-xl ${cardClasses}`}>
                <div className="relative overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-700">
                    
                    {/* TABLE HEAD */}
                    <thead className={tableHeadClasses}>
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-semibold">✔</th>
                            <th className="px-6 py-3 text-left text-xs font-semibold">User Name</th>
                            <th className="px-6 py-3 text-left text-xs font-semibold">Email</th>
                            <th className="px-6 py-3 text-left text-xs font-semibold">Dataset</th>
                            <th className="px-6 py-3 text-left text-xs font-semibold">Edit</th>
                            <th className="px-6 py-3 text-left text-xs font-semibold">Bookmark</th>
                            <th className="px-6 py-3 text-left text-xs font-semibold">Share</th>
                            <th className="px-6 py-3 text-left text-xs font-semibold">Export</th>
                            <th className="px-6 py-3 text-left text-xs font-semibold">Schedule</th>
                            <th className="px-6 py-3 text-left text-xs font-semibold">Semantic</th>
                            <th className="px-6 py-3 text-left text-xs font-semibold">Active</th>
                            <th className="px-6 py-3 text-left text-xs font-semibold">Actions</th>
                        </tr>
                    </thead>

                    {/* TABLE BODY */}
                    <tbody className={tableBodyClasses}>
                        {users.map((user) => (
                            <tr
                                key={user.id}
                                className={`hover:bg-indigo-500/10 transition-colors`}
                            >
                                <td className="px-6 py-4">
                                <input
                                    type="checkbox"
                                    checked={selectedUserIds.includes(user.id)}
                                    onChange={(e) => {
                                    setSelectedUserIds(prev =>
                                        e.target.checked
                                        ? [...prev, user.id]
                                        : prev.filter(id => id !== user.id)
                                    );
                                    }}
                                />
                                </td>

                                <td className="px-6 py-4">{user.userId}</td>
                                <td className="px-6 py-4">{user.userEmail}</td>
                                <td className="px-6 py-4"><Switch checked={user.showDatasetPane} disabled /></td>
                                <td className="px-6 py-4"><Switch checked={user.showEdit} disabled /></td>
                                <td className="px-6 py-4"><Switch checked={user.showBookmark} disabled /></td>
                                <td className="px-6 py-4"><Switch checked={user.shareReport} disabled /></td>
                                <td className="px-6 py-4"><Switch checked={user.exportReport} disabled /></td>
                                <td className="px-6 py-4"><Switch checked={user.scheduleReport} disabled /></td>
                                <td className="px-6 py-4"><Switch checked={user.scheduleSemantic} disabled /></td>
                                <td className="px-6 py-4"><Switch checked={user.isActive} disabled /></td>
                                <td className="px-6 py-4">
                                    <Button
                                        variant="outlined"
                                        size="small"
                                        onClick={() => handleEdit(user.id)}
                                        className={isDarkMode ? "text-gray-200 border-gray-400" : ""}
                                    >
                                        Edit
                                    </Button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            </div>  

            <div className="flex justify-between items-center mt-4">
                <Button
                    disabled={page === 1}
                    onClick={() => setPage(p => p - 1)}
                >
                    Previous
                </Button>

                <Typography>
                    Page {page} of {totalPages}
                </Typography>

                <Button
                    disabled={page === totalPages}
                    onClick={() => setPage(p => p + 1)}
                >
                    Next
                </Button>
                </div>
          
        </main>
    );
};

export default UserManagement;
