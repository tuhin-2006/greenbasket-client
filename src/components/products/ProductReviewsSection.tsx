import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { MessageSquare, ShieldCheck, Star, Trash2 } from 'lucide-react';
import { Button, Card, EmptyState } from '@/components/ui';
import { api, getApiErrorMessage } from '@/services/api';
import { useAuthStore } from '@/stores/authStore';
import { notify } from '@/utils/toast';

interface ReviewItem {
  _id: string;
  user: string;
  userName: string;
  userAvatar?: string;
  rating: number;
  comment: string;
  createdAt: string;
}

interface ReviewsResponse {
  success: boolean;
  data: ReviewItem[];
  averageRating: number;
  reviewCount: number;
}

function StarRow({ rating, size = 'sm' }: { rating: number; size?: 'sm' | 'md' }) {
  const cls = size === 'md' ? 'h-4.5 w-4.5' : 'h-3.5 w-3.5';
  return (
    <div className="flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          className={`${cls} ${
            value <= Math.round(rating) ? 'fill-amber-400 text-amber-400' : 'text-border-strong'
          }`}
        />
      ))}
    </div>
  );
}

export function ProductReviewsSection({ productId }: { productId: string }) {
  const user = useAuthStore((state) => state.user);
  const queryClient = useQueryClient();
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');

  const reviewsQuery = useQuery({
    queryKey: ['reviews', productId],
    queryFn: async () => (await api.get<ReviewsResponse>(`/reviews/product/${productId}`)).data,
    retry: 0,
  });

  const eligibilityQuery = useQuery({
    queryKey: ['reviews', 'eligibility', productId],
    queryFn: async () =>
      (await api.get<{ canReview: boolean }>(`/reviews/eligibility/${productId}`)).data.canReview,
    enabled: Boolean(user),
    retry: 0,
  });

  const submitMutation = useMutation({
    mutationFn: async () =>
      (await api.post('/reviews', { productId, rating, comment: comment.trim() })).data,
    onSuccess: () => {
      notify.success('Review submitted', 'Thank you for rating this product!');
      setComment('');
      queryClient.invalidateQueries({ queryKey: ['reviews', productId] });
      queryClient.invalidateQueries({ queryKey: ['product', productId] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
    onError: (err) => {
      notify.error('Could not submit review', getApiErrorMessage(err));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (reviewId: string) => (await api.delete(`/reviews/${reviewId}`)).data,
    onSuccess: () => {
      notify.info('Review deleted');
      queryClient.invalidateQueries({ queryKey: ['reviews', productId] });
      queryClient.invalidateQueries({ queryKey: ['product', productId] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
    onError: (err) => {
      notify.error('Delete failed', getApiErrorMessage(err));
    },
  });

  const avg = reviewsQuery.data?.averageRating || 0;
  const count = reviewsQuery.data?.reviewCount || 0;
  const reviews = reviewsQuery.data?.data || [];
  const canReview = Boolean(eligibilityQuery.data);

  return (
    <section className="mt-16 border-t border-border-subtle pt-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-forest">
            Verified Customer Feedback
          </p>
          <h2 className="mt-1 font-[var(--font-display)] text-2xl font-extrabold text-ink">
            Reviews &amp; Ratings
          </h2>
        </div>

        <div className="flex items-center gap-3 rounded-[var(--radius-md)] border border-border-subtle bg-white px-4 py-2.5">
          <span className="font-[var(--font-display)] text-2xl font-extrabold text-deep-green">
            {count > 0 ? avg.toFixed(1) : '—'}
          </span>
          <div>
            <StarRow rating={avg} size="md" />
            <p className="mt-0.5 text-xs text-muted-ink">
              {count === 0 ? 'No reviews yet' : `${count} review${count === 1 ? '' : 's'}`}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Review Form */}
        <div className="lg:col-span-5">
          <Card className="p-6">
            <h3 className="font-[var(--font-display)] text-base font-bold text-ink">
              Write a Review
            </h3>
            {canReview ? (
              <div className="mt-4 space-y-4">
                <div>
                  <p className="text-xs font-medium text-muted-ink">Your Rating</p>
                  <div className="mt-1.5 flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((value) => (
                      <button
                        key={value}
                        type="button"
                        onMouseEnter={() => setHoverRating(value)}
                        onMouseLeave={() => setHoverRating(0)}
                        onClick={() => setRating(value)}
                        aria-label={`Rate ${value} star${value > 1 ? 's' : ''}`}
                        className="p-0.5 transition-transform hover:scale-110 cursor-pointer"
                      >
                        <Star
                          className={`h-6 w-6 ${
                            value <= (hoverRating || rating)
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-border-strong'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="review-comment" className="text-xs font-medium text-muted-ink">
                    Your Experience
                  </label>
                  <textarea
                    id="review-comment"
                    rows={4}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share freshness, taste, packaging, or delivery feedback..."
                    className="mt-1.5 w-full rounded-[var(--radius-md)] border border-border-strong bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-muted-ink/80 focus:border-forest focus:outline-none focus:ring-3 focus:ring-forest/15"
                  />
                </div>

                <Button
                  className="w-full"
                  isLoading={submitMutation.isPending}
                  disabled={comment.trim().length < 3}
                  onClick={() => submitMutation.mutate()}
                >
                  Submit Review
                </Button>
              </div>
            ) : (
              <div className="mt-4 flex items-start gap-3 rounded-[var(--radius-md)] border border-forest-100 bg-forest-50 p-4 text-xs leading-relaxed text-deep-green">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
                <p>
                  Only customers who have purchased this product can leave a verified review and
                  rating.
                </p>
              </div>
            )}
          </Card>
        </div>

        {/* Review List */}
        <div className="space-y-4 lg:col-span-7">
          {reviews.length === 0 ? (
            <EmptyState
              icon={<MessageSquare className="h-6 w-6" />}
              title="No reviews yet"
              description="Be the first verified buyer to share feedback about this grocery item."
            />
          ) : (
            reviews.map((review) => {
              const canDelete = user && (user.id === review.user || user.role === 'admin');
              return (
                <Card key={review._id} className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {review.userAvatar ? (
                        <img
                          src={review.userAvatar}
                          alt={review.userName}
                          className="h-9 w-9 rounded-full object-cover"
                        />
                      ) : (
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-forest text-xs font-bold text-fresh-lime">
                          {review.userName.charAt(0).toUpperCase()}
                        </span>
                      )}
                      <div>
                        <p className="text-sm font-bold text-ink">{review.userName}</p>
                        <div className="flex items-center gap-2">
                          <StarRow rating={review.rating} />
                          <span className="text-[11px] text-muted-ink">
                            {new Date(review.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                    {canDelete && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-danger hover:bg-danger-soft"
                        onClick={() => deleteMutation.mutate(review._id)}
                        aria-label="Delete review"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-ink/85">{review.comment}</p>
                </Card>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
