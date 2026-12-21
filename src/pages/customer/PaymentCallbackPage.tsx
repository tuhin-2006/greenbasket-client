import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Loader2, XCircle } from 'lucide-react';
import { Button, Card } from '@/components/ui';
import { api, getApiErrorMessage } from '@/services/api';
import { useCartStore } from '@/stores/cartStore';

interface PaymentCallbackPageProps {
  outcome: 'success' | 'fail' | 'cancel';
}

export default function PaymentCallbackPage({ outcome }: PaymentCallbackPageProps) {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('orderId');
  const checkoutGroupId = searchParams.get('checkoutGroupId') || undefined;
  const sessionId = searchParams.get('session_id') || undefined;
  const clearCart = useCartStore((state) => state.clearCart);

  const [loading, setLoading] = useState(Boolean(orderId || checkoutGroupId));
  const [verified, setVerified] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (!orderId && !checkoutGroupId) return;
    api
      .post('/payments/verify', {
        ...(orderId ? { orderId } : {}),
        ...(checkoutGroupId ? { checkoutGroupId } : {}),
        sessionId,
        outcome,
      })
      .then(() => {
        if (outcome === 'success') {
          setVerified(true);
          clearCart();
        }
      })
      .catch((err) => {
        setErrorMessage(getApiErrorMessage(err));
      })
      .finally(() => setLoading(false));
  }, [orderId, checkoutGroupId, sessionId, outcome, clearCart]);

  const isVerifiedSuccess = outcome === 'success' && verified && !errorMessage;

  return (
    <div className="gb-container flex min-h-[70vh] items-center justify-center py-16">
      <Card className="w-full max-w-md p-8 text-center">
        {loading ? (
          <Loader2 className="mx-auto h-10 w-10 animate-spin text-forest" />
        ) : isVerifiedSuccess ? (
          <CheckCircle2 className="mx-auto h-14 w-14 text-forest" />
        ) : (
          <XCircle className="mx-auto h-14 w-14 text-danger" />
        )}

        <h1 className="mt-5 font-[var(--font-display)] text-2xl font-extrabold text-deep-green">
          {loading
            ? 'Verifying payment...'
            : isVerifiedSuccess
              ? 'Payment Verified!'
              : outcome === 'cancel'
                ? 'Payment Cancelled'
                : errorMessage
                  ? 'Verification Pending'
                  : 'Payment Failed'}
        </h1>

        <p className="mt-2 text-sm text-muted-ink">
          {isVerifiedSuccess
            ? 'Stripe confirmed your payment. Your grocery order is confirmed and your cart has been cleared.'
            : errorMessage
              ? errorMessage
              : 'No payment was completed. You can retry payment or check your order history.'}
        </p>

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link to="/dashboard/customer?tab=orders">
            <Button>View My Orders</Button>
          </Link>
          <Link to="/shop">
            <Button variant="outline">Back to Shop</Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
