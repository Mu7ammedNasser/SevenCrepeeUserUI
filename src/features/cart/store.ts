import { create } from "zustand";

interface UIState {
  isCartOpen: boolean;
  isProductModalOpen: boolean;
  activeProductId: number | null;
  openCart: () => void;
  closeCart: () => void;
  openProduct: (id: number) => void;
  closeProduct: () => void;
}

export const useUI = create<UIState>((set) => ({
  isCartOpen: false,
  isProductModalOpen: false,
  activeProductId: null,
  openCart: () => set({ isCartOpen: true }),
  closeCart: () => set({ isCartOpen: false }),
  openProduct: (id) => set({ isProductModalOpen: true, activeProductId: id }),
  closeProduct: () => set({ isProductModalOpen: false, activeProductId: null }),
}));
