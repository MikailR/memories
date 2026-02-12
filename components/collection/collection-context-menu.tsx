"use client";

import { useState } from "react";
import type { CollectionWithCount } from "@/types/database";
import {
  renameCollection,
  deleteCollection,
} from "@/app/(main)/collections/actions";
import { shareCollection, revokeShare } from "@/app/(main)/collections/[id]/actions";
import { DropdownMenu, DropdownItem } from "@/components/ui/dropdown-menu";
import { Modal } from "@/components/ui/modal";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

interface CollectionContextMenuProps {
  collection: CollectionWithCount;
}

export function CollectionContextMenu({
  collection,
}: CollectionContextMenuProps) {
  const [renameOpen, setRenameOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [newTitle, setNewTitle] = useState(collection.title);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  async function handleRename(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!newTitle.trim()) {
      setError("Title is required.");
      return;
    }

    setLoading(true);
    const result = await renameCollection(collection.id, newTitle);

    if (result.error) {
      setError(result.error);
    } else {
      setRenameOpen(false);
    }
    setLoading(false);
  }

  async function handleDelete() {
    setLoading(true);
    const result = await deleteCollection(collection.id);
    if (result.error) {
      setError(result.error);
    } else {
      setDeleteOpen(false);
    }
    setLoading(false);
  }

  async function handleShare() {
    setLoading(true);
    const result = await shareCollection(collection.id);

    if (result.error) {
      toast(result.error, "error");
    } else if (result.shareUrl) {
      const fullUrl = `${window.location.origin}${result.shareUrl}`;
      await navigator.clipboard.writeText(fullUrl);
      toast("Share link copied to clipboard!", "success");
    }
    setLoading(false);
  }

  async function handleRevokeShare() {
    setLoading(true);
    const result = await revokeShare(collection.id);

    if (result.error) {
      toast(result.error, "error");
    } else {
      toast("Share link revoked.", "info");
    }
    setLoading(false);
  }

  return (
    <>
      <DropdownMenu
        trigger={
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="currentColor"
            aria-label="Collection actions"
          >
            <circle cx="8" cy="3" r="1.5" />
            <circle cx="8" cy="8" r="1.5" />
            <circle cx="8" cy="13" r="1.5" />
          </svg>
        }
      >
        <DropdownItem
          onClick={() => {
            setNewTitle(collection.title);
            setError(null);
            setRenameOpen(true);
          }}
        >
          Rename
        </DropdownItem>
        {collection.share_token ? (
          <DropdownItem onClick={handleRevokeShare}>
            Revoke Share
          </DropdownItem>
        ) : (
          <DropdownItem onClick={handleShare}>Share</DropdownItem>
        )}
        <DropdownItem
          variant="danger"
          onClick={() => {
            setError(null);
            setDeleteOpen(true);
          }}
        >
          Delete
        </DropdownItem>
      </DropdownMenu>

      {/* Rename Modal */}
      <Modal
        open={renameOpen}
        onClose={() => setRenameOpen(false)}
        title="Rename Collection"
      >
        <form onSubmit={handleRename} className="space-y-4">
          <Input
            id="rename-title"
            label="New Title"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            autoFocus
            error={error ?? undefined}
          />
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setRenameOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" loading={loading}>
              Rename
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Delete Collection"
      >
        <p className="text-foreground-muted text-sm mb-4">
          Are you sure you want to delete &ldquo;{collection.title}&rdquo;? This
          will permanently remove all memories in this collection.
        </p>
        {error && (
          <p className="text-sm text-error mb-4" role="alert">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setDeleteOpen(false)}
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            size="sm"
            loading={loading}
            onClick={handleDelete}
          >
            Delete
          </Button>
        </div>
      </Modal>
    </>
  );
}
