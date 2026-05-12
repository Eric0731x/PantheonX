import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Skeleton } from 'antd'
import { useTranslation } from 'react-i18next'
import { benefitsApi } from '@/api/benefits'
import { ordersApi } from '@/api/orders'
import { useAuthStore } from '@/stores/authStore'
import type { Benefit } from '@/types'
import { fmtNumber } from '@/utils/format'
import { useLangStore } from '@/stores/langStore'

export default function BenefitDetail() {
  const { id } = useParams<{ id: string }>()
  const { t } = useTranslation()
  const { lang } = useLangStore()
  const { user } = useAuthStore()
  const navigate = useNavigate()
  const [benefit, setBenefit] = useState<Benefit | null>(null)
  const [redeemCount, setRedeemCount] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) return
    Promise.all([
      benefitsApi.get(id),
      ordersApi.myOrders({ pageSize: 200 }),
    ]).then(([b, orders]) => {
      setBenefit(b.data.data)
      const count = (orders.data.data?.list || []).filter((o: any) => o.benefit_id === id && o.source === 'points_exchange').length
      setRedeemCount(count)
    }).catch(() => navigate('/404')).finally(() => setLoading(false))
  }, [id])

  if (loading) return <div className="page-wrap"><Skeleton active paragraph={{ rows: 8 }} /></div>
  if (!benefit) return null

  const cost = benefit.points_cost ?? 0
  const noStock = benefit.stock <= 0
  const limitReached = benefit.per_limit != null && redeemCount >= benefit.per_limit
  const insufficient = (user?.points || 0) < cost
  const canRedeem = !noStock && !limitReached && !insufficient && benefit.benefit_status === 'on'

  return (
    <div className="page-wrap" style={{ maxWidth: 800 }}>
      <button className="btn btn-ghost" onClick={() => navigate('/benefits')} style={{ marginBottom: 32 }}>← {t('common.back')}</button>
      <div className="page-eyebrow">// Benefit</div>
      <h1 className="page-title" style={{ fontSize: 'clamp(28px, 4vw, 48px)' }}>{benefit.benefit_name}</h1>
      {benefit.image_url && <img src={benefit.image_url} alt={benefit.benefit_name} style={{ maxHeight: 300, borderRadius: 12, marginTop: 24, objectFit: 'cover' }} />}
      {benefit.description && <p style={{ marginTop: 24, fontSize: 16, lineHeight: 1.6, color: 'var(--color-faded-steel)' }}>{benefit.description}</p>}
      <div className="card" style={{ marginTop: 32, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24 }}>
        <div><div className="page-eyebrow" style={{ marginBottom: 6 }}>Type</div><div style={{ fontSize: 16, fontWeight: 600 }}>{t(`benefit.type.${benefit.benefit_type}`)}</div></div>
        <div><div className="page-eyebrow" style={{ marginBottom: 6 }}>Cost</div><div style={{ fontSize: 20, fontWeight: 600, color: '#fec5fb' }}>{fmtNumber(cost, lang)} pts</div></div>
        <div><div className="page-eyebrow" style={{ marginBottom: 6 }}>Stock</div><div style={{ fontSize: 20, fontWeight: 600 }}>{benefit.stock}</div></div>
      </div>
      <div style={{ marginTop: 32 }}>
        {canRedeem ? (
          <button className="btn btn-ember" onClick={() => navigate(`/benefits/${id}/redeem`)} style={{ padding: '16px 32px' }}>
            {t('benefit.cta.redeem')} <span className="arrow">→</span>
          </button>
        ) : (
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#7c7c6f', padding: '16px 0' }}>
            {noStock ? t('benefit.cta.outOfStock') : limitReached ? t('benefit.cta.limitReached') : t('benefit.cta.insufficient')}
          </div>
        )}
      </div>
    </div>
  )
}
