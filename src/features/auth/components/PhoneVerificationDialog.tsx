import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '@/shared/components/Button';
import { FormDialog } from '@/shared/components/FormDialog';
import { formatCountdown } from '@/shared/lib/format';
import { useAuthStore } from '../authStore';
import {
  usePhoneVerificationFlow,
  type PhoneVerificationNotice,
} from '../hooks/usePhoneVerificationFlow';
import { maskPhone } from '../phoneVerification';
import { usePhoneVerificationStore } from '../phoneVerificationStore';
import { PhoneCodeForm } from './PhoneCodeForm';

const PROFILE_PATH = '/profil';

/**
 * Mounted once in the layout; shown while it is open and the signed-in user still needs it. It does
 * not check `phoneVerificationEnabled`: the prompts that open it do, and a PHONE_NOT_VERIFIED answer
 * proves the switch is on even if the loaded user is older than that.
 */
export function PhoneVerificationDialog() {
  const isOpen = usePhoneVerificationStore((state) => state.isOpen);
  const close = usePhoneVerificationStore((state) => state.close);
  const user = useAuthStore((state) => (state.status === 'authenticated' ? state.user : null));

  return (
    <FormDialog
      isOpen={isOpen && user?.phoneVerified === false}
      title="Telefon numaranı doğrula"
      description="İlan vermek için numaranın sende olduğunu SMS koduyla doğrulaman gerekiyor."
      onClose={close}
    >
      <PhoneVerificationPanel phone={user?.phone ?? null} onClose={close} />
    </FormDialog>
  );
}

interface PhoneVerificationPanelProps {
  phone: string | null;
  onClose: () => void;
}

function PhoneVerificationPanel({ phone, onClose }: PhoneVerificationPanelProps) {
  const flow = usePhoneVerificationFlow();
  const isCodeOpen = flow.hasSentCode && !flow.isCodeExpired;

  const handleVerified = () => {
    toast.success('Telefon numaranız doğrulandı');
    onClose();
  };

  return (
    <div className="flex flex-col gap-4">
      <p>
        Kodu{' '}
        <span className="font-semibold">{phone ? maskPhone(phone) : 'profilindeki numaraya'}</span>{' '}
        numarasına SMS ile göndereceğiz.
      </p>
      {/* Announces only the turning points; the visible clocks below tick silently */}
      <p aria-live="polite" className="sr-only">
        {describeStage(flow.hasSentCode, flow.isCodeExpired)}
      </p>
      {flow.notice && <PanelNotice notice={flow.notice} onNavigate={onClose} />}
      {isCodeOpen && (
        <>
          <PhoneCodeForm
            onVerified={handleVerified}
            onExpired={flow.markExpired}
            onConflict={flow.showConflict}
          />
          <p className="text-sm text-muted">
            Kodun geçerlilik süresi: {formatCountdown(flow.codeSecondsLeft)}
          </p>
        </>
      )}
      {flow.isCodeExpired && !flow.notice && (
        <p className="text-sm font-medium">Kodun süresi doldu. Yeni kod isteyin.</p>
      )}
      <div className="flex flex-wrap justify-end gap-3">
        <Button
          variant={isCodeOpen ? 'secondary' : 'primary'}
          onClick={flow.send}
          disabled={flow.isSending || flow.resendSecondsLeft > 0}
        >
          {sendButtonLabel(flow)}
        </Button>
        <Button variant="ghost" onClick={onClose}>
          Kapat
        </Button>
      </div>
    </div>
  );
}

function describeStage(hasSentCode: boolean, isCodeExpired: boolean): string {
  if (isCodeExpired) {
    return 'Kodun süresi doldu, yeni kod isteyin.';
  }
  return hasSentCode ? 'Kod gönderildi.' : '';
}

type SendState = Pick<
  ReturnType<typeof usePhoneVerificationFlow>,
  'isSending' | 'hasSentCode' | 'isCodeExpired' | 'resendSecondsLeft'
>;

function sendButtonLabel({ isSending, hasSentCode, isCodeExpired, resendSecondsLeft }: SendState) {
  if (isSending) {
    return 'Gönderiliyor...';
  }
  const label = !hasSentCode ? 'Kod gönder' : isCodeExpired ? 'Yeni kod iste' : 'Tekrar gönder';
  return resendSecondsLeft > 0 ? `${label} (${resendSecondsLeft} sn)` : label;
}

function PanelNotice({
  notice,
  onNavigate,
}: {
  notice: PhoneVerificationNotice;
  onNavigate: () => void;
}) {
  return (
    <div
      role="alert"
      className="rounded-md border-l-4 border-danger bg-danger-soft px-4 py-3 text-sm font-medium"
    >
      <p className="text-danger">{notice.message}</p>
      {notice.profileLink && (
        <Link
          to={PROFILE_PATH}
          onClick={onNavigate}
          className="mt-1 inline-block font-semibold text-brand-700 underline-offset-2 hover:underline"
        >
          {notice.profileLink}
        </Link>
      )}
    </div>
  );
}
