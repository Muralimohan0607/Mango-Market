"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Clock,
  MapPin,
  MessageSquare,
  Phone,
  ShieldAlert,
  Sprout,
  Star,
  X,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProductCard } from "@/components/marketplace/ProductCard";
import { formatDate } from "@/lib/utils";

export default function SellerProfilePage() {
  const params = useParams<{ id: string }>();
  const { sellers, listings, reviews, pushToast } = useStore();
  const seller = sellers.find((s) => s.id === params.id);
  const [contactOpen, setContactOpen] = useState(false);
  const [message, setMessage] = useState("");

  if (!seller) {
    return (
      <div className="container-app py-16">
        <EmptyState
          icon={<Sprout className="h-6 w-6" />}
          title="Seller profile not found"
          description="This orchard or exporter profile is unavailable."
          actionLabel="View All Sellers"
          actionHref="/sellers"
        />
      </div>
    );
  }

  const sellerListings = listings.filter((l) => l.sellerId === seller.id);
  const sellerReviews = reviews.filter((r) => r.sellerId === seller.id);

  function handleSendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!message.trim()) return;
    pushToast({
      title: `Enquiry sent to ${seller!.name}`,
      description: "Demo message recorded — real-time Socket.IO chat connects in Phase 3.",
      variant: "success",
    });
    setMessage("");
    setContactOpen(false);
  }

  return (
    <div className="container-app py-8">
      <Link
        href="/sellers"
        className="mb-5 inline-flex items-center gap-1.5 text-xs font-semibold text-orchard-700 hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Farmers & Sellers
      </Link>

      {/* Profile Header Card */}
      <div className="card overflow-hidden">
        <div className="h-36 bg-gradient-to-r from-orchard-900 via-orchard-800 to-orchard-700 sm:h-44" />
        <div className="px-6 pb-7">
          <div className="-mt-14 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
              <img
                src={seller.image}
                alt={seller.farmOrBusiness}
                className="h-28 w-28 rounded-2xl border-4 border-white bg-white object-cover shadow-card"
              />
              <div className="pb-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="green" className="capitalize">
                    {seller.type}
                  </Badge>
                  {seller.verified ? (
                    <Badge tone="green" className="bg-orchard-700 text-white border-orchard-700">
                      <CheckCircle2 className="h-3 w-3" /> Verified Partner
                    </Badge>
                  ) : (
                    <Badge tone="yellow">
                      <ShieldAlert className="h-3 w-3" /> KYC Pending Review
                    </Badge>
                  )}
                </div>
                <h1 className="mt-2 text-2xl font-extrabold text-orchard-900 sm:text-3xl">
                  {seller.farmOrBusiness}
                </h1>
                <p className="mt-1 flex flex-wrap items-center gap-3 text-xs text-orchard-900/65">
                  <span>Managed by {seller.name}</span>
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-orchard-600" />
                    {seller.regionLabel}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-orchard-600" />
                    Replies {seller.responseTime}
                  </span>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setContactOpen(true)}
              className="btn-primary shrink-0"
            >
              <MessageSquare className="h-4 w-4" />
              Message Seller
            </button>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 border-t border-orchard-100 pt-6 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <h2 className="text-sm font-bold uppercase tracking-wider text-orchard-900/60">
                About the Farm / Business
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-orchard-900/80">{seller.bio}</p>

              <div className="mt-4 flex flex-wrap gap-2">
                {seller.certifications.map((cert) => (
                  <Badge key={cert} tone="yellow">
                    <Award className="h-3 w-3" />
                    {cert}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 lg:col-span-4">
              <div className="rounded-xl bg-orchard-50 p-3.5">
                <p className="text-[11px] font-medium text-orchard-900/55">Rating</p>
                <p className="mt-1 flex items-center gap-1 text-xl font-extrabold text-orchard-900">
                  <Star className="h-4 w-4 fill-mango-400 text-mango-400" />
                  {seller.rating}
                </p>
                <p className="text-[11px] text-orchard-900/55">{seller.reviewCount} reviews</p>
              </div>
              <div className="rounded-xl bg-mango-50 p-3.5">
                <p className="text-[11px] font-medium text-orchard-900/55">Fulfilled</p>
                <p className="mt-1 text-xl font-extrabold text-orchard-900">
                  {seller.completedOrders}+
                </p>
                <p className="text-[11px] text-orchard-900/55">since {seller.sinceYear}</p>
              </div>
              <div className="col-span-2 flex items-center justify-between rounded-xl border border-orchard-100 px-3.5 py-2.5 text-xs">
                <span className="flex items-center gap-1.5 text-orchard-900/70">
                  <Phone className="h-3.5 w-3.5 text-orchard-600" />
                  {seller.phoneMasked}
                </span>
                <span className="font-semibold text-orchard-800">{seller.acresOrCapacity}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Listings */}
      <section className="mt-10">
        <h2 className="text-2xl font-extrabold text-orchard-900">
          Harvest Lots ({sellerListings.length})
        </h2>
        <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {sellerListings.map((l) => (
            <ProductCard key={l.id} listing={l} />
          ))}
        </div>
      </section>

      {/* Reviews */}
      {sellerReviews.length > 0 && (
        <section className="mt-12">
          <h2 className="text-2xl font-extrabold text-orchard-900">
            Recent Buyer Feedback ({sellerReviews.length})
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
            {sellerReviews.map((r) => (
              <div key={r.id} className="card p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-orchard-900">{r.reviewerName}</p>
                    <p className="text-xs text-orchard-900/55">
                      {r.reviewerRole} · {formatDate(r.createdAt)}
                    </p>
                  </div>
                  <span className="flex items-center gap-1 text-sm font-bold text-orchard-900">
                    <Star className="h-4 w-4 fill-mango-400 text-mango-400" />
                    {r.rating}.0
                  </span>
                </div>
                <p className="mt-3 text-sm text-orchard-900/75">{r.comment}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Contact Modal */}
      {contactOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-orchard-950/60 backdrop-blur-sm"
            onClick={() => setContactOpen(false)}
          />
          <div className="animate-fade-up relative z-10 w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-bold text-orchard-900">
                  Message {seller.farmOrBusiness}
                </h3>
                <p className="text-xs text-orchard-900/60">
                  Direct phone details stay protected until order confirmation.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setContactOpen(false)}
                className="rounded-lg p-1 hover:bg-orchard-50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSendMessage} className="mt-4 space-y-4">
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Ask about harvest date, export documents, truckload rates, or samples..."
                className="input"
              />
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setContactOpen(false)}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary flex-1">
                  Send Enquiry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
