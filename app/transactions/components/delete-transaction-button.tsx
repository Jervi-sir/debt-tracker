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
        className="h-9 w-9 p-0 rounded-full hover:bg-rose-100 dark:hover:bg-rose-500/20 text-rose-600"
      >
        <Trash className="h-4 w-4" />
      </Button>
    </form>
  );
}
