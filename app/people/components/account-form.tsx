"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Loader2 } from "lucide-react";
import { createAccount, updateAccount } from "@/lib/db/accounts-actions";
import { toast } from "sonner";

interface AccountFormProps {
  account?: {
    id: string;
    name: string;
    description: string | null;
  };
  trigger?: React.ReactNode;
}

export function AccountForm({ account, trigger }: AccountFormProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    const name = formData.get("name") as string;
    const description = formData.get("description") as string;

    try {
      if (account) {
        await updateAccount(account.id, { name, description });
        toast.success("Person updated successfully");
      } else {
        await createAccount({ name, description });
        toast.success("Person added successfully");
      }
      setOpen(false);
    } catch (error) {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button className="rounded-2xl px-2">
            <Plus className="mr-2 h-4 w-4" /> Add Person
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] rounded-3xl">
        <DialogHeader>
          <DialogTitle>
            {account ? "Edit Person" : "Add New Person"}
          </DialogTitle>
        </DialogHeader>
        <form action={handleSubmit} className="space-y-6 py-4">
          <div className="grid gap-2">
            <Label htmlFor="name">Full Name</Label>
            <Input
              id="name"
              name="name"
              defaultValue={account?.name}
              placeholder="e.g. Alice Smith"
              required
              className="rounded-xl h-12"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="description">Notes (Optional)</Label>
            <Textarea
              id="description"
              name="description"
              defaultValue={account?.description || ""}
              placeholder="How do you know this person?"
              className="rounded-xl min-h-[100px]"
            />
          </div>
          <DialogFooter>
            <Button
              type="submit"
              disabled={loading}
              className="w-full rounded-2xl h-12 font-bold shadow-lg shadow-primary/20"
            >
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {account ? "Update" : "Save Person"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
