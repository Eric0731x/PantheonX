import { useEffect, useState } from 'react'
import { Skeleton, Tag } from 'antd'
import { useTranslation } from 'react-i18next'
import { recordsApi } from '@/api/records'
import EmptyState from '@/components/global/EmptyState'
import type { ActivityRecord } from '@/types'
import { fmtDateTime } from '@/utils/format'
import { useLangStore } from '@/stores/langStore'
import { useNavigate } from 'react-router-dom'

const STATUS_COLORS = { pending: '#00bae2', approved: '#0ae448', rejected: '#ff8709' }

export default function Records() {
  const { t } = useTranslation()
  const { lang } = useLangStore()
  const navigate = useNavigate()
  const [records, setRecords] = useState<ActivityRecord[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    recordsApi.mine({ pageSize: 50 }).then(res => {
      setRecords(res.data.data?.list || [])
    }).finally(() => setLoading(false))
  }, [])

  return (
    <div className="page-wrap">
      <div className="page-eyebrow">// My participation</div>
      <h1 className="page-title">参与 <em>记录</em></h1>
      <div style={{ marginTop: 40 }}>
        {loading ? <Skeleton active paragraph={{ rows: 6 }} /> :
         records.length === 0 ? (
           <EmptyState title={t('common.empty')} action={{ label: t('nav.activities'), onClick: () => navigate('/activities') }} />
         ) : (
           <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
             {records.map(r => (
               <div key={r.record_id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
                 <div>
                   <div style={{ fontWeight: 600, marginBottom: 4 }}>{r.activity?.title || r.activity_id}</div>
                   {r.submit_content && <div style={{ fontSize: 13, color: 'var(--color-faded-steel)', maxWidth: '60ch' }}>{r.submit_content}</div>}
                   {r.audit_remark && <div style={{ fontSize: 12, color: '#ff8709', marginTop: 4 }}>· {r.audit_remark}</div>}
                   <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.1em', color: 'var(--color-faded-steel)', marginTop: 8 }}>
                     {fmtDateTime(r.submit_time, lang)}
                   </div>
                 </div>
                 <Tag style={{ borderRadius: 100, border: 'none', fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.12em', background: STATUS_COLORS[r.audit_status] + '22', color: STATUS_COLORS[r.audit_status] }}>
                   {t(`record.auditStatus.${r.audit_status}`)}
                 </Tag>
               </div>
             ))}
           </div>
         )}
      </div>
    </div>
  )
}
