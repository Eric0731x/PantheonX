import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Skeleton, Modal, Input, Tag } from 'antd'
import { useTranslation } from 'react-i18next'
import { activitiesApi } from '@/api/activities'
import { recordsApi } from '@/api/records'
import { toast } from '@/utils/toast'
import type { Activity, ActivityRecord } from '@/types'
import { fmtDateTime } from '@/utils/format'
import { useLangStore } from '@/stores/langStore'

export default function ActivityDetail() {
  const { id } = useParams<{ id: string }>()
  const { t } = useTranslation()
  const { lang } = useLangStore()
  const navigate = useNavigate()
  const [activity, setActivity] = useState<Activity | null>(null)
  const [record, setRecord] = useState<ActivityRecord | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitOpen, setSubmitOpen] = useState(false)
  const [content, setContent] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!id) return
    Promise.all([
      activitiesApi.get(id),
      recordsApi.mine({ pageSize: 100 }),
    ]).then(([act, recs]) => {
      setActivity(act.data.data)
      const r = (recs.data.data?.list || []).find((r: ActivityRecord) => r.activity_id === id)
      setRecord(r || null)
    }).catch(() => navigate('/404')).finally(() => setLoading(false))
  }, [id])

  const handleJoin = async () => {
    try {
      await activitiesApi.participate(id!)
      toast.success(t('activity.join') + ' ✓')
      const recs = await recordsApi.mine({ pageSize: 100 })
      const r = (recs.data.data?.list || []).find((r: ActivityRecord) => r.activity_id === id)
      setRecord(r || null)
    } catch (e: any) {
      toast.error(e.response?.data?.message || t('error.G004'))
    }
  }

  const handleSubmit = async () => {
    if (!content.trim()) { toast.warning(t('error.AC003')); return }
    setSubmitting(true)
    try {
      await activitiesApi.submit(id!, { submit_content: content })
      toast.success(
        activity?.settle_mode === 'auto' ? t('activity.submitSuccess') : t('activity.underReview')
      )
      setSubmitOpen(false)
      const recs = await recordsApi.mine({ pageSize: 100 })
      const r = (recs.data.data?.list || []).find((r: ActivityRecord) => r.activity_id === id)
      setRecord(r || null)
    } catch (e: any) {
      toast.error(e.response?.data?.message || t('error.AC004'))
      const saved = localStorage.getItem(`draft_${id}`)
      if (!saved) localStorage.setItem(`draft_${id}`, content)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <div className="page-wrap"><Skeleton active paragraph={{ rows: 8 }} /></div>
  if (!activity) return null

  const ended = activity.activity_status === 'ended'
  const hasRecord = !!record

  return (
    <div className="page-wrap" style={{ maxWidth: 800 }}>
      <button className="btn btn-ghost" onClick={() => navigate('/activities')} style={{ marginBottom: 32 }}>
        ← {t('common.back')}
      </button>

      <div className="page-eyebrow">// Activity</div>
      <h1 className="page-title" style={{ fontSize: 'clamp(28px, 4vw, 48px)' }}>{activity.title}</h1>

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', margin: '16px 0' }}>
        <span className="tag" style={{ color: activity.activity_status === 'active' ? '#0ae448' : '#7c7c6f', borderColor: 'currentColor', fontSize: 10 }}>
          {t(`activity.status.${activity.activity_status}`)}
        </span>
        <span className="tag" style={{ color: activity.settle_mode === 'auto' ? '#0ae448' : '#00bae2', borderColor: 'currentColor', fontSize: 10 }}>
          {t(`activity.settle.${activity.settle_mode}`)}
        </span>
        <span className="tag" style={{ color: '#7c7c6f', borderColor: 'currentColor', fontSize: 10 }}>
          {t(`activity.type.${activity.activity_type}`)}
        </span>
      </div>

      {activity.description && (
        <p style={{ fontSize: 16, lineHeight: 1.6, color: 'var(--color-faded-steel)', margin: '24px 0' }}>
          {activity.description}
        </p>
      )}

      <div className="card" style={{ marginBottom: 32 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24 }}>
          <div>
            <div className="page-eyebrow" style={{ marginBottom: 6 }}>Growth reward</div>
            <div style={{ fontSize: 24, fontWeight: 600, color: '#0ae448' }}>+{activity.growth_reward}</div>
          </div>
          <div>
            <div className="page-eyebrow" style={{ marginBottom: 6 }}>Points reward</div>
            <div style={{ fontSize: 24, fontWeight: 600, color: '#fec5fb' }}>+{activity.points_reward}</div>
          </div>
          <div>
            <div className="page-eyebrow" style={{ marginBottom: 6 }}>Ends at</div>
            <div style={{ fontSize: 14, color: 'var(--color-faded-steel)', fontFamily: 'var(--font-mono)' }}>{fmtDateTime(activity.end_time, lang)}</div>
          </div>
        </div>
      </div>

      <div>
        {ended && !hasRecord && (
          <span className="btn" style={{ opacity: 0.5, cursor: 'not-allowed' }}>{t('activity.ended')}</span>
        )}
        {!ended && !hasRecord && (
          <button className="btn btn-ember" onClick={handleJoin}>
            {t('activity.join')} <span className="arrow">→</span>
          </button>
        )}
        {!ended && hasRecord && record?.audit_status === 'pending' && !record?.submit_content && (
          <button className="btn btn-primary" onClick={() => {
            const draft = localStorage.getItem(`draft_${id}`)
            if (draft) setContent(draft)
            setSubmitOpen(true)
          }}>
            {t('activity.submit')} <span className="arrow">→</span>
          </button>
        )}
        {hasRecord && record?.submit_content && (
          <div style={{ padding: '16px 20px', border: '1px solid var(--color-deep-graphite)', borderRadius: 12 }}>
            <div className="page-eyebrow" style={{ marginBottom: 8 }}>Your submission</div>
            <p style={{ margin: 0, color: 'var(--color-faded-steel)', fontSize: 14 }}>{record.submit_content}</p>
            <div style={{ marginTop: 12, fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.12em', color: record.audit_status === 'approved' ? '#0ae448' : record.audit_status === 'rejected' ? '#ff8709' : '#00bae2' }}>
              {t(`record.auditStatus.${record.audit_status}`)}
              {record.audit_remark && <span style={{ marginLeft: 12, color: 'var(--color-faded-steel)' }}>· {record.audit_remark}</span>}
            </div>
          </div>
        )}
      </div>

      <Modal
        title={t('activity.submit')}
        open={submitOpen}
        onOk={handleSubmit}
        onCancel={() => setSubmitOpen(false)}
        okText={submitting ? t('activity.submitting') : t('common.submit')}
        confirmLoading={submitting}
      >
        <div style={{ marginTop: 16 }}>
          <div style={{ marginBottom: 8, color: 'var(--color-faded-steel)', fontSize: 13 }}>
            {t('activity.settle.' + activity.settle_mode)}
          </div>
          <Input.TextArea
            rows={6}
            value={content}
            placeholder={t('error.AC003')}
            onChange={e => { setContent(e.target.value); localStorage.setItem(`draft_${id}`, e.target.value) }}
          />
        </div>
      </Modal>
    </div>
  )
}
