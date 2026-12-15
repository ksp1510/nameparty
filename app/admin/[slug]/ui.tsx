"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import Button from "@/app/components/ui/Button";
import { closeEvent } from "./actions";

export default function CloseButton({ slug, adminKey, isOpen }: { slug: string; adminKey: string; isOpen: boolean }) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  if (!isOpen) return null;

  return (
    <Button
      variant="danger"
      onClick={() => {
        startTransition(async () => {
          await closeEvent(slug, adminKey);
          router.refresh();
        });
      }}
      disabled={isPending}
    >
      {isPending ? "Closing…" : "Close submissions"}
    </Button>
  );
}
