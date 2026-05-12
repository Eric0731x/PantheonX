import { useEffect, useState } from 'react'
import { Skeleton, Table, Tag, Modal, InputNumber, Input } from 'antd'
import { useTranslation } from 'react-i18next'
import { membersApi } from '@/api/members'
import type { Member } from '@/types'
import { fmtDateTime, fmtNumber } from '@/utils/format'
import { useLangStore } from '@/stores/langStore'
import { toast } from '@/utils/toast'

export default function AdminMembers() {
  const { t } = useTranslation()
  const { lang } = useLangStore()
  const [members, setMembers] = useState<Member[]>([])
  const [loading, setLoading] = useState(true)
  const [freezeTarget, setFreezeTarget] = useState<Member | null>(null)
  const [freezeRemark, setFreezeRemark] = useState('')
  const [scoreTarget, setScoreTarget] = useState<Member | null>(null)
  const [scoreType, setScoreType] = useState<'growth' | 'points'>('points')
  const [scoreVal, setScoreVal] = useState<number | null>(null)
  const [scoreRemark, setScoreRemark] = useState('')

  const load = () => {
    setLoading(true)
    membersApi.list({ pageSize: 200 }).then(r => setMembers(r.data.data?.list || [])).finally(() => setLoading(false))
  }
  useEffect(load, [])

  const doFreeze = async (status: 'active' | 'frozen') => {
    if (!freezeTarget) return
    if (status === 'frozen' && !freezeRemark.trim()) { toast.warning(t('error.AD003')); return }
    try {
      await membersApi.updateStatus(freezeTarget.member_id, { member_status: status, remark: freezeRemark })
      toast.success(status === 'active' ? t('member.unfreeze') + ' ✓' : t('member.freeze') + ' ✓')
      setFreezeTarget(null)
      load()
    } catch (e: any) {
      toast.error(e.response?.data?.message || t('error.G004'))
    }
  }

  const doAdjust = async () => {
    if (!scoreTarget || !scoreVal) { toast.warning(t('error.AD002')); return }
    try {
      await membersApi.adjustScore(scoreTarget.member_id, { change_type: scoreType, change_value: scoreVal, remark: scoreRemark })
      toast.success(t('member.adjustScore') + ' ✓')
      setScoreTarget(null)
      load()
    } catch (e: any) {
      toast.error(e.response?.data?.message || t('error.G004'))
    }
  }

  const LEVEL_COLORS = { L1: '#7c7c6f', L2: '#00bae2', L3: '#0ae448', L4: '#ff8709', L5: '#fec5fb' }

  const columns = [
    { title: 'Nickname', dataIndex: 'nickname', key: 'nickname', render: (v: string) => <span style={{ fontWeight: 500 }}>{v}</span> },
    { title: 'Email', dataIndex: 'email', key: 'email', render: (v: string) => <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>{v}</span> },
    { title: 'Level', dataIndex: 'member_level', key: 'level', render: (v: string) => <Tag style={{ borderRadius: 100, border: `1px solid ${(LEVEL_COLORS as any)[v]}`, color: (LEVEL_COLORS as any)[v], background: 'transparent', fontFamily: 'var(--font-mono)', fontSize: 10 }}>{v}</Tag> },
    { title: 'Growth', dataIndex: 'growth_value', key: 'growth', render: (v: number) => <span style={{ fontFamily: 'var(--font-mono)', color: '#0ae448' }}>{fmtNumber(v, lang)}</span> },
    { title: 'Points', dataIndex: 'points', key: 'points', render: (v: number) => <span style={{ fontFamily: 'var(--font-mono)', color: '#fec5fb' }}>{fmtNumber(v, lang)}</span> },
    { title: 'Status', dataIndex: 'member_status', key: 'status', render: (v: string) => <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: v === 'active' ? '#0ae448' : '#ff8709' }}>{t(`member.status.${v}`)}</span> },
    { title: 'Actions', key: 'actions', render: (_: any, row: Member) => (
      <div style={{ display: 'flex', gap: 8 }}>
        <button className="btn btn-ghost" style={{ padding: '4px 10px', fontSize: 11 }} onClick={() => { setFreezeTarget(row); setFreezeRemark('') }}>
          {row.member_status === 'active' ? t('member.freeze') : t('member.unfreeze')}
        </button>
        <button className="btn btn-ghost" style={{ padding: '4px 10px', fontSize: 11 }} onClick={() => { setScoreTarget(row); setScoreVal(null); setScoreRemark('') }}>
          {t('member.adjustScore')}
        </button>
      </div>
    )},
  ]

  return (
    <div className="page-wrap">
      <div className="page-eyebrow">// Admin · Members</div>
      <h1 className="page-title">会员 <em>管理</em></h1>
      <div style={{ marginTop: 40 }}>
        {loading ? <Skeleton active paragraph={{ rows: 6 }} /> : (
          <Table dataSource={members} columns={columns} rowKey="member_id" pagination={{ pageSize: 20 }} />
        )}
      </div>

      <Modal title={freezeTarget?.member_status === 'active' ? t('member.freeze') : t('member.unfreeze')} open={!!freezeTarget} onCancel={() => setFreezeTarget(null)}
        footer={[
          <button key="c" className="btn btn-ghost" style={{ padding: '8px 16px' }} onClick={() => setFreezeTarget(null)}>{t('common.cancel')}</button>,
          <button key="ok" className="btn btn-ember" style={{ padding: '8px 16px', marginLeft: 8 }}
            onClick={() => doFreeze(freezeTarget?.member_status === 'active' ? 'frozen' : 'active')}>
            {t('common.confirm')} →
          </button>,
        ]}
      >
        <div style={{ marginBottom: 16, fontWeight: 600 }}>{freezeTarget?.nickname} ({freezeTarget?.email})</div>
        {freezeTarget?.member_status === 'active' && (
          <Input.TextArea rows={3} placeholder={t('error.AD003')} value={freezeRemark} onChange={e => setFreezeRemark(e.target.value)} />
        )}
      </Modal>

      <Modal title={t('member.adjustScore')} open={!!scoreTarget} onCancel={() => setScoreTarget(null)} onOk={doAdjust} okText={t('common.confirm')}>
        <div style={{ marginBottom: 16, fontWeight: 600 }}>{scoreTarget?.nickname}</div>
        <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
          {(['growth', 'points'] as const).map(type => (
            <button key={type} className={`btn ${scoreType === type ? 'btn-ember' : 'btn-ghost'}`} style={{ padding: '8px 16px', fontSize: 13 }} onClick={() => setScoreType(type)}>
              {t(`member.${type}`)}
            </button>
          ))}
        </div>
        <InputNumber style={{ width: '100%', marginBottom: 12 }} placeholder="Value (positive to add, negative to deduct)" value={scoreVal} onChange={v => setScoreVal(v)} />
        <Input placeholder="Remark" value={scoreRemark} onChange={e => setScoreRemark(e.target.value)} />
      </Modal>
    </div>
  )
}
