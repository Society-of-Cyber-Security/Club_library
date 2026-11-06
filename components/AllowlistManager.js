"use client";
import { useFormState } from "react-dom";
import { addAllowlistEntry, removeAllowlistEntry, updateAllowlistRole } from "@/app/(members)/admin/actions";

const field = "rounded-lg border border-line bg-panel px-3 py-2 text-sm";

function Feedback({ state }) {
  if (!state?.error && !state?.success) return null;
  return <p role={state.error ? "alert" : "status"} className={`mt-2 text-sm ${state.error ? "text-red-400" : "text-green-400"}`}>{state.error || state.success}</p>;
}

function AllowlistRow({ entry }) {
  const [roleState, roleAction] = useFormState(updateAllowlistRole, null);
  const [removeState, removeAction] = useFormState(removeAllowlistEntry, null);

  return (
    <li className="grid gap-3 py-3 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center">
      <span className="break-all font-medium text-white">{entry.email}</span>
      <form action={roleAction} className="flex items-center gap-2">
        <input type="hidden" name="email" value={entry.email} />
        <select name="role" defaultValue={entry.role} aria-label={`Role for ${entry.email}`} className={field}>
          <option value="member" disabled={entry.isBootstrap}>Member</option>
          <option value="admin">Admin</option>
        </select>
        <button className="text-sm text-accent hover:underline">Save</button>
      </form>
      <form action={removeAction}>
        <input type="hidden" name="email" value={entry.email} />
        <button disabled={entry.isBootstrap} className="text-sm text-red-400 hover:underline disabled:cursor-not-allowed disabled:opacity-50">
          {entry.isBootstrap ? "Bootstrap admin" : "Remove"}
        </button>
      </form>
      <div className="sm:col-span-3">
        <Feedback state={roleState} />
        <Feedback state={removeState} />
      </div>
    </li>
  );
}

export default function AllowlistManager({ entries }) {
  const [addState, addAction] = useFormState(addAllowlistEntry, null);
  return (
    <>
      <form action={addAction} className="mt-6 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
        <label className="sr-only" htmlFor="allowlist-email">Email address</label>
        <input id="allowlist-email" name="email" type="email" required placeholder="member@example.com" className={field} />
        <label className="sr-only" htmlFor="allowlist-role">Role</label>
        <select id="allowlist-role" name="role" defaultValue="member" className={field}>
          <option value="member">Member</option>
          <option value="admin">Admin</option>
        </select>
        <button className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-ink">Add email</button>
      </form>
      <Feedback state={addState} />
      <ul className="mt-6 divide-y divide-line border-y border-line">
        {entries.length === 0 && <li className="py-5 text-muted">No allowlisted accounts found.</li>}
        {entries.map((entry) => <AllowlistRow key={entry.email} entry={entry} />)}
      </ul>
    </>
  );
}
