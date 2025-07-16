"use client";

import Link from "next/link";
import { useAuth, useClerk } from "@clerk/nextjs";
import React from "react";

type ProtectedLinkProps = {
  href: string;
  children: React.ReactNode;
  className?: string;
};

export function ProtectedLink({ href, children, className }: ProtectedLinkProps) {
  const { userId } = useAuth();
  const { openSignIn } = useClerk();

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!userId) {
      e.preventDefault();
      openSignIn({
        afterSignInUrl: href,
      });
    }
  };

  return (
    <Link href={href} onClick={handleLinkClick} className={className}>
      {children}
    </Link>
  );
}