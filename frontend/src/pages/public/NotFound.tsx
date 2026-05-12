import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

export default function NotFound() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 24 }}>
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--color-faded-steel)', marginBottom: 16 }}>404</div>
      <h1 className="page-title" style={{ fontSize: 'clamp(40px, 6vw, 80px)', marginBottom: 16 }}>Page <em>not found</em>.</h1>
      <p style={{ color: 'var(--color-faded-steel)', fontSize: 16, marginBottom: 40 }}>{t('error.G005')}</p>
      <button className="btn btn-ember" onClick={() => navigate('/')}>{t('common.goHome')} <span className="arrow">→</span></button>
    </div>
  )
}
