import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type Lang = 'zh-CN' | 'en-US'

interface LangStore {
  lang: Lang
  toggleLang: () => void
  setLang: (l: Lang) => void
}

export const useLangStore = create<LangStore>()(
  persist(
    (set) => ({
      lang: (localStorage.getItem('px-lang') as Lang) || 'zh-CN',
      toggleLang: () => set((s) => ({ lang: s.lang === 'zh-CN' ? 'en-US' : 'zh-CN' })),
      setLang: (lang) => set({ lang }),
    }),
    { name: 'px-lang', partialize: (s) => ({ lang: s.lang }) }
  )
)
