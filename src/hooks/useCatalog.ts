import { useQuery } from '@tanstack/react-query';
import { api } from '@/services/api';
import type { PaginatedProductsResponse, Product, ProductQueryParams, StoreSummary } from '@/types';

interface ListResponse<T> {
  success?: boolean;
  data?: T[];
  products?: T[];
  stores?: T[];
  total?: number;
  page?: number;
  limit?: number;
  totalPages?: number;
  pagination?: {
    total?: number;
    page?: number;
    limit?: number;
    totalPages?: number;
  };
}

function extractList<T>(payload: ListResponse<T> | T[]): T[] {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload.data)) return payload.data;
  if (Array.isArray(payload.products)) return payload.products;
  if (Array.isArray(payload.stores)) return payload.stores;
  return [];
}

export function useFeaturedProducts() {
  return useQuery({
    queryKey: ['products', 'featured'],
    queryFn: async () => {
      const { data } = await api.get<ListResponse<Product> | Product[]>('/products', {
        params: { featured: true, limit: 8 },
      });
      return extractList(data);
    },
    retry: 0,
    staleTime: 60_000,
  });
}

export function useSpecialOffers() {
  return useQuery({
    queryKey: ['products', 'offers'],
    queryFn: async () => {
      const { data } = await api.get<ListResponse<Product> | Product[]>('/products', {
        params: { hasDiscount: true, limit: 4 },
      });
      return extractList(data);
    },
    retry: 0,
    staleTime: 60_000,
  });
}

export function useShopProducts(params: ProductQueryParams) {
  return useQuery({
    queryKey: ['products', 'shop', params],
    queryFn: async (): Promise<PaginatedProductsResponse> => {
      const query: Record<string, string | number | boolean> = {
        page: params.page || 1,
        limit: params.limit || 12,
      };
      if (params.search?.trim()) query.search = params.search.trim();
      if (params.category) query.category = params.category;
      if (params.store) query.store = params.store;
      if (params.minPrice) query.minPrice = params.minPrice;
      if (params.maxPrice) query.maxPrice = params.maxPrice;
      if (params.hasDiscount) query.hasDiscount = true;
      if (params.inStock) query.inStock = true;
      if (params.sort) query.sort = params.sort;

      const { data } = await api.get<ListResponse<Product> | Product[]>('/products', {
        params: query,
      });

      const products = extractList(data);
      const limit = params.limit || 12;

      if (Array.isArray(data)) {
        return {
          products,
          total: products.length,
          page: params.page || 1,
          limit,
          totalPages: Math.max(1, Math.ceil(products.length / limit)),
        };
      }

      const total = data.pagination?.total ?? data.total ?? products.length;
      const page = data.pagination?.page ?? data.page ?? params.page ?? 1;
      const totalPages =
        data.pagination?.totalPages ?? data.totalPages ?? Math.max(1, Math.ceil(total / limit));

      return { products, total, page, limit, totalPages };
    },
    retry: 0,
    staleTime: 30_000,
  });
}

export function useProductDetails(id?: string) {
  return useQuery({
    queryKey: ['product', id],
    enabled: Boolean(id),
    queryFn: async (): Promise<Product> => {
      const { data } = await api.get<{ data?: Product; product?: Product } | Product>(
        `/products/${id}`,
      );
      if ('_id' in data) return data;
      if (data.data) return data.data;
      if (data.product) return data.product;
      throw new Error('Product details not found.');
    },
    retry: 0,
  });
}

export function useRelatedProducts(category?: string, excludeId?: string) {
  return useQuery({
    queryKey: ['products', 'related', category, excludeId],
    enabled: Boolean(category),
    queryFn: async (): Promise<Product[]> => {
      const { data } = await api.get<ListResponse<Product> | Product[]>('/products', {
        params: { category, limit: 5 },
      });
      return extractList(data)
        .filter((p) => p._id !== excludeId)
        .slice(0, 4);
    },
    retry: 0,
    staleTime: 60_000,
  });
}

export function usePopularStores() {
  return useQuery({
    queryKey: ['stores', 'popular'],
    queryFn: async () => {
      const { data } = await api.get<ListResponse<StoreSummary> | StoreSummary[]>('/stores', {
        params: { limit: 20 },
      });
      return extractList(data);
    },
    retry: 0,
    staleTime: 60_000,
  });
}

export interface CategorySummary {
  _id: string;
  name: string;
  slug: string;
  image?: string;
  isActive?: boolean;
}

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const { data } = await api.get<ListResponse<CategorySummary> | CategorySummary[]>(
        '/categories',
      );
      return extractList(data);
    },
    retry: 0,
    staleTime: 60_000,
  });
}
