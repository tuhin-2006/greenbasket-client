import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, getApiErrorMessage } from '@/services/api';
import { useAuthStore } from '@/stores/authStore';
import { notify } from '@/utils/toast';
import type { Product } from '@/types';

interface WishlistResponse {
  success: boolean;
  data: Product[];
  productIds: string[];
}

export function useWishlist() {
  const user = useAuthStore((state) => state.user);
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['wishlist'],
    queryFn: async () => (await api.get<WishlistResponse>('/wishlist')).data,
    enabled: Boolean(user),
    retry: 0,
    staleTime: 60_000,
  });

  const toggleMutation = useMutation({
    mutationFn: async (productId: string) =>
      (
        await api.post<{ success: boolean; saved: boolean; message: string; productIds: string[] }>(
          '/wishlist/toggle',
          { productId },
        )
      ).data,
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['wishlist'] });
      notify.success(res.saved ? 'Saved to wishlist' : 'Removed from wishlist', res.message);
    },
    onError: (err) => {
      notify.error('Wishlist update failed', getApiErrorMessage(err));
    },
  });

  const productIds = query.data?.productIds || [];

  return {
    products: query.data?.data || [],
    productIds,
    isLoading: query.isLoading,
    isSaved: (productId: string) => productIds.includes(productId),
    toggle: (productId: string) => {
      if (!user) {
        notify.info('Sign in required', 'Please sign in to save products to your wishlist.');
        return;
      }
      toggleMutation.mutate(productId);
    },
    isToggling: toggleMutation.isPending,
  };
}
