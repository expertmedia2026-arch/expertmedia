"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import AlertModal from "@/app/admin/_components/AlertModal";
import { friendlyErrorMessage, messageFromApiBody } from "@/lib/friendly-error";
import { HrPage, PageHero, Panel } from "../_components/ui";

export default function HrSettingsPage() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [alertOpen, setAlertOpen] = useState(false);
  const [alertTone, setAlertTone] = useState<"error" | "success">("error");
  const [alertTitle, setAlertTitle] = useState("");
  const [alertMessage, setAlertMessage] = useState("");

  function showAlert(tone: "error" | "success", title: string, message: string) {
    setAlertTone(tone);
    setAlertTitle(title);
    setAlertMessage(message);
    setAlertOpen(true);
  }

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/me");
        const data = await res.json().catch(() => null);
        if (!res.ok) {
          if (!cancelled) {
            showAlert("error", "Couldn’t load settings", messageFromApiBody(data, "Failed to load your profile"));
          }
          return;
        }
        if (data?.kind === "user" && data.profile) {
          if (!cancelled) {
            setEmail(data.profile.email || "");
            setName(data.profile.name || "");
            setPreview(data.profile.imageUrl || null);
          }
        } else if (!cancelled) {
          showAlert("error", "Couldn’t load settings", "Only user accounts can manage settings here.");
        }
      } catch (err) {
        if (!cancelled) {
          showAlert(
            "error",
            "Couldn’t load settings",
            friendlyErrorMessage(err, "Network error — could not reach the server."),
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result as string);
    reader.readAsDataURL(file);
  }

  function clearAvatarSelection() {
    setPreview(null);
    if (fileRef.current) fileRef.current.value = "";
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();

    const hasPassword = Boolean(password || passwordConfirm);
    const hasAvatar = Boolean(fileRef.current?.files?.[0]);
    const hasName = Boolean(name.trim());

    if (hasPassword) {
      if (password !== passwordConfirm) {
        showAlert("error", "Passwords don’t match", "Make sure both password fields are the same.");
        return;
      }
      if (password.length < 6) {
        showAlert("error", "Password too short", "Password must be at least 6 characters.");
        return;
      }
    }

    if (!hasPassword && !hasAvatar && !hasName) {
      showAlert("error", "Nothing to save", "Change your photo, name, or password before saving.");
      return;
    }

    setSaving(true);
    try {
      const form = new FormData();
      if (hasName) form.append("name", name.trim());
      if (hasPassword) form.append("password", password);
      if (hasAvatar && fileRef.current?.files?.[0]) {
        form.append("avatar", fileRef.current.files[0]);
      }

      const res = await fetch("/api/me", { method: "PATCH", body: form });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        showAlert("error", "Couldn’t save settings", messageFromApiBody(data, "Failed to update profile"));
        return;
      }

      setPassword("");
      setPasswordConfirm("");
      if (fileRef.current) fileRef.current.value = "";
      if (typeof data?.imageUrl === "string") setPreview(data.imageUrl);
      if (typeof data?.name === "string") setName(data.name);

      const parts: string[] = [];
      if (hasAvatar) parts.push("profile photo");
      if (hasName) parts.push("name");
      if (hasPassword) parts.push("password");
      showAlert("success", "Settings saved", `Updated ${parts.join(", ")} successfully.`);
      router.refresh();
    } catch (err) {
      showAlert(
        "error",
        "Couldn’t save settings",
        friendlyErrorMessage(err, "Network error — could not reach the server."),
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <HrPage>
      <PageHero
        title="Settings"
        description="Update your profile photo and password. Email stays the same."
      />

      <Panel title="Account">
        {loading ? (
          <p className="text-sm text-neutral-500 dark:text-neutral-400">Loading your account…</p>
        ) : (
          <form onSubmit={onSubmit} className="space-y-5">
            <div className="flex flex-col items-center gap-2">
              <div
                className="relative flex h-24 w-24 cursor-pointer items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-neutral-300 bg-neutral-50 transition-colors hover:border-red-400 dark:border-neutral-600 dark:bg-neutral-800"
                onClick={() => fileRef.current?.click()}
                title="Click to change profile photo"
              >
                {preview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={preview} alt="Profile preview" className="h-full w-full object-cover" />
                ) : (
                  <span className="px-2 text-center text-xs text-neutral-400">Add photo</span>
                )}
              </div>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onFileChange} />
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="text-xs text-red-600 hover:underline dark:text-red-400"
                >
                  Change profile photo
                </button>
                {preview && (
                  <button
                    type="button"
                    onClick={clearAvatarSelection}
                    className="text-xs text-neutral-500 hover:text-red-600 dark:text-neutral-400"
                  >
                    Clear preview
                  </button>
                )}
              </div>
            </div>

            <div className="grid gap-1">
              <label htmlFor="hr-name" className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
                Name
              </label>
              <input
                id="hr-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="rounded-md border border-neutral-200 px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-950"
              />
            </div>

            <div className="grid gap-1">
              <label htmlFor="hr-email" className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
                Email
              </label>
              <input
                id="hr-email"
                value={email}
                readOnly
                className="cursor-not-allowed rounded-md border border-neutral-200 bg-neutral-100 px-3 py-2 text-sm text-neutral-600 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-400"
              />
            </div>

            <div className="border-t border-neutral-100 pt-4 dark:border-neutral-800">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
                Change password
              </p>
              <div className="space-y-4">
                <div className="grid gap-1">
                  <label htmlFor="hr-password" className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
                    New password
                  </label>
                  <input
                    id="hr-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="new-password"
                    minLength={6}
                    placeholder="Leave blank to keep current"
                    className="rounded-md border border-neutral-200 px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-950"
                  />
                </div>

                <div className="grid gap-1">
                  <label htmlFor="hr-password-confirm" className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
                    Confirm new password
                  </label>
                  <input
                    id="hr-password-confirm"
                    type="password"
                    value={passwordConfirm}
                    onChange={(e) => setPasswordConfirm(e.target.value)}
                    autoComplete="new-password"
                    minLength={6}
                    placeholder="Repeat if changing password"
                    className="rounded-md border border-neutral-200 px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-950"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-red-500 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-red-600 disabled:opacity-60"
            >
              {saving ? "Saving…" : "Save changes"}
            </button>
          </form>
        )}
      </Panel>

      <AlertModal
        open={alertOpen}
        tone={alertTone}
        title={alertTitle}
        message={alertMessage}
        onClose={() => setAlertOpen(false)}
      />
    </HrPage>
  );
}
