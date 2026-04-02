// ====================================================================
// --- 5. SubscriptionCard Component
// ====================================================================
type Props = {
  subscription: any;
};

export default function SubscriptionCard({ subscription }: Props) {
  if (!subscription) return null;
  return (
    <div className="card p-4 border rounded shadow-sm">
      <h3 className="text-lg font-semibold">{subscription.planName}</h3>
      <p>Start: {new Date(subscription.startDate).toLocaleDateString()}</p>
      <p>End: {new Date(subscription.endDate).toLocaleDateString()}</p>
      <p>Status: {subscription.isActive ? "Active" : "Expired"}</p>
    </div>
  );
}
