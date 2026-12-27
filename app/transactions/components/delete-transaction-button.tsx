"use client";

import { useRef } from "react";
import { Trash } from "lucide-react";
import { Button } from "@/components/ui/button";

type DeleteTransactionButtonProps = {
  action: () => Promise<void>;
};

export function DeleteTransactionButton({
  action,
}: DeleteTransactionButtonProps) {
  const formRef = useRef<HTMLFormElement>(null);

  const handleDelete = () => {
    const confirmed = window.confirm(
      "Delete this transaction and its proof image? This cannot be undone.",
    );

    if (!confirmed) {
      return;
    }

    formRef.current?.requestSubmit();
  };

  return (
    <form ref={formRef} action={action}>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={handleDelete}
        className="h-8 w-8 border-2 border-black bg-white p-0 text-black hover:bg-rose-400 dark:border-zinc-700 dark:bg-[#1c1c1f] dark:text-rose-400 dark:hover:border-rose-500/50 dark:hover:bg-rose-500/15 dark:hover:text-rose-300"
      >
        <Trash className="h-4 w-4" />
      </Button>
    </form>
  );
}
