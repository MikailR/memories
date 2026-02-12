"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CreateCollectionModal } from "./create-collection-modal";

export function CreateCollectionButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="primary" size="sm" onClick={() => setOpen(true)}>
        + New Collection
      </Button>
      <CreateCollectionModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}
