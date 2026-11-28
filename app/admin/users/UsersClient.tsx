"use client";

import { useCallback, useEffect, useState } from "react";
import AddUserModal from "./AddUserModal";
import EditUserModal from "./EditUserModal";
import AlertModal from "../_components/AlertModal";
import { RemoteImage } from "@/app/_components/RemoteImage";
import { friendlyErrorMessage, messageFromApiBody } from "@/lib/friendly-error";

type User = {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  createdAt: string;
  imageUrl?: string | null;
};

export default function UsersClient() {
  const [users, setUsers] = useState<User[]>([]);
  const [listLoading, setListLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [selected, setSelected] = useState<User | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [alertMessage, setAlertMessage] = useState<string | null>(null);
  const [alertTitle, setAlertTitle] = useState("Something went wrong");

  const loadUsers = useCallback(async () => {
    setListLoading(true);
    try {
      const res = await fetch("/api/users", { cache: "no-store" });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setUsers([]);
        setAlertTitle("Couldn’t load users");
        setAlertMessage(messageFromApiBody(data, "Failed to load users"));
        return;
      }
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      setUsers([]);
      setAlertTitle("Couldn’t load users");
      setAlertMessage(
        friendlyErrorMessage(
          err,
          "Network error — could not reach the server. Check your connection and try again.",
        ),
      );
    } finally {
      setListLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  useEffect(() => {
    if (!savedNotice) return;
    const id = window.setTimeout(() => setSavedNotice(null), 3000);
    return () => window.clearTimeout(id);
  }, [savedNotice]);

  function showSavedNotice(message: string) {
    setSavedNotice(message);
  }

  async function handleUserCreated() {
    await loadUsers();
    showSavedNotice("Saved to database");
  }

  async function handleUserUpdated() {
    await loadUsers();
    showSavedNotice("Changes saved to database");
  }

  async function handleDelete(u: User) {
    if (!confirm("Delete this user?")) return;
    try {
      const res = await fetch(`/api/users/${u.id}`, { method: "DELETE" });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setAlertTitle("Couldn’t delete user");
        setAlertMessage(messageFromApiBody(data, "Failed to delete user"));
        return;
      }
      await loadUsers();
      showSavedNotice("Deleted from database");
    } catch (err) {
      setAlertTitle("Couldn’t delete user");
      setAlertMessage(
        friendlyErrorMessage(
          err,
          "Network error — could not reach the server. Check your connection and try again.",
        ),
      );
    }
  }

  return (
    <div className="space-y-6 px-4 py-6 sm:px-8 sm:py-8">
      <h1 className="text-2xl font-semibold mb-4">Users</h1>
      <div className="space-y-6 rounded-md overflow-hidden dark:bg-neutral-900">
        <div className="flex flex-wrap items-center gap-3 bg-white p-3">
          <input className="min-w-0 flex-1 text-sm border rounded px-2 py-1 bg-transparent sm:max-w-xs" placeholder="Search users..." />
          {savedNotice && (
            <span className="text-xs text-green-700 bg-green-50 border border-green-200 rounded px-2 py-1">
              {savedNotice}
            </span>
          )}
          <button
            type="button"
            onClick={() => void loadUsers()}
            className="text-sm rounded-md border px-3 py-2"
            disabled={listLoading}
          >
            Refresh
          </button>
          <button onClick={() => setOpen(true)} className="text-sm rounded-md bg-red-500 text-white px-3 py-2">
            Add user
          </button>
        </div>
        <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm bg-white ">
          <thead className="bg-gray-800 text-gray-50 rounded text-left">
            <tr>
              <th className="px-3 py-2">User</th>
              <th className="px-3 py-2">Email</th>
              <th className="px-3 py-2">Role</th>
              <th className="px-3 py-2">Status</th>
              <th className="px-3 py-2 w-0"></th>
            </tr>
          </thead>
          <tbody>
            {listLoading ? (
              <tr>
                <td className="px-3 py-4" colSpan={5}>
                  Loading users...
                </td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td className="px-3 py-4" colSpan={5}>
                  No users yet.
                </td>
              </tr>
            ) : (
              users.map((u) => (
                <tr key={u.id}>
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-2">
                      {u.imageUrl ? (
                        <RemoteImage
                          src={u.imageUrl}
                          alt={u.name}
                          width={32}
                          height={32}
                          className="rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-gray-200" />
                      )}
                      <span>{u.name}</span>
                    </div>
                  </td>
                  <td className="px-3 py-2">{u.email}</td>
                  <td className="px-3 py-2">{u.role}</td>
                  <td className="px-3 py-2">{u.status}</td>
                  <td className="px-3 py-2 text-right flex space-x-2">
                    <button
                      onClick={() => {
                        setSelected(u);
                        setEditOpen(true);
                      }}
                      className="px-2 py-1 text-xs rounded border"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(u)}
                      className="px-2 py-1 text-xs rounded border border-red-500 text-red-600"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        </div>
      </div>
      <AddUserModal open={open} onClose={() => setOpen(false)} onCreated={handleUserCreated} />
      <EditUserModal open={editOpen} onClose={() => setEditOpen(false)} onUpdated={handleUserUpdated} user={selected} />
      <AlertModal
        open={!!alertMessage}
        tone="error"
        title={alertTitle}
        message={alertMessage || ""}
        onClose={() => setAlertMessage(null)}
      />
    </div>
  );
}
