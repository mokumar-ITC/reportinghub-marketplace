import { useEffect, useState } from "react";
import { useRef } from "react";
import {
  Button,
  Typography,
  CircularProgress,
  Checkbox,
  TextField
} from "@mui/material";
import SearchableSelect from "@/components/SearchableSelect";
import { waitForStoredUser } from "@/lib/utils";
import Http from "../services/HttpService";

interface UserManageProps {
  isDarkMode: boolean;
}

/* ===================== TYPES ===================== */

interface UserDto {
  userId: number;
  fullName: string;
  email: string;
  role: number;
  roleName: string;
  isActive: boolean;
  organizationId: number;
}

interface RoleOption {
  id: string;
  name: string;
}

interface UserCreateRequest {
  fullName: string;
  email: string;
  password: string;
  role: number;
  organizationId: number;
  isActive: boolean;
}

interface UserUpdateRequest {
  role: number;
  isActive: boolean;
}

/* ===================== COMPONENT ===================== */

const UserManage = ({ isDarkMode }: UserManageProps) => {
  const  PAGE_SIZE = 10;
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  /* ===================== THEME ===================== */
  const textClasses = isDarkMode ? "text-gray-200" : "text-gray-800";
  const cardClasses = isDarkMode
    ? "bg-gray-800 shadow-xl border border-gray-700"
    : "bg-white shadow-lg border border-gray-100";
  const tableHeadClasses = isDarkMode
    ? "bg-gray-700 text-gray-50"
    : "bg-gray-100 text-gray-700";
  const tableBodyClasses = isDarkMode
    ? "bg-gray-800 text-gray-100"
    : "bg-white text-gray-900";

  /* ===================== STATE ===================== */
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [users, setUsers] = useState<UserDto[]>([]);
  const [roles, setRoles] = useState<RoleOption[]>([]);
  const [selectedUsers, setSelectedUsers] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);

  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [importSuccess, setImportSuccess] = useState<string | null>(null);

  const [editUser, setEditUser] = useState<UserDto | null>(null);

  const [formAdd, setFormAdd] = useState<UserCreateRequest>({
    fullName: "",
    email: "",
    password: "",
    role: 0,
    organizationId: 0,
    isActive: true
  });

  const [formEdit, setFormEdit] = useState<UserUpdateRequest | null>(null);
  const SUPER_ADMIN_ROLE_ID = 1;
//   const SUPER_ADMIN_ROLE_NAME = "SuperAdmin";
  const bulkRoleOptions = roles.filter(
    (r) => Number(r.id) !== SUPER_ADMIN_ROLE_ID
    );

  const [bulkRoleId, setBulkRoleId] = useState<string>("");
  /* ===================== LOAD LOGIN USER ===================== */
  useEffect(() => {
    const loadUser = async () => {
      const user = await waitForStoredUser();
      setCurrentUser(user);
    };
    loadUser();
  }, []);

useEffect(() => {
  if (currentUser) {
    loadUsers();
  }
}, [page, search]);

// useEffect(() => {
//   const timer = setTimeout(() => {
//     setPage(1);
//     loadUsers();
//   }, 500);

//   return () => clearTimeout(timer);
// }, [search]);


  /* ===================== LOAD USERS & ROLES ===================== */
useEffect(() => {
  if (!currentUser) return;

  const init = async () => {
    const loadedRoles = await loadRoles(); // ✅ get roles
    await loadUsers(loadedRoles);          // ✅ use them
  };

  init();
}, [currentUser]);



const loadUsers = async (rolesParam?: RoleOption[]) => {
  const activeRoles = rolesParam ?? roles;

  const res = await Http.get("/v1/users/users", {
    params: {
      organizationId: currentUser.organizationId,
      pageNumber: page,
      pageSize: PAGE_SIZE,
      search
    }
  });

  setTotalPages(res.data.totalPages);

  const usersWithRoleNames = res.data.data.map((user: any) => {
    const role = activeRoles.find(
      (r) => r.id === user.role.toString()
    );

    if (!role) {
      if (user.role === 1) return { ...user, roleName: "SuperAdmin" };
      if (user.role === 2) return { ...user, roleName: "Admin" };
      if (user.role === 5) return { ...user, roleName: "Viewer" };

      return { ...user, roleName: "Unknown Role" };
    }

    return {
      ...user,
      roleName: role.name
    };
  });

  setUsers(usersWithRoleNames);
};


    const loadRoles = async (): Promise<RoleOption[]> => {
    const res = await Http.get(`/v1/roles/org/${currentUser.organizationId}`);

    const mappedRoles = res.data.map((r: any) => ({
        id: r.id.toString(),
        name: r.name
    }));

    setRoles(mappedRoles);
    return mappedRoles; // ✅ IMPORTANT
    };
 

  /* ===================== BULK CSV UPLOAD ===================== */
  const handleCsvSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setImportError(null);
    setImportSuccess(null);
    if (file) setCsvFile(file);
  };

  const handleImportCsv = async () => {
    if (!csvFile) return;

    try {
      setLoading(true);
      const formData = new FormData();
      formData.append("file", csvFile);

      const response = await Http.post("/v1/users/bulk", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      if(response.data.success == response.data.total){
        setImportSuccess("All users imported successfully");
      }
      else{
        setImportError(`${response.data.success} out of ${response.data.total} users imported. ${response.data.failed} failed. User email already Exist (${response.data.errors.join(", ")})`);
      }
      setCsvFile(null);
      await loadUsers();
    } catch (err: any) {
      setImportError(err.message || "CSV upload failed");
    } finally {
      setLoading(false);
    }
  };
  const addRoleOptions = roles.filter(
  (r) => Number(r.id) !== SUPER_ADMIN_ROLE_ID
);

useEffect(() => {
  if (!importError && !importSuccess) return;

  const timer = setTimeout(() => {
    resetCsvImport();
  }, 10000);

  return () => clearTimeout(timer);
}, [importError, importSuccess]);

const resetCsvImport = () => {
  setCsvFile(null);
  setImportError(null);
  setImportSuccess(null);

  if (fileInputRef.current) {
    fileInputRef.current.value = ""; // 🔥 THIS IS IMPORTANT
  }
};

  /* ===================== SAVE USER ===================== */
    const handleSave = async () => {
        
    // ✅ ADD USER VALIDATION
    if (!editUser) {
        if (!formAdd.role || formAdd.role === 0) {
        alert("Please select a role");
        return;
        }
    }

    setLoading(true);
    try {
        if (editUser) {
        await Http.put(`/v1/users/${editUser.userId}`, formEdit);
        } else {
        await Http.post("/v1/users", {
            ...formAdd,
            organizationId: currentUser.organizationId
        });
        }

        setEditUser(null);
        setFormAdd({
        fullName: "",
        email: "",
        password: "",
        role: 0,
        organizationId: currentUser.organizationId,
        isActive: true
        });

        await loadUsers();
    } finally {
        setLoading(false);
    }
    };


  /* ===================== BULK UPDATE ===================== */
  const bulkUpdateRole = async (roleId: number) => {
    setLoading(true);
    await Http.put("/v1/users/bulk", {
    userIds: selectedUsers,
    roleId,
    organizationId: currentUser.organizationId
    });

    setSelectedUsers([]);
    setPage(1);
    await loadUsers();
    setLoading(false);
  };

  /* ===================== UI ===================== */
  return (
    <main className="p-6 md:p-10 min-h-screen pt-20">
      <Typography variant="h5" className={`font-bold mb-6 text-center ${textClasses}`}>
        User Role Management
      </Typography>

      {/* FORM */}
      <div className={`p-6 mb-8 rounded-xl ${cardClasses}`}>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
          {!editUser && (
            <>
              <TextField
                label="Full Name"
                value={formAdd.fullName}
                onChange={(e) => setFormAdd({ ...formAdd, fullName: e.target.value })}
              />
              <TextField
                label="Email"
                value={formAdd.email}
                onChange={(e) => setFormAdd({ ...formAdd, email: e.target.value })}
              />
              <TextField
                label="Password"
                type="password"
                value={formAdd.password}
                onChange={(e) => setFormAdd({ ...formAdd, password: e.target.value })}
              />
            </>
          )}

          <SearchableSelect
            label="Role"
            options={!editUser ? addRoleOptions : roles}
            value={
                editUser
                ? formEdit?.role != null
                    ? String(formEdit.role)
                    : ""
                : formAdd.role != null && formAdd.role !== 0
                ? String(formAdd.role)
                : ""
            }
            disabled={editUser?.role === SUPER_ADMIN_ROLE_ID}
            onChange={(val) => {
                const roleId = Number(val);
                // ⛔ Prevent modification of SuperAdmin
                if (editUser?.role === SUPER_ADMIN_ROLE_ID) return;

                if (editUser) {
                setFormEdit((prev) => ({
                    ...prev!,
                    role: roleId
                }));
                } else {
                setFormAdd((prev) => ({
                    ...prev,
                    role: roleId
                }));
                }
            }}
            />



          <Button variant="contained" onClick={handleSave}>
            {editUser ? "Update User" : "Add User"}
          </Button>
        </div>

        {/* CSV */}
        <div className="flex flex-wrap gap-2">
            <input
              type="file"
              accept=".csv"
              hidden
              id="csvUpload"
              ref={fileInputRef}
              onChange={handleCsvSelect}
            />
            <label htmlFor="csvUpload">
              <Button variant="outlined" component="span">
                Choose CSV
              </Button>
            </label>
            {csvFile && <span className="ml-2">{csvFile.name}</span>}
            <Button
              variant="contained"
              color="secondary"
              disabled={!csvFile || loading}
              onClick={handleImportCsv}
            >
              Import
            </Button>


            {importError && <Typography color="error">{importError}</Typography>}
            {importSuccess && <Typography color="success.main">{importSuccess}</Typography>}
        </div>
        
      </div>

      {loading && <CircularProgress />}

      {/* BULK ACTIONS */}
      {selectedUsers.length > 0 && (
        <div className="mb-4 flex gap-3">
          <SearchableSelect
            label="Bulk Change Role"
            options={bulkRoleOptions}
            value={bulkRoleId}
            onChange={async (val) => {
                setBulkRoleId(val);
                await bulkUpdateRole(Number(val));
                setBulkRoleId("");
            }}
            />
       </div>
      )}

      

      {/* TABLE + SEARCH */}
      <div className={`rounded-xl ${cardClasses}`}>

        {/* SEARCH BAR */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 p-4 border-b border-gray-200 dark:border-gray-700">
          <Typography className="font-semibold">
            Users
          </Typography>

          <TextField
            label="Search users"
            size="small"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{
              width: 280,
              "& .MuiInputBase-input": {
                color: isDarkMode ? "#E5E7EB" : "#111827"
              },
              "& .MuiInputLabel-root": {
                color: isDarkMode ? "#9CA3AF" : "#4B5563"
              }
            }}
          />
        </div>

        {/* TABLE */}
        <div className="overflow-x-auto">
          <table className="min-w-full table-fixed border-collapse">

            <thead className={tableHeadClasses}>
              <tr>
                <th className="w-12 px-4 py-3 text-center text-xs font-semibold">✔</th>
                <th className="px-6 py-3 text-left text-xs font-semibold">User Name</th>
                <th className="px-6 py-3 text-left text-xs font-semibold">Email</th>
                <th className="px-6 py-3 text-left text-xs font-semibold">Role</th>
                <th className="w-32 px-6 py-3 text-center text-xs font-semibold">Actions</th>
              </tr>
            </thead>

            <tbody className={tableBodyClasses}>
              {users.map((u) => (
                <tr
                  key={u.userId}
                  className="border-b border-gray-200 dark:border-gray-700 hover:bg-indigo-500/10 transition-colors"
                >
                  <td className="px-4 py-4 text-center">
                    <Checkbox
                      disabled={u.role === SUPER_ADMIN_ROLE_ID}
                      checked={selectedUsers.includes(u.userId)}
                      onChange={() =>
                        setSelectedUsers((prev) =>
                          prev.includes(u.userId)
                            ? prev.filter((i) => i !== u.userId)
                            : [...prev, u.userId]
                        )
                      }
                    />
                  </td>

                  <td className="px-6 py-4">{u.fullName}</td>
                  <td className="px-6 py-4">{u.email}</td>
                  <td className="px-6 py-4">{u.roleName}</td>

                  <td className="px-6 py-4 text-center">
                    <Button
                      variant="outlined"
                      size="small"
                      disabled={u.role === SUPER_ADMIN_ROLE_ID}
                      onClick={() => {
                        if (u.role === SUPER_ADMIN_ROLE_ID) return;
                        setEditUser(u);
                        setFormEdit({ role: u.role, isActive: u.isActive });
                      }}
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
      <div className="flex justify-between items-center mt-4 px-2">
        <Button disabled={page === 1} onClick={() => setPage(p => p - 1)}>
          Previous
        </Button>

        <Typography className="text-sm">
          Page {page} of {totalPages}
        </Typography>

        <Button disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>
          Next
        </Button>
      </div>



    </main>
  );
};

export default UserManage;
