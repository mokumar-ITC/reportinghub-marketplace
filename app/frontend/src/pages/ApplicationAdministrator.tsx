import React, { useEffect, useRef, useState } from "react";
import Http from "../services/HttpService";
import { CircularProgress } from "@mui/material";
import {
  Button,
  Stack,
  Typography,
  TextField,
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from "@mui/material";

import TenantDrawer from "@/newComponents/TenantDrawer";

interface Props {
  isDarkMode: boolean;
}

interface SubscriptionPlan {
  planId: number;
  planName: string;
  description: string;
  priceMonthly: number;
  priceYearly: number;
  isActive: boolean;
}

interface OrgSubscription {
  orgSubscriptionId: number;
  organizationId: number;
  organizationName: string;
  planId: number;
  planName: string;
  startDate: string;
  endDate: string; // ✅ ADD THIS
  isActive: boolean;
}



const ApplicationAdministrator: React.FC<Props> = ({ isDarkMode }) => {
  const [selectedOrgSubscription, setSelectedOrgSubscription] = useState<OrgSubscription | null>(null);
  const [selectedOrgSubscriptionId, setSelectedOrgSubscriptionId] = useState<number | "">("");

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState<"add" | "edit">("add");
  const [editingTenant, setEditingTenant] = useState<any>(null);

  const [subscriptionPlans, setSubscriptionPlans] = useState<SubscriptionPlan[]>([]);
  const [orgSubscriptions, setOrgSubscriptions] = useState<OrgSubscription[]>([]);

  // const [selectedOrgId, setSelectedOrgId] = useState<number | "">("");
  const [selectedPlanId, setSelectedPlanId] = useState<number | "">("");

  const [loadingSubscriptions, setLoadingSubscriptions] = useState(false);
  const [loadingOrgs, setLoadingOrgs] = useState(false);

  const [toggleLoading, setToggleLoading] = useState<number | null>(null);

  const toggleTenantSubscription = async (org: OrgSubscription) => {
    try {
      setToggleLoading(org.orgSubscriptionId);

      await Http.put(
        `/v1/OrganizationSubscription/${org.orgSubscriptionId}`,
        { 
          isActive: !org.isActive,
          PlanId : org.planId,
          StartDate : org.startDate,
          EndDate : org.endDate 
        }
      );

      setOrgSubscriptions((prev) =>
        prev.map((o) =>
          o.orgSubscriptionId === org.orgSubscriptionId
            ? { ...o, isActive: !o.isActive }
            : o
        )
      );
    } catch (err) {
      console.error("Error toggling subscription", err);
    } finally {
      setToggleLoading(null);
    }
  };

  // ---------------- FETCH SUBSCRIPTIONS ----------------
  const fetchSubscriptions = async () => {
    try {
      setLoadingSubscriptions(true);
      const res = await Http.get("/v1/subscription-plans/all/details");
      setSubscriptionPlans(res.data || []);
    } catch (err) {
      console.error("Failed to load subscriptions", err);
    } finally {
      setLoadingSubscriptions(false);
    }
  };

  // ---------------- FETCH ORGANIZATIONS ----------------
  const fetchOrganizations = async () => {
    try {
      setLoadingOrgs(true);
      const res = await Http.get("/v1/OrganizationSubscription");
      const data: OrgSubscription[] = res.data || [];
      setOrgSubscriptions(data);

      // ✅ AUTO SELECT FIRST ORG + PLAN
      if (data.length > 0) {
        setSelectedOrgSubscriptionId(data[0].orgSubscriptionId);
        // setSelectedOrgId(data[0].organizationId);
        setSelectedPlanId(data[0].planId);
        setSelectedOrgSubscription(data[0]);
      }


    } catch (err) {
      console.error("Failed to load organizations", err);
    } finally {
      setLoadingOrgs(false);
    }
  };
  const didFetch = useRef(false);
  useEffect(() => {
    if (didFetch.current) return;
      didFetch.current = true;
    fetchSubscriptions();
    fetchOrganizations();
  }, []);

  // ---------------- DRAWER ----------------
  const openAddTenant = () => {
    setDrawerMode("add");
    setEditingTenant(null);
    setDrawerOpen(true);
  };

  const openEditTenant = (tenant: OrgSubscription) => {
    setDrawerMode("edit");
    setEditingTenant(tenant);
    setDrawerOpen(true);
  };

  return (
    <div
      className={`min-h-screen p-6 ${
        isDarkMode ? "bg-gray-900 text-gray-100" : "bg-gray-50 text-gray-900"
      }`}
    >
      <Typography variant="h5" fontWeight={700} mb={2}>
        Application Administrator
      </Typography>

      {/* ================= ORGANIZATION INFO ================= */}
      <div
        className={`rounded-lg border p-4 mb-6 ${
          isDarkMode ? "border-gray-700 bg-gray-800" : "border-gray-200 bg-white"
        }`}
      >
        <Stack direction="row" spacing={3}>
          {/* ORGANIZATION */}
          <FormControl fullWidth>
            <InputLabel>Organization</InputLabel>
            {loadingSubscriptions ? (
              <div className="flex items-center justify-center h-[56px]">
                <CircularProgress size={22} />
              </div>
            ) : (
            <Select
              label="Organization"
              value={selectedOrgSubscriptionId}
              onChange={(e) => {
                const subId = Number(e.target.value);
                setSelectedOrgSubscriptionId(subId);

                const selectedOrg = orgSubscriptions.find(
                  (o) => o.orgSubscriptionId === subId
                );

                setSelectedOrgSubscription(selectedOrg || null);
                // setSelectedOrgId(selectedOrg?.organizationId || "");
                setSelectedPlanId(selectedOrg?.planId || "");
              }}
            >
              {orgSubscriptions.map((org) => (
                <MenuItem
                  key={org.orgSubscriptionId}
                  value={org.orgSubscriptionId}
                >
                  {org.organizationName}
                </MenuItem>
              ))}
            </Select>

            )}
          </FormControl>

          {/* LICENSE */}
          <FormControl fullWidth>
            <InputLabel>License Type</InputLabel>

            {loadingSubscriptions ? (
              <div className="flex items-center justify-center h-[56px]">
                <CircularProgress size={22} />
              </div>
            ) : (
              <Select
                label="License Type"
                value={selectedPlanId}
                onChange={(e) => setSelectedPlanId(Number(e.target.value))}
              >
                {subscriptionPlans.map((plan) => (
                  <MenuItem key={plan.planId} value={plan.planId}>
                    {plan.planName}
                  </MenuItem>
                ))}
              </Select>
            )}
          </FormControl>

          <Button
            variant="contained"
            disabled={
              !selectedOrgSubscription ||
              selectedPlanId === selectedOrgSubscription.planId
            }
            sx={{ mt: 2, alignSelf: "flex-end" }}
            onClick={async () => {
            if (!selectedOrgSubscription) return;

            try {
              // 📅 Dates
              const startDate = new Date();
              const endDate = new Date();
              endDate.setDate(startDate.getDate() + 30);

              // 📦 Request body
              const payload = {
                planId: selectedPlanId,
                startDate: startDate.toISOString(),
                endDate: endDate.toISOString(),
                isActive: true,
              };

              // 🚀 Update backend
              await Http.put(
                `/v1/OrganizationSubscription/${selectedOrgSubscription.orgSubscriptionId}`,
                payload
              );

              // 2️⃣ Find updated plan name
              const updatedPlan = subscriptionPlans.find(
                (p) => p.planId === selectedPlanId
              );

              // 3️⃣ Update org list (table + dropdown sync)
              setOrgSubscriptions((prev:any) =>
                prev.map((org:any) =>
                  org.orgSubscriptionId === selectedOrgSubscription.orgSubscriptionId
                    ? {
                        ...org,
                        planId: selectedPlanId,
                        planName: updatedPlan?.planName || org.planName,
                      }
                    : org
                )
              );

              // 4️⃣ Update selected org reference (disables button again)
              setSelectedOrgSubscription((prev:any) =>
                prev
                  ? {
                      ...prev,
                      planId: selectedPlanId,
                      planName: updatedPlan?.planName || prev.planName,
                    }
                  : prev
              );
            } catch (err) {
              console.error("Failed to update license", err);
            }
          }}

          >
            Update License
          </Button>


        </Stack>
      </div>

      {/* ================= TENANTS SECTION ================= */}
      <div
        className={`rounded-lg border p-4 ${
          isDarkMode ? "border-gray-700 bg-gray-800" : "border-gray-200 bg-white"
        }`}
      >
        <Stack direction="row" justifyContent="space-between" mb={2}>
          <Typography variant="h6" fontWeight={600}>
            Tenants
          </Typography>

          <Button
            variant="contained"
            sx={{
              textTransform: "none",
              background: isDarkMode
                ? "linear-gradient(90deg,#3B82F6,#8B5CF6)"
                : "linear-gradient(90deg,#2563EB,#60A5FA)",
            }}
            onClick={openAddTenant}
          >
            Add New Tenant
          </Button>
        </Stack>

        <TextField placeholder="Find Tenant" size="small" fullWidth sx={{ mb: 3 }} />

        {/* TABLE */}
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead
              className={
                isDarkMode ? "bg-gray-700 text-blue-400" : "bg-gray-100 text-blue-600"
              }
            >
              <tr>
                <th className="px-4 py-2 text-left text-xs font-bold uppercase">Name</th>
                <th className="px-4 py-2 text-left text-xs font-bold uppercase">
                  License
                </th>
                <th className="px-4 py-2 text-left text-xs font-bold uppercase">
                  Start Date
                </th>
                <th className="px-4 py-2 text-left text-xs font-bold uppercase">
                  Expiry Date
                </th>
                <th className="px-4 py-2 text-right text-xs font-bold uppercase">
                  Action
                </th>
              </tr>
            </thead>


            <tbody
              className={
                isDarkMode ? "divide-y divide-gray-700" : "divide-y divide-gray-200"
              }
            >
              {loadingOrgs ? (
                <tr>
                  <td colSpan={2} className="py-6 text-center">
                    <CircularProgress size={24} />
                  </td>
                </tr>
              ) : orgSubscriptions.length === 0 ? (
                <tr>
                  <td colSpan={2} className="py-6 text-center opacity-70 italic">
                    No organizations found
                  </td>
                </tr>
              ) : (
                orgSubscriptions.map((org) => (
                  <tr
                    key={org.orgSubscriptionId}
                    className="hover:bg-indigo-500/10 transition cursor-pointer"
                    
                  >
                    {/* NAME */}
                    <td className="px-4 py-3" onClick={() => openEditTenant(org)}>
                      <Typography>{org.organizationName}</Typography>
                    </td>

                    {/* LICENSE */}
                    <td className="px-4 py-3">
                      <Chip
                        size="small"
                        label={org.planName}
                        color={org.isActive ? "success" : "default"}
                      />
                    </td>

                    {/* START DATE */}
                    <td className="px-4 py-3">
                      {org.startDate
                        ? new Date(org.startDate).toLocaleDateString()
                        : "-"}
                    </td>
                    
                    {/* EXPIRY DATE */}
                    <td className="px-4 py-3">
                      {org.endDate
                        ? new Date(org.endDate).toLocaleDateString()
                        : "-"}
                    </td>

                    {/* ACTION TOGGLE */}
                    <td className="px-4 py-3 text-right">
                      {toggleLoading === org.orgSubscriptionId ? (
                        <CircularProgress size={20} />
                      ) : (
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={org.isActive}
                            onChange={() => toggleTenantSubscription(org)}
                            className="sr-only peer"
                          />

                          {/* Background */}
                          <div
                            className={`w-12 h-6 rounded-full transition-colors
                            peer-checked:bg-green-500 bg-gray-300`}
                          />

                          {/* Knob */}
                          <div
                            className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full shadow
                            transition-transform peer-checked:translate-x-6"
                          />
                        </label>
                      )}
                    </td>
                  </tr>

                ))
              )}
            </tbody>
          </table>

          <TenantDrawer
            open={drawerOpen}
            onClose={() => setDrawerOpen(false)}
            mode={drawerMode}
            tenant={editingTenant}
            isDarkMode={isDarkMode}
          />
        </div>
      </div>
    </div>
  );
};

export default ApplicationAdministrator;
