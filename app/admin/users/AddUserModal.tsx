'use client';

import AddUser from './AddUser';

type Props = {
  open: boolean;
  onClose: () => void;
  onCreated?: () => void | Promise<void>;
};

export default function AddUserModal({ open, onClose, onCreated }: Props) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-t-2xl bg-white p-5 shadow-lg sm:rounded-md dark:bg-neutral-900">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold">Add user</h2>
          <button onClick={onClose} className="text-sm rounded-md border px-2 py-1">Close</button>
        </div>
        <AddUser
          onCreated={async () => {
            await onCreated?.();
            onClose();
          }}
        />
      </div>
    </div>
  );
}


