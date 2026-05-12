import { useEffect, useState } from 'react'
import { Skeleton, Drawer, Button, Input, Badge } from 'antd'
import { useTranslation } from 'react-i18next'
import { recordsApi } from '@/api/records'
import type { ActivityRecord } from '@/types'
import { fmtDateTime } from '@/utils/format'
import { useLangStore } from '@/stores/langStore'
import { toast } from '@/utils/toast'

export default function OperatorRecords() {
  const { t } = useTranslation()
  const { lang } = useLangStore()
  const [records, setRecords] = useState<ActivityRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<ActivityRecord | null>(null)
  const [remark, setRemark] = useState('')
  const [processing, setProcessing] = useState(false)

  const load = () => {
    setLoading(true)
    recordsApi.pending({ pageSize: 50 }).then(r => setRecords(r.data.data?.list || [])).finally(() => setLoading(false))
  }
  useEffect(load, [])

  const doAudit = async (status: 'approved' | 'rejected') => {
    if (!selected) return
    if (status === 'rejected' && remark.trim().length < 10) {
      toast.warning(t('error.AC005'))
      return
    }
    setProcessing(true)
    try {
      await recordsApi.audit(selected.record_id, { audit_status: status, audit_remark: remark })
      toast.success(status === 'approved' ? t('record.audit.approve') + ' ✓' : t('record.audit.reject') + ' ✓')
      setSelected(null)
      load()
    } catch (e: any) {
      toast.error(e.response?.data?.message || t('error.G004'))
    } finally {
      setProcessing(false)
    }
  }

  return (
    <div className="page-wrap">
      <div className="page-eyebrow">// Operator · Records</div>
      <h1 className="page-title">产出 <em>审核</em> <Badge count={records.length} style={{ background: '#ff8709', marginLeft: 12 }} /></h1>
      <div style={{ marginTop: 40 }}>
        {loading ? <Skeleton active paragraph={{ rows: 6 }} /> :
          records.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--color-faded-steel)' }}>All caught up! No pending records.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {records.map(r => (
                <div
                  key={r.record_id}
                  className="card"
                  style={{ cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}
                  onClick={() => { setSelected(r); setRemark('') }}
                >
                  <div>
                    <div style={{ fontWeight: 600, marginBottom: 4 }}>{r.activity?.title || r.activity_id}</div>
                    <div style={{ fontSize: 13, color: 'var(--color-faded-steel)', marginBottom: 4 }}>{r.member?.nickname || r.member_id}</div>
                    {r.submit_content && <div style={{ fontSize: 13, color: 'var(--color-faded-steel)', maxWidth: '60ch' }}>{r.submit_content.slice(0, 100)}{r.submit_content.length > 100 ? '...' : ''}</div>}
                  </div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.1em', color: 'var(--color-faded-steel)' }}>
                    {fmtDateTime(r.submit_time, lang)}
                  </div>
                </div>
              ))}
            </div>
          )
        }
      </div>

      <Drawer
        title="Review submission"
        open={!!selected}
        onClose={() => setSelected(null)}
        width={480}
        footer={
          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
            <button className="btn" style={{ padding: '10px 20px', fontSize: 13 }} disabled={processing} onClick={() => doAudit('rejected')}>
              {t('record.audit.reject')}
            </button>
            <button className="btn btn-ember" style={{ padding: '10px 20px', fontSize: 13 }} disabled={processing} onClick={() => doAudit('approved')}>
              {t('record.audit.approve')} →
            </button>
          </div>
        }
      >
        {selected && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div>
              <div className="page-eyebrow" style={{ marginBottom: 6 }}>Member</div>
              <div style={{ fontWeight: 500 }}>{selected.member?.nickname || selected.member_id}</div>
            </div>
            <div>
              <div className="page-eyebrow" style={{ marginBottom: 6 }}>Activity</div>
              <div style={{ fontWeight: 500 }}>{selected.activity?.title || selected.activity_id}</div>
            </div>
            {selected.submit_content && (
              <div>
                <div className="page-eyebrow" style={{ marginBottom: 6 }}>Submission</div>
                <div style={{ fontSize: 14, lineHeight: 1.6, color: 'var(--color-faded-steel)', whiteSpace: 'pre-wrap' }}>{selected.submit_content}</div>
              </div>
            )}
            <div>
              <div className="page-eyebrow" style={{ marginBottom: 6 }}>{t('record.audit.remark')} (required for rejection, 10+ chars)</div>
              <Input.TextArea rows={4} value={remark} onChange={e => setRemark(e.target.value)} placeholder={t('record.audit.remarkPlaceholder')} />
            </div>
          </div>
        )}
      </Drawer>
    </div>
  )
}
