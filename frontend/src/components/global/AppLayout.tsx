import { Outlet, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { App, ConfigProvider, Modal, theme } from 'antd'
import { useThemeStore } from '@/stores/themeStore'
import { useAuthStore } from '@/stores/authStore'
import { useLangStore } from '@/stores/langStore'
import { useTranslation } from 'react-i18next'
import Navbar from './Navbar'
import zhCN from 'antd/locale/zh_CN'
import enUS from 'antd/locale/en_US'
import '@/styles/globals.css'

export default function AppLayout() {
  const { theme: appTheme } = useThemeStore()
  const { lang } = useLangStore()
  const { logout } = useAuthStore()
  const navigate = useNavigate()
  const { t } = useTranslation()
  const [sessionExpired, setSessionExpired] = useState(false)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', appTheme)
  }, [appTheme])

  useEffect(() => {
    const handler = () => setSessionExpired(true)
    window.addEventListener('px:session-expired', handler)
    return () => window.removeEventListener('px:session-expired', handler)
  }, [])

  const handleSessionOk = () => {
    setSessionExpired(false)
    logout()
    navigate('/login')
  }

  const antTheme = {
    algorithm: appTheme === 'dark' ? theme.darkAlgorithm : theme.defaultAlgorithm,
    token: {
      colorPrimary: '#0ae448',
      borderRadius: 100,
      fontFamily: '"Geist", "Geist Sans", ui-sans-serif, system-ui, sans-serif',
      colorBgBase: appTheme === 'dark' ? '#0e100f' : '#ffffff',
      colorTextBase: appTheme === 'dark' ? '#fffce1' : '#0e100f',
    },
  }

  return (
    <ConfigProvider theme={antTheme} locale={lang === 'zh-CN' ? zhCN : enUS}>
      <App>
        <Navbar />
        <main>
          <Outlet />
        </main>
        <Modal
          open={sessionExpired}
          title={t('error.G002')}
          onOk={handleSessionOk}
          onCancel={handleSessionOk}
          okText={t('auth.signin')}
          cancelButtonProps={{ style: { display: 'none' } }}
          closable={false}
        >
          <p>{t('error.G002')}</p>
        </Modal>
      </App>
    </ConfigProvider>
  )
}
