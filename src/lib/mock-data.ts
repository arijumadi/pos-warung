export interface Product {
  id: string;
  barcode: string | null;
  name: string;
  buyPrice: number;
  sellPrice: number;
  currentStock: number;
  minStockAlert: number;
  image: string;
}

export interface TransactionItem {
  id: string;
  transactionId: string;
  productId: string;
  productName: string;
  quantity: number;
  pricePerUnit: number;
  subtotal: number;
}

export interface Transaction {
  id: string;
  transactionType: "IN" | "OUT";
  totalAmount: number;
  createdAt: string;
  items: TransactionItem[];
}

export const products: Product[] = [
  { id: "p1", barcode: "899123456001", name: "Indomie Goreng", buyPrice: 2500, sellPrice: 3500, currentStock: 48, minStockAlert: 10, image: "🍜" },
  { id: "p2", barcode: "899123456002", name: "Indomie Kuah Soto", buyPrice: 2500, sellPrice: 3500, currentStock: 32, minStockAlert: 10, image: "🍲" },
  { id: "p3", barcode: "899123456003", name: "Aqua 600ml", buyPrice: 3000, sellPrice: 5000, currentStock: 5, minStockAlert: 12, image: "💧" },
  { id: "p4", barcode: "899123456004", name: "Teh Botol 250ml", buyPrice: 3500, sellPrice: 5000, currentStock: 3, minStockAlert: 10, image: "🍵" },
  { id: "p5", barcode: "899123456005", name: "Kopi Kapal Api Sachet", buyPrice: 1500, sellPrice: 2500, currentStock: 60, minStockAlert: 10, image: "☕" },
  { id: "p6", barcode: "899123456006", name: "Rokok Surya 12", buyPrice: 18000, sellPrice: 22000, currentStock: 15, minStockAlert: 5, image: "🚬" },
  { id: "p7", barcode: "899123456007", name: "Beras 5kg", buyPrice: 65000, sellPrice: 75000, currentStock: 2, minStockAlert: 3, image: "🍚" },
  { id: "p8", barcode: "899123456008", name: "Minyak Goreng 1L", buyPrice: 17000, sellPrice: 21000, currentStock: 8, minStockAlert: 5, image: "🫗" },
  { id: "p9", barcode: "899123456009", name: "Gula Pasir 1kg", buyPrice: 14000, sellPrice: 17000, currentStock: 12, minStockAlert: 5, image: "🍬" },
  { id: "p10", barcode: "899123456010", name: "Telur 1kg", buyPrice: 26000, sellPrice: 30000, currentStock: 4, minStockAlert: 8, image: "🥚" },
  { id: "p11", barcode: "899123456011", name: "Sampoerna Mild 16", buyPrice: 28000, sellPrice: 33000, currentStock: 0, minStockAlert: 5, image: "🚬" },
  { id: "p12", barcode: "899123456012", name: "Pocari Sweat 500ml", buyPrice: 6000, sellPrice: 8000, currentStock: 9, minStockAlert: 8, image: "🏃" },
];

export const transactions: Transaction[] = [
  {
    id: "t1",
    transactionType: "OUT",
    totalAmount: 18500,
    createdAt: new Date(Date.now() - 3600000).toISOString(),
    items: [
      { id: "ti1", transactionId: "t1", productId: "p1", productName: "Indomie Goreng", quantity: 2, pricePerUnit: 3500, subtotal: 7000 },
      { id: "ti2", transactionId: "t1", productId: "p3", productName: "Aqua 600ml", quantity: 1, pricePerUnit: 5000, subtotal: 5000 },
      { id: "ti3", transactionId: "t1", productId: "p5", productName: "Kopi Kapal Api Sachet", quantity: 2, pricePerUnit: 2500, subtotal: 5000 },
    ],
  },
  {
    id: "t2",
    transactionType: "OUT",
    totalAmount: 57000,
    createdAt: new Date(Date.now() - 7200000).toISOString(),
    items: [
      { id: "ti4", transactionId: "t2", productId: "p7", productName: "Beras 5kg", quantity: 1, pricePerUnit: 75000, subtotal: 75000 },
    ],
  },
  {
    id: "t3",
    transactionType: "IN",
    totalAmount: 125000,
    createdAt: new Date(Date.now() - 10800000).toISOString(),
    items: [
      { id: "ti5", transactionId: "t3", productId: "p1", productName: "Indomie Goreng", quantity: 20, pricePerUnit: 2500, subtotal: 50000 },
      { id: "ti6", transactionId: "t3", productId: "p2", productName: "Indomie Kuah Soto", quantity: 10, pricePerUnit: 2500, subtotal: 25000 },
      { id: "ti7", transactionId: "t3", productId: "p3", productName: "Aqua 600ml", quantity: 10, pricePerUnit: 3000, subtotal: 30000 },
    ],
  },
];

export function getLowStockProducts(): Product[] {
  return products.filter((p) => p.currentStock <= p.minStockAlert);
}

export function getTodaySales(): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return transactions
    .filter(
      (t) =>
        t.transactionType === "OUT" &&
        new Date(t.createdAt) >= today
    )
    .reduce((sum, t) => sum + t.totalAmount, 0);
}

export function getTodayExpense(): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return transactions
    .filter(
      (t) =>
        t.transactionType === "IN" &&
        new Date(t.createdAt) >= today
    )
    .reduce((sum, t) => sum + t.totalAmount, 0);
}
