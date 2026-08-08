import { useEffect, useRef, useState } from 'react';
import { api } from '../api';
import { useAuth } from '../state';

declare global {
  interface Window {
    google?: any;
  }
}

export function GoogleButton() {
  const { config, setUser, refresh } = useAuth();
  const boxRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!config.googleClientId) return;
    const clientId = config.googleClientId;
    let cancelled = false;

    const finish = async (credential: string) => {
      try {
        const res = await api.post<{ user: any }>('/api/auth/google', { credential });
        setUser(res.user);
        refresh();
      } catch (e: any) {
        setFailed(true);
        console.error(e);
      }
    };

    const load = () => {
      if (cancelled) return;
      if (!window.google) {
        setFailed(true);
        return;
      }
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: (resp: { credential?: string }) => {
          if (resp.credential) finish(resp.credential);
        },
      });
      if (boxRef.current) {
        window.google.accounts.id.renderButton(boxRef.current, {
          theme: 'filled_black',
          size: 'large',
          width: 320,
          text: 'continue_with',
        });
      }
    };

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = load;
    document.head.appendChild(script);
    return () => {
      cancelled = true;
      script.remove();
    };
  }, [config.googleClientId, refresh, setUser]);

  if (!config.googleClientId) return null;

  return (
    <div>
      <div ref={boxRef} />
      {failed && <div className="tiny dim mt8">Google sign-in didn't work. Try email instead.</div>}
    </div>
  );
}
