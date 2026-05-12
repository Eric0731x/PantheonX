import { useEffect, useState } from 'react'
import { Skeleton, Table, Tag, Modal, Input } from 'antd'
import { useTranslation } from 'react-i18next'
import { activitiesApi } from '@/api/activities'
import type { Activity } from '@/types'
import { fmtDateTime } from '@/utils/format'
import { useLangStore } from '@/stores/langStore'
import { toast } from '@/utils/toast'

export default function OperatorActivities() {
  const { t } = useTranslation()
  const { lang } = useLangStore()
  const [activities, setActivities] = useState<Activity[]>([])
  const [loading, setLoading] = useState(true)
  const [auditing, setAuditing] = useState<Activity | null>(null)
  const [remark, setRemark] = useState('')

  const load = () => {
    setLoading(true)
    activitiesApi.list({ pageSize: 50 }).then(r => setActivities(r.data.data?.list || [])).finally(() => setLoading(false))
  }
  useEffect(load, [])

  const doAudit = async (status: 'active' | 'rejected') => {
    if (!auditing) return
    try {
      await activitiesApi.audit(auditing.activity_id, { activity_status: status, audit_remark: remark })
      toast.success('Audit completed')
      setAuditing(null)
      load()
    } catch (e: any) {
      toast.error(e.response?.data?.message || t('error.G004'))
    }
  }

  const STATUS_COLOR: Record<string, string> = { pending: '#ff8709', active: '#0ae448', ended: '#7c7c6f', rejected: '#fec5fb' }

  const columns = [
    { title: 'Title', dataIndex: 'title', key: 'title', render: (v: string) => <span style={{ fontWeight: 500 }}>{v}</span> },
    { title: 'Type', dataIndex: 'activity_type', key: 'type', render: (v: string) => <Tag style={{ borderRadius: 100, border: 'none', fontFamily: 'var(--font-mono)', fontSize: 10 }}>{v}</Tag> },
    { title: 'Status', dataIndex: 'activity_status', key: 'status', render: (v: string) => <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.12em', color: STATUS_COLOR[v] }}>{t(`activity.status.${v}`)}</span> },
    { title: 'Created', dataIndex: 'create_time', key: 'time', render: (v: string) => <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--color-faded-steel)' }}>{fmtDateTime(v, lang)}</span> },
    {
      title: 'Actions', key: 'actions', render: (_: any, row: Activity) => row.activity_status === 'pending' && (
        <button className="btn btn-ghost" style={{ padding: '6px 14px', fontSize: 12 }} onClick={() => { setAuditing(row); setRemark('') }}>Review</button>
      ),
    },
  ]

  return (
    <div className="page-wrap">
      <div className="page-eyebrow">// Operator · Activities</div>
      <h1 className="page-title">活动 <em>管理</em></h1>
      <div style={{ marginTop: 40 }}>
        {loading ? <Skeleton active paragraph={{ rows: 6 }} /> : (
          <Table dataSource={activities} columns={columns} rowKey="activity_id" pagination={{ pageSize: 20 }} />
        )}
      </div>
      <Modal
        title="Review activity"
        open={!!auditing}
        onCancel={() => setAuditing(null)}
        footer={[
          <button key="r" className="btn" style={{ padding: '8px 16px', fontSize: 13, marginRight: 8 }} onClick={() => doAudit('rejected')}>Reject</button>,
          <button key="a" className="btn btn-ember" style={{ padding: '8px 16px', fontSize: 13 }} onClick={() => doAudit('active')}>Approve →</button>,
        ]}
      >
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontWeight: 600, marginBottom: 8 }}>{auditing?.title}</div>
          <div style={{ fontSize: 14, color: 'var(--color-faded-steel)' }}>{auditing?.description}</div>
        </div>
        <Input.TextArea rows={3} placeholder="Optional remark" value={remark} onChange={e => setRemark(e.target.value)} />
      </Modal>
    </div>
  )
}
