import React, { useEffect, useState } from "react";
import { CircularProgress, Button, TextField, Stack } from "@mui/material";
import { waitForStoredUser } from "@/lib/utils";
import { getTrackingHistory } from "@/services/TrackingService";

interface UserTracking {
  id: number;
  userName: string;
  workspaceId: string;
  reportId: string;
  actionName: string;
  occurredOn: string;
}

interface UserTrackingManagerProps {
  isDarkMode: boolean;
}

const PAGE_SIZE = 10;

const UserTrackingManager: React.FC<UserTrackingManagerProps> = ({
  isDarkMode,
}) => {
  const [records, setRecords] = useState<UserTracking[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [user, setUser] = useState<any>(null);

  // 🔹 Pagination state
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchTracking = async () => {
    if (!user?.organizationId) return;

    try {
      setLoading(true);

      const res = await getTrackingHistory(
        user.organizationId,
        page,
        PAGE_SIZE,
        search
      );

      setRecords(res.data.data);
      setTotalPages(res.data.totalPages);
    } catch (err) {
      console.error("Error loading tracking data:", err);
    } finally {
      setLoading(false);
    }
  };

// 🔁 Fetch when search changes
useEffect(() => {
  if (user?.organizationId) {
    setPage(1);       // 🔥 important
    fetchTracking();
  }
}, [search]);


  // Load user
  useEffect(() => {
    const loadUser = async () => {
      const finalUser = await waitForStoredUser();
      setUser(finalUser);
    };
    loadUser();
  }, []);

  // Fetch when user or page changes
  useEffect(() => {
    if (user?.organizationId) {
      fetchTracking();
    }
  }, [user, page]);

  const filtered = records.filter((r) =>
    r.userName.toLowerCase().includes(search.toLowerCase())
  );

  const tableHeader = isDarkMode
    ? "bg-gray-700 text-blue-400"
    : "bg-gray-100 text-blue-600";

  const tableBody = isDarkMode
    ? "bg-gray-800 divide-gray-700"
    : "bg-white divide-gray-200";

  return (
    <div
      className={`p-6 ${
        isDarkMode ? "bg-gray-900 text-gray-200" : "bg-gray-50 text-gray-800"
      } min-h-screen`}
    >
      <h2 className="text-2xl font-bold mb-4 text-blue-500">
        User Activity Tracking
      </h2>

      {/* Filters */}
      <Stack direction="row" spacing={2} sx={{ mb: 3 }}>
        <TextField
          label="Search by User Name"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          size="small"
          sx={{ width: 250 }}
        />

        <Button
          variant="contained"
          onClick={fetchTracking}
          disabled={loading}
        >
          {loading ? <CircularProgress size={22} /> : "Refresh"}
        </Button>
      </Stack>

      {/* TABLE */}
      <div className="overflow-x-auto rounded-lg border shadow-md">
        {loading ? (
          <div className="flex justify-center p-6">
            <CircularProgress size={28} />
          </div>
        ) : (
          <table className="min-w-full divide-y">
            <thead className={tableHeader}>
              <tr>
                {["User", "Workspace", "Report", "Action", "Occurred On"].map(
                  (head) => (
                    <th
                      key={head}
                      className="px-6 py-3 text-left text-xs font-bold uppercase"
                    >
                      {head}
                    </th>
                  )
                )}
              </tr>
            </thead>

            <tbody className={tableBody}>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-4 text-center italic">
                    No records found.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id}>
                    <td className="px-6 py-3">{item.userName}</td>
                    <td className="px-6 py-3">{item.workspaceId}</td>
                    <td className="px-6 py-3">{item.reportId}</td>
                    <td className="px-6 py-3">{item.actionName}</td>
                    <td className="px-6 py-3">
                      {new Date(item.occurredOn).toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* PAGINATION */}
      <div className="flex justify-between items-center mt-4">
        <Button
          disabled={page === 1}
          onClick={() => setPage((p) => p - 1)}
        >
          Prev
        </Button>

        <span>
          Page {page} of {totalPages}
        </span>

        <Button
          disabled={page === totalPages}
          onClick={() => setPage((p) => p + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  );
};

export default UserTrackingManager;
