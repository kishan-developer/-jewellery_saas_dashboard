"use client";

import { useEffect, useState } from "react";
import { Badge, PageHeader, StatCard } from "@/components/ui";
import { orders } from "@/lib/analytics";
import { ordersApi, procurementApi, useAuthSession, workshopApi } from "@/lib/apiClient";
import { exchangeRequestsData, purchaseOrdersData, repairOrdersData, suppliersData } from "@/lib/dashboardData";
import { formatPrice } from "@/lib/format";

export function SalesReturnsView() {
  const auth = useAuthSession();
  const [rows, setRows] = useState<{ id: string; date: string; customer: string; items: string; status: string; total: number }[]>(
    orders
      .filter((o) => o.status === "Returned" || o.status === "Cancelled")
      .slice(0, 10)
      .map((o) => ({
        id: o.id,
        date: o.date,
        customer: o.customer.name,
        items: o.lines.map((l) => l.product.name).join(", "),
        status: String(o.status),
        total: o.total,
      })),
  );

  useEffect(() => {
    if (!auth) return;
    ordersApi
      .list("?limit=50")
      .then((res) => {
        const filtered = (res.items ?? []).filter((o) => o.status === "Returned" || o.status === "Cancelled");
        if (filtered.length > 0) {
          setRows(
            filtered.map((o) => ({
              id: String(o.invoiceNumber ?? o.orderNumber ?? o._id),
              date: String(o.createdAt ?? "").slice(0, 10),
              customer: String(o.customerName ?? "Customer"),
              items: Array.isArray(o.items)
                ? (o.items as Record<string, unknown>[]).map((i) => String(i.name ?? "Item")).join(", ")
                : "Jewellery",
              status: String(o.status ?? "Returned"),
              total: Number(o.total ?? 0),
            })),
          );
        }
      })
      .catch(() => {});
  }, [auth]);

  return (
    <>
      <PageHeader title="Sales Returns" subtitle="15-day return inspections, BIS tag verification, and refund settlement" />
      <section className="card">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Date</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Status</th>
                <th className="text-right">Refund Amount</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((o) => (
                <tr key={o.id}>
                  <td className="font-mono text-xs font-semibold text-primary-dark">{o.id}</td>
                  <td className="text-muted">{o.date}</td>
                  <td className="font-semibold">{o.customer}</td>
                  <td className="text-muted">{o.items}</td>
                  <td>
                    <Badge tone={o.status === "Returned" ? "amber" : "red"}>{o.status}</Badge>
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

export function PurchaseOrdersView({ title = "Purchase Orders" }: { title?: string }) {
  const auth = useAuthSession();
  const [pos, setPos] = useState(purchaseOrdersData.map((p) => ({ _id: "", ...p })));
  const [supplierName, setSupplierName] = useState("");
  const [itemsDesc, setItemsDesc] = useState("");
  const [amount, setAmount] = useState("");

  useEffect(() => {
    if (!auth) return;
    procurementApi
      .listPurchases()
      .then((res) => {
        if (res.items?.length) {
          setPos(
            res.items.map((po) => ({
              _id: String(po._id ?? ""),
              id: String(po.poNumber ?? po._id),
              date: String(po.createdAt ?? "").slice(0, 10),
              supplier: String(po.supplierName ?? ""),
              metal: String(po.itemsDescription ?? ""),
              amount: Number(po.amount ?? 0),
              status: String(po.status ?? "Approved"),
            })),
          );
        }
      })
      .catch(() => {});
  }, [auth]);

  const addPurchase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supplierName.trim() || !itemsDesc.trim()) return;
    const amt = Number(amount) || 0;
    let mongoId = "";
    let code = `PO-${885 + pos.length}`;
    const isRequest = title.toLowerCase().includes("request");
    if (auth) {
      try {
        const created = await procurementApi.createPurchase({
          kind: isRequest ? "request" : "order",
          supplierName: supplierName.trim(),
          itemsDescription: itemsDesc.trim(),
          amount: amt,
        });
        mongoId = String(created._id ?? "");
        code = String(created.poNumber ?? code);
      } catch {}
    }
    setPos((prev) => [
      {
        _id: mongoId,
        id: code,
        date: new Date().toISOString().slice(0, 10),
        supplier: supplierName.trim(),
        metal: itemsDesc.trim(),
        amount: amt,
        status: isRequest ? "Requested" : "Approved",
      },
      ...prev,
    ]);
    setSupplierName("");
    setItemsDesc("");
    setAmount("");
  };

  const markReceived = async (rowId: string, mongoId: string) => {
    if (auth && mongoId) {
      try {
        await procurementApi.updatePurchaseStatus(mongoId, "Received");
      } catch {}
    }
    setPos((prev) => prev.map((row) => (row.id === rowId ? { ...row, status: "Received" } : row)));
  };

  const totalSpend = pos.reduce((sum, p) => sum + p.amount, 0);

  return (
    <>
      <PageHeader title={title} subtitle="Bullion & handcrafted jewellery procurement from registered suppliers" />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total Orders" value={`${pos.length}`} hint="active & completed" />
        <StatCard label="Procurement Value" value={formatPrice(totalSpend)} hint="recent bullion & ornaments" />
        <StatCard label="Verified Suppliers" value={`${suppliersData.length}`} hint="BIS & bullion houses" />
      </div>

      <form onSubmit={addPurchase} className="card mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <input
          type="text"
          required
          value={supplierName}
          onChange={(e) => setSupplierName(e.target.value)}
          placeholder="Supplier name"
          className="h-10 rounded-xl border border-line bg-canvas/50 px-3 text-sm"
        />
        <input
          type="text"
          required
          value={itemsDesc}
          onChange={(e) => setItemsDesc(e.target.value)}
          placeholder="Bullion / ornament batch"
          className="h-10 rounded-xl border border-line bg-canvas/50 px-3 text-sm"
        />
        <input
          type="number"
          min={0}
          required
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="Amount (₹)"
          className="h-10 rounded-xl border border-line bg-canvas/50 px-3 text-sm"
        />
        <button type="submit" className="h-10 rounded-xl bg-primary px-4 text-xs font-semibold text-white hover:bg-primary-dark">
          + Create {title.toLowerCase().includes("request") ? "Request" : "PO"}
        </button>
      </form>

      <section className="card mt-4">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>PO Number</th>
                <th>Date</th>
                <th>Supplier</th>
                <th>Items / Bullion</th>
                <th className="text-right">Amount</th>
                <th>Status</th>
                <th className="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {pos.map((po) => (
                <tr key={po.id}>
                  <td className="font-mono text-xs font-semibold text-primary-dark">{po.id}</td>
                  <td className="text-muted">{po.date}</td>
                  <td className="font-semibold">{po.supplier}</td>
                  <td className="text-muted">{po.metal}</td>
                  <td className="text-right font-semibold">{formatPrice(po.amount)}</td>
                  <td>
                    <Badge tone={po.status === "Received" ? "green" : po.status === "Approved" ? "gold" : "amber"}>{po.status}</Badge>
                  </td>
                  <td className="text-right">
                    {po.status !== "Received" && (
                      <button
                        type="button"
                        onClick={() => markReceived(po.id, po._id)}
                        className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-100"
                      >
                        Mark Received
                      </button>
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

export function SupplierManagementView() {
  const auth = useAuthSession();
  const [suppliers, setSuppliers] = useState(suppliersData);
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [specialty, setSpecialty] = useState("");

  useEffect(() => {
    if (!auth) return;
    procurementApi
      .listSuppliers()
      .then((res) => {
        if (res.items?.length) {
          setSuppliers(
            res.items.map((s) => ({
              id: String(s.code ?? s._id),
              name: String(s.name ?? ""),
              city: String(s.city ?? ""),
              specialty: String(s.specialty ?? ""),
              activeOrders: Number(s.activeOrders ?? 0),
              balance: Number(s.balance ?? 0),
              rating: Number(s.rating ?? 4.8),
            })),
          );
        }
      })
      .catch(() => {});
  }, [auth]);

  const addSupplier = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    let code = `SUP-0${suppliers.length + 1}`;
    if (auth) {
      try {
        const res = await procurementApi.createSupplier({
          name: name.trim(),
          city: city.trim() || "Lucknow",
          specialty: specialty.trim() || "Gold & Jewellery",
        });
        code = String(res.code ?? code);
      } catch {}
    }
    setSuppliers((prev) => [
      { id: code, name: name.trim(), city: city.trim() || "Lucknow", specialty: specialty.trim() || "Gold & Jewellery", activeOrders: 0, balance: 0, rating: 4.8 },
      ...prev,
    ]);
    setName("");
    setCity("");
    setSpecialty("");
  };

  return (
    <>
      <PageHeader title="Supplier Management" subtitle="Registered bullion dealers, karigar workshops, and hallmarking partners" />
      <form onSubmit={addSupplier} className="card mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Supplier / Karigar name"
          className="h-10 rounded-xl border border-line bg-canvas/50 px-3 text-sm"
        />
        <input
          type="text"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="City (e.g. Jaipur)"
          className="h-10 rounded-xl border border-line bg-canvas/50 px-3 text-sm"
        />
        <input
          type="text"
          value={specialty}
          onChange={(e) => setSpecialty(e.target.value)}
          placeholder="Specialty (e.g. 22K Chains)"
          className="h-10 rounded-xl border border-line bg-canvas/50 px-3 text-sm"
        />
        <button type="submit" className="h-10 rounded-xl bg-primary px-4 text-xs font-semibold text-white hover:bg-primary-dark">
          + Add Supplier
        </button>
      </form>
      <section className="card">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Supplier Name</th>
                <th>City</th>
                <th>Specialty</th>
                <th className="text-right">Open POs</th>
                <th className="text-right">Payable Balance</th>
                <th className="text-right">Rating</th>
              </tr>
            </thead>
            <tbody>
              {suppliers.map((sup) => (
                <tr key={sup.id}>
                  <td className="font-mono text-xs text-muted">{sup.id}</td>
                  <td className="font-semibold">{sup.name}</td>
                  <td className="text-muted">{sup.city}</td>
                  <td className="text-muted">{sup.specialty}</td>
                  <td className="text-right">{sup.activeOrders}</td>
                  <td className="text-right font-semibold">{formatPrice(sup.balance)}</td>
                  <td className="text-right">
                    <Badge tone="gold">{sup.rating.toFixed(1)} ★</Badge>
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

export function RepairOrdersView({ title = "Repair Orders" }: { title?: string }) {
  const auth = useAuthSession();
  const [repairs, setRepairs] = useState(repairOrdersData.map((r) => ({ _id: "", ...r })));
  const [customer, setCustomer] = useState("");
  const [item, setItem] = useState("");
  const [estimate, setEstimate] = useState("");

  const nextStage: Record<string, string> = {
    Received: "In Workshop",
    "In Workshop": "Ready for Pickup",
    "Ready for Pickup": "Delivered",
  };

  useEffect(() => {
    if (!auth) return;
    workshopApi
      .listRepairs()
      .then((res) => {
        if (res.items?.length) {
          setRepairs(
            res.items.map((r) => ({
              _id: String(r._id ?? ""),
              id: String(r.jobCode ?? r._id),
              customer: String(r.customerName ?? ""),
              item: String(r.itemDescription ?? ""),
              goldsmith: String(r.goldsmith ?? "Workshop Desk"),
              dueDate: r.dueDate ? String(r.dueDate).slice(0, 10) : String(r.createdAt ?? "").slice(0, 10),
              estimate: Number(r.estimate ?? 0),
              status: String(r.status ?? "Received"),
            })),
          );
        }
      })
      .catch(() => {});
  }, [auth]);

  const addRepair = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customer.trim() || !item.trim()) return;
    const est = Number(estimate) || 0;
    let mongoId = "";
    let code = `REP-${312 + repairs.length}`;
    if (auth) {
      try {
        const res = await workshopApi.createRepair({
          customerName: customer.trim(),
          itemDescription: item.trim(),
          estimate: est,
        });
        mongoId = String(res._id ?? "");
        code = String(res.jobCode ?? code);
      } catch {}
    }
    setRepairs((prev) => [
      {
        _id: mongoId,
        id: code,
        customer: customer.trim(),
        item: item.trim(),
        goldsmith: "Workshop Desk",
        dueDate: new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10),
        estimate: est,
        status: "Received",
      },
      ...prev,
    ]);
    setCustomer("");
    setItem("");
    setEstimate("");
  };

  const advance = async (rowId: string, mongoId: string, targetStatus: string) => {
    if (auth && mongoId) {
      try {
        await workshopApi.updateRepairStatus(mongoId, targetStatus);
      } catch {}
    }
    setRepairs((prev) => prev.map((row) => (row.id === rowId ? { ...row, status: targetStatus } : row)));
  };

  return (
    <>
      <PageHeader title={title} subtitle="Customer resizing, clasp soldering, stone tightening & rhodium polishing" />
      <form onSubmit={addRepair} className="card mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <input
          type="text"
          required
          value={customer}
          onChange={(e) => setCustomer(e.target.value)}
          placeholder="Customer name"
          className="h-10 rounded-xl border border-line bg-canvas/50 px-3 text-sm"
        />
        <input
          type="text"
          required
          value={item}
          onChange={(e) => setItem(e.target.value)}
          placeholder="Repair description"
          className="h-10 rounded-xl border border-line bg-canvas/50 px-3 text-sm"
        />
        <input
          type="number"
          min={0}
          value={estimate}
          onChange={(e) => setEstimate(e.target.value)}
          placeholder="Estimate (₹)"
          className="h-10 rounded-xl border border-line bg-canvas/50 px-3 text-sm"
        />
        <button type="submit" className="h-10 rounded-xl bg-primary px-4 text-xs font-semibold text-white hover:bg-primary-dark">
          + Log Repair Order
        </button>
      </form>
      <section className="card">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Job ID</th>
                <th>Customer</th>
                <th>Work Description</th>
                <th>Workshop Lead</th>
                <th>Due Date</th>
                <th className="text-right">Estimate</th>
                <th>Status</th>
                <th className="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {repairs.map((job) => (
                <tr key={job.id}>
                  <td className="font-mono text-xs font-semibold text-primary-dark">{job.id}</td>
                  <td className="font-semibold">{job.customer}</td>
                  <td className="text-muted">{job.item}</td>
                  <td>{job.goldsmith}</td>
                  <td className="text-muted">{job.dueDate}</td>
                  <td className="text-right font-semibold">{formatPrice(job.estimate)}</td>
                  <td>
                    <Badge tone={job.status === "Delivered" ? "green" : job.status === "Ready for Pickup" ? "gold" : "amber"}>
                      {job.status}
                    </Badge>
                  </td>
                  <td className="text-right">
                    {nextStage[job.status] && (
                      <button
                        type="button"
                        onClick={() => advance(job.id, job._id, nextStage[job.status])}
                        className="rounded-lg border border-line px-2.5 py-1 text-xs font-medium hover:border-primary hover:text-primary-dark"
                      >
                        Advance →
                      </button>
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

export function ExchangeManagementView({ title = "Exchange Management" }: { title?: string }) {
  const auth = useAuthSession();
  const [exchanges, setExchanges] = useState(exchangeRequestsData.map((e) => ({ _id: "", ...e })));
  const [customer, setCustomer] = useState("");
  const [oldGold, setOldGold] = useState("");
  const [value, setValue] = useState("");

  useEffect(() => {
    if (!auth) return;
    workshopApi
      .listExchanges()
      .then((res) => {
        if (res.items?.length) {
          setExchanges(
            res.items.map((e) => ({
              _id: String(e._id ?? ""),
              id: String(e.exchangeCode ?? e._id),
              date: String(e.createdAt ?? "").slice(0, 10),
              customer: String(e.customerName ?? ""),
              oldGold: String(e.oldGoldDescription ?? ""),
              evaluatedValue: Number(e.evaluatedValue ?? 0),
              newOrder: String(e.newOrderDescription ?? "Store Credit"),
              status: String(e.status ?? "Pending Assay"),
            })),
          );
        }
      })
      .catch(() => {});
  }, [auth]);

  const addExchange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customer.trim() || !oldGold.trim()) return;
    const val = Number(value) || 0;
    let mongoId = "";
    let code = `EXC-${119 + exchanges.length}`;
    if (auth) {
      try {
        const res = await workshopApi.createExchange({
          customerName: customer.trim(),
          oldGoldDescription: oldGold.trim(),
          evaluatedValue: val,
          status: "Assay Verified",
        });
        mongoId = String(res._id ?? "");
        code = String(res.exchangeCode ?? code);
      } catch {}
    }
    setExchanges((prev) => [
      {
        _id: mongoId,
        id: code,
        date: new Date().toISOString().slice(0, 10),
        customer: customer.trim(),
        oldGold: oldGold.trim(),
        evaluatedValue: val,
        newOrder: "Store Credit / Upgrade",
        status: "Assay Verified",
      },
      ...prev,
    ]);
    setCustomer("");
    setOldGold("");
    setValue("");
  };

  const complete = async (rowId: string, mongoId: string) => {
    if (auth && mongoId) {
      try {
        await workshopApi.updateExchangeStatus(mongoId, "Completed");
      } catch {}
    }
    setExchanges((prev) => prev.map((r) => (r.id === rowId ? { ...r, status: "Completed" } : r)));
  };

  return (
    <>
      <PageHeader title={title} subtitle="Old gold XRF karatmeter assay, valuation, and upgrade settlements" />
      <form onSubmit={addExchange} className="card mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <input
          type="text"
          required
          value={customer}
          onChange={(e) => setCustomer(e.target.value)}
          placeholder="Customer name"
          className="h-10 rounded-xl border border-line bg-canvas/50 px-3 text-sm"
        />
        <input
          type="text"
          required
          value={oldGold}
          onChange={(e) => setOldGold(e.target.value)}
          placeholder="Old gold (e.g. 10g 22K Chain)"
          className="h-10 rounded-xl border border-line bg-canvas/50 px-3 text-sm"
        />
        <input
          type="number"
          min={0}
          required
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Assay value (₹)"
          className="h-10 rounded-xl border border-line bg-canvas/50 px-3 text-sm"
        />
        <button type="submit" className="h-10 rounded-xl bg-primary px-4 text-xs font-semibold text-white hover:bg-primary-dark">
          + Log Gold Exchange
        </button>
      </form>
      <section className="card">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Exchange ID</th>
                <th>Date</th>
                <th>Customer</th>
                <th>Old Gold Submitted</th>
                <th className="text-right">Assay Value</th>
                <th>New Piece</th>
                <th>Status</th>
                <th className="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {exchanges.map((exc) => (
                <tr key={exc.id}>
                  <td className="font-mono text-xs font-semibold text-primary-dark">{exc.id}</td>
                  <td className="text-muted">{exc.date}</td>
                  <td className="font-semibold">{exc.customer}</td>
                  <td className="text-muted">{exc.oldGold}</td>
                  <td className="text-right font-semibold">{formatPrice(exc.evaluatedValue)}</td>
                  <td>{exc.newOrder}</td>
                  <td>
                    <Badge tone={exc.status === "Completed" ? "green" : "gold"}>{exc.status}</Badge>
                  </td>
                  <td className="text-right">
                    {exc.status !== "Completed" && (
                      <button
                        type="button"
                        onClick={() => complete(exc.id, exc._id)}
                        className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-100"
                      >
                        Complete
                      </button>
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
