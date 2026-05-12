import { useEffect, useState } from 'react'
import { Skeleton, Tabs } from 'antd'
import { useTranslation } from 'react-i18next'
import { benefitsApi } from '@/api/benefits'
import { ordersApi } from '@/api/orders'
import { useAuthStore } from '@/stores/authStore'
import BenefitCard from '@/components/member/BenefitCard'
import EmptyState from '@/components/global/EmptyState'
import type { Benefit } from '@/types'
import { useNavigate } from 'react-router-dom'

export default function Benefits() {
  const { t } = useTranslation()
  const { user } = useAuthStore()
  const navigate = useNavigate()
  const [exchange, setExchange] = useState<Benefit[]>([])
  const [level, setLevel] = useState<Benefit[]>([])
  const [redeemCounts, setRedeemCounts] = useState<Record<string, number>>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      benefitsApi.listExchange({ pageSize: 50 }),
      benefitsApi.listLevel({ pageSize: 50 }),
      ordersApi.myOrders({ pageSize: 200 }),
    ]).then(([ex, lv, orders]) => {
      setExchange(ex.data.data?.list || [])
      setLevel(lv.data.data?.list || [])
      const counts: Record<string, number> = {}
      ;(orders.data.data?.list || []).forEach((o: any) => {
        if (o.source === 'points_exchange') counts[o.benefit_id] = (counts[o.benefit_id] || 0) + 1
      })
      setRedeemCounts(counts)
    }).finally(() => setLoading(false))
  }, [])

  const Grid = ({ items }: { items: Benefit[] }) => (
    items.length === 0
      ? <EmptyState title={t('common.empty')} />
      : <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20, marginTop: 24 }}>
          {items.map(b => (
            <BenefitCard
              key={b.benefit_id}
              benefit={b}
              memberPoints={user?.points || 0}
              redeemCount={redeemCounts[b.benefit_id] || 0}
              onRedeem={() => navigate(`/benefits/${b.benefit_id}/redeem`)}
            />
          ))}
        </div>
  )

  return (
    <div className="page-wrap">
      <div className="page-eyebrow">// III · Benefits</div>
      <h1 className="page-title">福利 <em>商城</em></h1>
      <div style={{ marginTop: 40 }}>
        {loading ? <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>{[1,2,3,4].map(i => <Skeleton key={i} active paragraph={{ rows: 4 }} />)}</div> : (
          <Tabs defaultActiveKey="exchange" items={[
            { key: 'exchange', label: t('benefit.pool.exchange'), children: <Grid items={exchange} /> },
            { key: 'level', label: t('benefit.pool.level'), children: <Grid items={level} /> },
          ]} />
        )}
      </div>
    </div>
  )
}
