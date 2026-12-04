import { categories, products } from "@store/lib/products";
import type { Product } from "@store/lib/types";

export type OrderStatus = "Delivered" | "Shipped" | "Processing" | "Cancelled" | "Returned";

export type Customer = { name: string; city: string };

export type Order = {
  id: string;
  date: string;
  customer: Customer;
  lines: { product: Product; quantity: number }[];
  total: number;
  status: OrderStatus;
};

function mulberry32(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const random = mulberry32(20261125);
const pick = <T>(items: T[]) => items[Math.floor(random() * items.length)];
const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

const customerPool: Customer[] = [
  ["Aarav Shah", "Mumbai"],
  ["Diya Patel", "Ahmedabad"],
  ["Ishaan Mehta", "Mumbai"],
  ["Ananya Iyer", "Chennai"],
  ["Kabir Singh", "Delhi"],
  ["Meera Nair", "Kochi"],
  ["Rohan Gupta", "Delhi"],
  ["Saanvi Reddy", "Hyderabad"],
  ["Vivaan Joshi", "Pune"],
  ["Tara Kapoor", "Delhi"],
  ["Arjun Desai", "Surat"],
  ["Nisha Verma", "Jaipur"],
  ["Kavya Rao", "Bengaluru"],
  ["Dev Malhotra", "Mumbai"],
  ["Riya Banerjee", "Kolkata"],
  ["Aditya Kulkarni", "Pune"],
  ["Pooja Agarwal", "Jaipur"],
  ["Neil Fernandes", "Bengaluru"],
  ["Sneha Pillai", "Chennai"],
  ["Yash Trivedi", "Ahmedabad"],
  ["Zara Khan", "Hyderabad"],
  ["Manav Sethi", "Mumbai"],
  ["Aisha Bose", "Kolkata"],
  ["Kiran Shetty", "Bengaluru"],
].map(([name, city]) => ({ name, city }));

const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const periods = Array.from({ length: 12 }, (_, i) => {
  const year = 2025 + Math.floor((10 + i) / 12);
  const month = (10 + i) % 12;
  return { key: `${year}-${String(month + 1).padStart(2, "0")}`, label: `${monthNames[month]} ${String(year).slice(2)}` };
});

const weights = products.map((product) => product.reviewCount + 20);
const totalWeight = sum(weights);
const pickProduct = () => {
  let roll = random() * totalWeight;
  return products.find((_, i) => (roll -= weights[i]) < 0) ?? products[0];
};

const isPaid = (order: Order) => order.status !== "Cancelled" && order.status !== "Returned";

export const orders: Order[] = periods
  .flatMap((period, i) =>
    Array.from({ length: 12 + i + Math.floor(random() * 8) }, () => {
      const day = 1 + Math.floor(random() * 28);
      const first = pickProduct();
      const second = pickProduct();
      const lines = [{ product: first, quantity: random() < 0.12 ? 2 : 1 }];
      if (random() < 0.25 && second !== first) lines.push({ product: second, quantity: 1 });
      const roll = random();
      const latest = i === periods.length - 1;
      const status: OrderStatus =
        roll < 0.04
          ? "Cancelled"
          : roll < 0.08
            ? "Returned"
            : latest && day > 21
              ? "Processing"
              : latest && day > 14
                ? "Shipped"
                : "Delivered";
      return {
        id: "",
        date: `${period.key}-${String(day).padStart(2, "0")}`,
        customer: pick(customerPool),
        lines,
        total: sum(lines.map((line) => line.product.price * line.quantity)),
        status,
      };
    }),
  )
  .sort((a, b) => a.date.localeCompare(b.date))
  .map((order, i) => ({ ...order, id: `VNS-${1001 + i}` }))
  .reverse();

const paidOrders = orders.filter(isPaid);

export const monthly = periods.map((period) => {
  const inMonth = paidOrders.filter((order) => order.date.startsWith(period.key));
  return {
    label: period.label,
    revenue: sum(inMonth.map((order) => order.total)),
    orders: inMonth.length,
    sessions: Math.round(inMonth.length / (0.014 + random() * 0.008)),
  };
});

export const periodLabel = `${periods[0].label} – ${periods[periods.length - 1].label}`;

const change = (current: number, previous: number) => (previous ? (current - previous) / previous : 0);
const [previousMonth, latestMonth] = monthly.slice(-2);
const revenue = sum(monthly.map((month) => month.revenue));
const sessions = sum(monthly.map((month) => month.sessions));

export const totals = {
  revenue,
  orders: paidOrders.length,
  sessions,
  averageOrder: revenue / paidOrders.length,
  conversion: paidOrders.length / sessions,
  revenueChange: change(latestMonth.revenue, previousMonth.revenue),
  ordersChange: change(latestMonth.orders, previousMonth.orders),
  averageOrderChange: change(latestMonth.revenue / latestMonth.orders, previousMonth.revenue / previousMonth.orders),
  conversionChange: change(latestMonth.orders / latestMonth.sessions, previousMonth.orders / previousMonth.sessions),
};

export const productSales = products
  .map((product) => {
    const lines = paidOrders.flatMap((order) => order.lines).filter((line) => line.product === product);
    const units = sum(lines.map((line) => line.quantity));
    return { product, units, revenue: units * product.price };
  })
  .sort((a, b) => b.revenue - a.revenue);

const uniqueCategories = categories.filter(
  (category, index, list) => list.findIndex((item) => item.slug === category.slug) === index,
);

export const categorySales = uniqueCategories.map((category) => {
  const sales = productSales.filter((sale) => sale.product.category === category.slug);
  return {
    label: category.name,
    products: sales.length,
    units: sum(sales.map((sale) => sale.units)),
    value: sum(sales.map((sale) => sale.revenue)),
  };
});

export const statusCounts = (["Delivered", "Shipped", "Processing", "Returned", "Cancelled"] as const).map(
  (status) => ({ status, count: orders.filter((order) => order.status === status).length }),
);

export const customers = customerPool
  .map((customer) => {
    const placed = paidOrders.filter((order) => order.customer === customer);
    return {
      ...customer,
      orders: placed.length,
      spent: sum(placed.map((order) => order.total)),
      lastOrder: placed[0]?.date,
    };
  })
  .filter((customer) => customer.orders > 0)
  .sort((a, b) => b.spent - a.spent);

export const cities = [...new Set(customers.map((customer) => customer.city))]
  .map((city) => ({
    label: city,
    value: sum(customers.filter((customer) => customer.city === city).map((customer) => customer.spent)),
  }))
  .sort((a, b) => b.value - a.value);

export const funnel = [
  { label: "Sessions", page: "/", value: latestMonth.sessions },
  { label: "Viewed a product", page: "/products/[slug]", value: Math.round(latestMonth.sessions * 0.58) },
  { label: "Added to cart", page: "/cart", value: Math.round(latestMonth.sessions * 0.13) },
  { label: "Reached checkout", page: "/checkout", value: Math.round(latestMonth.sessions * 0.045) },
  { label: "Placed an order", page: "order", value: latestMonth.orders },
];

export const trafficSources = [
  { label: "Organic search", value: 38 },
  { label: "Instagram", value: 27 },
  { label: "Direct", value: 18 },
  { label: "Paid ads", value: 11 },
  { label: "Email", value: 6 },
];

const priceBands = [
  { label: "Under ₹30,000", min: 0, max: 30000 },
  { label: "₹30,000 – ₹60,000", min: 30000, max: 60000 },
  { label: "₹60,000 – ₹1,00,000", min: 60000, max: 100000 },
  { label: "Above ₹1,00,000", min: 100000, max: Infinity },
];

export const catalogue = {
  count: products.length,
  averagePrice: sum(products.map((product) => product.price)) / products.length,
  averageRating: sum(products.map((product) => product.rating)) / products.length,
  reviews: sum(products.map((product) => product.reviewCount)),
  onSale: products.filter((product) => product.compareAtPrice).length,
  priceBands: priceBands.map((band) => ({
    label: band.label,
    value: products.filter((product) => product.price >= band.min && product.price < band.max).length,
  })),
  metals: [...new Set(products.map((product) => product.metal))]
    .map((metal) => ({ label: metal, value: products.filter((product) => product.metal === metal).length }))
    .sort((a, b) => b.value - a.value),
};
