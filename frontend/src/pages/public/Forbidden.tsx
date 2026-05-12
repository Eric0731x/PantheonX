import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuthStore } from '@/stores/authStore'

export default function Forbidden() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { user } = useAuthStore()

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 24 }}>
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--color-fiery-orange)', marginBottom: 16 }}>403</div>
      <h1 className="page-title" style={{ fontSize: 'clamp(40px, 6vw, 80px)', marginBottom: 16 }}>Access <em style={{ color: 'var(--color-fiery-orange)' }}>denied</em>.</h1>
      <p style={{ color: 'var(--color-faded-steel)', fontSize: 16, marginBottom: 12 }}>{t('error.G003')}</p>
      {user && (
        <p style={{ fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.12em', color: 'var(--color-faded-steel)', marginBottom: 40 }}>
          Current role: {user.role}
        </p>
      )}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
        <button className="btn btn-ember" onClick={() => navigate(-1)}>← {t('common.back')}</button>
        <button className="btn btn-ghost" onClick={() => navigate('/')}>{t('common.goHome')}</button>
      </div>
    </div>
  )
}
