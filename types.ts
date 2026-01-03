
export enum Category {
  ELECTRONICS = 'Electronics',
  FASHION = 'Fashion',
  HOME = 'Home & Garden',
  FOOD = 'Food & Beverage',
  SERVICES = 'Services',
  OTHER = 'Other'
}

export interface Sale {
  id: string;
  productName: string;
  category: Category;
  quantity: number;
  price: number;
  total: number;
  date: string; // ISO string
  notes?: string;
}

export interface SalesSummary {
  totalRevenue: number;
  totalUnits: number;
  averageOrderValue: number;
  categoryDistribution: { name: string; value: number }[];
  dailySales: { date: string; amount: number }[];
}
