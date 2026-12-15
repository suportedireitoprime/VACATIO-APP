import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface LeituraStore {
  bionicReading: boolean;
  setBionicReading: (val: boolean) => void;
  focusMode: boolean;
  setFocusMode: (val: boolean) => void;
  isPaintMode: boolean;
  paintColor: string;
  togglePaintMode: () => void;
  setPaintColor: (color: string) => void;
  fontSizeScale: number;
  setFontSizeScale: (val: number) => void;
}

export const useLeituraStore = create<LeituraStore>()(
  persist(
    (set) => ({
      bionicReading: false,
      setBionicReading: (val) => set({ bionicReading: val }),
      focusMode: false,
      setFocusMode: (val) => set({ focusMode: val }),
      isPaintMode: false,
      paintColor: 'rgba(250, 204, 21, 0.42)',
      togglePaintMode: () => set((state) => ({ isPaintMode: !state.isPaintMode })),
      setPaintColor: (color) => set({ paintColor: color }),
      fontSizeScale: 1,
      setFontSizeScale: (val) => set({ fontSizeScale: val }),
    }),
    {
      name: 'leitura-preferences',
      // Modo compactado vale so dentro da lei aberta. Nunca persiste:
      // recarregar, voltar ao inicio ou abrir outra lei comeca normal.
      partialize: (state) => ({
        bionicReading: state.bionicReading,
        isPaintMode: state.isPaintMode,
        paintColor: state.paintColor,
        fontSizeScale: state.fontSizeScale,
      }),
    }
  )
);
