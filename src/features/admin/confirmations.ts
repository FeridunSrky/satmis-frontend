import type { ConfirmCopy } from '@/shared/components/ConfirmDialog';

export const APPROVE_CONFIRM: ConfirmCopy = {
  title: 'İlan onaylansın mı?',
  description: 'İlan hemen yayına girecek.',
  confirmLabel: 'Onayla',
  tone: 'primary',
};

export const UNBLOCK_CONFIRM: ConfirmCopy = {
  title: 'Engel kaldırılsın mı?',
  description: 'Kullanıcı tekrar giriş yapabilecek ve ilanları yeniden görünecek.',
  confirmLabel: 'Engeli kaldır',
  tone: 'primary',
};

export function catalogAddConfirm(name: string): ConfirmCopy {
  return {
    title: `${name} eklensin mi?`,
    description: 'Eklenen kayıt silinemez ve adı değiştirilemez.',
    confirmLabel: 'Ekle',
    tone: 'primary',
  };
}

export const HIDE_SALE_CONFIRM: ConfirmCopy = {
  title: 'Satış gizlensin mi?',
  description: 'Bu satış satılmış araçlar sayfasından kaldırılacak. İlan satılmış olarak kalır.',
  confirmLabel: 'Satışı gizle',
  tone: 'danger',
};

export const UNHIDE_SALE_CONFIRM: ConfirmCopy = {
  title: 'Gizleme kaldırılsın mı?',
  description:
    'Satış aynı fiyat ve tarihle satılmış araçlar sayfasında yeniden görünecek. Sahibi ilanı tekrar yayına alabilecek.',
  confirmLabel: 'Gizlemeyi kaldır',
  tone: 'primary',
};

export const APPROVE_COMMENT_CONFIRM: ConfirmCopy = {
  title: 'Yorum onaylansın mı?',
  description: 'Yorum ilan sayfasında hemen herkese görünecek.',
  confirmLabel: 'Onayla',
  tone: 'primary',
};
