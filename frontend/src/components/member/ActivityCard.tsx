import { Tag } from 'antd'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { Activity } from '@/types'
import { fmtDate } from '@/utils/format'
import { useLangStore } from '@/stores/langStore'
import styles from './ActivityCard.module.css'

const TYPE_COLORS: Record<string, string> = {
  checkin: '#0ae448', cobuilding: '#00bae2', sharing: '#ff8709', submission: '#fec5fb', qa: '#9d95ff',
}

interface Props {
  activity: Activity
  memberStatus?: 'not_joined' | 'joined' | 'submitted' | 'ended'
  onJoin?: () => void
  onSubmit?: () => void
}

export default function ActivityCard({ activity, memberStatus, onJoin, onSubmit }: Props) {
  const { t } = useTranslation()
  const { lang } = useLangStore()
  const ended = activity.activity_status === 'ended' || memberStatus === 'ended'

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <Tag color={TYPE_COLORS[activity.activity_type] || '#7c7c6f'} style={{ borderRadius: 100, border: 'none', color: '#0e100f', fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.12em' }}>
          {t(`activity.type.${activity.activity_type}`)}
        </Tag>
        <Tag color={activity.settle_mode === 'auto' ? '#0ae448' : '#00bae2'} style={{ borderRadius: 100, border: 'none', color: '#0e100f', fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.12em' }}>
          {t(`activity.settle.${activity.settle_mode}`)}
        </Tag>
      </div>
      <Link to={`/activities/${activity.activity_id}`} className={styles.title}>{activity.title}</Link>
      {activity.description && <p className={styles.desc}>{activity.description}</p>}
      <div className={styles.rewards}>
        <span>+{activity.growth_reward} {t('member.growth')}</span>
        <span>+{activity.points_reward} {t('member.points')}</span>
      </div>
      <div className={styles.footer}>
        <span className={styles.date}>{fmtDate(activity.end_time, lang)}</span>
        {!ended && memberStatus === 'not_joined' && onJoin && (
          <button className="btn btn-ember" style={{ padding: '10px 20px', fontSize: 13 }} onClick={onJoin}>
            {t('activity.join')} →
          </button>
        )}
        {!ended && (memberStatus === 'joined') && onSubmit && (
          <button className="btn btn-primary" style={{ padding: '10px 20px', fontSize: 13 }} onClick={onSubmit}>
            {t('activity.submit')} →
          </button>
        )}
        {(ended || memberStatus === 'submitted') && (
          <span className={styles.badge} style={{ color: ended ? '#7c7c6f' : '#0ae448' }}>
            {ended ? t('activity.ended') : t('activity.approved')}
          </span>
        )}
      </div>
    </div>
  )
}
