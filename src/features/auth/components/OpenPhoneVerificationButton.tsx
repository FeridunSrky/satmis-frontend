import { Button } from '@/shared/components/Button';
import { usePhoneVerificationStore } from '../phoneVerificationStore';

export function OpenPhoneVerificationButton({ label = 'Doğrula' }: { label?: string }) {
  const open = usePhoneVerificationStore((state) => state.open);
  return (
    <Button variant="secondary" onClick={open}>
      {label}
    </Button>
  );
}
