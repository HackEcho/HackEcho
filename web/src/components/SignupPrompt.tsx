import { useEffect } from 'react';
import { Gamepad2 } from 'lucide-react';
import { Modal } from './Modal';
import { useAuth } from '../state';

export function SignupPrompt({
  levelTitle,
  onClose,
}: {
  levelTitle: string;
  onClose: () => void;
}) {
  const { user } = useAuth();

  useEffect(() => {
    if (user) onClose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  return (
    <Modal onClose={onClose}>
      <div className="reward-hero">
        <span className="r-icon">
          <Gamepad2 size={36} color="#fff" aria-hidden="true" />
        </span>
        <h2>Nice work!</h2>
        <p>
          You finished <strong>{levelTitle}</strong>. Create an account to save your progress and keep your streak. You'll
          also unlock every level.
        </p>
      </div>
      <div className="flex" style={{ flexDirection: 'column' }}>
        <a href="/auth?mode=signup" className="btn btn-primary btn-block">
          Sign up, it's free
        </a>
        <a href="/auth?mode=login" className="btn btn-block">
          I already have an account
        </a>
        <button className="btn btn-ghost btn-block" onClick={onClose}>
          Keep playing as guest
        </button>
      </div>
    </Modal>
  );
}
