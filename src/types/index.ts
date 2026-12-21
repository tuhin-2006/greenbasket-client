export type UserRole = 'customer' | 'manager' | 'admin';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl?: string;
  storeName?: string;
}

export interface CartItem {
  productId: string;
  name: string;
  storeName: string;
  unit: string;
  price: number;
  image: string;
  quantity: number;
}

export interface Product {
  _id: string;
  name: string;
  description?: string;
  category: string;
  storeId?: string;
  storeName: string;
  unit: string;
  price: number;
  discountPrice?: number | null;
  stock: number;
  image: string;
  isFeatured?: boolean;
}

export interface StoreSummary {
  _id: string;
  name: string;
  description?: string;
  address?: string;
  image?: string;
  productCount?: number;
  rating?: number;
}

