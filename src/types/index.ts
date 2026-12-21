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
