import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/shared/components/Button';
import { ConfirmDialog } from '@/shared/components/ConfirmDialog';
import { useAdminActionErrorHandler } from '../adminErrors';
import { UNHIDE_SALE_CONFIRM } from '../confirmations';
import { useUnhideSoldVehicle } from '../hooks/useAdminListings';

interface UnhideSaleActionProps {
  listingId: number;
}

/** Undoes a mistaken hide; until then the owner can neither relist nor delete the listing. */
export function UnhideSaleAction({ listingId }: UnhideSaleActionProps) {
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const unhideSale = useUnhideSoldVehicle();
  const handleError = useAdminActionErrorHandler();

  const unhide = async () => {
    try {
      await unhideSale.mutateAsync(listingId);
      toast.success('Satış satılmış araçlar sayfasında yeniden görünüyor');
    } catch (error) {
      handleError(error);
    } finally {
      setIsConfirmOpen(false);
    }
  };

  return (
    <>
      <Button
        variant="secondary"
        disabled={unhideSale.isPending}
        onClick={() => setIsConfirmOpen(true)}
      >
        Gizlemeyi kaldır
      </Button>
      <ConfirmDialog
        isOpen={isConfirmOpen}
        {...UNHIDE_SALE_CONFIRM}
        isConfirming={unhideSale.isPending}
        onConfirm={() => void unhide()}
        onCancel={() => setIsConfirmOpen(false)}
      />
    </>
  );
}
