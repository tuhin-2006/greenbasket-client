import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Loader2, XCircle } from 'lucide-react';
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
  const hasVerifiedRef = useRef(false);

  const hasOrderReference = Boolean(orderId || checkoutGroupId);
  const [loading, setLoading] = useState(hasOrderReference);
  const [verified, setVerified] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (!hasOrderReference || hasVerifiedRef.current) return;
    hasVerifiedRef.current = true;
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
  }, [hasOrderReference, orderId, checkoutGroupId, sessionId, outcome, clearCart]);

  const isVerifiedSuccess = outcome === 'success' && verified && !errorMessage;
  const isMissingRef = outcome === 'success' && !hasOrderReference;

  return (
    <div className="gb-container flex min-h-[70vh] items-center justify-center py-16">
      <Card className="w-full max-w-md p-8 text-center">
        {loading ? (
          <Loader2 className="mx-auto h-10 w-10 animate-spin text-forest" />
        ) : isVerifiedSuccess ? (
          <CheckCircle2 className="mx-auto h-14 w-14 text-forest" />
        ) : isMissingRef ? (
          <AlertCircle className="mx-auto h-14 w-14 text-warning" />
        ) : (
          <XCircle className="mx-auto h-14 w-14 text-danger" />
        )}

        <h1 className="mt-5 font-[var(--font-display)] text-2xl font-extrabold text-deep-green">
          {loading
            ? 'Verifying payment...'
            : isVerifiedSuccess
              ? 'Payment Verified!'
              : isMissingRef
                ? 'Missing Order Reference'
                : outcome === 'cancel'
                  ? 'Payment Cancelled'
                  : errorMessage
                    ? 'Verification Pending'
                    : 'Payment Failed'}
        </h1>

        <p className="mt-2 text-sm text-muted-ink">
          {isVerifiedSuccess
            ? 'Stripe confirmed your payment. Your grocery order is confirmed and your cart has been cleared.'
            : isMissingRef
              ? 'No order ID was found in this link. Please check your order history for the latest payment status.'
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
