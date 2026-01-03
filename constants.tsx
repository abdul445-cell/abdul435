
import { Category, Sale } from "./types";

export const INITIAL_SALES: Sale[] = [
  {
    id: '1',
    productName: 'iPhone 15 Pro',
    category: Category.ELECTRONICS,
    quantity: 2,
    price: 15000000,
    total: 30000000,
    date: new Date(Date.now() - 86400000 * 2).toISOString(),
    notes: 'Premium customer purchase'
  },
  {
    id: '2',
    productName: 'Nike Air Max',
    category: Category.FASHION,
    quantity: 5,
    price: 1200000,
    total: 6000000,
    date: new Date(Date.now() - 86400000 * 1).toISOString(),
  },
  {
    id: '3',
    productName: 'Coffee Beans - Arabica',
    category: Category.FOOD,
    quantity: 10,
    price: 150000,
    total: 1500000,
    date: new Date().toISOString(),
  }
];

export const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(amount);
};
