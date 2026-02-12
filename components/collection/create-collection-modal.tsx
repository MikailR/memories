"use client";

import { useState } from "react";
import { createCollection } from "@/app/(main)/collections/actions";
import { Modal } from "@/components/ui/modal";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface CreateCollectionModalProps {
  open: boolean;
  onClose: () => void;
}

export function CreateCollectionModal({
  open,
  onClose,
}: CreateCollectionModalProps) {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError("Title is required.");
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.set("title", title);

    const result = await createCollection(formData);

    if (result.error) {
      setError(result.error);
      setLoading(false);
    } else {
      setTitle("");
      setLoading(false);
      onClose();
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="New Collection">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          id="collection-title"
          label="Title"
          placeholder="Summer 2024"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          autoFocus
          error={error ?? undefined}
        />
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              setTitle("");
              setError(null);
              onClose();
            }}
          >
            Cancel
          </Button>
          <Button type="submit" size="sm" loading={loading}>
            Create
          </Button>
        </div>
      </form>
    </Modal>
  );
}
