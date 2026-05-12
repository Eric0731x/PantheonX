import { useState, useEffect } from 'react'
import { Form, Input, Alert } from 'antd'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuthStore } from '@/stores/authStore'
import { toast } from '@/utils/toast'

export default function Login() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const { login, user } = useAuthStore()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [form] = Form.useForm()

  useEffect(() => {
    if (user) {
      const redirect = params.get('redirect') || (user.role === 'admin' ? '/admin/levels' : user.role === 'operator' ? '/operator' : '/home')
      navigate(redirect, { replace: true })
    }
  }, [user])

  const handleSubmit = async (values: { email: string; password: string }) => {
    setLoading(true)
    setError('')
    try {
      await login(values.email, values.password)
      const redirect = params.get('redirect') || '/home'
      navigate(redirect, { replace: true })
    } catch (e: any) {
      const code = e.response?.data?.code
      const msg = code === 4002 ? t('error.A003') : t('error.A002')
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, background: 'var(--color-absolute-zero)' }}>
      <div style={{ width: '100%', maxWidth: 400 }}>
        <div style={{ marginBottom: 40, textAlign: 'center' }}>
          <Link to="/" style={{ display: 'inline-block', marginBottom: 32, color: 'var(--color-frosted-canvas)', fontSize: 20, fontWeight: 600, textDecoration: 'none' }}>
            Panthe<span style={{ color: 'var(--color-mint-burst)' }}>onX</span>
          </Link>
          <div className="page-eyebrow" style={{ marginBottom: 8 }}>// Member access</div>
          <h1 style={{ fontFamily: 'var(--font-mori)', fontWeight: 600, fontSize: 32, letterSpacing: '-0.64px', margin: 0, color: 'var(--color-frosted-canvas)' }}>
            {t('auth.signinTitle')}
          </h1>
        </div>

        {error && <Alert message={error} type="error" style={{ marginBottom: 24, borderRadius: 12 }} />}

        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item
            name="email"
            label={t('auth.email')}
            rules={[
              { required: true, message: t('error.A004') },
              { type: 'email', message: t('error.A004') },
            ]}
          >
            <Input type="email" placeholder={t('auth.emailPlaceholder')} autoComplete="email" size="large" />
          </Form.Item>
          <Form.Item
            name="password"
            label={t('auth.password')}
            rules={[{ required: true, message: t('error.A005') }]}
          >
            <Input.Password placeholder="••••••••" autoComplete="current-password" size="large" />
          </Form.Item>
          <button
            type="submit"
            className="btn btn-ember"
            disabled={loading}
            style={{ width: '100%', justifyContent: 'center', padding: '15px 24px', fontSize: 15, marginTop: 8 }}
          >
            {loading ? t('common.loading') : t('auth.submit')} {!loading && <span className="arrow">→</span>}
          </button>
        </Form>

        <p style={{ textAlign: 'center', marginTop: 24, fontSize: 14, color: 'var(--color-faded-steel)' }}>
          <Link to="/register" style={{ color: 'var(--color-shocking-green)' }}>{t('auth.toRegister')}</Link>
        </p>
      </div>
    </div>
  )
}
