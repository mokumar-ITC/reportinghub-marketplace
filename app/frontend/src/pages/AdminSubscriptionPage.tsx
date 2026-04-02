import { useEffect, useState } from "react";
import {
  getOrgSubscriptions,
  createOrgSubscription,
  updateOrgSubscription,
  getOrgSubscriptionById,
  assignUserToSubscription,
  getUsersInOrgsub
} from "../services/SubscriptionApi";

export default function AdminSubscriptionPage() {
  const orgId = Number(localStorage.getItem("orgId") || 1);
  const [subs, setSubs] = useState<any[]>([]);
  // const [plans, setPlans] = useState<any[]>([]); // fetch plan list separately if needed
  const [selected, setSelected] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);

  useEffect(() => {
    fetch();
    // fetchPlans();
  }, []);

  async function fetch() {
    const res = await getOrgSubscriptions(orgId);
    setSubs(res.data);
  }

  async function onEdit(id: number) {
    const { data } = await getOrgSubscriptionById(id);
    setSelected(data);
    const usersRes = await getUsersInOrgsub(id);
    setUsers(usersRes.data);
  }

  async function onSave() {
    if (selected.orgSubscriptionId) {
      await updateOrgSubscription(selected.orgSubscriptionId, selected);
    } else {
      await createOrgSubscription({ ...selected, organizationId: orgId });
    }
    fetch();
  }

  async function assignUser(userId: number) {
    await assignUserToSubscription({ orgSubscriptionId: selected.orgSubscriptionId, userId });
    const res = await getUsersInOrgsub(selected.orgSubscriptionId);
    setUsers(res.data);
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl mb-4">Admin — Manage Subscriptions</h1>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <h2>Subscriptions</h2>
          {subs.map(s => (
            <div key={s.orgSubscriptionId} className="p-2 border rounded mb-2">
              <div className="flex justify-between">
                <div>
                  <strong>{s.planName}</strong><br />
                  {new Date(s.startDate).toLocaleDateString()} - {new Date(s.endDate).toLocaleDateString()}
                </div>
                <div>
                  <button onClick={() => onEdit(s.orgSubscriptionId)} className="btn">Edit</button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div>
          <h2>{selected ? "Edit Subscription" : "New Subscription"}</h2>
          {selected && (
            <div>
              <label>PlanId</label>
              <input value={selected.planId} onChange={e => setSelected({...selected, planId: Number(e.target.value)})}/>
              <label>Start</label>
              <input type="date" value={selected.startDate?.split('T')[0]} onChange={e => setSelected({...selected, startDate: e.target.value})}/>
              <label>End</label>
              <input type="date" value={selected.endDate?.split('T')[0]} onChange={e => setSelected({...selected, endDate: e.target.value})}/>
              <button onClick={onSave} className="btn">Save</button>
            </div>
          )}

          {selected && (
            <div>
              <h3>Assigned Users</h3>
              {users.map(u => <div key={u.userId}>{u.fullName} ({u.email})</div>)}
              <div>
                <label>UserId to assign</label>
                <input id="assignUserId" />
                <button onClick={() => assignUser(Number((document.getElementById("assignUserId") as HTMLInputElement).value))}>Assign</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
