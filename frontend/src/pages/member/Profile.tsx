import { useState } from 'react'
import { Form, Input } from 'antd'
import { useTranslation } from 'react-i18next'
import { membersApi } from '@/api/members'
import { useAuthStore } from '@/stores/authStore'
import { toast } from '@/utils/toast'

export default function Profile() {
  const { t } = useTranslation()
  const { user, refreshUser } = useAuthStore()
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form] = Form.useForm()

  const handleSave = async (values: any) => {
    setSaving(true)
    try {
      await membersApi.updateProfile(values)
      await refreshUser()
      toast.success(t('common.save') + ' ✓')
      setEditing(false)
    } catch (e: any) {
      toast.error(e.response?.data?.message || t('error.G004'))
    } finally {
      setSaving(false)
    }
  }

  if (!user) return null

  return (
    <div className="page-wrap" style={{ maxWidth: 600 }}>
      <div className="page-eyebrow">// My profile</div>
      <h1 className="page-title">个人 <em>资料</em></h1>
      <div className="card" style={{ marginTop: 48 }}>
        {!editing ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {[
              { label: 'Email', value: user.email },
              { label: t('auth.nickname'), value: user.nickname },
              { label: t('member.level'), value: `${user.member_level} · ${t(`level.${user.member_level}.name`)}` },
            ].map(({ label, value }) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid var(--color-deep-graphite)' }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--color-faded-steel)' }}>{label}</span>
                <span style={{ fontWeight: 500 }}>{value}</span>
              </div>
            ))}
            <button className="btn btn-primary" style={{ alignSelf: 'flex-start', marginTop: 8 }} onClick={() => { form.setFieldsValue({ nickname: user.nickname }); setEditing(true) }}>
              {t('common.edit')} →
            </button>
          </div>
        ) : (
          <Form form={form} layout="vertical" onFinish={handleSave}>
            <Form.Item label="Email">
              <Input value={user.email} disabled />
            </Form.Item>
            <Form.Item name="nickname" label={t('auth.nickname')} rules={[{ required: true }]}>
              <Input />
            </Form.Item>
            <div style={{ display: 'flex', gap: 12 }}>
              <button type="submit" className="btn btn-ember" disabled={saving}>{saving ? t('common.loading') : t('common.save')} →</button>
              <button type="button" className="btn btn-ghost" onClick={() => setEditing(false)}>{t('common.cancel')}</button>
            </div>
          </Form>
        )}
      </div>
    </div>
  )
}
