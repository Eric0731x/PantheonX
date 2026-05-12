import { useState } from 'react'
import { Form, Input, DatePicker, Select, InputNumber } from 'antd'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { activitiesApi } from '@/api/activities'
import { toast } from '@/utils/toast'

const { RangePicker } = DatePicker
const { Option } = Select

export default function NewActivity() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [submitting, setSubmitting] = useState(false)
  const [form] = Form.useForm()

  const handleSubmit = async (values: any) => {
    setSubmitting(true)
    try {
      const [start, end] = values.timeRange
      await activitiesApi.create({
        ...values,
        timeRange: undefined,
        start_time: start.toISOString(),
        end_time: end.toISOString(),
      })
      toast.success(t('activity.submitSuccess'))
      navigate('/activities')
    } catch (e: any) {
      toast.error(e.response?.data?.message || t('error.G004'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="page-wrap" style={{ maxWidth: 640 }}>
      <button className="btn btn-ghost" onClick={() => navigate('/activities')} style={{ marginBottom: 32 }}>← {t('common.back')}</button>
      <div className="page-eyebrow">// New activity</div>
      <h1 className="page-title">发起 <em>活动</em></h1>
      <Form form={form} layout="vertical" onFinish={handleSubmit} style={{ marginTop: 40 }}>
        <Form.Item name="title" label="Title" rules={[{ required: true }]}>
          <Input placeholder="Activity title" />
        </Form.Item>
        <Form.Item name="description" label="Description">
          <Input.TextArea rows={4} placeholder="What is this activity about?" />
        </Form.Item>
        <Form.Item name="activity_type" label="Type" rules={[{ required: true }]}>
          <Select placeholder="Select type">
            {['checkin', 'cobuilding', 'sharing', 'submission', 'qa'].map(t => <Option key={t} value={t}>{t}</Option>)}
          </Select>
        </Form.Item>
        <Form.Item name="settle_mode" label="Settlement mode" rules={[{ required: true }]}>
          <Select>
            <Option value="auto">Auto</Option>
            <Option value="audit">Audit</Option>
          </Select>
        </Form.Item>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <Form.Item name="growth_reward" label="Growth reward" rules={[{ required: true }]}>
            <InputNumber min={0} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="points_reward" label="Points reward" rules={[{ required: true }]}>
            <InputNumber min={0} style={{ width: '100%' }} />
          </Form.Item>
        </div>
        <Form.Item name="timeRange" label="Time range" rules={[{ required: true }]}>
          <RangePicker showTime style={{ width: '100%' }} />
        </Form.Item>
        <button type="submit" className="btn btn-ember" disabled={submitting}>
          {submitting ? t('activity.submitting') : t('common.submit')} <span className="arrow">→</span>
        </button>
      </Form>
    </div>
  )
}
