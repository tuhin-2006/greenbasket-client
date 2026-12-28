export type UserRole = 'customer' | 'manager' | 'admin';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl?: string;
  storeName?: string;
  phone?: string;
}

export interface CartItem {
  productId: string;
  name: string;
  storeName: string;
  unit: string;
  price: number;
  image: string;
  quantity: number;
  stock?: number;
}

export interface Product {
  _id: string;
  name: string;
  description?: string;
  category: string;
  storeId?: string;
  storeName: string;
  storeAddress?: string;
  unit: string;
  price: number;
  discountPrice?: number | null;
  stock: number;
  image: string;
  images?: string[];
  isFeatured?: boolean;
  averageRating?: number;
  reviewCount?: number;
  createdAt?: string;
}

export interface ProductQueryParams {
  search?: string;
  category?: string;
  store?: string;
  minPrice?: string;
  maxPrice?: string;
  hasDiscount?: boolean;
  inStock?: boolean;
  sort?: 'relevance' | 'newest' | 'price_asc' | 'price_desc';
  page?: number;
  limit?: number;
}

export interface PaginatedProductsResponse {
  products: Product[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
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
