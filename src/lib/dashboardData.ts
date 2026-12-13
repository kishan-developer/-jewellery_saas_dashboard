import { products } from "@store/lib/products";

export type UserRoleKey = "admin" | "seller" | "manager" | "customer";

export type UserStatus = "Active" | "Invited" | "Suspended";

export type ManagedUser = {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRoleKey;
  branch: string;
  status: UserStatus;
  joinedAt: string;
  lastActive: string;
};

export const branchesData = [
  {
    id: "BR-LKO-01",
    name: "Hazratganj Flagship",
    city: "Lucknow",
    address: "42 Mahatma Gandhi Marg, Hazratganj, Lucknow",
    manager: "Rajesh Verma",
    staffCount: 14,
    vaultItems: 412,
    status: "Open" as const,
  },
  {
    id: "BR-LKO-02",
    name: "Gomti Nagar Showroom",
    city: "Lucknow",
    address: "Vibhuti Khand, Gomti Nagar, Lucknow",
    manager: "Neha Srivastava",
    staffCount: 11,
    vaultItems: 286,
    status: "Open" as const,
  },
  {
    id: "BR-LKO-03",
    name: "Aminabad Heritage & Workshop",
    city: "Lucknow",
    address: "Sarafa Bazaar, Aminabad, Lucknow",
    manager: "Suresh Rastogi",
    staffCount: 9,
    vaultItems: 194,
    status: "Open" as const,
  },
];

export const roleLabels: Record<UserRoleKey, string> = {
  admin: "Super Admin",
  seller: "Partner Seller",
  manager: "Operations Manager",
  customer: "Customer",
};

export const backendPermissions = [
  "users.read",
  "users.create",
  "users.update",
  "users.delete",
  "roles.read",
  "roles.manage",
  "branches.read",
  "branches.manage",
  "branches.access-all",
  "categories.manage",
  "products.create",
  "products.update",
  "products.delete",
  "products.cost.read",
  "metal-rates.history",
  "metal-rates.manage",
  "warehouses.read",
  "warehouses.manage",
  "inventory.read",
  "inventory.stock-in",
  "inventory.stock-out",
  "inventory.adjust",
  "inventory.transfer",
  "orders.read",
  "orders.manage",
  "banners.manage",
  "uploads.manage",
  "suppliers.read",
  "suppliers.manage",
  "purchases.read",
  "purchases.manage",
  "workshop.read",
  "workshop.manage",
  "finance.read",
  "finance.manage",
  "schemes.manage",
  "support.manage",
  "analytics.read",
  "notifications.read",
  "settings.manage",
  "audit.read",
  "sellers.read",
  "sellers.approve",
  "settlements.manage",
  "digital-gold.manage",
  "offers.manage",
  "appointments.manage",
  "guides.manage",
] as const;

export type PermissionKey = (typeof backendPermissions)[number];

export type RoleDefinition = {
  id: UserRoleKey | string;
  label: string;
  description: string;
  isSystem: boolean;
  permissions: string[];
};

const inventoryPerms: PermissionKey[] = [
  "inventory.read",
  "inventory.stock-in",
  "inventory.stock-out",
  "inventory.adjust",
  "inventory.transfer",
];

export const initialRoleDefinitions: RoleDefinition[] = [
  {
    id: "admin",
    label: "Admin",
    description: "Unrestricted access across all branches, rates, finance, and users.",
    isSystem: true,
    permissions: ["*"],
  },
  {
    id: "manager",
    label: "Manager",
    description: "Branch operations, catalogue updates, inventory control, and showroom reports.",
    isSystem: true,
    permissions: [
      "users.read",
      "branches.read",
      "categories.manage",
      "products.create",
      "products.update",
      "products.cost.read",
      "metal-rates.history",
      "warehouses.read",
      ...inventoryPerms,
    ],
  },
];

export const initialUsers: ManagedUser[] = [
  {
    id: "USR-101",
    name: "Kishan Dhammawat",
    email: "kishan@dhammawatjewellers.in",
    phone: "+91 98390 11201",
    role: "admin",
    branch: "All Branches",
    status: "Active",
    joinedAt: "2024-01-10",
    lastActive: "2 mins ago",
  },
  {
    id: "USR-102",
    name: "Rajesh Verma",
    email: "rajesh.verma@dhammawatjewellers.in",
    phone: "+91 98390 11204",
    role: "manager",
    branch: "Hazratganj Flagship",
    status: "Active",
    joinedAt: "2024-03-14",
    lastActive: "14 mins ago",
  },
  {
    id: "USR-103",
    name: "Neha Srivastava",
    email: "neha.srivastava@dhammawatjewellers.in",
    phone: "+91 98390 11209",
    role: "manager",
    branch: "Gomti Nagar Showroom",
    status: "Active",
    joinedAt: "2024-05-02",
    lastActive: "38 mins ago",
  },
  {
    id: "USR-104",
    name: "Suresh Rastogi",
    email: "suresh.rastogi@dhammawatjewellers.in",
    phone: "+91 98390 11215",
    role: "manager",
    branch: "Aminabad Heritage & Workshop",
    status: "Active",
    joinedAt: "2024-02-18",
    lastActive: "1 hr ago",
  },
  {
    id: "USR-105",
    name: "Deepak Soni",
    email: "deepak.soni@dhammawatjewellers.in",
    phone: "+91 98390 11234",
    role: "manager",
    branch: "Hazratganj Flagship",
    status: "Invited",
    joinedAt: "2026-11-28",
    lastActive: "Pending invite",
  },
  {
    id: "USR-106",
    name: "Aarav Shah",
    email: "aarav.shah@example.com",
    phone: "+91 98201 44512",
    role: "customer",
    branch: "Online Store",
    status: "Active",
    joinedAt: "2025-11-18",
    lastActive: "Today",
  },
  {
    id: "USR-107",
    name: "Diya Patel",
    email: "diya.patel@example.com",
    phone: "+91 98250 77821",
    role: "customer",
    branch: "Online Store",
    status: "Active",
    joinedAt: "2026-01-09",
    lastActive: "Yesterday",
  },
  {
    id: "USR-108",
    name: "Ananya Iyer",
    email: "ananya.iyer@example.com",
    phone: "+91 98401 33490",
    role: "customer",
    branch: "Online Store",
    status: "Active",
    joinedAt: "2026-03-22",
    lastActive: "2 days ago",
  },
  {
    id: "USR-109",
    name: "Manoj Yadav",
    email: "manoj.y@dhammawatjewellers.in",
    phone: "+91 98390 11288",
    role: "manager",
    branch: "Aminabad Heritage & Workshop",
    status: "Suspended",
    joinedAt: "2024-04-12",
    lastActive: "12 days ago",
  },
  {
    id: "USR-110",
    name: "Siddharth Jain (Aurelia Diamonds)",
    email: "partner@aureliadiamonds.in",
    phone: "+91 98200 44110",
    role: "seller",
    branch: "Mumbai · Bandra West",
    status: "Active",
    joinedAt: "2025-02-14",
    lastActive: "9 mins ago",
  },
  {
    id: "USR-111",
    name: "Mahendra Zaveri (Zaveri Heritage)",
    email: "partner@zaveriheritage.in",
    phone: "+91 98290 55210",
    role: "seller",
    branch: "Jaipur · Johari Bazaar",
    status: "Active",
    joinedAt: "2025-03-08",
    lastActive: "25 mins ago",
  },
  {
    id: "USR-112",
    name: "Vivek Kashiwala (Kashi Silver)",
    email: "partner@kashisilver.in",
    phone: "+91 98380 77810",
    role: "seller",
    branch: "Varanasi · Godowlia",
    status: "Active",
    joinedAt: "2025-05-19",
    lastActive: "1 hr ago",
  },
];

export const metalRatesData = {
  city: "Lucknow",
  gold24kPer10g: 126600,
  gold22kPer10g: 116050,
  gold18kPer10g: 94950,
  silverPerKg: 156400,
  updatedAt: "Today, 10:30 AM IST",
  history: [
    { date: "2026-12-01", gold24k: 126600, gold22k: 116050, gold18k: 94950, silverKg: 156400, updatedBy: "Kishan Dhammawat" },
    { date: "2026-11-30", gold24k: 125900, gold22k: 115408, gold18k: 94425, silverKg: 155200, updatedBy: "Kishan Dhammawat" },
    { date: "2026-11-29", gold24k: 125450, gold22k: 114995, gold18k: 94088, silverKg: 154600, updatedBy: "Rajesh Verma" },
    { date: "2026-11-28", gold24k: 126100, gold22k: 115590, gold18k: 94575, silverKg: 155900, updatedBy: "Kishan Dhammawat" },
    { date: "2026-11-27", gold24k: 124800, gold22k: 114400, gold18k: 93600, silverKg: 153800, updatedBy: "Kishan Dhammawat" },
  ],
};

export type StockRecord = {
  sku: string;
  barcode: string;
  productName: string;
  category: string;
  metal: string;
  netWeightGrams: number;
  branch: string;
  warehouse: string;
  quantity: number;
  reorderLevel: number;
  unitPrice: number;
};

export const stockRecords: StockRecord[] = products.map((product, index) => {
  const branches = ["Hazratganj Flagship", "Gomti Nagar Showroom", "Aminabad Heritage & Workshop"];
  const quantities = [6, 2, 4, 8, 1, 3, 12, 5, 2, 1, 4, 7];
  const weights = [5.2, 3.6, 6.1, 4.4, 12.5, 9.2, 1.9, 3.1, 7.6, 15.2, 8.1, 4.0];
  return {
    sku: `DJ-${product.category.slice(0, 3).toUpperCase()}-${String(101 + index)}`,
    barcode: `8904561${String(10020 + index * 17)}`,
    productName: product.name,
    category: product.category,
    metal: product.metal,
    netWeightGrams: weights[index] ?? 5.0,
    branch: branches[index % branches.length],
    warehouse: index % 3 === 2 ? "Aminabad Vault" : index % 2 === 0 ? "Hazratganj Main Vault" : "Gomti Nagar Display",
    quantity: quantities[index] ?? 4,
    reorderLevel: 3,
    unitPrice: product.price,
  };
});

export const stockMovements = [
  { id: "MOV-409", date: "2026-12-01", sku: "DJ-RIN-101", item: "Aria Classic Gold Band", type: "Stock Out", qty: -1, branch: "Hazratganj Flagship", actor: "Ritika Tiwari", note: "POS Bill #INV-2084" },
  { id: "MOV-408", date: "2026-12-01", sku: "DJ-EAR-109", item: "Noor Gold Jhumka Earrings", type: "Transfer", qty: 2, branch: "Aminabad → Hazratganj", actor: "Shweta Pandey", note: "Bridal display replenishment" },
  { id: "MOV-407", date: "2026-11-30", sku: "DJ-NEC-106", item: "Meera Layered Gold Chain", type: "Stock In", qty: 4, branch: "Gomti Nagar Showroom", actor: "Vikram Malhotra", note: "PO-882 received & hallmarked" },
  { id: "MOV-406", date: "2026-11-30", sku: "DJ-BRA-110", item: "Eterna Gold Link Bracelet", type: "Adjustment", qty: -1, branch: "Hazratganj Flagship", actor: "Shweta Pandey", note: "Sent to workshop for clasp polish" },
  { id: "MOV-405", date: "2026-11-29", sku: "DJ-EAR-107", item: "Stella Gold Ball Studs", type: "Stock In", qty: 8, branch: "Hazratganj Flagship", actor: "Vikram Malhotra", note: "Weekly stud batch" },
];

export const stockTransfers = [
  { id: "TRF-204", date: "2026-12-01", from: "Aminabad Heritage & Workshop", to: "Hazratganj Flagship", items: 4, weightGrams: 34.8, status: "In Transit", initiatedBy: "Shweta Pandey" },
  { id: "TRF-203", date: "2026-11-29", from: "Hazratganj Flagship", to: "Gomti Nagar Showroom", items: 6, weightGrams: 51.2, status: "Received", initiatedBy: "Rajesh Verma" },
  { id: "TRF-202", date: "2026-11-26", from: "Gomti Nagar Showroom", to: "Aminabad Heritage & Workshop", items: 2, weightGrams: 18.4, status: "Received", initiatedBy: "Neha Srivastava" },
];

export const suppliersData = [
  { id: "SUP-01", name: "Kashi Bullion & Refiners", city: "Varanasi", specialty: "24K BIS Gold Bars", activeOrders: 2, balance: 420000, rating: 4.9 },
  { id: "SUP-02", name: "Jaipur Kundan & Filigree Works", city: "Jaipur", specialty: "Handcrafted 22K Rings & Jhumkas", activeOrders: 1, balance: 185000, rating: 4.8 },
  { id: "SUP-03", name: "Zaveri Heritage Chains Pvt Ltd", city: "Mumbai", specialty: "Italian & Layered Gold Chains", activeOrders: 3, balance: 640000, rating: 4.7 },
  { id: "SUP-04", name: "Awadh Hallmarking & Silver House", city: "Lucknow", specialty: "999 Silver & HUID Hallmarking", activeOrders: 1, balance: 92000, rating: 4.9 },
];

export const purchaseOrdersData = [
  { id: "PO-884", date: "2026-12-01", supplier: "Kashi Bullion & Refiners", metal: "24K Gold Bar (250g)", amount: 3165000, status: "Approved" },
  { id: "PO-883", date: "2026-11-29", supplier: "Jaipur Kundan & Filigree Works", metal: "22K Filigree Jhumkas (12 pcs)", amount: 684000, status: "In Transit" },
  { id: "PO-882", date: "2026-11-27", supplier: "Zaveri Heritage Chains Pvt Ltd", metal: "22K Layered Chains (8 pcs)", amount: 540000, status: "Received" },
  { id: "PO-881", date: "2026-11-24", supplier: "Awadh Hallmarking & Silver House", metal: "999 Silver Coins & Bars (5kg)", amount: 782000, status: "Received" },
];

export const repairOrdersData = [
  { id: "REP-311", customer: "Ananya Iyer", item: "22K Gold Bangle — Hinge Repair", goldsmith: "Ustad Imran Ali", dueDate: "2026-12-03", estimate: 1800, status: "In Workshop" },
  { id: "REP-310", customer: "Rohan Gupta", item: "Filigree Ring — Resizing (Size 14 → 16)", goldsmith: "Hariom Swarnkar", dueDate: "2026-12-02", estimate: 2400, status: "Ready for Pickup" },
  { id: "REP-309", customer: "Pooja Agarwal", item: "Heirloom Necklace — Clasp Replacement", goldsmith: "Ustad Imran Ali", dueDate: "2026-12-05", estimate: 3200, status: "Received" },
  { id: "REP-308", customer: "Tara Kapoor", item: "Gold Jhumkas — Rhodium & Polish", goldsmith: "Hariom Swarnkar", dueDate: "2026-11-30", estimate: 950, status: "Delivered" },
];

export const exchangeRequestsData = [
  { id: "EXC-118", date: "2026-12-01", customer: "Kabir Singh", oldGold: "14.2g 22K Old Chain", evaluatedValue: 162400, newOrder: "Heirloom Gold Bead Necklace", status: "Assay Verified" },
  { id: "EXC-117", date: "2026-11-29", customer: "Meera Nair", oldGold: "8.5g 18K Bangles", evaluatedValue: 79800, newOrder: "Kiara Twist Bangle", status: "Completed" },
  { id: "EXC-116", date: "2026-11-27", customer: "Vivaan Joshi", oldGold: "5.0g 22K Ring", evaluatedValue: 57200, newOrder: "Aria Classic Gold Band", status: "Completed" },
];

export const transactionsData = [
  { id: "TXN-9041", date: "2026-12-01", party: "Aarav Shah", channel: "UPI · HDFC", type: "Sale", amount: 74900, status: "Settled" },
  { id: "TXN-9040", date: "2026-12-01", party: "Kashi Bullion & Refiners", channel: "RTGS · SBI", type: "Purchase", amount: -1580000, status: "Settled" },
  { id: "TXN-9039", date: "2026-11-30", party: "Diya Patel", channel: "Card · ICICI POS", type: "Sale", amount: 118000, status: "Settled" },
  { id: "TXN-9038", date: "2026-11-30", party: "BIS Hallmarking Centre", channel: "NEFT · HDFC", type: "Expense", amount: -14500, status: "Settled" },
  { id: "TXN-9037", date: "2026-11-29", party: "Kabir Singh", channel: "Cash · Hazratganj", type: "Advance", amount: 45000, status: "Pending Balance" },
  { id: "TXN-9036", date: "2026-11-29", party: "Showroom Security & Insurance", channel: "Auto-Debit", type: "Expense", amount: -38000, status: "Settled" },
];

export const bankAccountsData = [
  { id: "BNK-01", bank: "HDFC Bank", account: "•••• 8821", branch: "Hazratganj, Lucknow", type: "Current Account", balance: 4860000 },
  { id: "BNK-02", bank: "State Bank of India", account: "•••• 3109", branch: "Gomti Nagar, Lucknow", type: "Bullion Settlement", balance: 7320000 },
  { id: "BNK-03", bank: "ICICI Bank", account: "•••• 5472", branch: "Hazratganj, Lucknow", type: "POS & Online Gateway", balance: 1945000 },
];

export const notificationsData = [
  { id: "NTF-1", title: "Low stock alert: Heirloom Gold Bead Necklace", detail: "Only 1 piece left in Hazratganj Main Vault (reorder level: 3).", time: "12 mins ago", category: "Inventory", unread: true },
  { id: "NTF-2", title: "Lucknow 24K Gold Rate updated to ₹1,26,600 /10g", detail: "Updated by Kishan Dhammawat across all 3 Lucknow branches.", time: "1 hr ago", category: "Rates", unread: true },
  { id: "NTF-3", title: "New Order #INV-2084 settled", detail: "₹74,900 received via UPI at Hazratganj Flagship.", time: "2 hrs ago", category: "Sales", unread: true },
  { id: "NTF-4", title: "Inter-branch transfer TRF-204 dispatched", detail: "4 pieces (34.8g) moving from Aminabad Workshop to Hazratganj.", time: "3 hrs ago", category: "Inventory", unread: true },
  { id: "NTF-5", title: "Repair order REP-310 ready for pickup", detail: "Resized filigree ring passed quality check by Hariom Swarnkar.", time: "5 hrs ago", category: "Workshop", unread: true },
  { id: "NTF-6", title: "Monthly GSTR-1 draft compiled", detail: "November GST summary ready for Prakash Mishra's review.", time: "Yesterday", category: "Finance", unread: false },
];

export const auditLogsData = [
  { id: "AUD-712", timestamp: "2026-12-01 14:42", actor: "Kishan Dhammawat", role: "Admin", action: "metal-rates.create", target: "Lucknow 24K → ₹1,26,600/10g", ip: "103.24.118.42" },
  { id: "AUD-711", timestamp: "2026-12-01 13:18", actor: "Rajesh Verma", role: "Manager", action: "inventory.transfer", target: "TRF-204 (4 pcs · 34.8g)", ip: "103.24.118.42" },
  { id: "AUD-710", timestamp: "2026-12-01 11:55", actor: "Neha Srivastava", role: "Manager", action: "products.update", target: "Noor Gold Jhumka Earrings", ip: "103.24.118.42" },
  { id: "AUD-709", timestamp: "2026-11-30 18:10", actor: "Suresh Rastogi", role: "Manager", action: "inventory.adjust", target: "DJ-BRA-110 (-1 · Clasp polish)", ip: "103.24.118.42" },
  { id: "AUD-708", timestamp: "2026-11-30 16:04", actor: "Kishan Dhammawat", role: "Admin", action: "users.create", target: "Deepak Soni (Manager)", ip: "103.24.118.42" },
  { id: "AUD-707", timestamp: "2026-11-29 15:22", actor: "Kishan Dhammawat", role: "Admin", action: "audit.read", target: "Exported Nov GST ledger", ip: "103.24.118.45" },
];

export const goldSchemeData = {
  planName: "Swarna Samriddhi 11+1 Gold Plan",
  enrollmentId: "GSS-LKO-2094",
  monthlyAmount: 10000,
  paidInstallments: 7,
  totalInstallments: 11,
  bonusAmount: 10000,
  accumulatedGrams22k: 6.18,
  nextDueDate: "2026-12-10",
  maturityDate: "2027-04-10",
  installments: [
    { month: "May 2026", date: "2026-05-10", amount: 10000, rate22k: 110200, grams: 0.91, status: "Paid" as const },
    { month: "Jun 2026", date: "2026-06-10", amount: 10000, rate22k: 111400, grams: 0.90, status: "Paid" as const },
    { month: "Jul 2026", date: "2026-07-10", amount: 10000, rate22k: 112600, grams: 0.89, status: "Paid" as const },
    { month: "Aug 2026", date: "2026-08-10", amount: 10000, rate22k: 113100, grams: 0.88, status: "Paid" as const },
    { month: "Sep 2026", date: "2026-09-10", amount: 10000, rate22k: 114000, grams: 0.88, status: "Paid" as const },
    { month: "Oct 2026", date: "2026-10-10", amount: 10000, rate22k: 115200, grams: 0.87, status: "Paid" as const },
    { month: "Nov 2026", date: "2026-11-10", amount: 10000, rate22k: 116050, grams: 0.86, status: "Paid" as const },
    { month: "Dec 2026", date: "2026-12-10", amount: 10000, rate22k: 116050, grams: 0, status: "Upcoming" as const },
  ],
};

// ── Multi-Vendor Marketplace Datasets (Synced with Jewellery_FrontEnd) ──────

export type SellerKycApplication = {
  id: string;
  storeName: string;
  ownerName: string;
  city: string;
  state: string;
  gstin: string;
  bisLicense: string;
  pan: string;
  bankIfsc: string;
  metals: string[];
  catalogueSize: string;
  digitalGoldOptIn: boolean;
  submittedAt: string;
  status: "Pending KYC" | "Approved" | "Docs Requested" | "Rejected";
};

export const initialSellerKycApplications: SellerKycApplication[] = [
  {
    id: "VND-40912",
    storeName: "Ratna Heritage Jewellers",
    ownerName: "Devendra Agarwal",
    city: "Ahmedabad",
    state: "Gujarat",
    gstin: "24AABCR8821K1Z4",
    bisLicense: "HM/C-7410922",
    pan: "AABCR8821K",
    bankIfsc: "HDFC0000412",
    metals: ["22K Gold", "Diamonds", "Gemstones"],
    catalogueSize: "250 – 1,000 designs",
    digitalGoldOptIn: true,
    submittedAt: "2026-12-03",
    status: "Pending KYC",
  },
  {
    id: "VND-40887",
    storeName: "Surya Bullion & Ornaments",
    ownerName: "Pranav Kulkarni",
    city: "Pune",
    state: "Maharashtra",
    gstin: "27AADCS1920P1Z9",
    bisLicense: "HM/C-6290184",
    pan: "AADCS1920P",
    bankIfsc: "ICIC0000881",
    metals: ["24K Coins", "22K Gold", "999 Silver"],
    catalogueSize: "50 – 250 designs",
    digitalGoldOptIn: true,
    submittedAt: "2026-12-01",
    status: "Pending KYC",
  },
  {
    id: "VND-40840",
    storeName: "Malabar Royal Craft",
    ownerName: "Raghav Nair",
    city: "Kochi",
    state: "Kerala",
    gstin: "32AAECM9011Q1Z2",
    bisLicense: "HM/C-5182209",
    pan: "AAECM9011Q",
    bankIfsc: "SBIN0004412",
    metals: ["22K Temple Gold", "Bridal Sets"],
    catalogueSize: "250 – 1,000 designs",
    digitalGoldOptIn: false,
    submittedAt: "2026-11-29",
    status: "Docs Requested",
  },
  {
    id: "VND-40795",
    storeName: "Aurelia Fine Diamonds",
    ownerName: "Siddharth Jain",
    city: "Mumbai",
    state: "Maharashtra",
    gstin: "27AABCA4412M1Z7",
    bisLicense: "IGI-MUM-8820",
    pan: "AABCA4412M",
    bankIfsc: "HDFC0000060",
    metals: ["Diamonds", "950 Platinum", "Gemstones"],
    catalogueSize: "250 – 1,000 designs",
    digitalGoldOptIn: true,
    submittedAt: "2026-11-18",
    status: "Approved",
  },
];

export type CommissionRule = {
  id: string;
  category: string;
  ratePercent: number;
  insuredPickupFee: number;
  settlementCycle: string;
};

export const initialCommissionRules: CommissionRule[] = [
  { id: "COM-1", category: "Plain 22K / 18K Gold Jewellery", ratePercent: 2.5, insuredPickupFee: 350, settlementCycle: "T+2 Working Days" },
  { id: "COM-2", category: "24K Gold & 999 Silver Coins / Bars", ratePercent: 1.5, insuredPickupFee: 250, settlementCycle: "T+1 Working Day" },
  { id: "COM-3", category: "Diamond, Solitaire & Gemstones", ratePercent: 5.0, insuredPickupFee: 450, settlementCycle: "T+2 Working Days" },
  { id: "COM-4", category: "950 Platinum Jewellery", ratePercent: 4.0, insuredPickupFee: 350, settlementCycle: "T+2 Working Days" },
  { id: "COM-5", category: "925 Sterling Silver & Artifacts", ratePercent: 6.0, insuredPickupFee: 180, settlementCycle: "T+2 Working Days" },
  { id: "COM-6", category: "Digital 24K Gold / Silver Redemptions", ratePercent: 2.0, insuredPickupFee: 300, settlementCycle: "T+1 Working Day" },
];

export type VendorSettlement = {
  id: string;
  subOrderId: string;
  vendorId: string;
  vendorName: string;
  grossAmount: number;
  commissionRate: number;
  commissionFee: number;
  gstOnFee: number;
  netPayout: number;
  utr: string;
  status: "Settled" | "Scheduled T+2" | "On Hold";
  date: string;
};

export const initialVendorSettlements: VendorSettlement[] = [
  {
    id: "STL-901",
    subOrderId: "SUB-DHA-8412A",
    vendorId: "v-dhammawat",
    vendorName: "Dhammawat Jewellers",
    grossAmount: 68500,
    commissionRate: 2.5,
    commissionFee: 1713,
    gstOnFee: 308,
    netPayout: 66479,
    utr: "HDFC26334890122",
    status: "Settled",
    date: "2026-12-02",
  },
  {
    id: "STL-902",
    subOrderId: "SUB-AUR-8421A",
    vendorId: "v-aurelia",
    vendorName: "Aurelia Fine Diamonds",
    grossAmount: 168500,
    commissionRate: 5.0,
    commissionFee: 8425,
    gstOnFee: 1517,
    netPayout: 158558,
    utr: "ICIC26335012988",
    status: "Settled",
    date: "2026-12-03",
  },
  {
    id: "STL-903",
    subOrderId: "SUB-ZAV-8430B",
    vendorId: "v-zaveri",
    vendorName: "Zaveri Heritage Gold",
    grossAmount: 186000,
    commissionRate: 2.5,
    commissionFee: 4650,
    gstOnFee: 837,
    netPayout: 180513,
    utr: "PENDING-T2",
    status: "Scheduled T+2",
    date: "2026-12-04",
  },
  {
    id: "STL-904",
    subOrderId: "SUB-KAS-8432A",
    vendorId: "v-kashi",
    vendorName: "Kashi Silver House",
    grossAmount: 11740,
    commissionRate: 6.0,
    commissionFee: 704,
    gstOnFee: 127,
    netPayout: 10909,
    utr: "PENDING-T2",
    status: "Scheduled T+2",
    date: "2026-12-04",
  },
];

export type RedemptionRequestRow = {
  id: string;
  customer: string;
  asset: "24K Gold" | "999 Silver";
  grams: number;
  valueInr: number;
  vendor: string;
  item: string;
  status: "Pending Approval" | "Ready to Fulfil" | "Fulfilled";
};

export const digitalBullionStats: {
  gold24kVaultGrams: number;
  silver999VaultGrams: number;
  activeSipSubscribers: number;
  monthlySipVolumeInr: number;
  redemptionRequests: RedemptionRequestRow[];
} = {
  gold24kVaultGrams: 1482.65,
  silver999VaultGrams: 28450.0,
  activeSipSubscribers: 1284,
  monthlySipVolumeInr: 4285000,
  redemptionRequests: [
    { id: "RED-501", customer: "Aarohi Mishra", asset: "24K Gold", grams: 4.4, valueInr: 57442, vendor: "Dhammawat Jewellers", item: "Celeste 22K Coin Pendant", status: "Ready to Fulfil" },
    { id: "RED-502", customer: "Rohan Verma", asset: "24K Gold", grams: 5.0, valueInr: 65275, vendor: "Dhammawat Jewellers", item: "24K (999) Gold Coin 5g", status: "Fulfilled" },
    { id: "RED-503", customer: "Priya Deshmukh", asset: "999 Silver", grams: 52.0, valueInr: 5304, vendor: "Kashi Silver House", item: "925 Silver Royal Pooja Diya", status: "Pending Approval" },
  ],
};

export type AppointmentRow = {
  id: string;
  customer: string;
  phone: string;
  vendor: string;
  city: string;
  mode: "In-Store Visit" | "Video Consultation";
  date: string;
  slot: string;
  interest: string;
  status: "Pending" | "Confirmed" | "Completed";
};

export const initialAppointmentsData: AppointmentRow[] = [
  { id: "APT-301", customer: "Ananya Sharma", phone: "+91 98390 44120", vendor: "Dhammawat Jewellers", city: "Lucknow", mode: "In-Store Visit", date: "2026-12-06", slot: "11:30 AM – 12:30 PM", interest: "22K Bridal Necklace Set", status: "Confirmed" },
  { id: "APT-302", customer: "Kabir Mehta", phone: "+91 98201 77410", vendor: "Aurelia Fine Diamonds", city: "Mumbai", mode: "Video Consultation", date: "2026-12-06", slot: "04:30 PM – 05:30 PM", interest: "1.50ct GIA Solitaire Studs", status: "Confirmed" },
  { id: "APT-303", customer: "Meenakshi Iyer", phone: "+91 98450 22918", vendor: "Platina Atelier", city: "Bengaluru", mode: "Video Consultation", date: "2026-12-07", slot: "02:00 PM – 03:00 PM", interest: "950 Platinum Couple Rings", status: "Pending" },
  { id: "APT-304", customer: "Ritu Singhania", phone: "+91 98290 61820", vendor: "Zaveri Heritage Gold", city: "Jaipur", mode: "In-Store Visit", date: "2026-12-08", slot: "06:30 PM – 07:30 PM", interest: "Rajwadi 22K Bridal Set", status: "Completed" },
];

export type CustomBriefRow = {
  id: string;
  customer: string;
  category: string;
  metal: string;
  budget: string;
  assignedVendor: string;
  occasion: string;
  notes: string;
  status: "Under Review" | "Quote Ready" | "In Production";
};

export const initialCustomBriefsData: CustomBriefRow[] = [
  { id: "CST-601", customer: "Nandini Rao", category: "Bridal Necklace / Set", metal: "22K Gold + Emerald", budget: "₹3,00,000+", assignedVendor: "Zaveri Heritage Gold", occasion: "Wedding", notes: "Custom peacock motif choker ~26g with Zambian emerald drops", status: "Quote Ready" },
  { id: "CST-602", customer: "Arjun Malhotra", category: "Engraved Couple Bands", metal: "950 Platinum + Diamond", budget: "₹50,000 – ₹1,00,000", assignedVendor: "Platina Atelier", occasion: "Engagement", notes: "Inner date engraving 14.02.2027, His 22 / Hers 12", status: "Under Review" },
  { id: "CST-603", customer: "Shreya Tiwari", category: "Mangalsutra", metal: "18K Gold + VVS1 Diamonds", budget: "₹50,000 – ₹1,00,000", assignedVendor: "Dhammawat Jewellers", occasion: "Wedding", notes: "Minimalist 16 inch daily wear diamond mangalsutra", status: "In Production" },
];

export type ReviewModerationRow = {
  id: string;
  product: string;
  vendor: string;
  customer: string;
  rating: number;
  comment: string;
  status: "Published" | "Pending Moderation";
};

export type SupportTicketRow = {
  id: string;
  customer: string;
  category: string;
  subject: string;
  priority: "High" | "Medium" | "Low";
  status: "Open" | "In Progress" | "Resolved";
};

export const initialReviewsSupportData: {
  reviews: ReviewModerationRow[];
  tickets: SupportTicketRow[];
} = {
  reviews: [
    { id: "REV-1", product: "Aria Classic 22K Gold Band", vendor: "Dhammawat Jewellers", customer: "Ananya Sharma", rating: 5, comment: "Exact weight matched BIS HUID certificate and live 22K rate.", status: "Published" },
    { id: "REV-2", product: "Solis 1.02ct Diamond Engagement Ring", vendor: "Aurelia Fine Diamonds", customer: "Kabir Mehta", rating: 5, comment: "Verified GIA laser inscription before accepting delivery.", status: "Published" },
    { id: "REV-3", product: "Ceylon 3.25ct Yellow Sapphire Ring", vendor: "Zaveri Heritage Gold", customer: "Vikas Dubey", rating: 4, comment: "Beautiful unheated Pukhraj with IGI report, delivery took 4 days.", status: "Pending Moderation" },
  ],
  tickets: [
    { id: "TKT-901", customer: "Aarohi Mishra", category: "Order & Delivery", subject: "Confirm insured delivery slot for SUB-DJ-8412B", priority: "High", status: "Open" },
    { id: "TKT-902", customer: "Rohan Gupta", category: "BIS Hallmark / Certificate", subject: "Request PDF copy of GIA dossier for order VNS-1088", priority: "Medium", status: "In Progress" },
    { id: "TKT-903", customer: "Pooja Agarwal", category: "Digital Gold SIP", subject: "Change monthly 24K Gold SIP date from 10th to 5th", priority: "Low", status: "Resolved" },
  ],
};
