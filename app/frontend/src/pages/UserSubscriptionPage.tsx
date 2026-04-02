import { useEffect, useState } from "react";
import { getOrgSubscriptions } from "../services/SubscriptionApi";
import SubscriptionCard from "../components/SubscriptionCard";

export default function UserSubscriptionPage() {
  const [subscriptions, setSubscriptions] = useState<any[]>([]);
  const getUser = localStorage.getItem("app_user") || localStorage.getItem("app_user");
  const user = getUser ? JSON.parse(getUser) : null;
  const orgId = user?.organizationId;

  useEffect(() => {
    fetch();
  }, []);

  async function fetch() {
    try {
      
      const res = await getOrgSubscriptions(orgId);
      setSubscriptions(res.data);
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl mb-4">My Organization Subscriptions</h1>
      {subscriptions.map((s) => (
        <SubscriptionCard key={s.orgSubscriptionId} subscription={s} />
      ))}
    </div>
  );
}
