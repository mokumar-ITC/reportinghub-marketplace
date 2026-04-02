import { useEffect, useState } from "react";
import Http from "../services/HttpService";
import { CircularProgress } from "@mui/material";

interface SubscriptionFeature {
  featureId: number;
  featureName: string;
}

interface SubscriptionPlan {
  planId: number;
  planName: string;
  description: string;
  priceMonthly: number;
  priceYearly: number;
  isActive: boolean;
  features: SubscriptionFeature[];
}

interface SubscriptionPlansProps {
  isDarkMode: boolean;
}

const SubscriptionPlans = ({ isDarkMode }: SubscriptionPlansProps) => {
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [loading, setLoading] = useState(false);
  const textClasses = isDarkMode ? "text-gray-200" : "text-gray-800";
  const cardClasses = isDarkMode
    ? "bg-gray-800 border border-gray-700 shadow-xl"
    : "bg-white border border-gray-200 shadow-md";

  // LOAD DATA
  const fetchPlans = async () => {
    try {
      setLoading(true);
      const res = await Http.get<any>("/v1/subscription-plans/all/details");
      setPlans(res.data);
      setLoading(false);
    } catch (err) {
      console.error("Error loading plans", err);
      setLoading(false);
    }
  };

  // TOGGLE ACTIVE/INACTIVE
  const toggleActive = async (planId: number) => {
    try {
        setLoading(true);
        await Http.put<any>(`/v1/subscription-plans/${planId}`, {
            isActive: !plans.find((p) => p.planId === planId)?.isActive,
        });
      // Update UI locally
      setPlans((prev) =>
        prev.map((p) =>
          p.planId === planId ? { ...p, isActive: !p.isActive } : p
        )
      );
      setLoading(false);
    } catch (err) {
      console.error("Error toggling plan", err);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  return (
    <main className="min-h-screen p-6">
      <h1 className={`text-3xl font-bold mb-6 ${textClasses}`}>
        Subscription Plans
      </h1>
      {loading && (
        <div className="flex justify-center py-4">
            <CircularProgress />
        </div>
        )}  
      {loading ? (
        <p className={textClasses}>Loading...</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <div
              key={plan.planId}
              className={`p-6 rounded-xl transition ${cardClasses}`}
            >
              {/* Header */}
              <div className="flex justify-between items-center mb-4">
                <h2 className={`text-2xl font-bold ${textClasses}`}>
                  {plan.planName}
                </h2>

                {/* Toggle Switch */}
                <label className="relative inline-flex items-center cursor-pointer">
                    <input
                        type="checkbox"
                        checked={plan.isActive}
                        onChange={() => toggleActive(plan.planId)}
                        className="sr-only peer"
                    />

                    {/* Background */}
                    <div className="
                        w-12 h-6 
                        bg-gray-300 
                        rounded-full 
                        peer 
                        peer-checked:bg-green-500 
                        peer-focus:ring-2 peer-focus:ring-green-300 
                        transition-colors
                    "></div>

                    {/* White circle */}
                    <div className="
                        absolute left-1 top-1 
                        w-4 h-4 
                        bg-white 
                        rounded-full 
                        shadow 
                        transition-transform 
                        peer-checked:translate-x-6
                    "></div>
                    </label>
              </div>

              <p className={`opacity-80 mb-4 ${textClasses}`}>
                {plan.description}
              </p>

              {/* Price */}
              <p className="text-xl font-semibold text-indigo-400 mb-3">
                ₹{plan.priceMonthly}/mo
                <span className="text-sm opacity-60 ml-2">
                  (₹{plan.priceYearly}/yr)
                </span>
              </p>

              {/* Features */}
              <h3 className={`text-lg font-semibold mt-4 mb-2 ${textClasses}`}>
                Features:
              </h3>
              <ul className="list-disc ml-5 space-y-1">
                {plan.features.map((f) => (
                  <li
                    key={f.featureId}
                    className={`text-sm ${textClasses} opacity-90`}
                  >
                    {f.featureName}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </main>
  );
};

export default SubscriptionPlans;
