import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Form, Input, Skeleton } from 'antd'
import { useTranslation } from 'react-i18next'
import { ordersApi } from '@/api/orders'
import { benefitsApi } from '@/api/benefits'
import { useAuthStore } from '@/stores/authStore'
import { toast } from '@/utils/toast'
import type { Benefit } from '@/types'

export default function Redeem() {
  const { id } = useParams<{ id: string }>()
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { refreshUser } = useAuthStore()
  const [benefit, setBenefit] = useState<Benefit | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState<{ orderId?: string; redeemCode?: string } | null>(null)
  const [form] = Form.useForm()

  useEffect(() => {
    if (!id) return
    benefitsApi.get(id).then(r => setBenefit(r.data.data)).catch(() => navigate('/404')).finally(() => setLoading(false))
  }, [id])

  const doRedeem = async (shipping?: { shipping_name: string; shipping_phone: string; shipping_address: string }) => {
    setSubmitting(true)
    try {
      const res = await ordersApi.exchange({ benefit_id: id, ...shipping })
      const order = res.data.data
      await refreshUser()
      setResult({ orderId: order.order_id, redeemCode: order.redeem_code })
    } catch (e: any) {
      toast.error(t('error.B006') + ': ' + (e.response?.data?.message || ''))
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <div className="page-wrap"><Skeleton active paragraph={{ rows: 6 }} /></div>
  if (!benefit) return null

  if (result) {
    return (
      <div className="page-wrap" style={{ maxWidth: 560, textAlign: 'center' }}>
        <div style={{ fontSize: 64, marginBottom: 24 }}>✓</div>
        <h2 className="page-title" style={{ fontSize: 40 }}>兑换 <em>成功</em></h2>
        {result.redeemCode && (
          <div style={{ margin: '32px 0' }}>
            <div className="page-eyebrow" style={{ marginBottom: 12 }}>兑换码</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 24, letterSpacing: '0.2em', padding: '20px', border: '1px solid var(--color-shocking-green)', borderRadius: 12, color: 'var(--color-shocking-green)' }}>
              {result.redeemCode}
            </div>
            <button className="btn" style={{ marginTop: 12 }} onClick={() => { navigator.clipboard.writeText(result.redeemCode!); toast.success(t('common.copySuccess')) }}>
              {t('benefit.copyCode')}
            </button>
          </div>
        )}
        {!result.redeemCode && (
          <p style={{ color: 'var(--color-faded-steel)' }}>Order #{result.orderId}</p>
        )}
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 24 }}>
          <button className="btn btn-ember" onClick={() => navigate('/orders')}>{t('nav.myOrders')} →</button>
          <button className="btn btn-ghost" onClick={() => navigate('/benefits')}>{t('common.back')}</button>
        </div>
      </div>
    )
  }

  if (benefit.benefit_type === 'virtual') {
    return (
      <div className="page-wrap" style={{ maxWidth: 560 }}>
        <button className="btn btn-ghost" onClick={() => navigate(-1)} style={{ marginBottom: 32 }}>← {t('common.back')}</button>
        <div className="page-eyebrow">// Redeem virtual benefit</div>
        <h1 className="page-title" style={{ fontSize: 40 }}>{benefit.benefit_name}</h1>
        <p style={{ color: 'var(--color-faded-steel)', marginTop: 16 }}>This is a virtual benefit. Click redeem to get your code instantly.</p>
        <button className="btn btn-ember" style={{ marginTop: 32, padding: '16px 32px' }} disabled={submitting} onClick={() => doRedeem()}>
          {submitting ? '兑换中...' : t('benefit.cta.redeem')} <span className="arrow">→</span>
        </button>
      </div>
    )
  }

  return (
    <div className="page-wrap" style={{ maxWidth: 560 }}>
      <button className="btn btn-ghost" onClick={() => navigate(-1)} style={{ marginBottom: 32 }}>← {t('common.back')}</button>
      <div className="page-eyebrow">// Redeem physical benefit</div>
      <h1 className="page-title" style={{ fontSize: 40 }}>{benefit.benefit_name}</h1>
      <p style={{ color: 'var(--color-faded-steel)', marginTop: 16 }}>Please provide your shipping information.</p>
      <Form form={form} layout="vertical" style={{ marginTop: 32 }} onFinish={(v) => doRedeem(v)}>
        <Form.Item name="shipping_name" label="Name" rules={[{ required: true, message: t('error.B004') }]}>
          <Input placeholder="Full name" />
        </Form.Item>
        <Form.Item name="shipping_phone" label="Phone" rules={[{ required: true, message: t('error.B005') }, { pattern: /^1[3-9]\d{9}$/, message: t('error.B005') }]}>
          <Input placeholder="Mobile number" />
        </Form.Item>
        <Form.Item name="shipping_address" label="Address" rules={[{ required: true, message: t('error.B004') }]}>
          <Input.TextArea rows={3} placeholder="Full shipping address" />
        </Form.Item>
        <button type="submit" className="btn btn-ember" style={{ padding: '16px 32px' }} disabled={submitting}>
          {submitting ? '兑换中...' : t('benefit.cta.redeem')} <span className="arrow">→</span>
        </button>
      </Form>
    </div>
  )
}
