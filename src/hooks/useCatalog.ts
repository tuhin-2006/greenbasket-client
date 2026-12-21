import { useQuery } from '@tanstack/react-query';
import { api } from '@/services/api';
import type { Product, StoreSummary } from '@/types';

interface ListResponse<T> {
  success?: boolean;
  data?: T[];
  products?: T[];
  stores?: T[];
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

export function usePopularStores() {
  return useQuery({
    queryKey: ['stores', 'popular'],
    queryFn: async () => {
      const { data } = await api.get<ListResponse<StoreSummary> | StoreSummary[]>('/stores', {
        params: { limit: 4 },
      });
      return extractList(data);
    },
    retry: 0,
    staleTime: 60_000,
  });
}
