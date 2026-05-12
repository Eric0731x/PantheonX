import { useEffect, useState } from 'react'
import { Skeleton, Tag } from 'antd'
import { useTranslation } from 'react-i18next'
import { ordersApi } from '@/api/orders'
import EmptyState from '@/components/global/EmptyState'
import type { ExchangeOrder } from '@/types'
import { fmtDateTime } from '@/utils/format'
import { useLangStore } from '@/stores/langStore'
import { useNavigate } from 'react-router-dom'
import { toast } from '@/utils/toast'
import { maskCode } from '@/utils/format'

const STATUS_COLORS: Record<string, string> = { pending: '#ff8709', shipped: '#00bae2', delivered: '#0ae448' }

export default function Orders() {
  const { t } = useTranslation()
  const { lang } = useLangStore()
  const navigate = useNavigate()
  const [orders, setOrders] = useState<ExchangeOrder[]>([])
  const [loading, setLoading] = useState(true)
  const [revealed, setRevealed] = useState<Set<string>>(new Set())

  useEffect(() => {
    ordersApi.myOrders({ pageSize: 50 }).then(r => setOrders(r.data.data?.list || [])).finally(() => setLoading(false))
  }, [])

  return (
    <div className="page-wrap">
      <div className="page-eyebrow">// My orders</div>
      <h1 className="page-title">我的 <em>订单</em></h1>
      <div style={{ marginTop: 40 }}>
        {loading ? <Skeleton active paragraph={{ rows: 6 }} /> :
         orders.length === 0 ? (
           <EmptyState title={t('common.empty')} action={{ label: t('nav.benefits'), onClick: () => navigate('/benefits') }} />
         ) : (
           <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
             {orders.map(o => (
               <div key={o.order_id} className="card">
                 <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
                   <div>
                     <div style={{ fontWeight: 600, marginBottom: 4 }}>{o.benefit?.benefit_name || o.benefit_id}</div>
                     <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.1em', color: 'var(--color-faded-steel)' }}>
                       {t(`order.source.${o.source}`)} · {fmtDateTime(o.create_time, lang)}
                     </div>
                   </div>
                   <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                     <Tag style={{ borderRadius: 100, border: 'none', fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.12em', background: (o.benefit_type === 'virtual' ? '#9d95ff' : '#ff8709') + '22', color: o.benefit_type === 'virtual' ? '#9d95ff' : '#ff8709' }}>
                       {t(`benefit.type.${o.benefit_type}`)}
                     </Tag>
                     {o.order_status && (
                       <Tag style={{ borderRadius: 100, border: 'none', fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.12em', background: (STATUS_COLORS[o.order_status] || '#7c7c6f') + '22', color: STATUS_COLORS[o.order_status] || '#7c7c6f' }}>
                         {t(`order.status.${o.order_status}`)}
                       </Tag>
                     )}
                   </div>
                 </div>
                 {o.redeem_code && (
                   <div style={{ marginTop: 12, display: 'flex', gap: 8, alignItems: 'center' }}>
                     <span style={{ fontFamily: 'var(--font-mono)', fontSize: 14, letterSpacing: '0.2em', color: 'var(--color-shocking-green)' }}>
                       {revealed.has(o.order_id) ? o.redeem_code : maskCode(o.redeem_code)}
                     </span>
                     <button className="btn btn-ghost" style={{ padding: '4px 12px', fontSize: 11 }} onClick={() => setRevealed(s => new Set([...s, o.order_id]))}>
                       {revealed.has(o.order_id) ? '···' : 'Show'}
                     </button>
                     <button className="btn btn-ghost" style={{ padding: '4px 12px', fontSize: 11 }} onClick={() => { navigator.clipboard.writeText(o.redeem_code!); toast.success(t('common.copySuccess')) }}>
                       {t('benefit.copyCode')}
                     </button>
                   </div>
                 )}
                 {o.tracking_no && (
                   <div style={{ marginTop: 8, fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--color-faded-steel)' }}>
                     {t('order.trackingNo')}: {o.tracking_no}
                   </div>
                 )}
               </div>
             ))}
           </div>
         )}
      </div>
    </div>
  )
}
