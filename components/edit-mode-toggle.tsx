"use client";

import * as React from "react";
import { Loader2, Lock, Pencil } from "lucide-react";
import { useEditMode } from "./edit-mode-provider";
import { verifyEditModePassword } from "@/lib/auth/edit-mode-action";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function EditModeToggle() {
  const { isEditMode, setEditMode } = useEditMode();
  const [open, setOpen] = React.useState(false);
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  const handleClick = () => {
    if (isEditMode) {
      setEditMode(false);
      return;
    }

    setPassword("");
    setError(null);
    setOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading) return;

    setLoading(true);
    setError(null);

    try {
      const valid = await verifyEditModePassword(password);
      if (valid) {
        setEditMode(true);
        setOpen(false);
        setPassword("");
      } else {
        setError("Incorrect password");
      }
    } catch {
      setError("Failed to verify password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        aria-pressed={isEditMode}
        aria-label={isEditMode ? "Disable edit mode" : "Enable edit mode"}
        className={cn(
          "inline-flex h-9 items-center gap-1.5 border-2 px-2.5 font-mono text-[11px] font-black uppercase tracking-wider transition-all active:translate-x-[1px] active:translate-y-[1px] active:shadow-none",
          isEditMode
            ? "border-black bg-[#fde047] text-black shadow-[2px_2px_0px_0px_#000] dark:border-zinc-600 dark:bg-[#facc15] dark:text-black dark:shadow-[2px_2px_0px_0px_#000]"
            : "border-black bg-white text-black hover:bg-zinc-100 dark:border-zinc-700 dark:bg-[#141416] dark:text-zinc-300 dark:hover:border-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-100",
        )}
      >
        {isEditMode ? (
          <>
            <Pencil className="h-3.5 w-3.5" />
            <span>Edit</span>
          </>
        ) : (
          <>
            <Lock className="h-3.5 w-3.5" />
            <span>View</span>
          </>
        )}
      </button>

      <Dialog
        open={open}
        onOpenChange={(nextOpen) => {
          setOpen(nextOpen);
          if (!nextOpen) {
            setPassword("");
            setError(null);
          }
        }}
      >
        <DialogContent className="border-2 border-black bg-white p-6 shadow-[8px_8px_0px_0px_#000] sm:max-w-[360px] dark:border-zinc-700 dark:bg-[#141416] dark:shadow-[8px_8px_0px_0px_#000]">
          <DialogHeader>
            <DialogTitle className="font-mono text-sm font-black uppercase tracking-wider">
              Unlock Edit Mode
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div className="space-y-2">
              <Input
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="Enter password"
                autoFocus
                required
                className="h-11 border-2 border-black bg-white font-mono text-sm dark:border-zinc-700 dark:bg-[#0c0c0e]"
              />
              {error && (
                <p className="font-mono text-xs font-bold text-rose-600 dark:text-rose-400">
                  {error}
                </p>
              )}
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="h-10 w-full border-2 border-black bg-[#fde047] font-mono text-xs font-black uppercase tracking-wider text-black shadow-[3px_3px_0px_0px_#000] transition-all hover:bg-[#facc15] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none dark:border-zinc-600 dark:bg-[#facc15] dark:shadow-[3px_3px_0px_0px_#000]"
            >
              {loading && <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />}
              Unlock
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
