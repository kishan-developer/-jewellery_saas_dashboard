"use client";

import { useState } from "react";
import { Badge, Card, PageHeader, StatCard } from "@/components/ui";
import {
  digitalBullionStats,
  initialAppointmentsData,
  initialCommissionRules,
  initialCustomBriefsData,
  initialReviewsSupportData,
  initialSellerKycApplications,
  initialVendorSettlements,
  type SellerKycApplication,
  type VendorSettlement,
} from "@/lib/dashboardData";
import { formatCompact, formatPrice } from "@/lib/format";
import goldRates from "@store/data/gold-rates.json";
import { editorialGuides } from "@store/lib/editorial";
import { offers as storeOffers } from "@store/lib/offers";
import { getProductsByVendor } from "@store/lib/products";
import { vendors } from "@store/lib/vendors";

function createRefId(prefix: string) {
  return `${prefix}-${Date.now().toString().slice(-4)}`;
}

// 1. Partner Jewellers Directory
export function PartnerJewellersView() {
  const [cityFilter, setCityFilter] = useState("All");
  const [pausedIds, setPausedIds] = useState<string[]>([]);

  const cities = ["All", ...Array.from(new Set(vendors.map((v) => v.city)))];
  const visible = vendors.filter((v) => cityFilter === "All" || v.city === cityFilter);

  const toggleStatus = (id: string) =>
    setPausedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  return (
    <>
      <PageHeader
        title="Partner Jewellers"
        subtitle="Manage verified multi-vendor jewellery storefronts, certifications and live catalogue counts"
        badge={`${vendors.length} partner stores`}
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="Verified Stores" value={`${vendors.length - pausedIds.length}`} hint="active on storefront" />
        <StatCard label="Cities Covered" value={`${cities.length - 1}`} hint="pan-India showrooms" />
        <StatCard
          label="Avg Partner Rating"
          value={`${(vendors.reduce((s, v) => s + v.rating, 0) / vendors.length).toFixed(2)} ★`}
          hint="verified buyer reviews"
        />
        <StatCard
          label="Listed SKUs"
          value={`${vendors.reduce((s, v) => s + getProductsByVendor(v.id).length, 0)}`}
          hint="across 15 categories"
        />
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {cities.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCityFilter(c)}
            className={`border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              cityFilter === c
                ? "border-primary bg-primary text-white"
                : "border-line bg-white text-ink hover:border-primary"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <section className="card mt-4">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Jeweller</th>
                <th>City</th>
                <th>Specialties</th>
                <th>Certifications</th>
                <th className="text-right">SKUs</th>
                <th>Rating</th>
                <th>Status</th>
                <th className="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((v) => {
                const paused = pausedIds.includes(v.id);
                return (
                  <tr key={v.id}>
                    <td>
                      <p className="font-semibold text-ink">{v.name}</p>
                      <p className="text-[11px] text-muted">{v.badge}</p>
                    </td>
                    <td>
                      {v.city}, {v.state}
                    </td>
                    <td className="capitalize">{v.specialties.join(", ")}</td>
                    <td className="text-xs text-muted">{v.certifications.slice(0, 2).join(" · ")}</td>
                    <td className="text-right font-semibold">{getProductsByVendor(v.id).length}</td>
                    <td>
                      ★ {v.rating.toFixed(1)} <span className="text-xs text-muted">({v.reviewCount})</span>
                    </td>
                    <td>
                      <Badge tone={paused ? "amber" : "green"}>{paused ? "Paused" : "Live"}</Badge>
                    </td>
                    <td className="text-right">
                      <button
                        type="button"
                        onClick={() => toggleStatus(v.id)}
                        className="border border-line bg-canvas px-3 py-1 text-xs font-semibold text-ink hover:border-primary"
                      >
                        {paused ? "Activate" : "Pause"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

// 2. Seller KYC Applications Queue
export function SellerKycQueueView() {
  const [apps, setApps] = useState<SellerKycApplication[]>(initialSellerKycApplications);

  const setStatus = (id: string, status: SellerKycApplication["status"]) =>
    setApps((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));

  const toneFor = (s: SellerKycApplication["status"]) =>
    s === "Approved" ? "green" : s === "Pending KYC" ? "amber" : s === "Docs Requested" ? "gold" : "red";

  return (
    <>
      <PageHeader
        title="Seller KYC Applications"
        subtitle="Verify business PAN, GSTIN, BIS Hallmark license and settlement bank accounts before storefront launch"
        badge={`${apps.filter((a) => a.status === "Pending KYC").length} pending`}
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Pending KYC" value={`${apps.filter((a) => a.status === "Pending KYC").length}`} hint="48h SLA" />
        <StatCard label="Approved" value={`${apps.filter((a) => a.status === "Approved").length}`} hint="ready to list" />
        <StatCard label="Docs Requested" value={`${apps.filter((a) => a.status === "Docs Requested").length}`} hint="awaiting upload" />
        <StatCard label="Onboarding Fee" value="₹0" hint="zero upfront cost" />
      </div>

      <section className="card mt-4">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>App ID</th>
                <th>Showroom &amp; Owner</th>
                <th>GSTIN / PAN</th>
                <th>BIS / Lab ID</th>
                <th>Metals &amp; Digital Gold</th>
                <th>Status</th>
                <th className="text-right">Verification</th>
              </tr>
            </thead>
            <tbody>
              {apps.map((app) => (
                <tr key={app.id}>
                  <td className="font-semibold text-primary-dark">{app.id}</td>
                  <td>
                    <p className="font-semibold text-ink">{app.storeName}</p>
                    <p className="text-[11px] text-muted">
                      {app.ownerName} · {app.city}, {app.state}
                    </p>
                  </td>
                  <td>
                    <p className="font-mono text-xs">{app.gstin}</p>
                    <p className="text-[11px] text-muted">PAN: {app.pan} · IFSC: {app.bankIfsc}</p>
                  </td>
                  <td className="font-mono text-xs">{app.bisLicense}</td>
                  <td>
                    <p className="text-xs">{app.metals.join(", ")}</p>
                    <p className="text-[11px] text-muted">
                      {app.catalogueSize} · DG Redeem: {app.digitalGoldOptIn ? "Yes" : "No"}
                    </p>
                  </td>
                  <td>
                    <Badge tone={toneFor(app.status)}>{app.status}</Badge>
                  </td>
                  <td className="text-right">
                    <div className="inline-flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => setStatus(app.id, "Approved")}
                        className="bg-primary px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-primary-dark"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => setStatus(app.id, "Docs Requested")}
                        className="border border-line bg-white px-2.5 py-1 text-[11px] font-semibold hover:border-primary"
                      >
                        Request Docs
                      </button>
                      <button
                        type="button"
                        onClick={() => setStatus(app.id, "Rejected")}
                        className="border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700"
                      >
                        Reject
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

// 3. Commission Rules & Vendor T+2 Settlements
export function CommissionSettlementsView() {
  const [rules, setRules] = useState(initialCommissionRules);
  const [settlements, setSettlements] = useState<VendorSettlement[]>(initialVendorSettlements);

  const totalDisbursed = settlements.filter((s) => s.status === "Settled").reduce((sum, s) => sum + s.netPayout, 0);
  const totalScheduled = settlements
    .filter((s) => s.status === "Scheduled T+2")
    .reduce((sum, s) => sum + s.netPayout, 0);
  const totalCommission = settlements.reduce((sum, s) => sum + s.commissionFee, 0);

  const settleNow = (id: string) =>
    setSettlements((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, status: "Settled", utr: `UTR${Date.now().toString().slice(-8)}` } : s,
      ),
    );

  const bumpRate = (id: string, delta: number) =>
    setRules((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, ratePercent: Math.max(0.5, Number((r.ratePercent + delta).toFixed(1))) } : r,
      ),
    );

  return (
    <>
      <PageHeader
        title="Commission & Vendor Settlements"
        subtitle="Configure category commission percentages and disburse automated T+2 vendor bank payouts"
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Settled Payouts" value={formatCompact(totalDisbursed)} hint="disbursed via NEFT/IMPS" />
        <StatCard label="Pending T+2" value={formatCompact(totalScheduled)} hint="ready for disbursement" />
        <StatCard label="Platform Commission" value={formatCompact(totalCommission)} hint="excl. 18% GST on fees" />
        <StatCard label="Active Tiers" value={`${rules.length}`} hint="category commission slabs" />
      </div>

      <Card title="Vendor Settlement Ledger" subtitle="Automated deductions for commission & 18% GST on marketplace fees" className="mt-4">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Settlement</th>
                <th>Partner Store</th>
                <th className="text-right">Gross Sale</th>
                <th className="text-right">Commission</th>
                <th className="text-right">GST (18%)</th>
                <th className="text-right">Net Payout</th>
                <th>Status</th>
                <th className="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {settlements.map((s) => (
                <tr key={s.id}>
                  <td>
                    <p className="font-semibold">{s.id}</p>
                    <p className="text-[11px] text-muted">{s.subOrderId}</p>
                  </td>
                  <td>{s.vendorName}</td>
                  <td className="text-right">{formatPrice(s.grossAmount)}</td>
                  <td className="text-right text-rose-700">
                    −{formatPrice(s.commissionFee)} ({s.commissionRate}%)
                  </td>
                  <td className="text-right text-rose-700">−{formatPrice(s.gstOnFee)}</td>
                  <td className="text-right font-semibold">{formatPrice(s.netPayout)}</td>
                  <td>
                    <Badge tone={s.status === "Settled" ? "green" : "amber"}>{s.status}</Badge>
                    <p className="mt-0.5 font-mono text-[10px] text-muted">{s.utr}</p>
                  </td>
                  <td className="text-right">
                    {s.status !== "Settled" ? (
                      <button
                        type="button"
                        onClick={() => settleNow(s.id)}
                        className="bg-primary px-3 py-1 text-xs font-semibold text-white hover:bg-primary-dark"
                      >
                        Disburse Now
                      </button>
                    ) : (
                      <span className="text-xs text-muted">Paid</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card title="Category Commission Schedule" subtitle="Adjust commission slabs per jewellery category" className="mt-4">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Category</th>
                <th>Commission %</th>
                <th>Insured Pickup</th>
                <th>Cycle</th>
                <th className="text-right">Adjust</th>
              </tr>
            </thead>
            <tbody>
              {rules.map((r) => (
                <tr key={r.id}>
                  <td className="font-semibold">{r.category}</td>
                  <td className="font-semibold text-primary-dark">{r.ratePercent}%</td>
                  <td>{formatPrice(r.insuredPickupFee)}</td>
                  <td>{r.settlementCycle}</td>
                  <td className="text-right">
                    <div className="inline-flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => bumpRate(r.id, -0.5)}
                        className="border border-line bg-canvas px-2.5 py-1 text-xs font-semibold"
                      >
                        −0.5%
                      </button>
                      <button
                        type="button"
                        onClick={() => bumpRate(r.id, 0.5)}
                        className="border border-line bg-canvas px-2.5 py-1 text-xs font-semibold"
                      >
                        +0.5%
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}

// 4. Digital 24K Gold & 999 Silver Vault (Admin)
export function DigitalBullionVaultView() {
  const [redemptions, setRedemptions] = useState(digitalBullionStats.redemptionRequests);
  const goldVaultValue = Math.round(digitalBullionStats.gold24kVaultGrams * (goldRates.gold24kPer10g / 10));
  const silverVaultValue = Math.round(digitalBullionStats.silver999VaultGrams * (goldRates.silver999Per10g / 10));

  const updateRedemption = (id: string, status: "Pending Approval" | "Ready to Fulfil" | "Fulfilled") =>
    setRedemptions((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));

  return (
    <>
      <PageHeader
        title="Digital 24K Gold & 999 Silver Vault"
        subtitle="Partner-vault reserves, micro-SIP inflows (starting ₹10) and physical jewellery redemption queue"
        badge="24K Gold & 999 Silver Only"
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard
          label="24K Gold Vault"
          value={`${digitalBullionStats.gold24kVaultGrams.toFixed(2)} g`}
          hint={formatCompact(goldVaultValue)}
        />
        <StatCard
          label="999 Silver Vault"
          value={`${(digitalBullionStats.silver999VaultGrams / 1000).toFixed(2)} kg`}
          hint={formatCompact(silverVaultValue)}
        />
        <StatCard
          label="Active SIPs (₹10+)"
          value={`${digitalBullionStats.activeSipSubscribers}`}
          hint="Daily / Weekly / Monthly"
        />
        <StatCard
          label="Monthly SIP Inflow"
          value={formatCompact(digitalBullionStats.monthlySipVolumeInr)}
          hint="auto-credited at live rate"
        />
      </div>

      <Card title="Jewellery Redemption Requests" subtitle="Customers converting vault 24K Gold or 999 Silver into physical pieces" className="mt-4">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Ref</th>
                <th>Customer</th>
                <th>Asset &amp; Weight</th>
                <th>Partner Jeweller</th>
                <th>Redeemed Item</th>
                <th className="text-right">Value</th>
                <th>Status</th>
                <th className="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {redemptions.map((r) => (
                <tr key={r.id}>
                  <td className="font-semibold text-primary-dark">{r.id}</td>
                  <td>{r.customer}</td>
                  <td>
                    {r.asset} · <strong>{r.grams}g</strong>
                  </td>
                  <td>{r.vendor}</td>
                  <td>{r.item}</td>
                  <td className="text-right font-semibold">{formatPrice(r.valueInr)}</td>
                  <td>
                    <Badge tone={r.status === "Fulfilled" ? "green" : r.status === "Ready to Fulfil" ? "gold" : "amber"}>
                      {r.status}
                    </Badge>
                  </td>
                  <td className="text-right">
                    {r.status !== "Fulfilled" ? (
                      <button
                        type="button"
                        onClick={() => updateRedemption(r.id, r.status === "Pending Approval" ? "Ready to Fulfil" : "Fulfilled")}
                        className="bg-primary px-3 py-1 text-xs font-semibold text-white hover:bg-primary-dark"
                      >
                        {r.status === "Pending Approval" ? "Approve Voucher" : "Mark Fulfilled"}
                      </button>
                    ) : (
                      <span className="text-xs text-muted">Completed</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}

// 5. Offers & Coupons Manager
export function OffersCouponsView() {
  const [coupons, setCoupons] = useState(storeOffers.map((o) => ({ ...o, active: true })));
  const [code, setCode] = useState("");
  const [title, setTitle] = useState("");
  const [discountValue, setDiscountValue] = useState(2000);
  const [minOrder, setMinOrder] = useState(30000);

  const addCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !title.trim()) return;
    setCoupons((prev) => [
      {
        id: createRefId("OFF"),
        code: code.trim().toUpperCase(),
        title: title.trim(),
        eyebrow: "Marketplace Promo",
        description: `Flat ₹${discountValue.toLocaleString("en-IN")} off orders above ₹${minOrder.toLocaleString("en-IN")}.`,
        minOrder,
        discountType: "flat",
        discountValue,
        validUntil: "31 Mar 2027",
        appliesTo: "All Categories",
        href: "/products",
        active: true,
      },
      ...prev,
    ]);
    setCode("");
    setTitle("");
  };

  return (
    <>
      <PageHeader
        title="Offers & Coupons"
        subtitle="Manage festival promo codes synced with storefront cart and checkout"
        badge={`${coupons.filter((c) => c.active).length} active`}
      />

      <form onSubmit={addCoupon} className="card mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <input
          required
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder="Coupon code (e.g. AKSHAYA2000)"
          className="h-10 rounded-xl border border-line bg-canvas/50 px-3 text-sm uppercase outline-none focus:border-primary"
        />
        <input
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Offer headline"
          className="h-10 rounded-xl border border-line bg-canvas/50 px-3 text-sm outline-none focus:border-primary lg:col-span-2"
        />
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min={100}
            value={discountValue}
            onChange={(e) => setDiscountValue(Number(e.target.value))}
            title="Flat Discount ₹"
            className="h-10 rounded-xl border border-line bg-canvas/50 px-2.5 text-xs outline-none focus:border-primary"
          />
          <input
            type="number"
            min={1000}
            value={minOrder}
            onChange={(e) => setMinOrder(Number(e.target.value))}
            title="Minimum Order ₹"
            className="h-10 rounded-xl border border-line bg-canvas/50 px-2.5 text-xs outline-none focus:border-primary"
          />
        </div>
        <button type="submit" className="h-10 bg-primary px-4 text-xs font-semibold text-white hover:bg-primary-dark">
          + Create Coupon
        </button>
      </form>

      <section className="card">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Offer Title</th>
                <th>Benefit</th>
                <th>Min Order</th>
                <th>Valid Until</th>
                <th>Status</th>
                <th className="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {coupons.map((c) => (
                <tr key={c.id}>
                  <td className="font-mono font-semibold text-primary-dark">{c.code}</td>
                  <td>
                    <p className="font-semibold">{c.title}</p>
                    <p className="text-[11px] text-muted">{c.appliesTo}</p>
                  </td>
                  <td>{c.discountType === "flat" ? formatPrice(c.discountValue) : `${c.discountValue}% off`}</td>
                  <td>{formatPrice(c.minOrder)}</td>
                  <td>{c.validUntil}</td>
                  <td>
                    <Badge tone={c.active ? "green" : "slate"}>{c.active ? "Active" : "Paused"}</Badge>
                  </td>
                  <td className="text-right">
                    <button
                      type="button"
                      onClick={() =>
                        setCoupons((prev) => prev.map((x) => (x.id === c.id ? { ...x, active: !x.active } : x)))
                      }
                      className="border border-line bg-canvas px-3 py-1 text-xs font-semibold hover:border-primary"
                    >
                      {c.active ? "Pause" : "Resume"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

// 6. Buying Guides & SEO Editorial Manager
export function BuyingGuidesAdminView() {
  const [guides, setGuides] = useState(editorialGuides.map((g) => ({ ...g, status: "Published" as "Published" | "Draft" })));
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Buying Guide");

  const addGuide = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setGuides((prev) => [
      {
        slug: title.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        category,
        title: title.trim(),
        excerpt: "Draft editorial guide scheduled for SEO publishing.",
        readTime: "4 min read",
        publishedAt: "December 2026",
        image: "/Banners/Banner_1.jpeg",
        sections: [],
        keyTakeaways: [],
        status: "Draft",
      },
      ...prev,
    ]);
    setTitle("");
  };

  return (
    <>
      <PageHeader
        title="Buying Guides & Editorial"
        subtitle="Manage SEO-indexed jewellery purity, BIS HUID, diamond 4Cs and bridal styling articles"
        badge={`${guides.length} articles`}
      />

      <form onSubmit={addGuide} className="card mb-4 grid gap-3 sm:grid-cols-4">
        <input
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="New article title (e.g. How to Verify Natural Gemstones)"
          className="h-10 rounded-xl border border-line bg-canvas/50 px-3 text-sm outline-none focus:border-primary sm:col-span-2"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="h-10 rounded-xl border border-line bg-canvas/50 px-3 text-sm outline-none focus:border-primary"
        >
          <option>Buying Guide</option>
          <option>Certification</option>
          <option>Diamonds</option>
          <option>Gemstones</option>
          <option>Styling</option>
        </select>
        <button type="submit" className="h-10 bg-primary px-4 text-xs font-semibold text-white hover:bg-primary-dark">
          + Add Draft
        </button>
      </form>

      <section className="card">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Read Time</th>
                <th>Status</th>
                <th className="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {guides.map((g) => (
                <tr key={g.slug}>
                  <td>
                    <p className="font-semibold">{g.title}</p>
                    <p className="text-[11px] text-muted">/guides/{g.slug}</p>
                  </td>
                  <td>{g.category}</td>
                  <td>{g.readTime}</td>
                  <td>
                    <Badge tone={g.status === "Published" ? "green" : "amber"}>{g.status}</Badge>
                  </td>
                  <td className="text-right">
                    <button
                      type="button"
                      onClick={() =>
                        setGuides((prev) =>
                          prev.map((x) =>
                            x.slug === g.slug ? { ...x, status: x.status === "Published" ? "Draft" : "Published" } : x,
                          ),
                        )
                      }
                      className="border border-line bg-canvas px-3 py-1 text-xs font-semibold hover:border-primary"
                    >
                      {g.status === "Published" ? "Unpublish" : "Publish"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

// 7. Store Appointments & Live Video Consultations
export function StoreAppointmentsView() {
  const [items, setItems] = useState(initialAppointmentsData);

  const updateStatus = (id: string, status: "Pending" | "Confirmed" | "Completed") =>
    setItems((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));

  return (
    <>
      <PageHeader
        title="Store Appointments & Video Visits"
        subtitle="Manage customer showroom bookings and live video consultations across partner jewellers"
        badge={`${items.length} bookings`}
      />

      <section className="card">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Booking ID</th>
                <th>Customer</th>
                <th>Partner Showroom</th>
                <th>Mode</th>
                <th>Date &amp; Slot</th>
                <th>Interest</th>
                <th>Status</th>
                <th className="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {items.map((a) => (
                <tr key={a.id}>
                  <td className="font-semibold text-primary-dark">{a.id}</td>
                  <td>
                    <p className="font-semibold">{a.customer}</p>
                    <p className="text-[11px] text-muted">{a.phone}</p>
                  </td>
                  <td>
                    {a.vendor} <span className="text-xs text-muted">({a.city})</span>
                  </td>
                  <td>
                    <Badge tone={a.mode === "Video Consultation" ? "gold" : "slate"}>{a.mode}</Badge>
                  </td>
                  <td>
                    <p className="font-medium">{a.date}</p>
                    <p className="text-[11px] text-muted">{a.slot}</p>
                  </td>
                  <td>{a.interest}</td>
                  <td>
                    <Badge tone={a.status === "Completed" ? "green" : a.status === "Confirmed" ? "gold" : "amber"}>
                      {a.status}
                    </Badge>
                  </td>
                  <td className="text-right">
                    {a.status !== "Completed" ? (
                      <button
                        type="button"
                        onClick={() => updateStatus(a.id, a.status === "Pending" ? "Confirmed" : "Completed")}
                        className="bg-primary px-3 py-1 text-xs font-semibold text-white hover:bg-primary-dark"
                      >
                        {a.status === "Pending" ? "Confirm" : "Complete"}
                      </button>
                    ) : (
                      <span className="text-xs text-muted">Done</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

// 8. Custom Jewellery Design Briefs
export function CustomDesignBriefsView() {
  const [briefs, setBriefs] = useState(initialCustomBriefsData);

  const advance = (id: string) =>
    setBriefs((prev) =>
      prev.map((b) => {
        if (b.id !== id) return b;
        const next =
          b.status === "Under Review" ? "Quote Ready" : b.status === "Quote Ready" ? "In Production" : "In Production";
        return { ...b, status: next };
      }),
    );

  return (
    <>
      <PageHeader
        title="Custom Jewellery Design Briefs"
        subtitle="Bespoke bridal, engagement and engraved requests routed to master partner jewellers"
        badge={`${briefs.length} briefs`}
      />

      <section className="card">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Brief ID</th>
                <th>Customer</th>
                <th>Category &amp; Metal</th>
                <th>Budget</th>
                <th>Assigned Partner</th>
                <th>Status</th>
                <th className="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {briefs.map((b) => (
                <tr key={b.id}>
                  <td className="font-semibold text-primary-dark">{b.id}</td>
                  <td>
                    <p className="font-semibold">{b.customer}</p>
                    <p className="text-[11px] text-muted">{b.occasion}</p>
                  </td>
                  <td>
                    <p className="font-medium">{b.category}</p>
                    <p className="text-[11px] text-muted">{b.metal}</p>
                  </td>
                  <td>{b.budget}</td>
                  <td>{b.assignedVendor}</td>
                  <td>
                    <Badge tone={b.status === "In Production" ? "green" : b.status === "Quote Ready" ? "gold" : "amber"}>
                      {b.status}
                    </Badge>
                  </td>
                  <td className="text-right">
                    <button
                      type="button"
                      onClick={() => advance(b.id)}
                      className="border border-line bg-canvas px-3 py-1 text-xs font-semibold hover:border-primary"
                    >
                      {b.status === "Under Review" ? "Send Quote" : b.status === "Quote Ready" ? "Start Production" : "In Workshop"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

// 9. Customer Reviews Moderation & Support Tickets
export function ReviewsSupportView() {
  const [reviews, setReviews] = useState(initialReviewsSupportData.reviews);
  const [tickets, setTickets] = useState(initialReviewsSupportData.tickets);

  return (
    <>
      <PageHeader
        title="Reviews & Support Desk"
        subtitle="Moderate verified buyer product reviews and resolve marketplace support tickets"
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Product Review Moderation" subtitle="Verified buyer feedback across partner brands">
          <div className="space-y-3">
            {reviews.map((r) => (
              <div key={r.id} className="rounded-xl border border-line bg-canvas/50 p-4 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-ink">
                    {r.product} <span className="text-primary-dark">({r.rating} ★)</span>
                  </p>
                  <Badge tone={r.status === "Published" ? "green" : "amber"}>{r.status}</Badge>
                </div>
                <p className="mt-1 text-muted">
                  {r.customer} · Seller: {r.vendor}
                </p>
                <p className="mt-1.5 text-ink">“{r.comment}”</p>
                {r.status !== "Published" && (
                  <button
                    type="button"
                    onClick={() =>
                      setReviews((prev) => prev.map((x) => (x.id === r.id ? { ...x, status: "Published" } : x)))
                    }
                    className="mt-2.5 bg-primary px-3 py-1 text-[11px] font-semibold text-white hover:bg-primary-dark"
                  >
                    Approve &amp; Publish
                  </button>
                )}
              </div>
            ))}
          </div>
        </Card>

        <Card title="Customer Support Tickets" subtitle="Order tracking, BIS certificate & Digital Gold inquiries">
          <div className="space-y-3">
            {tickets.map((t) => (
              <div key={t.id} className="rounded-xl border border-line bg-canvas/50 p-4 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-ink">
                    {t.id} · {t.category}
                  </p>
                  <Badge tone={t.status === "Resolved" ? "green" : t.status === "In Progress" ? "gold" : "red"}>
                    {t.status}
                  </Badge>
                </div>
                <p className="mt-1 font-medium text-ink">{t.subject}</p>
                <p className="mt-0.5 text-muted">
                  Customer: {t.customer} · Priority: {t.priority}
                </p>
                {t.status !== "Resolved" && (
                  <button
                    type="button"
                    onClick={() =>
                      setTickets((prev) =>
                        prev.map((x) =>
                          x.id === t.id ? { ...x, status: x.status === "Open" ? "In Progress" : "Resolved" } : x,
                        ),
                      )
                    }
                    className="mt-2.5 border border-line bg-white px-3 py-1 text-[11px] font-semibold hover:border-primary"
                  >
                    {t.status === "Open" ? "Assign & Work" : "Mark Resolved"}
                  </button>
                )}
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}
