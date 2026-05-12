import { useState, useEffect } from 'react'
import { Skeleton, Tabs } from 'antd'
import { useTranslation } from 'react-i18next'
import { activitiesApi } from '@/api/activities'
import { recordsApi } from '@/api/records'
import ActivityCard from '@/components/member/ActivityCard'
import EmptyState from '@/components/global/EmptyState'
import type { Activity, ActivityRecord } from '@/types'
import { useNavigate } from 'react-router-dom'
import { toast } from '@/utils/toast'

const STATUSES = ['active', 'pending', 'ended']

export default function Activities() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [status, setStatus] = useState('active')
  const [activities, setActivities] = useState<Activity[]>([])
  const [records, setRecords] = useState<ActivityRecord[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    Promise.all([
      activitiesApi.list({ activity_status: status, pageSize: 20 }),
      recordsApi.mine({ pageSize: 100 }),
    ]).then(([acts, recs]) => {
      setActivities(acts.data.data?.list || [])
      setRecords(recs.data.data?.list || [])
    }).finally(() => setLoading(false))
  }, [status])

  const getMemberStatus = (actId: string) => {
    const rec = records.find(r => r.activity_id === actId)
    if (!rec) return 'not_joined'
    if (rec.audit_status === 'approved' || rec.audit_status === 'rejected') return 'submitted'
    return 'joined'
  }

  const handleJoin = async (actId: string) => {
    try {
      await activitiesApi.participate(actId)
      toast.success(t('activity.join') + ' ✓')
      const recs = await recordsApi.mine({ pageSize: 100 })
      setRecords(recs.data.data?.list || [])
    } catch (e: any) {
      toast.error(e.response?.data?.message || t('error.G004'))
    }
  }

  const tabs = STATUSES.map(s => ({
    key: s,
    label: t(`activity.status.${s}`),
    children: (
      <div style={{ marginTop: 24 }}>
        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 20 }}>
            {[1,2,3].map(i => <Skeleton key={i} active paragraph={{ rows: 4 }} />)}
          </div>
        ) : activities.length === 0 ? (
          <EmptyState title={t('common.empty')} action={{ label: t('common.back'), onClick: () => navigate('/home') }} />
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 20 }}>
            {activities.map(a => (
              <ActivityCard
                key={a.activity_id}
                activity={a}
                memberStatus={getMemberStatus(a.activity_id)}
                onJoin={() => handleJoin(a.activity_id)}
                onSubmit={() => navigate(`/activities/${a.activity_id}`)}
              />
            ))}
          </div>
        )}
      </div>
    ),
  }))

  return (
    <div className="page-wrap">
      <div className="page-eyebrow">// II · Activities</div>
      <h1 className="page-title">活动 <em>广场</em></h1>
      <div style={{ marginTop: 40 }}>
        <Tabs activeKey={status} onChange={setStatus} items={tabs} />
      </div>
    </div>
  )
}
