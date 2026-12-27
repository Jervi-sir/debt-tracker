"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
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
import {
  Plus,
  Loader2,
  ArrowUpRight,
  ArrowDownLeft,
  Pencil,
  ImageIcon,
  X,
} from "lucide-react";
import {
  createTransaction,
  updateTransaction,
} from "@/lib/db/transactions-actions";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { supabase } from "@/lib/supabase";
import Image from "next/image";
import { ScrollArea } from "@/components/ui/scroll-area";

const TRANSACTION_CURRENCIES = ["DZD", "EUR", "USD", "USDT", "OTHER"] as const;
const PROOFS_BUCKET = "proofs";

type TransactionFormMode = "create" | "edit";

type TransactionFormTransaction = {
  id: string;
  accountId: string;
  accountName: string;
  paymentMethodId: string;
  amount: string;
  currency: (typeof TRANSACTION_CURRENCIES)[number];
  type: "SEND" | "RECEIVE";
  note: string | null;
  attachmentUrl: string | null;
  extraAttachmentUrls?: string[];
  date: string | Date;
};

interface TransactionFormProps {
  accounts: { id: string; name: string }[];
  paymentMethods: { id: string; name: string }[];
  trigger?: React.ReactNode;
  buttonClassName?: string;
  defaultAccountId?: string;
  mode?: TransactionFormMode;
  transaction?: TransactionFormTransaction;
}

function formatDateInputValue(value: string | Date) {
  return new Date(value).toISOString().split("T")[0];
}

async function compressImage(file: File) {
  if (!file.type.startsWith("image/")) {
    return file;
  }

  const imageUrl = URL.createObjectURL(file);

  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new window.Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("Failed to load image"));
      img.src = imageUrl;
    });

    const maxDimension = 1600;
    const scale = Math.min(
      maxDimension / image.width,
      maxDimension / image.height,
      1,
    );
    const width = Math.max(1, Math.round(image.width * scale));
    const height = Math.max(1, Math.round(image.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext("2d");

    if (!context) {
      return file;
    }

    context.drawImage(image, 0, 0, width, height);

    const outputType = file.type === "image/png" ? "image/png" : "image/jpeg";
    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, outputType, 0.78);
    });

    if (!blob || blob.size >= file.size) {
      return file;
    }

    const nextExtension = outputType === "image/png" ? "png" : "jpg";
    const baseName = file.name.replace(/\.[^.]+$/, "");

    return new File([blob], `${baseName}.${nextExtension}`, {
      type: outputType,
      lastModified: Date.now(),
    });
  } finally {
    URL.revokeObjectURL(imageUrl);
  }
}

export function TransactionForm({
  accounts,
  paymentMethods,
  trigger,
  buttonClassName,
  defaultAccountId,
  mode = "create",
  transaction,
}: TransactionFormProps) {
  const initialValues = useMemo(
    () => ({
      accountId: transaction?.accountId ?? defaultAccountId ?? "",
      paymentMethodId: transaction?.paymentMethodId ?? "",
      amount: transaction?.amount ?? "",
      currency: transaction?.currency ?? "DZD",
      date: transaction
        ? formatDateInputValue(transaction.date)
        : new Date().toISOString().split("T")[0],
      note: transaction?.note ?? "",
      type: transaction?.type ?? "SEND",
      attachmentUrl: transaction?.attachmentUrl ?? null,
      extraAttachmentUrls: transaction?.extraAttachmentUrls ?? [],
    }),
    [defaultAccountId, transaction],
  );

  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [type, setType] = useState<"SEND" | "RECEIVE">(initialValues.type);
  const [accountId, setAccountId] = useState(initialValues.accountId);
  const [paymentMethodId, setPaymentMethodId] = useState(
    initialValues.paymentMethodId,
  );
  const [amount, setAmount] = useState(initialValues.amount);
  const [currency, setCurrency] = useState<
    (typeof TRANSACTION_CURRENCIES)[number]
  >(initialValues.currency);
  const [date, setDate] = useState(initialValues.date);
  const [note, setNote] = useState(initialValues.note);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(
    initialValues.attachmentUrl,
  );
  const [removeAttachment, setRemoveAttachment] = useState(false);
  const [existingExtraUrls, setExistingExtraUrls] = useState<string[]>(
    initialValues.extraAttachmentUrls,
  );
  const [extraFiles, setExtraFiles] = useState<
    { file: File; previewUrl: string }[]
  >([]);
  const [preparingImage, setPreparingImage] = useState(false);

  const resetForm = useCallback(() => {
    setType(initialValues.type);
    setAccountId(initialValues.accountId);
    setPaymentMethodId(initialValues.paymentMethodId);
    setAmount(initialValues.amount);
    setCurrency(initialValues.currency);
    setDate(initialValues.date);
    setNote(initialValues.note);
    setFile(null);
    setPreviewUrl(initialValues.attachmentUrl);
    setRemoveAttachment(false);
    setExistingExtraUrls(initialValues.extraAttachmentUrls);
    setExtraFiles([]);
  }, [initialValues]);

  useEffect(() => {
    resetForm();
  }, [resetForm]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];

    if (!selectedFile) {
      return;
    }

    setPreparingImage(true);

    try {
      const processedFile = await compressImage(selectedFile);
      setFile(processedFile);
      setPreviewUrl(URL.createObjectURL(processedFile));
      setRemoveAttachment(false);
    } catch (error) {
      console.error(error);
      setFile(selectedFile);
      setPreviewUrl(URL.createObjectURL(selectedFile));
      setRemoveAttachment(false);
      toast.error("Image compression failed, using original image.");
    } finally {
      setPreparingImage(false);
      e.target.value = "";
    }
  };

  const clearFile = () => {
    setFile(null);
    setPreviewUrl(null);
    setRemoveAttachment(Boolean(transaction?.attachmentUrl));
  };

  const handleExtraFilesChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const selectedFiles = Array.from(e.target.files ?? []);

    if (selectedFiles.length === 0) {
      return;
    }

    setPreparingImage(true);

    try {
      const processed = await Promise.all(
        selectedFiles.map(async (selectedFile) => {
          try {
            const compressed = await compressImage(selectedFile);
            return {
              file: compressed,
              previewUrl: URL.createObjectURL(compressed),
            };
          } catch (error) {
            console.error(error);
            return {
              file: selectedFile,
              previewUrl: URL.createObjectURL(selectedFile),
            };
          }
        }),
      );
      setExtraFiles((prev) => [...prev, ...processed]);
    } finally {
      setPreparingImage(false);
      e.target.value = "";
    }
  };

  const removeExistingExtraUrl = (urlToRemove: string) => {
    setExistingExtraUrls((prev) => prev.filter((url) => url !== urlToRemove));
  };

  const removeNewExtraFile = (indexToRemove: number) => {
    setExtraFiles((prev) => {
      const target = prev[indexToRemove];
      if (target) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter((_, index) => index !== indexToRemove);
    });
  };

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (loading || preparingImage) {
      return;
    }

    setLoading(true);

    try {
      if (!accountId) {
        toast.error("Please select a person");
        return;
      }

      if (!paymentMethodId) {
        toast.error("Please select a payment method");
        return;
      }

      let attachmentUrl = transaction?.attachmentUrl ?? "";

      if (removeAttachment && !file) {
        attachmentUrl = "";
      }

      if (file) {
        const fileExt = file.name.split(".").pop();
        const fileName = `${Math.random().toString(36).substring(2)}-${Date.now()}.${fileExt}`;
        const filePath = `transaction-proofs/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from(PROOFS_BUCKET)
          .upload(filePath, file);

        if (uploadError) {
          throw new Error("Failed to upload image: " + uploadError.message);
        }

        const { data: publicUrlData } = supabase.storage
          .from(PROOFS_BUCKET)
          .getPublicUrl(filePath);

        attachmentUrl = publicUrlData.publicUrl;
      }

      const uploadedExtraUrls: string[] = [];

      for (const item of extraFiles) {
        const fileExt = item.file.name.split(".").pop();
        const fileName = `${Math.random().toString(36).substring(2)}-${Date.now()}.${fileExt}`;
        const filePath = `transaction-proofs/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from(PROOFS_BUCKET)
          .upload(filePath, item.file);

        if (uploadError) {
          throw new Error("Failed to upload image: " + uploadError.message);
        }

        const { data: publicUrlData } = supabase.storage
          .from(PROOFS_BUCKET)
          .getPublicUrl(filePath);

        uploadedExtraUrls.push(publicUrlData.publicUrl);
      }

      const extraAttachmentUrls = [...existingExtraUrls, ...uploadedExtraUrls];

      if (mode === "edit" && transaction) {
        await updateTransaction({
          id: transaction.id,
          paymentMethodId,
          amount,
          currency,
          date: date ? new Date(date) : undefined,
          type,
          note,
          attachmentUrl,
          extraAttachmentUrls,
          removeAttachment,
        });

        toast.success("Transaction updated!");
      } else {
        await createTransaction({
          accountId,
          paymentMethodId,
          amount,
          currency,
          date: date ? new Date(date) : undefined,
          type,
          note,
          attachmentUrl,
          extraAttachmentUrls,
        });

        toast.success("Transaction recorded!");
      }

      setOpen(false);
      resetForm();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : mode === "edit"
            ? "Failed to update transaction"
            : "Failed to record transaction",
      );
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);

        if (!nextOpen) {
          resetForm();
        }
      }}
    >
      <DialogTrigger asChild>
        {trigger || (
          <Button
            className={cn(
              "border-2 border-black bg-[#fde047] px-3 font-mono text-xs font-black uppercase tracking-wider text-black shadow-[3px_3px_0px_0px_#000] transition-all hover:bg-[#facc15] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none dark:border-zinc-600 dark:bg-[#facc15] dark:shadow-[3px_3px_0px_0px_#000]",
              buttonClassName,
            )}
          >
            {mode === "edit" ? (
              <>
                <Pencil className="mr-2 h-4 w-4" /> Edit Transaction
              </>
            ) : (
              <>
                <Plus className="mr-2 h-4 w-4" /> New Transaction
              </>
            )}
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="flex max-h-[85vh] flex-col overflow-hidden border-2 border-black bg-white p-0 shadow-[8px_8px_0px_0px_#000] dark:border-zinc-700 dark:bg-[#141416] dark:shadow-[8px_8px_0px_0px_#000] sm:max-w-[450px]">
        <DialogHeader className="shrink-0 px-6 pt-6">
          <DialogTitle>
            {mode === "edit" ? "Edit Transaction" : "Record Transaction"}
          </DialogTitle>
        </DialogHeader>
        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col overflow-hidden"
        >
          <ScrollArea className="h-[500px] min-h-0">
            <div className="space-y-6 px-6">
              <div className="flex rounded-2xl bg-zinc-100 p-1 dark:bg-zinc-900">
                <button
                  type="button"
                  onClick={() => setType("SEND")}
                  className={cn(
                    "flex-1 flex items-center justify-center gap-2 py-3 rounded-xl transition-all text-sm font-bold font-sans",
                    type === "SEND"
                      ? "bg-white dark:bg-black shadow-sm text-rose-600 dark:text-rose-400"
                      : "text-muted-foreground hover:bg-white/50 dark:hover:bg-black/50",
                  )}
                >
                  <ArrowUpRight className="h-4 w-4" />I Gave (SEND)
                </button>
                <button
                  type="button"
                  onClick={() => setType("RECEIVE")}
                  className={cn(
                    "flex-1 flex items-center justify-center gap-2 py-3 rounded-xl transition-all text-sm font-bold font-sans",
                    type === "RECEIVE"
                      ? "bg-white dark:bg-black shadow-sm text-emerald-600 dark:text-emerald-400"
                      : "text-muted-foreground hover:bg-white/50 dark:hover:bg-black/50",
                  )}
                >
                  <ArrowDownLeft className="h-4 w-4" />I Got (RECEIVE)
                </button>
              </div>

              <div className="grid gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="accountId">Select Person (Target)</Label>
                  {mode === "edit" && transaction ? (
                    <div className="flex h-12 items-center rounded-xl border bg-zinc-50 px-4 text-sm font-medium text-muted-foreground dark:bg-zinc-900">
                      {transaction.accountName}
                    </div>
                  ) : (
                    <Select
                      name="accountId"
                      required
                      value={accountId}
                      onValueChange={setAccountId}
                    >
                      <SelectTrigger className="h-12 w-full rounded-xl">
                        <SelectValue placeholder="Who are you dealing with?" />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl">
                        {accounts.map((acc) => (
                          <SelectItem
                            key={acc.id}
                            value={acc.id}
                            className="rounded-lg"
                          >
                            {acc.name}
                          </SelectItem>
                        ))}
                        {accounts.length === 0 && (
                          <div className="p-2 text-center text-xs text-muted-foreground">
                            No people found. Add them first.
                          </div>
                        )}
                      </SelectContent>
                    </Select>
                  )}
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="paymentMethodId">Payment Method</Label>
                  <Select
                    name="paymentMethodId"
                    required
                    value={paymentMethodId}
                    onValueChange={setPaymentMethodId}
                  >
                    <SelectTrigger className="h-12 w-full rounded-xl">
                      <SelectValue placeholder="Choose where the money moved" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl">
                      {paymentMethods.map((pm) => (
                        <SelectItem
                          key={pm.id}
                          value={pm.id}
                          className="rounded-lg"
                        >
                          {pm.name}
                        </SelectItem>
                      ))}
                      {paymentMethods.length === 0 && (
                        <div className="p-2 text-center text-xs text-muted-foreground">
                          No payment methods found. Add one first.
                        </div>
                      )}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex flex-row gap-2">
                  <div className="grid flex-1 gap-2">
                    <Label htmlFor="amount">Amount</Label>
                    <Input
                      id="amount"
                      name="amount"
                      type="number"
                      step="0.01"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="0.00"
                      required
                      className="h-12 rounded-xl text-lg font-bold"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="currency">Currency</Label>
                    <Select
                      name="currency"
                      value={currency}
                      onValueChange={(value) =>
                        setCurrency(
                          value as (typeof TRANSACTION_CURRENCIES)[number],
                        )
                      }
                    >
                      <SelectTrigger className="h-12 rounded-xl">
                        <SelectValue placeholder="Currency" />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl">
                        {TRANSACTION_CURRENCIES.map((currencyOption) => (
                          <SelectItem
                            key={currencyOption}
                            value={currencyOption}
                            className="h-12 rounded-lg"
                          >
                            {currencyOption}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="date">Date</Label>
                  <Input
                    id="date"
                    name="date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                    className="h-12 rounded-xl dark:[color-scheme:dark]"
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="note">Transaction Detail (Optional)</Label>
                  <Textarea
                    id="note"
                    name="note"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="What was this for?"
                    className="min-h-[80px] rounded-xl"
                  />
                </div>

                <div className="grid gap-2">
                  <Label>Proof / Image (Optional)</Label>
                  <div className="flex flex-col gap-4">
                    {previewUrl ? (
                      <div className="group relative aspect-video w-full overflow-hidden rounded-2xl border bg-zinc-50 dark:bg-zinc-950">
                        <Image
                          src={previewUrl}
                          alt="Preview"
                          fill
                          className="object-contain"
                        />
                        <Button
                          type="button"
                          variant="destructive"
                          size="icon"
                          className="absolute right-2 top-2 rounded-full opacity-0 transition-opacity group-hover:opacity-100"
                          onClick={clearFile}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ) : (
                      <label
                        htmlFor={`image-upload-${mode}-${transaction?.id ?? "new"}`}
                        className="flex h-32 w-full cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-zinc-200 transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-900/50"
                      >
                        <div className="flex flex-col items-center justify-center pb-6 pt-5">
                          <ImageIcon className="mb-2 h-8 w-8 text-zinc-400" />
                          <p className="text-xs font-medium text-zinc-500">
                            Click to upload proof (JPEG, PNG)
                          </p>
                        </div>
                        <input
                          id={`image-upload-${mode}-${transaction?.id ?? "new"}`}
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleFileChange}
                        />
                      </label>
                    )}
                  </div>
                </div>

                <div className="grid gap-2 pb-4">
                  <Label>Extra Proofs / Images (Optional)</Label>
                  <div className="flex flex-col gap-3">
                    {(existingExtraUrls.length > 0 || extraFiles.length > 0) && (
                      <div className="grid grid-cols-3 gap-2">
                        {existingExtraUrls.map((url) => (
                          <div
                            key={url}
                            className="relative aspect-square overflow-hidden border-2 border-black bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-950"
                          >
                            <Image
                              src={url}
                              alt="Extra proof"
                              fill
                              className="object-cover"
                            />
                            <Button
                              type="button"
                              variant="destructive"
                              size="icon"
                              className="absolute right-1 top-1 h-6 w-6 p-0"
                              onClick={() => removeExistingExtraUrl(url)}
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                        ))}
                        {extraFiles.map((item, idx) => (
                          <div
                            key={item.previewUrl}
                            className="relative aspect-square overflow-hidden border-2 border-black bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-950"
                          >
                            <Image
                              src={item.previewUrl}
                              alt={`New extra proof ${idx + 1}`}
                              fill
                              className="object-cover"
                            />
                            <Button
                              type="button"
                              variant="destructive"
                              size="icon"
                              className="absolute right-1 top-1 h-6 w-6 p-0"
                              onClick={() => removeNewExtraFile(idx)}
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}

                    <label
                      htmlFor={`extra-images-upload-${mode}-${transaction?.id ?? "new"}`}
                      className="flex h-20 w-full cursor-pointer items-center justify-center gap-2 border-2 border-dashed border-zinc-300 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-900/50"
                    >
                      <Plus className="h-4 w-4 text-zinc-500" />
                      <span className="font-mono text-xs font-bold uppercase text-zinc-500">
                        Add extra images
                      </span>
                      <input
                        id={`extra-images-upload-${mode}-${transaction?.id ?? "new"}`}
                        type="file"
                        accept="image/*"
                        multiple
                        className="hidden"
                        onChange={handleExtraFilesChange}
                      />
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </ScrollArea>
          <div className="shrink-0 p-6 pt-0">
            <DialogFooter>
              <Button
                type="submit"
                disabled={loading || preparingImage}
                className="h-12 w-full rounded-2xl font-bold shadow-lg shadow-primary/20"
              >
                {(loading || preparingImage) && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                {preparingImage
                  ? "Preparing Image..."
                  : mode === "edit"
                    ? "Save Changes"
                    : "Complete Transaction"}
              </Button>
            </DialogFooter>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
