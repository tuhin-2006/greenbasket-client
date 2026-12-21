import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui';
import { getApiErrorMessage } from '@/services/api';
import { authService } from '@/services/authService';
import { getRoleDashboardPath, useAuthStore } from '@/stores/authStore';
import { notify } from '@/utils/toast';

interface GoogleCredentialResponse {
  credential?: string;
}

interface GoogleAccountsId {
  initialize: (config: {
    client_id: string;
    callback: (response: GoogleCredentialResponse) => void;
    auto_select?: boolean;
  }) => void;
  renderButton: (
    parent: HTMLElement,
    options: {
      theme?: 'outline' | 'filled_blue' | 'filled_black';
      size?: 'large' | 'medium' | 'small';
      text?: 'signin_with' | 'signup_with' | 'continue_with' | 'signin';
      shape?: 'rectangular' | 'pill' | 'circle' | 'square';
      width?: number;
      logo_alignment?: 'left' | 'center';
    },
  ) => void;
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: GoogleAccountsId;
      };
    };
  }
}

const GIS_SCRIPT_SRC = 'https://accounts.google.com/gsi/client';

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.52 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.83Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.94-2.9l-3.88-3c-1.07.72-2.45 1.15-4.06 1.15-3.13 0-5.78-2.11-6.72-4.95H1.27v3.1A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.3a7.22 7.22 0 0 1 0-4.6V6.6H1.27a12 12 0 0 0 0 10.8l4.01-3.1Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.27 6.6l4.01 3.1c.94-2.84 3.59-4.95 6.72-4.95Z"
      />
    </svg>
  );
}

interface GoogleSignInButtonProps {
  mode?: 'signin' | 'signup';
  redirectTo?: string;
}

function getConfiguredClientId(): string {
  const raw = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed || trimmed === 'your_google_oauth_client_id') return '';
  return trimmed;
}

function loadGisScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.google?.accounts?.id) {
      resolve();
      return;
    }
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${GIS_SCRIPT_SRC}"]`);
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error('Failed to load Google script')), {
        once: true,
      });
      return;
    }
    const script = document.createElement('script');
    script.src = GIS_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load Google Identity Services'));
    document.head.appendChild(script);
  });
}

export function GoogleSignInButton({ mode = 'signin', redirectTo }: GoogleSignInButtonProps) {
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);
  const buttonContainerRef = useRef<HTMLDivElement>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [gisReady, setGisReady] = useState(false);
  const clientId = getConfiguredClientId();

  useEffect(() => {
    if (!clientId) return;
    let cancelled = false;

    loadGisScript()
      .then(() => {
        if (cancelled || !buttonContainerRef.current || !window.google?.accounts?.id) return;

        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: async (response: GoogleCredentialResponse) => {
            if (!response.credential) {
              notify.error('Google Sign-In failed', 'No credential token was returned by Google.');
              return;
            }
            setIsLoading(true);
            try {
              const result = await authService.googleLogin(response.credential);
              setAuth(result.user, result.accessToken ?? null, result.refreshToken ?? null);
              notify.success('Welcome to GreenBasket!', `Signed in as ${result.user.name}.`);
              const destination = redirectTo || getRoleDashboardPath(result.user.role);
              navigate(destination, { replace: true });
            } catch (error) {
              notify.error('Google Sign-In failed', getApiErrorMessage(error));
            } finally {
              setIsLoading(false);
            }
          },
        });

        buttonContainerRef.current.innerHTML = '';
        const containerWidth = buttonContainerRef.current.clientWidth || 320;
        window.google.accounts.id.renderButton(buttonContainerRef.current, {
          theme: 'outline',
          size: 'large',
          text: mode === 'signup' ? 'signup_with' : 'continue_with',
          shape: 'rectangular',
          width: Math.min(Math.max(containerWidth, 240), 400),
          logo_alignment: 'left',
        });
        setGisReady(true);
      })
      .catch(() => {
        if (!cancelled) setGisReady(false);
      });

    return () => {
      cancelled = true;
    };
  }, [clientId, mode, navigate, redirectTo, setAuth]);

  const handleFallbackClick = () => {
    if (!clientId) {
      notify.info(
        'Google OAuth not configured yet',
        'Set VITE_GOOGLE_CLIENT_ID and GOOGLE_CLIENT_ID in your .env files after creating credentials in Google Cloud Console.',
      );
      return;
    }
    notify.info('Google Sign-In loading', 'Please wait a moment and try again.');
  };

  if (clientId) {
    return (
      <div className="w-full">
        <div
          ref={buttonContainerRef}
          className={`flex min-h-[44px] w-full items-center justify-center overflow-hidden rounded-[var(--radius-md)] ${
            isLoading ? 'pointer-events-none opacity-60' : ''
          }`}
        />
        {!gisReady && (
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="w-full"
            isLoading={isLoading}
            leftIcon={<GoogleIcon />}
            onClick={handleFallbackClick}
          >
            {mode === 'signup' ? 'Sign up with Google' : 'Continue with Google'}
          </Button>
        )}
      </div>
    );
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="lg"
      className="w-full"
      leftIcon={<GoogleIcon />}
      onClick={handleFallbackClick}
    >
      {mode === 'signup' ? 'Sign up with Google' : 'Continue with Google'}
    </Button>
  );
}
