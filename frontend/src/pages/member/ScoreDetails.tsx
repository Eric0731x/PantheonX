import { useEffect, useState } from 'react'
import { Skeleton, Tabs } from 'antd'
import { useTranslation } from 'react-i18next'
import { membersApi } from '@/api/members'
import EmptyState from '@/components/global/EmptyState'
import type { ScoreDetail } from '@/types'
import { fmtDateTime, fmtNumber } from '@/utils/format'
import { useLangStore } from '@/stores/langStore'

export default function ScoreDetails() {
  const { t } = useTranslation()
  const { lang } = useLangStore()
  const [details, setDetails] = useState<ScoreDetail[]>([])
  const [loading, setLoading] = useState(true)
  const [type, setType] = useState('growth')

  useEffect(() => {
    membersApi.scoreDetails({ change_type: type, pageSize: 50 }).then(res => {
      setDetails(res.data.data?.list || [])
    }).finally(() => setLoading(false))
  }, [type])

  const List = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
      {details.map(d => (
        <div key={d.detail_id} style={{ display: 'flex', justifyContent: 'space-between', padding: '14px 0', borderBottom: '1px solid var(--color-deep-graphite)', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: 14, marginBottom: 2 }}>{d.remark || d.source_type}</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.1em', color: 'var(--color-faded-steel)' }}>{fmtDateTime(d.create_time, lang)}</div>
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, fontSize: 16, color: d.change_value > 0 ? '#0ae448' : '#ff8709' }}>
            {d.change_value > 0 ? '+' : ''}{fmtNumber(d.change_value, lang)}
          </div>
        </div>
      ))}
    </div>
  )

  return (
    <div className="page-wrap">
      <div className="page-eyebrow">// My growth</div>
      <h1 className="page-title">成长值 <em>明细</em></h1>
      <div style={{ marginTop: 40 }}>
        <Tabs activeKey={type} onChange={t => { setType(t); setLoading(true) }}
          items={[
            { key: 'growth', label: t('member.growth'), children: loading ? <Skeleton active /> : details.length === 0 ? <EmptyState title={t('common.empty')} /> : <List /> },
            { key: 'points', label: t('member.points'), children: loading ? <Skeleton active /> : details.length === 0 ? <EmptyState title={t('common.empty')} /> : <List /> },
          ]}
        />
      </div>
    </div>
  )
}
