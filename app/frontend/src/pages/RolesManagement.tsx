import { useEffect, useState } from "react";
import { useRef } from "react";
import {
  Button,
  Switch,
  Typography,
  CircularProgress,
  Checkbox
} from "@mui/material";
import {
  getRolesByOrg,
  createRole,
  updateRole,
  bulkUpdateRoles,
  bulkUploadRoles
} from "../services/OrgRoleService";
import type { RoleDto } from "../lib/role";
import { waitForStoredUser } from "@/lib/utils";

interface Props {
  isDarkMode: boolean;
}

const RolesManagement = ({ isDarkMode }: Props) => {
    const PAGE_SIZE = 10;

    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [search, setSearch] = useState("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  // THEME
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

  // STATE
  const REQUIRED_HEADERS = ["Name", "OrganizationId", "IsActive"];

  const validateCsvHeaders = async (file: File): Promise<boolean> => {
    const text = await file.text();
    const [headerLine] = text.split("\n");
    const headers = headerLine.split(",").map(h => h.trim());
    return REQUIRED_HEADERS.every(h => headers.includes(h));
  };
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [importSuccess, setImportSuccess] = useState<string | null>(null);
  const [roles, setRoles] = useState<RoleDto[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedRoles, setSelectedRoles] = useState<number[]>([]);
  const [editRole, setEditRole] = useState<RoleDto | null>(null);
  const [roleName, setRoleName] = useState("");
  const [currentUser, setCurrentUser] = useState<any>(null);

  

  useEffect(() => {
  if (!importSuccess) return;
  const timer = setTimeout(() => setImportSuccess(null), 3000);
  return () => clearTimeout(timer);
}, [importSuccess]);

  const handleCsvSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
  const file = e.target.files?.[0];
  setImportError(null);
  setImportSuccess(null);

  if (!file) return;

  if (!file.name.endsWith(".csv")) {
    setImportError("Only CSV files are allowed.");
    return;
  }

  const isValid = await validateCsvHeaders(file);
  if (!isValid) {
    setImportError(
      "Invalid CSV format. Required headers: Name, OrganizationId, IsActive"
    );
    return;
  }

  setCsvFile(file);
};

const handleImportCsv = async () => {
  if (!csvFile) {
    setImportError("Please select a CSV file.");
    return;
  }

  try {
    setLoading(true);
    setImportError(null);
    setImportSuccess(null);

    const formData = new FormData();
    formData.append("file", csvFile);

    const response: any = await bulkUploadRoles(formData);

    if (response?.data?.errors?.length > 0) {
      setImportError(`${response.data.success} out of ${response.data.total} roles imported. ${response.data.failed} failed. Role name already exists (${response.data.errors.join(", ")})`);
      
    } else {
      setImportSuccess(
        `Roles imported successfully. Success: ${response.data.success}`
      );
    }

    setCsvFile(null);

    // ✅ THIS WILL RELOAD THE TABLE
    await loadRoles();

  } catch (err: any) {
    setImportError(
      err.response?.data || "Failed to import roles."
    );
  } finally {
    setLoading(false);
  }
};


  // LOAD USER
  useEffect(() => {
    const loadUser = async () => {
      const user = await waitForStoredUser();
      setCurrentUser(user);
    };
    loadUser();
  }, []);

useEffect(() => {
  if (!currentUser?.organizationId) return;
  loadRoles();
}, [currentUser?.organizationId, page, search]);

const loadRoles = async () => {
  if (!currentUser?.organizationId) return;

  setLoading(true);
  const res: any = await getRolesByOrg(
    currentUser.organizationId,
    page,
    PAGE_SIZE,
    search
  );
  setRoles(res.data.data);
  setTotalPages(res.totalPages);
  setLoading(false);
};


  // SAVE ROLE
  const handleSave = async () => {
    setLoading(true);

    if (editRole) {
      await updateRole(editRole.id, {
        name: roleName,
        isActive: editRole.isActive,
        updatedBy: currentUser.userId
      });
    } else {
      await createRole({
        name: roleName,
        organizationId: currentUser.organizationId,
        createdBy: currentUser.userId
      });
    }

    setRoleName("");
    setEditRole(null);
    await loadRoles();
    setLoading(false);
  };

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


  // BULK TOGGLE
  const handleBulkToggle = async (active: boolean) => {
    setLoading(true);
    await bulkUpdateRoles({
      roleIds: selectedRoles,
      isActive: active,
      updatedBy: currentUser.userId
    });
    setSelectedRoles([]);
    await loadRoles();
    setLoading(false);
  };

  const handleToggleActive = async (role: RoleDto) => {
  setLoading(true);

  await updateRole(role.id, {
    name: role.name,
    isActive: !role.isActive,
    updatedBy: currentUser.userId
  });

  await loadRoles();
  setLoading(false);
};


  return (
    <main className="p-6 md:p-10 min-h-screen pt-20">
      <Typography
        variant="h5"
        className={`font-bold mb-6 text-center ${textClasses}`}
      >
        Role Management
      </Typography>

      {/* FORM */}
      <div className={`p-4 md:p-6 mb-8 rounded-xl ${cardClasses}`}>

        {/* <div className="flex gap-3 items-end"> */}
        <div className="flex flex-col md:flex-row gap-3 md:items-end">

            {/* <input
                className="flex-1 border rounded p-2"
                placeholder="Role Name"
                value={roleName}
                onChange={(e) => setRoleName(e.target.value)}
            /> */}
            <input
              className="w-full md:flex-1 border rounded p-2"
              placeholder="Role Name"
              value={roleName}
              onChange={(e) => setRoleName(e.target.value)}
            />


            {/* CSV Upload */}
            <input
              type="file"
              accept=".csv"
              hidden
              id="csvUpload"
              ref={fileInputRef}
              onChange={handleCsvSelect}
            />


            {/* <label htmlFor="csvUpload">
                <Button variant="outlined" component="span">
                Choose CSV
                </Button>
            </label>

            <Button
                variant="contained"
                color="secondary"
                disabled={!csvFile || loading}
                onClick={handleImportCsv}
            >
                Import
            </Button> */}
            <div className="flex flex-wrap gap-2">
              <label htmlFor="csvUpload">
                <Button variant="outlined" component="span">
                  Choose CSV
                </Button>
              </label>

              <Button
                variant="contained"
                color="secondary"
                disabled={!csvFile || loading}
                onClick={handleImportCsv}
              >
                Import
              </Button>

            </div>


            {/* <Button
                variant="contained"
                onClick={handleSave}
                disabled={!roleName || loading}
            >
                {editRole ? "Update Role" : "Add Role"}
            </Button> */}
            <Button
              variant="contained"
              onClick={handleSave}
              disabled={!roleName || loading}
              className="w-full md:w-auto"
            >
              {editRole ? "Update Role" : "Add Role"}
            </Button>

        </div>
        {importError && (
        <Typography color="error" className="mb-4">
            {importError}
        </Typography>
        )}

        {importSuccess && (
        <Typography color="success.main" className="mb-4">
            {importSuccess}
        </Typography>
        )}


        {selectedRoles.length > 0 && (
          <div className="mt-4 flex gap-3">
            <Button
              variant="outlined"
              onClick={() => handleBulkToggle(true)}
            >
              Activate Selected
            </Button>
            <Button
              variant="outlined"
              color="secondary"
              onClick={() => handleBulkToggle(false)}
            >
              Deactivate Selected
            </Button>
          </div>
        )}
      </div>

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
                placeholder="Search by Role name"
                value={search}
                onChange={(e) => {
                setPage(1);          // 🔥 reset page
                setSearch(e.target.value);
                }}
                className="px-3 py-2 border rounded-md text-sm dark:bg-gray-700"
            />
            </div>        

      {/* TABLE */}
      <div className={`rounded-xl ${cardClasses}`}>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-700">
            <thead className={tableHeadClasses}>
              <tr>
                <th className="px-2 md:px-4 py-3">✔</th>
                <th className="px-2 md:px-6 py-3">ID</th>
                <th className="px-2 md:px-6 py-3">Role Name</th>
                <th className="px-2 md:px-6 py-3">Active</th>
                <th className="px-2 md:px-6 py-3">Action</th>
              </tr>
            </thead>

            <tbody className={tableBodyClasses}>
              {roles.map((role) => (
                <tr key={role.id} className="hover:bg-indigo-500/10">
                  <td className="px-2 md:px-4 py-3">
                    <Checkbox
                      checked={selectedRoles.includes(role.id)}
                      onChange={() =>
                        setSelectedRoles((prev) =>
                          prev.includes(role.id)
                            ? prev.filter((i) => i !== role.id)
                            : [...prev, role.id]
                        )
                      }
                    />
                  </td>
                  <td className="px-2 md:px-4 py-3">{role.id}</td>
                  <td className="px-2 md:px-6 py-4">{role.name}</td>
                  <td className="px-2 md:px-6 py-4">
                    <Switch
                    checked={role.isActive}
                    onChange={() => handleToggleActive(role)}
                    color="primary"
                    />
                  </td>
                  <td className="px-2 md:px-6 py-4">
                    {/* <Button
                      size="small"
                      variant="outlined"
                      onClick={() => {
                        setEditRole(role);
                        setRoleName(role.name);
                      }}
                    >
                      Edit
                    </Button> */}
                    <Button
                      size="small"
                      variant="outlined"
                      className="text-xs"
                      onClick={() => {
                        setEditRole(role);
                        setRoleName(role.name);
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

export default RolesManagement;
