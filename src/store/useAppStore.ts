import {create} from 'zustand';

type AppStore = {
  isDarkMode: boolean;
  currency: string;
  toggleDarkMode: () => void;
  setCurrency: (currency: string) => void;
};

export const useAppStore = create<AppStore>(set => ({
  isDarkMode: false,
  currency: 'NPR',
  toggleDarkMode: () => set(state => ({isDarkMode: !state.isDarkMode})),
  setCurrency: currency => set({currency}),
}));
