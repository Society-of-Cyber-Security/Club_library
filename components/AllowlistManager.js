"use client";
import { useFormState } from "react-dom";
import {
  addAllowlistEntry,
  removeAllowlistEntry,
  updateAllowlistRole,
} from "@/app/(members)/admin/actions";
import SubmitButton from "@/components/SubmitButton";

const field = "rounded-lg border border-line bg-panel px-3 py-2 text-sm text-white";

const ROLE_STYLES = {
  super_admin: "border-amber/40 bg-amber/15 text-amber",
  admin: "border-accent/40 bg-accent/15 text-accent",
  member: "border-line bg-panel text-muted",
};

const ROLE_LABELS = {
  super_admin: "Super Admin",
  admin: "Admin",
  member: "Member",
};

function Feedback({ state }) {
  if (!state?.error && !state?.success) return null;
  return (
    <p
      role={state.error ? "alert" : "status"}
      className={`mt-2 text-sm ${state.error ? "text-red-400" : "text-green-400"}`}
    >
      {state.error || state.success}
    </p>
  );
}

function AllowlistRow({ entry, canManageRoles }) {
  const [roleState, roleAction] = useFormState(updateAllowlistRole, null);
  const [removeState, removeAction] = useFormState(removeAllowlistEntry, null);

  const isSuper = entry.isSuperAdmin || entry.role === "super_admin";
  const canEditRole = canManageRoles && !isSuper;
  const canRemove = !isSuper && (canManageRoles || entry.role === "member");

  return (
    <li className="grid gap-3 py-3.5 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="break-all font-medium text-white">{entry.email}</span>
          <span
            className={`inline-flex items-center rounded border px-2 py-0.5 text-xs font-medium ${
              ROLE_STYLES[entry.role] || ROLE_STYLES.member
            }`}
          >
            {ROLE_LABELS[entry.role] || "Member"}
          </span>
        </div>
      </div>

      {canEditRole ? (
        <form action={roleAction} className="flex items-center gap-2">
          <input type="hidden" name="email" value={entry.email} />
          <select
            name="role"
            defaultValue={entry.role}
            aria-label={`Role for ${entry.email}`}
            className={field}
          >
            <option value="member">Member</option>
            <option value="admin">Admin</option>
          </select>
          <SubmitButton
            pendingText="Saving…"
            className="rounded-md border border-accent/40 px-2.5 py-1.5 text-xs font-medium text-accent hover:bg-accent/10"
          >
            Save
          </SubmitButton>
        </form>
      ) : (
        <span className="text-xs text-muted">
          {isSuper ? "Protected owner" : "Role locked"}
        </span>
      )}

      <form action={removeAction} className="sm:justify-self-end">
        <input type="hidden" name="email" value={entry.email} />
        <SubmitButton
          pendingText="Removing…"
          disabled={!canRemove}
          className="text-sm text-red-400 hover:underline"
        >
          {isSuper ? "Super admin" : canRemove ? "Remove" : "Admin locked"}
        </SubmitButton>
      </form>

      {(roleState?.error || roleState?.success || removeState?.error || removeState?.success) && (
        <div className="sm:col-span-3">
          <Feedback state={roleState} />
          <Feedback state={removeState} />
        </div>
      )}
    </li>
  );
}

export default function AllowlistManager({
  entries,
  canManageRoles = false,
  superAdminEmail,
}) {
  const [addState, addAction] = useFormState(addAllowlistEntry, null);

  return (
    <>
      {!canManageRoles && (
        <div
          role="note"
          className="mt-4 rounded-lg border border-amber/30 bg-amber/10 px-4 py-3 text-sm text-amber"
        >
          Role changes are restricted. Only the Super Admin (
          <span className="font-mono">{superAdminEmail}</span>) can promote, demote, or remove
          administrators. As an admin, you can add or remove members.
        </div>
      )}

      <form
        action={addAction}
        className="mt-6 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto_auto]"
      >
        <label className="sr-only" htmlFor="allowlist-email">
          Email address
        </label>
        <input
          id="allowlist-email"
          name="email"
          type="email"
          required
          placeholder="member@example.com"
          className={field}
        />

        {canManageRoles ? (
          <>
            <label className="sr-only" htmlFor="allowlist-role">
              Role
            </label>
            <select id="allowlist-role" name="role" defaultValue="member" className={field}>
              <option value="member">Member</option>
              <option value="admin">Admin</option>
            </select>
          </>
        ) : (
          <>
            <input type="hidden" name="role" value="member" />
            <span className="inline-flex items-center rounded-lg border border-line bg-panel px-3 py-2 text-sm text-muted">
              Role: Member
            </span>
          </>
        )}

        <SubmitButton
          pendingText="Adding…"
          className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-ink hover:brightness-110"
        >
          Add email
        </SubmitButton>
      </form>
      <Feedback state={addState} />

      <ul className="mt-6 divide-y divide-line border-y border-line">
        {entries.length === 0 && (
          <li className="py-5 text-muted">No allowlisted accounts found.</li>
        )}
        {entries.map((entry) => (
          <AllowlistRow
            key={entry.email}
            entry={entry}
            canManageRoles={canManageRoles}
          />
        ))}
      </ul>
    </>
  );
}
