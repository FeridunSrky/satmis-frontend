import { create } from 'zustand';

interface PhoneVerificationState {
  isOpen: boolean;
  open: () => void;
  close: () => void;
}

/** One dialog for the whole app: banners, the profile and refused saves or uploads all open it. */
export const usePhoneVerificationStore = create<PhoneVerificationState>()((set) => ({
  isOpen: false,
  open: () => set({ isOpen: true }),
  close: () => set({ isOpen: false }),
}));
