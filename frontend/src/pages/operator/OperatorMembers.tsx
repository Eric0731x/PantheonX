import { useEffect, useState } from 'react'
import { Skeleton, Table, Tag, Input } from 'antd'
import { useTranslation } from 'react-i18next'
import { membersApi } from '@/api/members'
import type { Member } from '@/types'
import { fmtDateTime } from '@/utils/format'
import { useLangStore } from '@/stores/langStore'

export default function OperatorMembers() {
  const { t } = useTranslation()
  const { lang } = useLangStore()
  const [members, setMembers] = useState<Member[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    membersApi.list({ pageSize: 100 }).then(r => setMembers(r.data.data?.list || [])).finally(() => setLoading(false))
  }, [])

  const filtered = members.filter(m =>
    !search || m.nickname.toLowerCase().includes(search.toLowerCase()) || m.email.toLowerCase().includes(search.toLowerCase())
  )

  const LEVEL_COLORS = { L1: '#7c7c6f', L2: '#00bae2', L3: '#0ae448', L4: '#ff8709', L5: '#fec5fb' }

  const columns = [
    { title: 'Nickname', dataIndex: 'nickname', key: 'nickname', render: (v: string) => <span style={{ fontWeight: 500 }}>{v}</span> },
    { title: 'Email', dataIndex: 'email', key: 'email', render: (v: string) => <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>{v}</span> },
    { title: 'Level', dataIndex: 'member_level', key: 'level', render: (v: string) => <Tag style={{ borderRadius: 100, border: `1px solid ${(LEVEL_COLORS as any)[v]}`, color: (LEVEL_COLORS as any)[v], background: 'transparent', fontFamily: 'var(--font-mono)', fontSize: 10 }}>{v}</Tag> },
    { title: 'Role', dataIndex: 'role', key: 'role', render: (v: string) => <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--color-faded-steel)' }}>{v}</span> },
    { title: 'Status', dataIndex: 'member_status', key: 'status', render: (v: string) => <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: v === 'active' ? '#0ae448' : '#ff8709' }}>{t(`member.status.${v}`)}</span> },
    { title: 'Joined', dataIndex: 'register_time', key: 'time', render: (v: string) => <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--color-faded-steel)' }}>{fmtDateTime(v, lang)}</span> },
  ]

  return (
    <div className="page-wrap">
      <div className="page-eyebrow">// Operator · Members</div>
      <h1 className="page-title">会员 <em>查询</em></h1>
      <div style={{ marginTop: 40, marginBottom: 20 }}>
        <Input.Search placeholder={t('common.search')} onSearch={setSearch} onChange={e => !e.target.value && setSearch('')} style={{ maxWidth: 320 }} />
      </div>
      {loading ? <Skeleton active paragraph={{ rows: 6 }} /> : (
        <Table dataSource={filtered} columns={columns} rowKey="member_id" pagination={{ pageSize: 20 }} />
      )}
    </div>
  )
}
