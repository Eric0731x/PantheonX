import { useState, useEffect } from 'react'
import { Form, Input, Steps } from 'antd'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuthStore } from '@/stores/authStore'
import { toast } from '@/utils/toast'

export default function Register() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { register: doRegister, user } = useAuthStore()
  const [step, setStep] = useState(0)
  const [loading, setLoading] = useState(false)
  const [form1] = Form.useForm()
  const [form2] = Form.useForm()
  const [step1Data, setStep1Data] = useState<{ nickname: string; email: string; invite?: string } | null>(null)

  useEffect(() => { if (user && step < 2) navigate('/home', { replace: true }) }, [user])

  const handleStep1 = async (values: any) => {
    setStep1Data(values)
    setStep(1)
  }

  const handleStep2 = async (values: any) => {
    if (!step1Data) return
    setLoading(true)
    try {
      await doRegister({ ...step1Data, password: values.password })
      setStep(2)
    } catch (e: any) {
      const code = e.response?.data?.code
      if (code === 4001) form1.setFields([{ name: 'email', errors: [t('error.A001')] }])
      toast.error(e.response?.data?.message || t('error.G004'))
      setStep(0)
    } finally {
      setLoading(false)
    }
  }

  const centerStyle = { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, background: 'var(--color-absolute-zero)' }
  const wrap = { width: '100%', maxWidth: 420 }

  if (step === 2) {
    return (
      <div style={centerStyle}>
        <div style={{ ...wrap, textAlign: 'center' }}>
          <div style={{ fontSize: 64, marginBottom: 24 }}>✦</div>
          <h2 style={{ fontFamily: 'var(--font-mori)', fontWeight: 600, fontSize: 40, letterSpacing: '-0.8px', margin: '0 0 16px', color: 'var(--color-frosted-canvas)' }}>
            {t('auth.welcomeTitle')}
          </h2>
          <p style={{ color: 'var(--color-faded-steel)', lineHeight: 1.6, marginBottom: 40 }}>{t('auth.welcomeDesc')}</p>
          <button className="btn btn-ember" style={{ padding: '16px 32px', fontSize: 15 }} onClick={() => navigate('/home')}>
            {t('auth.goHome')} <span className="arrow">→</span>
          </button>
        </div>
      </div>
    )
  }

  return (
    <div style={centerStyle}>
      <div style={wrap}>
        <div style={{ marginBottom: 40, textAlign: 'center' }}>
          <Link to="/" style={{ display: 'inline-block', marginBottom: 32, color: 'var(--color-frosted-canvas)', fontSize: 20, fontWeight: 600, textDecoration: 'none' }}>
            Panthe<span style={{ color: 'var(--color-mint-burst)' }}>onX</span>
          </Link>
          <div className="page-eyebrow" style={{ marginBottom: 8 }}>// Join the community</div>
          <h1 style={{ fontFamily: 'var(--font-mori)', fontWeight: 600, fontSize: 32, letterSpacing: '-0.64px', margin: '0 0 24px', color: 'var(--color-frosted-canvas)' }}>
            {t('auth.joinTitle')}
          </h1>
          <Steps
            current={step}
            size="small"
            items={[{ title: t('auth.step1') }, { title: t('auth.step2') }]}
            style={{ marginBottom: 32 }}
          />
        </div>

        {step === 0 && (
          <Form form={form1} layout="vertical" onFinish={handleStep1}>
            <Form.Item name="nickname" label={t('auth.nickname')} rules={[{ required: true }]}>
              <Input placeholder={t('auth.nicknamePlaceholder')} size="large" />
            </Form.Item>
            <Form.Item
              name="email"
              label={t('auth.email')}
              rules={[{ required: true }, { type: 'email', message: t('error.A004') }]}
            >
              <Input type="email" placeholder={t('auth.emailPlaceholder')} size="large" />
            </Form.Item>
            <Form.Item name="invite" label={<span>{t('auth.inviteCode')} <span style={{ opacity: 0.5, fontSize: 12 }}>{t('auth.inviteOptional')}</span></span>}>
              <Input placeholder={t('auth.inviteCodePlaceholder')} size="large" />
            </Form.Item>
            <button type="submit" className="btn btn-ember" style={{ width: '100%', justifyContent: 'center', padding: '15px 24px', fontSize: 15 }}>
              Next <span className="arrow">→</span>
            </button>
          </Form>
        )}

        {step === 1 && (
          <Form form={form2} layout="vertical" onFinish={handleStep2}>
            <Form.Item
              name="password"
              label={t('auth.password')}
              rules={[{ required: true }, { min: 8, message: t('error.A005') }]}
            >
              <Input.Password placeholder={t('auth.passwordPlaceholder')} size="large" autoComplete="new-password" />
            </Form.Item>
            <Form.Item
              name="confirm"
              label={t('auth.confirmPassword')}
              dependencies={['password']}
              rules={[
                { required: true },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue('password') === value) return Promise.resolve()
                    return Promise.reject(new Error(t('error.A006')))
                  },
                }),
              ]}
            >
              <Input.Password placeholder="••••••••" size="large" autoComplete="new-password" />
            </Form.Item>
            <div style={{ display: 'flex', gap: 12 }}>
              <button type="button" className="btn btn-ghost" style={{ flex: 1, justifyContent: 'center', padding: '14px 20px' }} onClick={() => setStep(0)}>
                ← Back
              </button>
              <button type="submit" className="btn btn-ember" disabled={loading} style={{ flex: 2, justifyContent: 'center', padding: '14px 20px' }}>
                {loading ? t('common.loading') : t('auth.register')} {!loading && <span className="arrow">→</span>}
              </button>
            </div>
          </Form>
        )}

        <p style={{ textAlign: 'center', marginTop: 24, fontSize: 14, color: 'var(--color-faded-steel)' }}>
          <Link to="/login" style={{ color: 'var(--color-shocking-green)' }}>{t('auth.toLogin')}</Link>
        </p>
      </div>
    </div>
  )
}
