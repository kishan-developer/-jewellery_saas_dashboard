"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Badge, Card, PageHeader, StatCard } from "@/components/ui";
import { orders } from "@/lib/analytics";
import { authApi, customerApi, ordersApi, useAuthSession, workshopApi } from "@/lib/apiClient";
import { goldSchemeData, metalRatesData } from "@/lib/dashboardData";
import { formatDate, formatPrice } from "@/lib/format";
import { products } from "@store/lib/products";

export function CustomerDashboardView() {
  const auth = useAuthSession();
  const [wishlistCount, setWishlistCount] = useState(4);
  const [orderCount, setOrderCount] = useState(3);
  const [gramsSaved, setGramsSaved] = useState(goldSchemeData.accumulatedGrams22k);
  const myOrders = orders.slice(0, 3);

  useEffect(() => {
    if (!auth) return;
    Promise.all([ordersApi.list("?limit=5"), customerApi.getWishlist(), customerApi.listGoldSchemes()])
      .then(([oRes, wRes, gRes]) => {
        if (typeof oRes.total === "number" && oRes.total > 0) setOrderCount(oRes.total);
        if (Array.isArray(wRes.items)) setWishlistCount(wRes.items.length);
        if (gRes.items?.length) setGramsSaved(Number(gRes.items[0].accumulatedGrams22k ?? gramsSaved));
      })
      .catch(() => {});
  }, [auth]);

  return (
    <>
      <PageHeader
        title="My Dashboard"
        subtitle={`Welcome back, ${auth?.user.name ?? "Aarav"} · Your Dhammawat Jewellers orders, gold scheme & wishlist`}
        badge="Gold Member"
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="My Orders" value={`${orderCount}`} hint="all BIS hallmarked" />
        <StatCard label="Gold Scheme Saved" value={`${gramsSaved} g`} hint={`${goldSchemeData.paidInstallments}/${goldSchemeData.totalInstallments} months paid`} />
        <StatCard label="Lucknow 22K Rate" value={formatPrice(metalRatesData.gold22kPer10g)} hint="per 10 grams today" />
        <StatCard label="Wishlist Items" value={`${wishlistCount} designs`} hint="saved for later" />
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Card title="Recent Orders" subtitle="Track your insured deliveries" className="xl:col-span-2">
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Date</th>
                  <th>Piece</th>
                  <th>Status</th>
                  <th className="text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {myOrders.map((o) => (
                  <tr key={o.id}>
                    <td className="font-mono text-xs font-semibold text-primary-dark">{o.id}</td>
                    <td className="text-muted">{formatDate(o.date)}</td>
                    <td className="font-semibold">{o.lines[0].product.name}</td>
                    <td>
                      <Badge tone={o.status === "Delivered" ? "green" : "gold"}>{o.status}</Badge>
                    </td>
                    <td className="text-right font-semibold">{formatPrice(o.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        <Card title={goldSchemeData.planName} subtitle={`Next due ${formatDate(goldSchemeData.nextDueDate)}`}>
          <p className="text-2xl font-semibold text-primary-dark">{formatPrice(goldSchemeData.paidInstallments * goldSchemeData.monthlyAmount)}</p>
          <p className="mt-1 text-xs text-muted">
            {goldSchemeData.paidInstallments} of {goldSchemeData.totalInstallments} installments paid · {gramsSaved}g 22K locked
          </p>
          <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-tint">
            <div
              className="h-full rounded-full bg-primary"
              style={{ width: `${(goldSchemeData.paidInstallments / goldSchemeData.totalInstallments) * 100}%` }}
            />
          </div>
          <Link
            href="/gold-saving-scheme"
            className="mt-4 inline-block text-xs font-semibold text-primary-dark underline underline-offset-4"
          >
            View scheme schedule
          </Link>
        </Card>
      </div>
    </>
  );
}

export function CustomerProfileView({ mode }: { mode: "profile" | "address" }) {
  const auth = useAuthSession();
  const [saved, setSaved] = useState(false);
  const [fullName, setFullName] = useState(auth?.user.name ?? "Aarav Shah");
  const [phone, setPhone] = useState(auth?.user.phone ?? "+91 98201 44512");

  const [addresses, setAddresses] = useState([
    { _id: "", label: "Home (Default)", line: "B-14 Nirala Nagar, Near Ramakrishna Math, Lucknow 226020", phone: "+91 98201 44512" },
    { _id: "", label: "Office", line: "5th Floor, Summit Building, Vibhuti Khand, Gomti Nagar, Lucknow 226010", phone: "+91 98201 44512" },
  ]);
  const [addrLabel, setAddrLabel] = useState("");
  const [addrLine, setAddrLine] = useState("");
  const [addrPhone, setAddrPhone] = useState("");

  useEffect(() => {
    if (!auth) return;
    if (mode === "address") {
      customerApi
        .listAddresses()
        .then((res) => {
          if (res.items?.length) {
            setAddresses(
              res.items.map((a) => ({
                _id: String(a._id ?? ""),
                label: `${String(a.label ?? "Address")}${a.isDefault ? " (Default)" : ""}`,
                line: [a.line1, a.city, a.pincode].filter(Boolean).join(", "),
                phone: String(a.phone ?? ""),
              })),
            );
          }
        })
        .catch(() => {});
    } else {
      setFullName(auth.user.name);
      if (auth.user.phone) setPhone(auth.user.phone);
    }
  }, [auth, mode]);

  if (mode === "address") {
    const addAddress = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!addrLabel.trim() || !addrLine.trim() || !addrPhone.trim()) return;
      let mongoId = "";
      if (auth) {
        try {
          const res = await customerApi.createAddress({
            label: addrLabel.trim(),
            line1: addrLine.trim(),
            phone: addrPhone.trim(),
          });
          mongoId = String(res._id ?? "");
        } catch {}
      }
      setAddresses((prev) => [{ _id: mongoId, label: addrLabel.trim(), line: addrLine.trim(), phone: addrPhone.trim() }, ...prev]);
      setAddrLabel("");
      setAddrLine("");
      setAddrPhone("");
    };

    const removeAddress = async (idx: number, mongoId: string) => {
      if (auth && mongoId) {
        try {
          await customerApi.deleteAddress(mongoId);
        } catch {}
      }
      setAddresses((prev) => prev.filter((_, i) => i !== idx));
    };

    return (
      <>
        <PageHeader title="Address Book" subtitle="Saved insured delivery addresses for your orders" />
        <form onSubmit={addAddress} className="card mb-4 grid gap-3 sm:grid-cols-4">
          <input
            type="text"
            required
            value={addrLabel}
            onChange={(e) => setAddrLabel(e.target.value)}
            placeholder="Label (e.g. Home)"
            className="h-10 rounded-xl border border-line bg-canvas/50 px-3 text-sm"
          />
          <input
            type="text"
            required
            value={addrLine}
            onChange={(e) => setAddrLine(e.target.value)}
            placeholder="Full delivery address"
            className="h-10 rounded-xl border border-line bg-canvas/50 px-3 text-sm"
          />
          <input
            type="tel"
            required
            value={addrPhone}
            onChange={(e) => setAddrPhone(e.target.value)}
            placeholder="Phone number"
            className="h-10 rounded-xl border border-line bg-canvas/50 px-3 text-sm"
          />
          <button type="submit" className="h-10 rounded-xl bg-primary px-4 text-xs font-semibold text-white hover:bg-primary-dark">
            + Save Address
          </button>
        </form>
        <div className="grid gap-4 md:grid-cols-2">
          {addresses.map((addr, idx) => (
            <Card key={`${addr.label}-${idx}`} title={addr.label}>
              <p className="text-sm text-muted">{addr.line}</p>
              <div className="mt-3 flex items-center justify-between">
                <p className="text-xs font-medium">{addr.phone}</p>
                <button type="button" onClick={() => removeAddress(idx, addr._id)} className="text-xs text-rose-600 hover:underline">
                  Remove
                </button>
              </div>
            </Card>
          ))}
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader title="My Profile" subtitle="Personal details & KYC information for insured gold deliveries" />
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (auth) {
            try {
              await authApi.updateProfile({ name: fullName.trim(), phone: phone.trim() });
            } catch {}
          }
          setSaved(true);
          setTimeout(() => setSaved(false), 2500);
        }}
        className="card max-w-2xl"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-xs font-medium text-muted uppercase">
            Full Name
            <input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-xl border border-line bg-canvas/50 px-3 text-sm text-ink"
            />
          </label>
          <label className="text-xs font-medium text-muted uppercase">
            Email
            <input
              defaultValue={auth?.user.email ?? "aarav.shah@example.com"}
              disabled
              className="mt-1.5 h-10 w-full rounded-xl border border-line bg-canvas/30 px-3 text-sm text-muted"
            />
          </label>
          <label className="text-xs font-medium text-muted uppercase">
            Phone
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-xl border border-line bg-canvas/50 px-3 text-sm text-ink"
            />
          </label>
          <label className="text-xs font-medium text-muted uppercase">
            Preferred Showroom
            <input defaultValue="Hazratganj Flagship, Lucknow" className="mt-1.5 h-10 w-full rounded-xl border border-line bg-canvas/50 px-3 text-sm text-ink" />
          </label>
        </div>
        <div className="mt-5 flex items-center justify-end gap-3">
          {saved && <span className="text-xs font-medium text-emerald-700">Profile updated ✓</span>}
          <button type="submit" className="rounded-xl bg-primary px-5 py-2 text-xs font-semibold text-white hover:bg-primary-dark">
            Update Profile
          </button>
        </div>
      </form>
    </>
  );
}

export function CustomerCatalogueView({ mode }: { mode: "wishlist" | "browse" | "gold" | "new" }) {
  const auth = useAuthSession();
  const [savedIds, setSavedIds] = useState<string[]>(products.slice(0, 4).map((p) => p.id));

  useEffect(() => {
    if (!auth) return;
    customerApi
      .getWishlist()
      .then((res) => {
        if (Array.isArray(res.items) && res.items.length > 0) {
          setSavedIds(res.items.map((item) => String(item.productKey ?? "")));
        }
      })
      .catch(() => {});
  }, [auth]);

  const toggleWishlist = async (productId: string, name: string) => {
    const exists = savedIds.includes(productId);
    setSavedIds((prev) => (exists ? prev.filter((id) => id !== productId) : [productId, ...prev]));
    if (auth) {
      try {
        if (exists) await customerApi.removeFromWishlist(productId);
        else await customerApi.addToWishlist(productId, name);
      } catch {}
    }
  };

  const titleMap = {
    wishlist: { title: "Wishlist", subtitle: "Your saved gold jewellery pieces" },
    browse: { title: "Browse Jewellery", subtitle: "Explore every hallmarked ring, necklace, earring & bracelet" },
    gold: { title: "Gold Jewellery", subtitle: "22K & 18K BIS hallmarked gold designs" },
    new: { title: "New Collections", subtitle: "Fresh designs from our Swarna & Noor collections" },
  }[mode];

  const items =
    mode === "new"
      ? products.filter((p) => p.isNew)
      : mode === "wishlist"
        ? products.filter((p) => savedIds.includes(p.id))
        : products;

  return (
    <>
      <PageHeader title={titleMap.title} subtitle={titleMap.subtitle} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {items.map((product) => {
          const isSaved = savedIds.includes(product.id);
          return (
            <div key={product.id} className="card flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <Badge tone="gold">{product.category}</Badge>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(product.id, product.name)}
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      isSaved ? "bg-rose-50 text-rose-600" : "border border-line text-muted hover:text-ink"
                    }`}
                  >
                    {isSaved ? "♥ Saved" : "♡ Save"}
                  </button>
                </div>
                <h3 className="mt-3 text-sm font-semibold">{product.name}</h3>
                <p className="mt-1 text-xs text-muted">{product.metal}</p>
                <p className="mt-2 text-xs leading-5 text-muted">{product.description}</p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
                <span className="text-sm font-semibold text-primary-dark">{formatPrice(product.price)}</span>
                <span className="text-xs text-muted">BIS Hallmarked</span>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

export function CustomJewelleryView() {
  const auth = useAuthSession();
  const [submitted, setSubmitted] = useState(false);
  const [title, setTitle] = useState("");
  const [budget, setBudget] = useState("₹75,000 – ₹1,20,000");
  const [purity, setPurity] = useState("22K Yellow Gold (916)");
  const [requests, setRequests] = useState<{ id: string; desc: string; budget: string; purity: string; status: string }[]>([]);

  useEffect(() => {
    if (!auth) return;
    workshopApi
      .listCustomRequests()
      .then((res) => {
        if (res.items?.length) {
          setRequests(
            res.items.map((r) => ({
              id: String(r.requestCode ?? r._id),
              desc: String(r.designDescription ?? ""),
              budget: String(r.estimatedBudget ?? ""),
              purity: String(r.preferredPurity ?? ""),
              status: String(r.status ?? "Submitted"),
            })),
          );
        }
      })
      .catch(() => {});
  }, [auth]);

  return (
    <>
      <PageHeader title="Custom Jewellery Requests" subtitle="Commission bespoke gold pieces handcrafted by our Lucknow master karigars" />
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (!title.trim()) return;
          let code = `CUS-${Date.now().toString().slice(-4)}`;
          if (auth) {
            try {
              const res = await workshopApi.createCustomRequest({
                designDescription: title.trim(),
                estimatedBudget: budget,
                preferredPurity: purity,
              });
              code = String(res.requestCode ?? code);
            } catch {}
          }
          setRequests((prev) => [{ id: code, desc: title.trim(), budget, purity, status: "Submitted" }, ...prev]);
          setSubmitted(true);
          setTitle("");
        }}
        className="card max-w-2xl"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-xs font-medium text-muted uppercase sm:col-span-2">
            Design Description
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. 22K bridal choker with antique filigree work"
              className="mt-1.5 h-10 w-full rounded-xl border border-line bg-canvas/50 px-3 text-sm text-ink"
            />
          </label>
          <label className="text-xs font-medium text-muted uppercase">
            Estimated Budget
            <input
              type="text"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-xl border border-line bg-canvas/50 px-3 text-sm text-ink"
            />
          </label>
          <label className="text-xs font-medium text-muted uppercase">
            Preferred Purity
            <select
              value={purity}
              onChange={(e) => setPurity(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-xl border border-line bg-white px-3 text-sm text-ink"
            >
              <option>22K Yellow Gold (916)</option>
              <option>18K Rose Gold (750)</option>
              <option>18K Yellow Gold (750)</option>
            </select>
          </label>
        </div>
        <div className="mt-4 flex items-center justify-between">
          {submitted ? <span className="text-xs font-medium text-emerald-700">Request submitted — our karigar desk will call you ✓</span> : <span />}
          <button type="submit" className="rounded-xl bg-primary px-5 py-2 text-xs font-semibold text-white hover:bg-primary-dark">
            Submit Bespoke Request
          </button>
        </div>
      </form>

      {requests.length > 0 && (
        <section className="card mt-4 max-w-2xl">
          <h2 className="card-title mb-3">Your Custom Requests</h2>
          <div className="space-y-2.5">
            {requests.map((r) => (
              <div key={r.id} className="flex items-center justify-between rounded-xl border border-line p-3 text-sm">
                <div>
                  <p className="font-semibold">{r.desc}</p>
                  <p className="text-xs text-muted">
                    {r.id} · {r.purity} · {r.budget}
                  </p>
                </div>
                <Badge tone="gold">{r.status}</Badge>
              </div>
            ))}
          </div>
        </section>
      )}
    </>
  );
}

export function CustomerOrdersView({ mode }: { mode: "orders" | "tracking" | "history" | "invoices" | "returns" | "payments" }) {
  const auth = useAuthSession();
  const [rows, setRows] = useState<{ id: string; date: string; items: string; status: string; total: number }[]>(
    orders.slice(0, 6).map((o) => ({
      id: o.id,
      date: o.date,
      items: o.lines.map((l) => l.product.name).join(", "),
      status: String(o.status),
      total: o.total,
    })),
  );

  useEffect(() => {
    if (!auth) return;
    ordersApi
      .list("?limit=20")
      .then((res) => {
        if (res.items?.length) {
          setRows(
            res.items.map((o) => ({
              id: String(o.invoiceNumber ?? o.orderNumber ?? o._id),
              date: String(o.createdAt ?? "").slice(0, 10),
              items: Array.isArray(o.items)
                ? (o.items as Record<string, unknown>[]).map((i) => String(i.name ?? "Jewellery")).join(", ")
                : "Jewellery",
              status: String(o.status ?? "Processing"),
              total: Number(o.total ?? 0),
            })),
          );
        }
      })
      .catch(() => {});
  }, [auth]);

  const titleMap = {
    orders: { title: "My Orders", subtitle: "Active and recent Dhammawat Jewellers orders" },
    tracking: { title: "Order Tracking", subtitle: "Live insured courier & hallmarking progress" },
    history: { title: "Order History", subtitle: "Complete archive of your jewellery purchases" },
    invoices: { title: "My Invoices", subtitle: "GST invoices and BIS HUID certificates" },
    returns: { title: "Returns & Exchanges", subtitle: "15-day return requests & lifetime gold exchange" },
    payments: { title: "Payment History", subtitle: "UPI, card, and scheme installment receipts" },
  }[mode];

  return (
    <>
      <PageHeader title={titleMap.title} subtitle={titleMap.subtitle} />
      {mode === "tracking" && rows[0] && (
        <Card title={`Tracking Order ${rows[0].id}`} subtitle="Insured Sequel Logistics · Hazratganj Vault → Lucknow" className="mb-4">
          <div className="grid gap-3 sm:grid-cols-4">
            {["Order Confirmed", "BIS Hallmarked", "Insured Dispatch", "Delivered"].map((step, i) => (
              <div key={step} className={`rounded-xl border p-3 text-center text-xs ${i < 3 ? "border-primary bg-tint/60 font-semibold text-primary-dark" : "border-line text-muted"}`}>
                <span className="block text-[11px] opacity-75">Step {i + 1}</span>
                {step}
              </div>
            ))}
          </div>
        </Card>
      )}
      <section className="card">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Date</th>
                <th>Jewellery</th>
                <th>Status</th>
                <th className="text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((o) => (
                <tr key={o.id}>
                  <td className="font-mono text-xs font-semibold text-primary-dark">{o.id}</td>
                  <td className="text-muted">{formatDate(o.date)}</td>
                  <td className="font-semibold">{o.items}</td>
                  <td>
                    <Badge tone={o.status === "Delivered" ? "green" : o.status === "Shipped" ? "gold" : "amber"}>{o.status}</Badge>
                  </td>
                  <td className="text-right font-semibold">{formatPrice(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

export function GoldSavingSchemeView({ mode }: { mode: "overview" | "installments" | "schedule" | "history" }) {
  const auth = useAuthSession();
  const [schemeId, setSchemeId] = useState<string>("");
  const [scheme, setScheme] = useState({
    planName: goldSchemeData.planName,
    enrollmentId: goldSchemeData.enrollmentId,
    monthlyAmount: goldSchemeData.monthlyAmount,
    paidInstallments: goldSchemeData.paidInstallments,
    totalInstallments: goldSchemeData.totalInstallments,
    bonusAmount: goldSchemeData.bonusAmount,
    accumulatedGrams22k: goldSchemeData.accumulatedGrams22k,
    maturityDate: goldSchemeData.maturityDate,
    installments: goldSchemeData.installments.map((i) => ({ ...i })),
  });
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    if (!auth) return;
    customerApi
      .listGoldSchemes()
      .then((res) => {
        if (res.items?.length) {
          const s = res.items[0];
          setSchemeId(String(s._id ?? ""));
          setScheme({
            planName: String(s.planName ?? goldSchemeData.planName),
            enrollmentId: String(s.enrollmentId ?? ""),
            monthlyAmount: Number(s.monthlyAmount ?? 10000),
            paidInstallments: Number(s.paidInstallments ?? 0),
            totalInstallments: Number(s.totalInstallments ?? 11),
            bonusAmount: Number(s.bonusAmount ?? 10000),
            accumulatedGrams22k: Number(s.accumulatedGrams22k ?? 0),
            maturityDate: String(s.maturityDate ?? goldSchemeData.maturityDate).slice(0, 10),
            installments: Array.isArray(s.installments)
              ? (s.installments as Record<string, unknown>[]).map((i) => ({
                  month: String(i.monthLabel ?? ""),
                  date: String(i.paidAt ?? "").slice(0, 10),
                  amount: Number(i.amount ?? 0),
                  rate22k: Number(i.rate22kPer10g ?? 116050),
                  grams: Number(i.gramsCredited ?? 0),
                  status: (i.status === "Upcoming" ? "Upcoming" : "Paid") as "Paid" | "Upcoming",
                }))
              : [],
          });
        }
      })
      .catch(() => {});
  }, [auth]);

  const payNextInstallment = async () => {
    setPaying(true);
    try {
      if (auth) {
        let targetId = schemeId;
        if (!targetId) {
          const enrolled = await customerApi.createGoldScheme({
            planName: scheme.planName,
            monthlyAmount: scheme.monthlyAmount,
            totalInstallments: scheme.totalInstallments,
          });
          targetId = String(enrolled._id ?? "");
          setSchemeId(targetId);
        }
        const updated = await customerApi.payInstallment(targetId, { amount: scheme.monthlyAmount });
        setScheme((prev) => ({
          ...prev,
          enrollmentId: String(updated.enrollmentId ?? prev.enrollmentId),
          paidInstallments: Number(updated.paidInstallments ?? prev.paidInstallments + 1),
          accumulatedGrams22k: Number(updated.accumulatedGrams22k ?? prev.accumulatedGrams22k),
          installments: Array.isArray(updated.installments)
            ? (updated.installments as Record<string, unknown>[]).map((i) => ({
                month: String(i.monthLabel ?? ""),
                date: String(i.paidAt ?? "").slice(0, 10),
                amount: Number(i.amount ?? 0),
                rate22k: Number(i.rate22kPer10g ?? 116050),
                grams: Number(i.gramsCredited ?? 0),
                status: "Paid" as const,
              }))
            : prev.installments,
        }));
      } else {
        setScheme((prev) => ({
          ...prev,
          paidInstallments: Math.min(prev.totalInstallments, prev.paidInstallments + 1),
          accumulatedGrams22k: Number((prev.accumulatedGrams22k + 0.86).toFixed(2)),
        }));
      }
    } catch {
    } finally {
      setPaying(false);
    }
  };

  const titles = {
    overview: { title: "Gold Saving Scheme", subtitle: `${scheme.planName} · Enrollment ${scheme.enrollmentId}` },
    installments: { title: "Monthly Installments", subtitle: "Track paid and upcoming monthly gold saving installments" },
    schedule: { title: "Payment Schedule", subtitle: `Monthly due date: 10th · Maturity ${formatDate(scheme.maturityDate)}` },
    history: { title: "Scheme History", subtitle: "Past matured plans and redemption records" },
  }[mode];

  return (
    <>
      <PageHeader
        title={titles.title}
        subtitle={titles.subtitle}
        actions={
          <button
            type="button"
            disabled={paying || scheme.paidInstallments >= scheme.totalInstallments}
            onClick={payNextInstallment}
            className="rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-dark disabled:opacity-50"
          >
            {paying ? "Recording…" : `Pay Installment (${formatPrice(scheme.monthlyAmount)})`}
          </button>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Monthly Plan" value={formatPrice(scheme.monthlyAmount)} hint="11 months + 1 month bonus" />
        <StatCard label="Paid So Far" value={formatPrice(scheme.paidInstallments * scheme.monthlyAmount)} hint={`${scheme.paidInstallments} of ${scheme.totalInstallments} paid`} />
        <StatCard label="Locked 22K Gold" value={`${scheme.accumulatedGrams22k} g`} hint="at monthly Lucknow rates" />
        <StatCard label="Store Bonus" value={formatPrice(scheme.bonusAmount)} hint="unlocked on maturity" />
      </div>
      <section className="card mt-4">
        <h2 className="card-title mb-3">Installment Ledger</h2>
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Month</th>
                <th>Due / Paid Date</th>
                <th className="text-right">Installment</th>
                <th className="text-right">22K Rate / 10g</th>
                <th className="text-right">Gold Credited</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {scheme.installments.map((inst, idx) => (
                <tr key={`${inst.month}-${idx}`}>
                  <td className="font-semibold">{inst.month}</td>
                  <td className="text-muted">{formatDate(inst.date)}</td>
                  <td className="text-right font-semibold">{formatPrice(inst.amount)}</td>
                  <td className="text-right text-muted">{formatPrice(inst.rate22k)}</td>
                  <td className="text-right">{inst.grams ? `${inst.grams.toFixed(2)} g` : "—"}</td>
                  <td>
                    <Badge tone={inst.status === "Paid" ? "green" : "amber"}>{inst.status}</Badge>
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

export function SupportComplaintsView() {
  const auth = useAuthSession();
  const [tickets, setTickets] = useState([
    { id: "TKT-402", subject: "Ring size adjustment enquiry", date: "2026-11-28", status: "Resolved" },
    { id: "TKT-401", subject: "BIS HUID digital certificate copy", date: "2026-11-21", status: "Resolved" },
  ]);
  const [subject, setSubject] = useState("");

  useEffect(() => {
    if (!auth) return;
    customerApi
      .listTickets()
      .then((res) => {
        if (res.items?.length) {
          setTickets(
            res.items.map((t) => ({
              id: String(t.ticketCode ?? t._id),
              subject: String(t.subject ?? ""),
              date: String(t.createdAt ?? "").slice(0, 10),
              status: String(t.status ?? "Open"),
            })),
          );
        }
      })
      .catch(() => {});
  }, [auth]);

  const submitTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim()) return;
    let code = `TKT-${403 + tickets.length}`;
    if (auth) {
      try {
        const res = await customerApi.createTicket({ subject: subject.trim() });
        code = String(res.ticketCode ?? code);
      } catch {}
    }
    setTickets((prev) => [{ id: code, subject: subject.trim(), date: new Date().toISOString().slice(0, 10), status: "Open" }, ...prev]);
    setSubject("");
  };

  return (
    <>
      <PageHeader title="Support & Complaints" subtitle="Direct assistance from our Lucknow customer concierge team" />
      <form onSubmit={submitTicket} className="card mb-4 flex flex-wrap gap-3">
        <input
          type="text"
          required
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Describe your question or issue..."
          className="h-10 min-w-64 flex-1 rounded-xl border border-line bg-canvas/50 px-3 text-sm"
        />
        <button type="submit" className="h-10 rounded-xl bg-primary px-5 text-xs font-semibold text-white hover:bg-primary-dark">
          Raise Ticket
        </button>
      </form>
      <section className="card">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Ticket ID</th>
                <th>Subject</th>
                <th>Opened</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map((t) => (
                <tr key={t.id}>
                  <td className="font-mono text-xs font-semibold text-primary-dark">{t.id}</td>
                  <td className="font-semibold">{t.subject}</td>
                  <td className="text-muted">{formatDate(t.date)}</td>
                  <td>
                    <Badge tone={t.status === "Resolved" || t.status === "Closed" ? "green" : "amber"}>{t.status}</Badge>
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
