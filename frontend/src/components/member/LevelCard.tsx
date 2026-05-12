import { Progress } from 'antd'
import { useTranslation } from 'react-i18next'
import { fmtNumber } from '@/utils/format'
import { useLangStore } from '@/stores/langStore'
import type { Level } from '@/types'
import styles from './LevelCard.module.css'

const LEVEL_COLORS: Record<Level, string> = {
  L1: '#7c7c6f', L2: '#00bae2', L3: '#0ae448', L4: '#ff8709', L5: '#fec5fb',
}

interface Props {
  level: Level
  nickname: string
  growthValue: number
  nextThreshold: number
  points: number
}

export default function LevelCard({ level, nickname, growthValue, nextThreshold, points }: Props) {
  const { t } = useTranslation()
  const { lang } = useLangStore()
  const isMax = level === 'L5'
  const pct = isMax ? 100 : Math.min(100, Math.round((growthValue / nextThreshold) * 100))

  return (
    <div className={styles.card}>
      <div className={styles.top}>
        <div className={styles.badge} style={{ borderColor: LEVEL_COLORS[level] }}>
          <span className={styles.levelCode} style={{ color: LEVEL_COLORS[level] }}>{level}</span>
          <span className={styles.levelName}>{t(`level.${level}.name`)}</span>
        </div>
        <div className={styles.nickname}>{nickname}</div>
      </div>
      <div className={styles.stats}>
        <div className={styles.stat}>
          <div className={styles.statVal}>{fmtNumber(growthValue, lang)}</div>
          <div className={styles.statLbl}>{t('member.growth')}</div>
        </div>
        <div className={styles.divider} />
        <div className={styles.stat}>
          <div className={styles.statVal} style={{ color: '#fec5fb' }}>{fmtNumber(points, lang)}</div>
          <div className={styles.statLbl}>{t('member.points')}</div>
        </div>
      </div>
      <div className={styles.progress}>
        <Progress
          percent={pct}
          showInfo={false}
          strokeColor={LEVEL_COLORS[level]}
          trailColor="rgba(255,252,225,0.1)"
          strokeWidth={3}
        />
        <div className={styles.progressLabel}>
          {isMax
            ? <span style={{ color: LEVEL_COLORS[level] }}>Max level</span>
            : <span>{fmtNumber(growthValue, lang)} / {fmtNumber(nextThreshold, lang)}</span>
          }
        </div>
      </div>
    </div>
  )
}
