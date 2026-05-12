import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import type { Benefit } from '@/types'
import { fmtNumber } from '@/utils/format'
import { useLangStore } from '@/stores/langStore'
import styles from './BenefitCard.module.css'

interface Props {
  benefit: Benefit
  memberPoints?: number
  redeemCount?: number
  onRedeem?: () => void
}

export default function BenefitCard({ benefit, memberPoints = 0, redeemCount = 0, onRedeem }: Props) {
  const { t } = useTranslation()
  const { lang } = useLangStore()
  const cost = benefit.points_cost ?? 0
  const noStock = benefit.stock <= 0
  const limitReached = benefit.per_limit != null && redeemCount >= benefit.per_limit
  const insufficient = memberPoints < cost
  const canRedeem = !noStock && !limitReached && !insufficient

  const ctaLabel = noStock
    ? t('benefit.cta.outOfStock')
    : limitReached
    ? t('benefit.cta.limitReached')
    : insufficient
    ? t('benefit.cta.insufficient')
    : t('benefit.cta.redeem')

  return (
    <div className={styles.card}>
      {benefit.image_url && <div className={styles.img}><img src={benefit.image_url} alt={benefit.benefit_name} /></div>}
      <div className={styles.body}>
        <div className={styles.tags}>
          <span className="tag" style={{ color: benefit.benefit_type === 'virtual' ? '#9d95ff' : '#ff8709', borderColor: 'currentColor', fontSize: 10 }}>
            {t(`benefit.type.${benefit.benefit_type}`)}
          </span>
          {noStock && <span className="tag" style={{ color: '#7c7c6f', borderColor: 'currentColor', fontSize: 10 }}>{t('benefit.cta.outOfStock')}</span>}
        </div>
        <Link to={`/benefits/${benefit.benefit_id}`} className={styles.name}>{benefit.benefit_name}</Link>
        <div className={styles.meta}>
          {cost > 0 && <span className={styles.cost}>{fmtNumber(cost, lang)} {t('member.points')}</span>}
          <span className={styles.stock}>{t('benefit.stock', { count: benefit.stock })}</span>
        </div>
      </div>
      <div className={styles.cta}>
        {canRedeem && onRedeem ? (
          <button className="btn btn-ember" style={{ padding: '10px 20px', fontSize: 13, width: '100%', justifyContent: 'center' }} onClick={onRedeem}>
            {ctaLabel} →
          </button>
        ) : (
          <div className={styles.disabledCta} style={{ color: noStock || limitReached ? '#7c7c6f' : '#fec5fb' }}>
            {ctaLabel}
            {insufficient && !noStock && !limitReached && (
              <Link to="/activities" style={{ marginLeft: 8, color: '#0ae448', fontSize: 12 }}>赚取更多 →</Link>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
