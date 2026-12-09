"use client";

import * as React from "react";
import { Info, Search, Truck } from "lucide-react";
import feeData from "@/lib/data/delivery-fees.json";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

/**
 * Read-only view of the agreed nationwide delivery list
 * (Ghana_Nationwide_Delivery_Master_List_Final.csv). Fees are set in the
 * backend; editing from Admin is planned for v2.
 */

type FeeRow = { location: string; region: string; fee: number };

const LOCATIONS = (feeData.locations as FeeRow[])
  .slice()
  .sort(
    (a, b) =>
      a.region.localeCompare(b.region) || a.location.localeCompare(b.location),
  );
const REGION_DEFAULTS = feeData.regionDefaults as Record<string, number>;
const REGIONS = Object.keys(REGION_DEFAULTS).sort((a, b) =>
  a.localeCompare(b),
);

/**
 * Known gaps between the agreed list and what the backend charged when
 * checked on 9 December 2026. Remove once the backend is fixed.
 */
function chargedNow(row: FeeRow): number {
  if (row.region === "Greater Accra" && row.fee === 35) return 40;
  return row.fee;
}
const UNMATCHED_CHARGED: Record<string, number> = { "Greater Accra": 40 };

function cedi(n: number): string {
  return `₵${n}`;
}

function normalize(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

export default function DeliveryFeesPage() {
  const [q, setQ] = React.useState("");
  const [region, setRegion] = React.useState("all");

  const rows = React.useMemo(() => {
    const needle = normalize(q);
    return LOCATIONS.filter(
      (row) =>
        (region === "all" || row.region === region) &&
        (!needle || normalize(row.location).includes(needle)),
    );
  }, [q, region]);

  const mismatches = LOCATIONS.filter((row) => chargedNow(row) !== row.fee);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-zinc-900 flex items-center gap-2">
          <Truck className="h-5 w-5 text-zinc-700" />
          Delivery fees
        </h1>
        <p className="text-sm text-zinc-500 mt-1">
          The agreed delivery fee for every location ({LOCATIONS.length} in
          all). Read only. Editing fees from Admin is coming in January.
        </p>
      </div>

      <Card className="border-amber-200 bg-amber-50">
        <CardContent className="p-4 flex gap-3 text-sm text-amber-900">
          <Info className="h-4 w-4 mt-0.5 shrink-0" />
          <div className="space-y-2">
            <p className="font-medium">
              What checkout charges right now (checked 9 December)
            </p>
            <ul className="list-disc pl-4 space-y-1">
              <li>
                {mismatches.length} Greater Accra locations listed at ₵35 are
                charged ₵40. They are marked below. This is being fixed in the
                backend.
              </li>
              <li>
                Customers type their town. If the town isn&apos;t recognised
                (for example &quot;Ashiaman&quot; instead of
                &quot;Ashaiman&quot;, or just &quot;Accra&quot;), checkout
                charges the region fee in the table at the bottom, not the
                town&apos;s fee.
              </li>
            </ul>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4 grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="md:col-span-2 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search location..."
              className="pl-9"
              autoComplete="off"
              aria-label="Search location"
            />
          </div>
          <Select value={region} onValueChange={setRegion}>
            <SelectTrigger aria-label="Region">
              <SelectValue placeholder="Region" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All regions</SelectItem>
              {REGIONS.map((r) => (
                <SelectItem key={r} value={r}>
                  {r}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Location</TableHead>
                <TableHead>Region</TableHead>
                <TableHead className="text-right">Agreed fee</TableHead>
                <TableHead className="text-right">Charged now</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={4}
                    className="text-center py-12 text-zinc-500"
                  >
                    No locations match. Unlisted towns are charged the region
                    fee below.
                  </TableCell>
                </TableRow>
              ) : (
                rows.map((row) => {
                  const now = chargedNow(row);
                  return (
                    <TableRow key={`${row.region}-${row.location}`}>
                      <TableCell className="text-sm font-medium text-zinc-900">
                        {row.location}
                      </TableCell>
                      <TableCell className="text-sm text-zinc-600">
                        {row.region}
                      </TableCell>
                      <TableCell className="text-sm text-right tabular-nums text-zinc-900">
                        {cedi(row.fee)}
                      </TableCell>
                      <TableCell className="text-sm text-right tabular-nums">
                        {now === row.fee ? (
                          <span className="text-zinc-600">{cedi(now)}</span>
                        ) : (
                          <Badge variant="amber">{cedi(now)}</Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
          <p className="px-4 py-3 text-xs text-zinc-500 border-t border-zinc-100">
            Showing {rows.length} of {LOCATIONS.length} locations.
          </p>
        </CardContent>
      </Card>

      <div className="space-y-3">
        <div>
          <h2 className="text-lg font-semibold text-zinc-900">
            Unrecognised towns
          </h2>
          <p className="text-sm text-zinc-500 mt-1">
            What checkout charges when the town typed isn&apos;t on the list.
          </p>
        </div>
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Region</TableHead>
                  <TableHead className="text-right">Agreed fee</TableHead>
                  <TableHead className="text-right">Charged now</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {REGIONS.map((r) => {
                  const agreed = REGION_DEFAULTS[r];
                  const now = UNMATCHED_CHARGED[r] ?? agreed;
                  return (
                    <TableRow key={r}>
                      <TableCell className="text-sm font-medium text-zinc-900">
                        {r}
                      </TableCell>
                      <TableCell className="text-sm text-right tabular-nums text-zinc-900">
                        {cedi(agreed)}
                      </TableCell>
                      <TableCell className="text-sm text-right tabular-nums">
                        {now === agreed ? (
                          <span className="text-zinc-600">{cedi(now)}</span>
                        ) : (
                          <Badge variant="amber">{cedi(now)}</Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
