"use client";

import Link from "next/link";
import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  IndianRupee,
  PauseCircle,
  PlayCircle,
  ShieldCheck,
  Trash2,
  Users,
  XCircle,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { StatCard } from "@/components/ui/StatCard";
import { Badge } from "@/components/ui/Badge";
import { formatDateTime, formatINR } from "@/lib/utils";

export default function AdminDashboardPage() {
  const {
    sellers,
    listings,
    orders,
    disputes,
    auditLogs,
    moderateSeller,
    setListingStatus,
    deleteListing,
    resolveDispute,
  } = useStore();

  const [resolutionDraft, setResolutionDraft] = useState<Record<string, string>>({});

  const pendingKyc = sellers.filter((s) => s.verificationStatus === "pending");
  const pendingListings = listings.filter((l) => l.status === "pending");
  const openDisputes = disputes.filter((d) => d.status !== "resolved");
  const gmv = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => sum + o.totalAmount, 0);

  return (
    <DashboardShell
      roleLabel="Admin Governance"
      title="Admin Moderation Console"
      subtitle="Review KYC applications, moderate catalogue quality, resolve disputes, and audit actions."
    >
      {/* KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Platform Demo GMV"
          value={formatINR(gmv)}
          hint={`${orders.length} order(s) tracked`}
          icon={<IndianRupee className="h-5 w-5" />}
          tone="yellow"
        />
        <StatCard
          label="Pending KYC"
          value={pendingKyc.length}
          hint={`${sellers.filter((s) => s.verified).length} verified sellers`}
          icon={<Users className="h-5 w-5" />}
        />
        <StatCard
          label="Listings To Review"
          value={pendingListings.length}
          hint={`${listings.length} total listings`}
          icon={<ShieldCheck className="h-5 w-5" />}
        />
        <StatCard
          label="Open Disputes"
          value={openDisputes.length}
          hint={`${disputes.length} total logged`}
          icon={<AlertTriangle className="h-5 w-5" />}
        />
      </div>

      {/* KYC Queue */}
      <section className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-orchard-100 px-5 py-4">
          <h2 className="text-base font-bold text-orchard-900">Seller & Farmer KYC Moderation</h2>
          <Badge tone={pendingKyc.length > 0 ? "yellow" : "green"}>
            {pendingKyc.length} pending
          </Badge>
        </div>
        <div className="divide-y divide-orchard-100">
          {sellers.map((s) => (
            <div
              key={s.id}
              className="flex flex-col justify-between gap-4 px-5 py-4 sm:flex-row sm:items-center"
            >
              <div className="flex items-center gap-3.5">
                <img src={s.image} alt="" className="h-12 w-12 rounded-xl object-cover" />
                <div>
                  <Link
                    href={`/sellers/${s.id}`}
                    className="font-bold text-orchard-900 hover:underline"
                  >
                    {s.farmOrBusiness}
                  </Link>
                  <p className="text-xs text-orchard-900/60">
                    {s.name} · {s.type} · {s.regionLabel}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  tone={
                    s.verificationStatus === "verified"
                      ? "green"
                      : s.verificationStatus === "pending"
                      ? "yellow"
                      : "red"
                  }
                  className="capitalize"
                >
                  {s.verificationStatus}
                </Badge>
                {s.verificationStatus !== "verified" && (
                  <button
                    type="button"
                    onClick={() => moderateSeller(s.id, "verified")}
                    className="btn-primary px-3 py-1.5 text-xs"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                  </button>
                )}
                {s.verificationStatus !== "rejected" && (
                  <button
                    type="button"
                    onClick={() => moderateSeller(s.id, "rejected")}
                    className="btn-danger px-3 py-1.5 text-xs"
                  >
                    <XCircle className="h-3.5 w-3.5" /> Reject
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Listing Moderation */}
      <section className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-orchard-100 px-5 py-4">
          <h2 className="text-base font-bold text-orchard-900">Catalogue Moderation</h2>
          <Badge tone="green">{listings.filter((l) => l.status === "active").length} active</Badge>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-orchard-50/70 text-[11px] font-bold uppercase tracking-wider text-orchard-800">
              <tr>
                <th className="px-5 py-3">Listing</th>
                <th className="px-5 py-3">Variety / Grade</th>
                <th className="px-5 py-3">Price</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-orchard-100">
              {listings.map((l) => (
                <tr key={l.id} className="hover:bg-orchard-50/40">
                  <td className="px-5 py-3 font-bold text-orchard-900">
                    <Link href={`/listings/${l.id}`} className="hover:underline">
                      {l.title}
                    </Link>
                  </td>
                  <td className="px-5 py-3 text-xs text-orchard-900/65">
                    {l.variety} · {l.grade}
                  </td>
                  <td className="px-5 py-3 font-semibold">{formatINR(l.pricePerKg)}/kg</td>
                  <td className="px-5 py-3">
                    <Badge
                      tone={
                        l.status === "active"
                          ? "green"
                          : l.status === "pending" || l.status === "paused"
                          ? "yellow"
                          : "red"
                      }
                      className="capitalize"
                    >
                      {l.status.replace("_", " ")}
                    </Badge>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      {l.status !== "active" && (
                        <button
                          type="button"
                          onClick={() => setListingStatus(l.id, "active")}
                          className="btn-primary px-2.5 py-1 text-xs"
                        >
                          <PlayCircle className="h-3.5 w-3.5" /> Approve
                        </button>
                      )}
                      {l.status === "active" && (
                        <button
                          type="button"
                          onClick={() => setListingStatus(l.id, "paused")}
                          className="btn-secondary px-2.5 py-1 text-xs"
                        >
                          <PauseCircle className="h-3.5 w-3.5" /> Pause
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => deleteListing(l.id)}
                        className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                        title="Delete listing"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Disputes + Audit Logs */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <section className="card p-5 xl:col-span-6">
          <h2 className="flex items-center gap-2 text-base font-bold text-orchard-900">
            <AlertTriangle className="h-4 w-4 text-mango-600" />
            Disputes Resolution Queue
          </h2>
          <div className="mt-4 space-y-3">
            {disputes.map((d) => (
              <div
                key={d.id}
                className="rounded-xl border border-orchard-100 bg-orchard-50/40 p-4 text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-bold text-orchard-900">
                      {d.orderNumber} — {d.reason}
                    </p>
                    <p className="mt-0.5 text-orchard-900/60">Raised by {d.raisedBy}</p>
                  </div>
                  <Badge
                    tone={d.status === "resolved" ? "green" : "yellow"}
                    className="capitalize"
                  >
                    {d.status.replace("_", " ")}
                  </Badge>
                </div>
                <p className="mt-2 text-orchard-900/75">{d.description}</p>
                {d.resolution ? (
                  <p className="mt-2 font-semibold text-orchard-800">
                    Resolved: {d.resolution}
                  </p>
                ) : (
                  <div className="mt-3 flex gap-2">
                    <input
                      value={resolutionDraft[d.id] ?? ""}
                      onChange={(e) =>
                        setResolutionDraft((r) => ({ ...r, [d.id]: e.target.value }))
                      }
                      placeholder="Enter resolution decision..."
                      className="input py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        resolveDispute(
                          d.id,
                          resolutionDraft[d.id]?.trim() ||
                            "Partial credit issued after admin review (demo)."
                        )
                      }
                      className="btn-primary shrink-0 px-3 py-1.5 text-xs"
                    >
                      Resolve
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        <section className="card p-5 xl:col-span-6">
          <h2 className="flex items-center gap-2 text-base font-bold text-orchard-900">
            <ClipboardList className="h-4 w-4 text-orchard-600" />
            Immutable Audit Log ({auditLogs.length})
          </h2>
          <div className="mt-4 max-h-80 space-y-2.5 overflow-y-auto pr-1">
            {auditLogs.map((log) => (
              <div
                key={log.id}
                className="rounded-xl border border-orchard-100 px-3.5 py-2.5 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-bold text-orchard-800">
                    {log.action}
                  </span>
                  <span className="text-[10px] text-orchard-900/45">
                    {formatDateTime(log.timestamp)}
                  </span>
                </div>
                <p className="mt-1 text-orchard-900/75">{log.detail}</p>
                <p className="mt-0.5 text-[10px] text-orchard-900/50">
                  Actor: {log.actor} ({log.role}) · Target: {log.entity}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </DashboardShell>
  );
}
