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
import { Plus, Loader2 } from "lucide-react";
import { createPaymentMethod } from "@/lib/db/payment-methods-actions";
import { toast } from "sonner";
import {
  } from "@/components/ui/select";

export function PaymentMethodForm() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    const name = formData.get("name") as string;
    const initialBalance = formData.get("initialBalance") as string;

    try {
      await createPaymentMethod({ name, initialBalance });
      toast.success("Payment method added!");
      setOpen(false);
    } catch {
      toast.error("Failed to add payment method");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="rounded-2xl">
          <Plus className="mr-2 h-4 w-4" /> Add Method
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[400px] rounded-3xl">
        <DialogHeader>
          <DialogTitle>New Payment Method</DialogTitle>
        </DialogHeader>
        <form action={handleSubmit} className="space-y-6 py-4">
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" name="name" placeholder="Cash Wallet, Bank Account, Credit Card" required className="rounded-xl h-11" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="initialBalance">Initial Balance ($)</Label>
              <Input id="initialBalance" name="initialBalance" type="number" step="0.01" defaultValue="0" className="rounded-xl h-11" />
            </div>
          </div>
          <DialogFooter>
            <Button disabled={loading} className="w-full rounded-2xl h-11">
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save Method
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
