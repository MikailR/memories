"use client";

import { signOut } from "@/app/(main)/actions";
import { DropdownMenu, DropdownItem } from "@/components/ui/dropdown-menu";

interface UserMenuProps {
  displayName: string;
}

export function UserMenu({ displayName }: UserMenuProps) {
  return (
    <DropdownMenu
      trigger={
        <span className="text-sm text-foreground-muted">
          {displayName}
        </span>
      }
    >
      <DropdownItem
        onClick={() => {
          signOut();
        }}
      >
        Sign out
      </DropdownItem>
    </DropdownMenu>
  );
}
