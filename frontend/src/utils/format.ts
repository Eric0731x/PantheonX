export const fmtNumber = (n: number, lang: string) =>
  new Intl.NumberFormat(lang === 'zh-CN' ? 'zh-CN' : 'en-US').format(n)

export const fmtDate = (iso: string, lang: string) =>
  new Intl.DateTimeFormat(lang === 'zh-CN' ? 'zh-CN' : 'en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
  }).format(new Date(iso))

export const fmtDateTime = (iso: string, lang: string) =>
  new Intl.DateTimeFormat(lang === 'zh-CN' ? 'zh-CN' : 'en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  }).format(new Date(iso))

export const maskCode = (code: string) =>
  code.length > 8 ? code.slice(0, 4) + '****' + code.slice(-4) : '****'
