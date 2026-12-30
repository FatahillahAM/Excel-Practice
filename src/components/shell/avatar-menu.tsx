"use client";

import { useRef } from "react";
import Link from "next/link";
import { useMessages } from "#messages";
import { LogOut, Settings } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLogout } from "./logout";
import { UserInitials, useUserName } from "./user-name";

/**
 * Avatar menu (Header Bar): the user's initials on the `primary → chart-3` gradient; opens
 * Settings and Log out (its confirm dialog; Cancel goes back to the avatar).
 */
export function AvatarMenu() {
  const t = useMessages();
  const name = useUserName();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const openLogout = useLogout();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        ref={triggerRef}
        aria-label={t.nav.account(name)}
        className="avatar-tile relative size-10 cursor-pointer rounded-md text-sm after:absolute after:-inset-0.5 after:content-[''] sm:after:hidden"
      >
        <span aria-hidden="true">
          <UserInitials />
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel className="max-w-64 truncate">{name}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/settings">
            <Settings aria-hidden="true" />
            {t.nav.settings}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => openLogout(triggerRef.current)}>
          <LogOut aria-hidden="true" />
          {t.logout.action}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
