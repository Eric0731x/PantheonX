import { useEffect, useState } from 'react'
import { Skeleton, Table, Tag, Modal, Input } from 'antd'
import { useTranslation } from 'react-i18next'
import { ordersApi } from '@/api/orders'
import type { ExchangeOrder } from '@/types'
import { fmtDateTime } from '@/utils/format'
import { useLangStore } from '@/stores/langStore'
import { toast } from '@/utils/toast'

const STATUS_COLORS: Record<string, string> = { pending: '#ff8709', shipped: '#00bae2', delivered: '#0ae448' }

export default function OperatorOrders() {
  const { t } = useTranslation()
  const { lang } = useLangStore()
  const [orders, setOrders] = useState<ExchangeOrder[]>([])
  const [loading, setLoading] = useState(true)
  const [shipping, setShipping] = useState<ExchangeOrder | null>(null)
  const [trackingNo, setTrackingNo] = useState('')

  const load = () => {
    setLoading(true)
    ordersApi.listAll({ pageSize: 100 }).then(r => setOrders(r.data.data?.list || [])).finally(() => setLoading(false))
  }
  useEffect(load, [])

  const doShip = async () => {
    if (!shipping || !trackingNo.trim()) return
    try {
      await ordersApi.ship(shipping.order_id, { tracking_no: trackingNo })
      toast.success('Shipped ✓')
      setShipping(null)
      load()
    } catch (e: any) {
      toast.error(e.response?.data?.message || t('error.G004'))
    }
  }

  const doDeliver = async (orderId: string) => {
    try {
      await ordersApi.deliver(orderId)
      toast.success('Delivered ✓')
      load()
    } catch (e: any) {
      toast.error(e.response?.data?.message || t('error.G004'))
    }
  }

  const columns = [
    { title: 'Member', dataIndex: 'member', key: 'member', render: (m: any) => m?.nickname || '—' },
    { title: 'Benefit', dataIndex: 'benefit', key: 'benefit', render: (b: any) => b?.benefit_name || '—' },
    { title: 'Type', dataIndex: 'benefit_type', key: 'type', render: (v: string) => <Tag style={{ borderRadius: 100, border: 'none', fontFamily: 'var(--font-mono)', fontSize: 10 }}>{v}</Tag> },
    { title: 'Status', key: 'status', render: (_: any, row: ExchangeOrder) => row.order_status ? (
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: STATUS_COLORS[row.order_status] }}>{t(`order.status.${row.order_status}`)}</span>
    ) : <span style={{ color: 'var(--color-faded-steel)', fontFamily: 'var(--font-mono)', fontSize: 10 }}>virtual</span> },
    { title: 'Date', dataIndex: 'create_time', key: 'date', render: (v: string) => <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--color-faded-steel)' }}>{fmtDateTime(v, lang)}</span> },
    { title: '', key: 'actions', render: (_: any, row: ExchangeOrder) => (
      <div style={{ display: 'flex', gap: 8 }}>
        {row.order_status === 'pending' && (
          <button className="btn btn-ghost" style={{ padding: '4px 12px', fontSize: 12 }} onClick={() => { setShipping(row); setTrackingNo('') }}>Ship</button>
        )}
        {row.order_status === 'shipped' && (
          <button className="btn btn-ghost" style={{ padding: '4px 12px', fontSize: 12 }} onClick={() => doDeliver(row.order_id)}>Mark delivered</button>
        )}
      </div>
    )},
  ]

  return (
    <div className="page-wrap">
      <div className="page-eyebrow">// Operator · Orders</div>
      <h1 className="page-title">订单 <em>管理</em></h1>
      <div style={{ marginTop: 40 }}>
        {loading ? <Skeleton active paragraph={{ rows: 6 }} /> : (
          <Table dataSource={orders} columns={columns} rowKey="order_id" pagination={{ pageSize: 20 }} />
        )}
      </div>
      <Modal title="Ship order" open={!!shipping} onOk={doShip} onCancel={() => setShipping(null)} okText="Confirm ship">
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontWeight: 600, marginBottom: 4 }}>{shipping?.benefit?.benefit_name}</div>
          <div style={{ fontSize: 13, color: 'var(--color-faded-steel)' }}>Member: {shipping?.member?.nickname}</div>
        </div>
        <Input placeholder="Tracking number" value={trackingNo} onChange={e => setTrackingNo(e.target.value)} />
      </Modal>
    </div>
  )
}
