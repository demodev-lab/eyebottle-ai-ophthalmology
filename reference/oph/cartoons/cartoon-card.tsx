"use client";

import { memo } from "react";
import { Cartoon } from "@/types/cartoon";
import { CartoonCardGrid } from "./cartoon-card-grid";
import { CartoonCardList } from "./cartoon-card-list";

interface CartoonCardProps {
  cartoon: Cartoon;
  viewMode?: "grid" | "list";
}

export const CartoonCard = memo(function CartoonCard({ cartoon, viewMode = "grid" }: CartoonCardProps) {
  if (viewMode === "list") {
    return <CartoonCardList cartoon={cartoon} />;
  }

  return <CartoonCardGrid cartoon={cartoon} />;
});