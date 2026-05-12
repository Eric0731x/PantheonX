import { useEffect, useState } from 'react'
import { Skeleton } from 'antd'
import { useTranslation } from 'react-i18next'
import { configApi } from '@/api/config'
import { recordsApi } from '@/api/records'
import type { Stats } from '@/types'
import { fmtNumber } from '@/utils/format'
import { useLangStore } from '@/stores/langStore'
import { useNavigate } from 'react-router-dom'

const STAT_CARDS = [
  { key: 'totalMembers', label: 'Total members', color: '#0ae448' },
  { key: 'activeMembers', label: 'Active members', color: '#00bae2' },
  { key: 'pendingRecords', label: 'Pending review', color: '#ff8709', link: '/operator/records' },
  { key: 'totalOrders', label: 'Total orders', color: '#fec5fb' },
]

export default function OperatorDashboard() {
  const { t } = useTranslation()
  const { lang } = useLangStore()
  const navigate = useNavigate()
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    configApi.stats().then(r => setStats(r.data.data)).finally(() => setLoading(false))
  }, [])

  return (
    <div className="page-wrap">
      <div className="page-eyebrow">// Operator panel</div>
      <h1 className="page-title">运营 <em>看板</em></h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 20, marginTop: 48 }}>
        {loading ? [1,2,3,4].map(i => <Skeleton key={i} active paragraph={{ rows: 2 }} />) :
          STAT_CARDS.map(({ key, label, color, link }) => (
            <div
              key={key}
              className="card"
              style={{ cursor: link ? 'pointer' : 'default' }}
              onClick={() => link && navigate(link)}
            >
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--color-faded-steel)', marginBottom: 12 }}>{label}</div>
              <div style={{ fontSize: 48, fontWeight: 600, letterSpacing: '-0.96px', color }}>{fmtNumber((stats as any)?.[key] || 0, lang)}</div>
              {link && <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--color-faded-steel)', marginTop: 8 }}>Click to review →</div>}
            </div>
          ))
        }
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12, marginTop: 40 }}>
        {[
          { label: '活动管理', href: '/operator/activities' },
          { label: '产出审核', href: '/operator/records' },
          { label: '福利管理', href: '/operator/benefits' },
          { label: '订单管理', href: '/operator/orders' },
          { label: '会员查询', href: '/operator/members' },
        ].map(({ label, href }) => (
          <button key={href} className="btn btn-ghost" style={{ width: '100%', justifyContent: 'center' }} onClick={() => navigate(href)}>
            {label} →
          </button>
        ))}
      </div>
    </div>
  )
}
