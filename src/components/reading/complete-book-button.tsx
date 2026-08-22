"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { completeBook } from "@/actions/reading";
import { CheckCircle2 } from "lucide-react";

export function CompleteBookButton({ bookId }: { bookId: string }) {
  const [pending, startTransition] = useTransition();
  return (
    <Button
      size="sm"
      variant="outline"
      loading={pending}
      onClick={() => startTransition(async () => { await completeBook(bookId); toast.success("Book marked as finished 🎉"); })}
    >
      <CheckCircle2 size={16} /> Mark finished
    </Button>
  );
}
