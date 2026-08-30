"use client";

import Link from "next/link";
import Image from "next/image";
import { MoreHorizontal } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Switch } from "@/components/ui/switch";
import { fmtAvailableDate, isPreorderExpired } from "@/lib/catalog/preorder";
import { formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Product } from "@/types";

/** Shared with the desktop table so both views read stock the same way. */
export function StockDot({
  totalStock,
  lowStockThreshold,
}: {
  totalStock: number;
  lowStockThreshold: number;
}) {
  const tone =
    totalStock === 0
      ? "bg-rose-500"
      : totalStock <= lowStockThreshold
        ? "bg-amber-500"
        : "bg-emerald-500";
  return (
    <span
      className={cn("inline-block h-2 w-2 shrink-0 rounded-full", tone)}
      aria-hidden
    />
  );
}

export function PreorderBadge({ product }: { product: Product }) {
  if (!product.isPreorder) return null;
  const expired = isPreorderExpired(product);
  return (
    <Badge
      variant="outline"
      className={cn(
        "shrink-0",
        expired && "border-amber-300 bg-amber-50 text-amber-700",
      )}
    >
      {expired ? "Pre-order ended" : "Pre-order"}
    </Badge>
  );
}

/** `Ready 20 Aug 2026` / `Was ready 20 Aug 2026`, or null when not a pre-order. */
export function preorderNote(product: Product): string | null {
  if (!product.isPreorder || !product.availableDate) return null;
  const prefix = isPreorderExpired(product) ? "Was ready" : "Ready";
  return `${prefix} ${fmtAvailableDate(product.availableDate)}`;
}

export type ProductRowActions = {
  canEdit: boolean;
  canCreate: boolean;
  canDelete: boolean;
  isTogglePending: boolean;
  isDuplicatePending: boolean;
  onToggleVisibility: (product: Product) => void;
  onDuplicate: (product: Product) => void;
  onDelete: (product: Product) => void;
};

function ProductActionsMenu({
  product,
  canEdit,
  canCreate,
  canDelete,
  isDuplicatePending,
  onDuplicate,
  onDelete,
}: { product: Product } & ProductRowActions) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="shrink-0"
          aria-label={`Actions for ${product.name}`}
        >
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem asChild>
          <Link href={`/admin/products/${product.id}`}>
            {canEdit ? "Edit" : "View"}
          </Link>
        </DropdownMenuItem>
        {canCreate && (
          <DropdownMenuItem
            disabled={isDuplicatePending}
            onSelect={() => onDuplicate(product)}
          >
            Duplicate
          </DropdownMenuItem>
        )}
        {canDelete && (
          <DropdownMenuItem
            className="text-rose-600 focus:text-rose-700"
            onSelect={() => onDelete(product)}
          >
            Delete
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/**
 * Phone-sized row for the products list. The desktop table has seven columns
 * that would otherwise force horizontal scrolling on a handset.
 */
export function ProductListCard({
  product,
  collectionName,
  lowStockThreshold,
  ...actions
}: {
  product: Product;
  collectionName: string;
  lowStockThreshold: number;
} & ProductRowActions) {
  const image = product.variants[0]?.images[0];
  const note = preorderNote(product);

  return (
    <div className="px-4 py-3.5">
      <div className="flex items-start gap-3">
        <Link
          href={`/admin/products/${product.id}`}
          className="flex min-w-0 flex-1 items-start gap-3 touch-manipulation active:opacity-70"
        >
          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded bg-zinc-100">
            {image && (
              <Image
                src={image}
                alt=""
                fill
                sizes="56px"
                className="object-cover"
              />
            )}
          </div>
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-start justify-between gap-3">
              <span className="truncate font-medium text-zinc-900">
                {product.name}
              </span>
              <span className="shrink-0 text-sm font-semibold text-zinc-900">
                {formatMoney(product.price)}
              </span>
            </div>
            <div className="truncate text-sm text-zinc-600">
              {collectionName}
            </div>
            <div className="flex items-center gap-1.5 text-xs text-zinc-500">
              <StockDot
                totalStock={product.totalStock}
                lowStockThreshold={lowStockThreshold}
              />
              <span className="truncate">
                {product.totalStock} in stock · {product.totalSold} sold
                {note ? ` · ${note}` : ""}
              </span>
            </div>
          </div>
        </Link>
        <ProductActionsMenu product={product} {...actions} />
      </div>

      <div className="mt-2 flex items-center justify-between gap-2">
        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
          <PreorderBadge product={product} />
          {!product.isActive && (
            <Badge variant="outline" className="border-zinc-300 text-zinc-500">
              Hidden
            </Badge>
          )}
        </div>
        <Switch
          checked={product.isActive}
          disabled={!actions.canEdit || actions.isTogglePending}
          onCheckedChange={() => actions.onToggleVisibility(product)}
          aria-label={`${product.name} visible on storefront`}
          className="shrink-0"
        />
      </div>
    </div>
  );
}
