import { useTranslation } from 'react-i18next'
import { useLangStore } from '@/stores/langStore'
import styles from './Controls.module.css'

export default function LangSwitch() {
  const { i18n } = useTranslation()
  const { lang, toggleLang } = useLangStore()

  const toggle = () => {
    toggleLang()
    const next = lang === 'zh-CN' ? 'en-US' : 'zh-CN'
    i18n.changeLanguage(next)
    localStorage.setItem('px-lang', next)
  }

  return (
    <button className={styles.control} onClick={toggle} title="Switch language">
      <span className={lang === 'zh-CN' ? styles.active : ''}>中</span>
      <span className={styles.sep}>|</span>
      <span className={lang === 'en-US' ? styles.active : ''}>EN</span>
    </button>
  )
}
