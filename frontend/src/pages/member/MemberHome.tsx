import { useEffect, useState } from 'react'
import { Skeleton } from 'antd'
import { useTranslation } from 'react-i18next'
import { useAuthStore } from '@/stores/authStore'
import { configApi } from '@/api/config'
import { activitiesApi } from '@/api/activities'
import { recordsApi } from '@/api/records'
import LevelCard from '@/components/member/LevelCard'
import ActivityCard from '@/components/member/ActivityCard'
import type { LevelRule, Activity, ActivityRecord } from '@/types'

export default function MemberHome() {
  const { user, refreshUser } = useAuthStore()
  const { t } = useTranslation()
  const [rules, setRules] = useState<LevelRule[]>([])
  const [recent, setRecent] = useState<Activity[]>([])
  const [records, setRecords] = useState<ActivityRecord[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    refreshUser()
    Promise.all([
      configApi.levels(),
      activitiesApi.list({ activity_status: 'active', pageSize: 4 }),
      recordsApi.mine({ pageSize: 5 }),
    ]).then(([lvls, acts, recs]) => {
      setRules(lvls.data.data || [])
      setRecent(acts.data.data?.list || [])
      setRecords(recs.data.data?.list || [])
    }).finally(() => setLoading(false))
  }, [])

  if (!user) return null

  const curRule = rules.find(r => r.level_code === user.member_level)
  const nextRule = rules.find(r => {
    const rank = (c: string) => parseInt(c.slice(1))
    return rank(r.level_code) === rank(user.member_level) + 1
  })

  return (
    <div className="page-wrap">
      <div className="page-eyebrow">// My Dashboard</div>
      <h1 className="page-title">Welcome back, <em>{user.nickname}</em>.</h1>

      <div style={{ marginTop: 48, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        {loading ? <Skeleton active paragraph={{ rows: 4 }} /> : (
          <LevelCard
            level={user.member_level}
            nickname={user.nickname}
            growthValue={user.growth_value}
            nextThreshold={nextRule?.level_threshold ?? curRule?.level_threshold ?? 0}
            points={user.points}
          />
        )}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ border: '1px solid var(--color-deep-graphite)', borderRadius: 12, padding: 24 }}>
            <div className="page-eyebrow" style={{ marginBottom: 12 }}>// Quick actions</div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <a href="/activities" className="btn btn-ember" style={{ padding: '10px 20px', fontSize: 13 }}>
                {t('nav.activities')} →
              </a>
              <a href="/benefits" className="btn" style={{ padding: '10px 20px', fontSize: 13 }}>
                {t('nav.benefits')} →
              </a>
              <a href="/score-details" className="btn btn-ghost" style={{ padding: '10px 20px', fontSize: 13 }}>
                {t('page.scoreDetails')} →
              </a>
            </div>
          </div>
          <div style={{ border: '1px solid var(--color-deep-graphite)', borderRadius: 12, padding: 24 }}>
            <div className="page-eyebrow" style={{ marginBottom: 12 }}>// Recent records</div>
            {loading ? <Skeleton active paragraph={{ rows: 3 }} /> :
              records.slice(0, 3).map(r => (
                <div key={r.record_id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--color-deep-graphite)', fontSize: 14 }}>
                  <span style={{ color: 'var(--color-faded-steel)' }}>{r.activity?.title || r.activity_id}</span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.12em', color: r.audit_status === 'approved' ? '#0ae448' : r.audit_status === 'rejected' ? '#ff8709' : 'var(--color-faded-steel)' }}>
                    {t(`record.auditStatus.${r.audit_status}`)}
                  </span>
                </div>
              ))
            }
          </div>
        </div>
      </div>

      {recent.length > 0 && (
        <div style={{ marginTop: 48 }}>
          <div className="page-eyebrow" style={{ marginBottom: 24 }}>// Active activities</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 20 }}>
            {loading
              ? [1,2,3].map(i => <Skeleton key={i} active paragraph={{ rows: 3 }} />)
              : recent.map(a => <ActivityCard key={a.activity_id} activity={a} memberStatus="not_joined" />)
            }
          </div>
        </div>
      )}
    </div>
  )
}
