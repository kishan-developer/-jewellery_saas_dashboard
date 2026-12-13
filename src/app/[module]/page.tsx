import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { type ReactNode, Suspense } from "react";
import {
  BuyingGuidesAdminView,
  CommissionSettlementsView,
  CustomDesignBriefsView,
  DigitalBullionVaultView,
  OffersCouponsView,
  PartnerJewellersView,
  ReviewsSupportView,
  SellerKycQueueView,
  StoreAppointmentsView,
} from "@/components/MarketplaceModules";
import {
  BankAccountsView,
  BranchManagementView,
  FinanceLedgerView,
  GoldRateSettingsView,
  GstReportsView,
  ProfitLossView,
  ReportsView,
  SettingsFormView,
} from "@/components/FinanceAndSettingsModules";
import {
  DamagedJewelleryView,
  LowStockAlertsView,
  PhysicalStockAuditView,
  StockAdjustmentView,
  StockInOutView,
  StockOverviewView,
  StockRequestsView,
  StockTransfersView,
} from "@/components/InventoryModules";
import { HomeBannersManager } from "@/components/HomeBannersManager";
import {
  BarcodeManagementView,
  CategoriesView,
  CollectionsView,
  MetalPurityView,
  ProductAttributesView,
  ProductPricingView,
} from "@/components/JewelleryModules";
import {
  ExchangeManagementView,
  PurchaseOrdersView,
  RepairOrdersView,
  SalesReturnsView,
  SupplierManagementView,
} from "@/components/OperationsModules";
import {
  ActivityLogsView,
  BusinessAnalyticsView,
  DailySalesOverviewView,
  NotificationsView,
} from "@/components/OverviewModules";
import { RolePermissionsView } from "@/components/RolePermissionsView";
import { UserManagementView } from "@/components/UserManagementView";
import { plannedModules } from "@/lib/navigation";

type Props = PageProps<"/[module]">;

const findModule = (slug: string) => plannedModules.find((planned) => planned.slug === slug);

const moduleRenderers: Record<string, () => ReactNode> = {
  // Overview
  "business-analytics": () => <BusinessAnalyticsView />,
  "daily-sales-overview": () => <DailySalesOverviewView />,
  notifications: () => <NotificationsView />,
  "activity-logs": () => <ActivityLogsView />,

  // User & Role Management
  "all-users": () => <UserManagementView preset="all" />,
  "seller-accounts": () => <UserManagementView preset="sellers" />,
  managers: () => <UserManagementView preset="managers" />,
  "role-and-permissions": () => <RolePermissionsView />,

  // Multi-Vendor Marketplace (Admin & Manager)
  "partner-jewellers": () => <PartnerJewellersView />,
  "seller-kyc-applications": () => <SellerKycQueueView />,
  "commission-and-settlements": () => <CommissionSettlementsView />,
  "digital-gold-vault": () => <DigitalBullionVaultView />,
  "offers-and-coupons": () => <OffersCouponsView />,
  "buying-guides": () => <BuyingGuidesAdminView />,
  "store-appointments": () => <StoreAppointmentsView />,
  "custom-design-briefs": () => <CustomDesignBriefsView />,
  "reviews-and-support": () => <ReviewsSupportView />,

  // Jewellery Management
  categories: () => <CategoriesView />,
  collections: () => <CollectionsView />,
  "home-banners": () => <HomeBannersManager />,
  "product-attributes": () => <ProductAttributesView />,
  "barcode-management": () => <BarcodeManagementView />,
  "product-pricing": () => <ProductPricingView />,
  "metal-purity": () => <MetalPurityView />,

  // Inventory Management
  "stock-overview": () => <StockOverviewView title="Stock Overview" />,
  "inventory-overview": () => <StockOverviewView title="Inventory Overview" />,
  "stock-in-out": () => <StockInOutView />,
  "stock-transfers": () => <StockTransfersView />,
  "low-stock-alerts": () => <LowStockAlertsView />,
  "stock-adjustment": () => <StockAdjustmentView />,
  "physical-stock-audit": () => <PhysicalStockAuditView />,
  "damaged-jewellery": () => <DamagedJewelleryView />,
  "stock-requests": () => <StockRequestsView />,

  // Sales & Purchases
  "sales-returns": () => <SalesReturnsView />,
  "purchase-orders": () => <PurchaseOrdersView title="Purchase Orders" />,
  "purchase-requests": () => <PurchaseOrdersView title="Purchase Requests" />,
  "purchase-history": () => <PurchaseOrdersView title="Purchase History" />,
  "supplier-management": () => <SupplierManagementView />,
  "repair-orders": () => <RepairOrdersView title="Repair Orders" />,
  "repair-management": () => <RepairOrdersView title="Repair Management" />,
  "exchange-management": () => <ExchangeManagementView title="Exchange Management" />,
  "exchange-and-returns": () => <ExchangeManagementView title="Exchange & Returns" />,

  // Finance & Reports
  transactions: () => <FinanceLedgerView mode="transactions" />,
  payments: () => <FinanceLedgerView mode="payments" />,
  expenses: () => <FinanceLedgerView mode="expenses" />,
  "expense-requests": () => <FinanceLedgerView mode="expense-requests" />,
  "cash-book": () => <FinanceLedgerView mode="cash-book" />,
  "bank-accounts": () => <BankAccountsView />,
  "gst-reports": () => <GstReportsView />,
  "profit-and-loss": () => <ProfitLossView />,
  "outstanding-payments": () => <FinanceLedgerView mode="outstanding" />,
  "daily-closing-report": () => <ReportsView kind="daily-closing" />,
  "sales-reports": () => <ReportsView kind="sales" />,
  "stock-reports": () => <ReportsView kind="stock" />,

  // Settings
  "store-settings": () => <SettingsFormView kind="store" />,
  "branch-management": () => <BranchManagementView />,
  "gold-rate-settings": () => <GoldRateSettingsView />,
  "invoice-settings": () => <SettingsFormView kind="invoice" />,
  "tax-settings": () => <SettingsFormView kind="tax" />,
  "notification-settings": () => <SettingsFormView kind="notification" />,
  "backup-and-security": () => <SettingsFormView kind="backup" />,
};

export function generateStaticParams() {
  return plannedModules.map((planned) => ({ module: planned.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const planned = findModule((await params).module);
  return planned ? { title: planned.label } : {};
}

async function ResolvedModule({ params }: Pick<Props, "params">) {
  const slug = (await params).module;
  const planned = findModule(slug);
  if (!planned) notFound();

  const render = moduleRenderers[slug];
  if (!render) notFound();

  return <>{render()}</>;
}

export default function ModulePage({ params }: Props) {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
      <ResolvedModule params={params} />
    </Suspense>
  );
}
