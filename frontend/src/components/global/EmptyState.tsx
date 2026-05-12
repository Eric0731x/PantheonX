import { useTranslation } from 'react-i18next'
import styles from './EmptyState.module.css'

interface Props {
  icon?: React.ReactNode
  title: string
  description?: string
  action?: { label: string; onClick: () => void }
}

export default function EmptyState({ icon, title, description, action }: Props) {
  const { t } = useTranslation()
  return (
    <div className={styles.wrap}>
      <div className={styles.icon}>{icon || '◎'}</div>
      <div className={styles.title}>{title}</div>
      {description && <div className={styles.desc}>{description}</div>}
      {action && (
        <button className="btn btn-ember" onClick={action.onClick}>{action.label} <span className="arrow">→</span></button>
      )}
    </div>
  )
}
