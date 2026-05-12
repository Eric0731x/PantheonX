import { useThemeStore } from '@/stores/themeStore'
import styles from './Controls.module.css'

export default function ThemeToggle() {
  const { theme, toggleTheme } = useThemeStore()
  return (
    <button className={styles.control} onClick={toggleTheme} title="Toggle theme">
      {theme === 'dark' ? '☀️' : '🌙'}
    </button>
  )
}
