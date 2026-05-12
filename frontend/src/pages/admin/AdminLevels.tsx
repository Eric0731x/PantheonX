import { useEffect, useState } from 'react'
import { Skeleton, Table, InputNumber, Modal } from 'antd'
import { useTranslation } from 'react-i18next'
import { configApi } from '@/api/config'
import type { LevelRule } from '@/types'
import { fmtNumber } from '@/utils/format'
import { useLangStore } from '@/stores/langStore'
import { toast } from '@/utils/toast'

export default function AdminLevels() {
  const { t } = useTranslation()
  const { lang } = useLangStore()
  const [rules, setRules] = useState<LevelRule[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState<LevelRule[]>([])
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [saving, setSaving] = useState(false)

  const load = () => {
    setLoading(true)
    configApi.levels().then(r => { const d = r.data.data || []; setRules(d); setDraft([...d]) }).finally(() => setLoading(false))
  }
  useEffect(load, [])

  const startEdit = () => { setDraft(rules.map(r => ({ ...r }))); setEditing(true) }
  const cancel = () => { setDraft([...rules]); setEditing(false) }

  const updateThreshold = (code: string, val: number | null) => {
    setDraft(d => d.map(r => r.level_code === code ? { ...r, level_threshold: val ?? r.level_threshold } : r))
  }

  const validateOrder = () => {
    const sorted = [...draft].sort((a, b) => a.display_order - b.display_order)
    for (let i = 1; i < sorted.length; i++) {
      if (sorted[i].level_threshold <= sorted[i - 1].level_threshold) return false
    }
    return true
  }

  const trySave = () => {
    if (!validateOrder()) { toast.warning(t('error.AD001')); return }
    setConfirmOpen(true)
  }

  const doSave = async () => {
    setSaving(true)
    try {
      for (const rule of draft) {
        await configApi.updateLevel(rule.level_code, { level_threshold: rule.level_threshold, level_benefit_desc: rule.level_benefit_desc })
      }
      setConfirmOpen(false)
      setEditing(false)
      toast.success(t('common.save') + ' ✓')
      load()
    } catch (e: any) {
      toast.error(t('error.AD004') + ': ' + (e.response?.data?.message || ''))
    } finally {
      setSaving(false)
    }
  }

  const LEVEL_COLORS = ['#7c7c6f', '#00bae2', '#0ae448', '#ff8709', '#fec5fb']

  return (
    <div className="page-wrap">
      <div className="page-eyebrow">// Admin · Level config</div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 40 }}>
        <h1 className="page-title" style={{ margin: 0 }}>等级 <em>规则</em></h1>
        {!editing
          ? <button className="btn btn-primary" style={{ padding: '12px 24px', fontSize: 14 }} onClick={startEdit}>{t('common.edit')} →</button>
          : <div style={{ display: 'flex', gap: 12 }}>
              <button className="btn btn-ember" style={{ padding: '12px 24px', fontSize: 14 }} onClick={trySave}>{t('common.save')} →</button>
              <button className="btn btn-ghost" style={{ padding: '12px 20px', fontSize: 14 }} onClick={cancel}>{t('common.cancel')}</button>
            </div>
        }
      </div>
      {loading ? <Skeleton active paragraph={{ rows: 6 }} /> : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {(editing ? draft : rules).map((rule, i) => (
            <div key={rule.level_code} className="card" style={{ display: 'grid', gridTemplateColumns: '80px 1fr 200px', gap: 24, alignItems: 'center' }}>
              <div style={{ fontWeight: 600, fontSize: 28, color: LEVEL_COLORS[i], letterSpacing: '-0.56px' }}>{rule.level_code}</div>
              <div>
                <div style={{ fontWeight: 600, marginBottom: 4 }}>{rule.level_name}</div>
                <div style={{ fontSize: 13, color: 'var(--color-faded-steel)' }}>{rule.level_benefit_desc}</div>
              </div>
              <div>
                <div className="page-eyebrow" style={{ marginBottom: 6 }}>Min growth</div>
                {editing ? (
                  <InputNumber
                    min={0}
                    value={draft[i]?.level_threshold}
                    onChange={v => updateThreshold(rule.level_code, v)}
                    style={{ width: '100%' }}
                  />
                ) : (
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 16, fontWeight: 600 }}>{fmtNumber(rule.level_threshold, lang)}</div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      <Modal
        open={confirmOpen}
        title="Confirm level configuration update"
        onOk={doSave}
        onCancel={() => setConfirmOpen(false)}
        confirmLoading={saving}
        okText="Confirm"
      >
        <p style={{ color: 'var(--color-faded-steel)' }}>
          This change will affect the level calculation for <strong>all members</strong>. Members may be upgraded or their progress thresholds may change. Are you sure?
        </p>
      </Modal>
    </div>
  )
}
