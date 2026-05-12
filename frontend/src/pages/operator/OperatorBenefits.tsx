import { useEffect, useState } from 'react'
import { Skeleton, Table, Tag, Modal, Form, Input, InputNumber, Select, Switch } from 'antd'
import { useTranslation } from 'react-i18next'
import { benefitsApi } from '@/api/benefits'
import type { Benefit } from '@/types'
import { fmtNumber } from '@/utils/format'
import { useLangStore } from '@/stores/langStore'
import { toast } from '@/utils/toast'

export default function OperatorBenefits() {
  const { t } = useTranslation()
  const { lang } = useLangStore()
  const [benefits, setBenefits] = useState<Benefit[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Benefit | null>(null)
  const [form] = Form.useForm()

  const load = () => {
    setLoading(true)
    Promise.all([
      benefitsApi.listExchange({ pageSize: 100 }),
      benefitsApi.listLevel({ pageSize: 100 }),
    ]).then(([ex, lv]) => {
      setBenefits([...(ex.data.data?.list || []), ...(lv.data.data?.list || [])])
    }).finally(() => setLoading(false))
  }
  useEffect(load, [])

  const openCreate = () => { setEditing(null); form.resetFields(); setModalOpen(true) }
  const openEdit = (b: Benefit) => { setEditing(b); form.setFieldsValue({ ...b }); setModalOpen(true) }

  const doSave = async (values: any) => {
    try {
      if (editing) {
        await benefitsApi.update(editing.benefit_id, values)
        toast.success('Updated ✓')
      } else {
        await benefitsApi.create(values)
        toast.success('Created ✓')
      }
      setModalOpen(false)
      load()
    } catch (e: any) {
      toast.error(e.response?.data?.message || t('error.G004'))
    }
  }

  const toggleStatus = async (b: Benefit) => {
    try {
      await benefitsApi.updateStatus(b.benefit_id, { benefit_status: b.benefit_status === 'on' ? 'off' : 'on' })
      load()
    } catch (e: any) {
      toast.error(e.response?.data?.message || t('error.G004'))
    }
  }

  const columns = [
    { title: 'Name', dataIndex: 'benefit_name', key: 'name', render: (v: string) => <span style={{ fontWeight: 500 }}>{v}</span> },
    { title: 'Type', dataIndex: 'benefit_type', key: 'type', render: (v: string) => <Tag style={{ borderRadius: 100, border: 'none', fontFamily: 'var(--font-mono)', fontSize: 10 }}>{v}</Tag> },
    { title: 'Pool', dataIndex: 'pool_type', key: 'pool', render: (v: string) => <Tag style={{ borderRadius: 100, border: 'none', fontFamily: 'var(--font-mono)', fontSize: 10 }}>{v}</Tag> },
    { title: 'Cost', dataIndex: 'points_cost', key: 'cost', render: (v: number) => v ? `${fmtNumber(v, lang)} pts` : '—' },
    { title: 'Stock', dataIndex: 'stock', key: 'stock', render: (v: number) => <span style={{ color: v === 0 ? '#ff8709' : 'inherit' }}>{v}</span> },
    { title: 'Status', key: 'status', render: (_: any, row: Benefit) => (
      <Switch checked={row.benefit_status === 'on'} onChange={() => toggleStatus(row)} />
    )},
    { title: '', key: 'actions', render: (_: any, row: Benefit) => (
      <button className="btn btn-ghost" style={{ padding: '4px 12px', fontSize: 12 }} onClick={() => openEdit(row)}>{t('common.edit')}</button>
    )},
  ]

  return (
    <div className="page-wrap">
      <div className="page-eyebrow">// Operator · Benefits</div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 40 }}>
        <h1 className="page-title" style={{ margin: 0 }}>福利 <em>管理</em></h1>
        <button className="btn btn-ember" style={{ padding: '12px 24px', fontSize: 14 }} onClick={openCreate}>New benefit →</button>
      </div>
      {loading ? <Skeleton active paragraph={{ rows: 6 }} /> : (
        <Table dataSource={benefits} columns={columns} rowKey="benefit_id" pagination={{ pageSize: 20 }} />
      )}
      <Modal title={editing ? t('common.edit') : 'New benefit'} open={modalOpen} onCancel={() => setModalOpen(false)} footer={null}>
        <Form form={form} layout="vertical" onFinish={doSave} style={{ marginTop: 16 }}>
          <Form.Item name="benefit_name" label="Name" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="benefit_type" label="Type" rules={[{ required: true }]}>
            <Select><Select.Option value="virtual">Virtual</Select.Option><Select.Option value="physical">Physical</Select.Option></Select>
          </Form.Item>
          <Form.Item name="pool_type" label="Pool" rules={[{ required: true }]}>
            <Select><Select.Option value="exchange">Exchange</Select.Option><Select.Option value="level">Level</Select.Option></Select>
          </Form.Item>
          <Form.Item name="points_cost" label="Points cost"><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="level_code" label="Level code (for level pool)"><Input placeholder="L1 / L2 / L3 / L4 / L5" /></Form.Item>
          <Form.Item name="stock" label="Stock" rules={[{ required: true }]}><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="per_limit" label="Per-member limit"><InputNumber min={1} style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="description" label="Description"><Input.TextArea rows={3} /></Form.Item>
          <Form.Item name="image_url" label="Image URL"><Input /></Form.Item>
          <div style={{ display: 'flex', gap: 12 }}>
            <button type="submit" className="btn btn-ember" style={{ padding: '10px 20px', fontSize: 13 }}>{t('common.save')} →</button>
            <button type="button" className="btn btn-ghost" style={{ padding: '10px 20px', fontSize: 13 }} onClick={() => setModalOpen(false)}>{t('common.cancel')}</button>
          </div>
        </Form>
      </Modal>
    </div>
  )
}
