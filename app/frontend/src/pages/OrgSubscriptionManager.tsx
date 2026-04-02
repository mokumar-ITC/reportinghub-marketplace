import React, { useEffect, useState } from "react";
import { Button, CircularProgress, Stack } from "@mui/material";
import Http from "../services/HttpService";

interface OrgSubscription {
  orgSubscriptionId: number;
  organizationName: string;
  planName: string;
  startDate: string;
  isActive: boolean;
}

interface OrgSubscriptionManagerProps {
  isDarkMode: boolean;
}

const OrgSubscriptionManager: React.FC<OrgSubscriptionManagerProps> = ({
  isDarkMode,
}) => {
  const [subs, setSubs] = useState<OrgSubscription[]>([]);
  const [loading, setLoading] = useState(false);
  const [toggleLoading, setToggleLoading] = useState<number | null>(null);

  const fetchSubscriptions = async () => {
    try {
        
      setLoading(true);
      const response = await Http.get("/v1/OrganizationSubscription");
      setSubs(response.data || []);
    } catch (err) {
      console.error("Error loading subscriptions", err);
    } finally {
      setLoading(false);
    }
  };

  const toggleSubscription = async (orgSubscriptionId: number) => {
    try {
      setToggleLoading(orgSubscriptionId);
      await Http.put(`/v1/OrganizationSubscription/${orgSubscriptionId}`,{ isActive: !subs.find(s => s.orgSubscriptionId === orgSubscriptionId)?.isActive });

      setSubs((prev) =>
        prev.map((s) =>
          s.orgSubscriptionId === orgSubscriptionId ? { ...s, isActive: !s.isActive } : s
        )
      );
    } catch (err) {
      console.error("Error toggling subscription:", err);
    } finally {
      setToggleLoading(null);
    }
  };

  useEffect(() => {
    fetchSubscriptions();
  }, []);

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
        Organization Subscription Manager
      </h2>

      <Stack direction="row" spacing={2} sx={{ mb: 3 }}>
        <Button
          variant="contained"
          sx={{
            textTransform: "none",
            background: isDarkMode
              ? "linear-gradient(90deg, #6366F1, #8B5CF6)"
              : "linear-gradient(90deg, #3B82F6, #60A5FA)",
          }}
          onClick={fetchSubscriptions}
          disabled={loading}
        >
          {loading ? <CircularProgress size={22} color="inherit" /> : "Refresh"}
        </Button>
      </Stack>

      {/* TABLE AREA */}
      <div className="overflow-x-auto rounded-lg border border-gray-700 shadow-md">
        {loading ? (
          <div className="flex justify-center p-6">
            <CircularProgress size={28} />
          </div>
        ) : (
          <table className="min-w-full divide-y divide-gray-600">
            <thead className={tableHeader}>
              <tr>
                {[
                  "Organization",
                  "Plan Name",
                  "Created On",
                  "Status",
                  "Action",
                ].map((head) => (
                  <th
                    key={head}
                    className="px-6 py-3 text-left text-xs font-bold uppercase tracking-wider"
                  >
                    {head}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className={tableBody}>
              {subs.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-4 text-center italic opacity-75"
                  >
                    No subscriptions found.
                  </td>
                </tr>
              ) : (
                subs.map((sub) => (
                  <tr
                    key={sub.orgSubscriptionId}
                    className="hover:bg-indigo-500/10 transition-colors duration-200"
                  >
                    <td className="px-6 py-3">{sub.organizationName}</td>
                    <td className="px-6 py-3 text-indigo-400">{sub.planName}</td>
                    <td className="px-6 py-3">
                      {new Date(sub.startDate).toLocaleDateString()}
                    </td>

                    {/* STATUS */}
                    <td className="px-6 py-3">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          sub.isActive
                            ? "bg-green-200 text-green-800"
                            : "bg-gray-300 text-gray-700"
                        }`}
                      >
                        {sub.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    {/* TOGGLE BUTTON */}
                    <td className="px-6 py-3">
                      {toggleLoading === sub.orgSubscriptionId ? (
                        <CircularProgress size={22} />
                      ) : (
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={sub.isActive}
                            onChange={() => toggleSubscription(sub.orgSubscriptionId)}
                            className="sr-only peer"
                          />

                          {/* Background */}
                          <div
                            className={`w-12 h-6 rounded-full transition-colors
                            peer-checked:bg-green-500 bg-gray-300
                            peer-focus:ring-2 peer-focus:ring-green-300`}
                          ></div>

                          {/* Knob */}
                          <div
                            className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full shadow
                            transition-transform peer-checked:translate-x-6"
                          ></div>
                        </label>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default OrgSubscriptionManager;
