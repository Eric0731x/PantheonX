import { message, notification } from 'antd'

export const toast = {
  success: (content: string) => message.success(content, 2.5),
  error: (content: string) => message.error(content, 4),
  errorRetry: (content: string, retry: () => void) =>
    notification.error({ message: content, description: content, btn: undefined, duration: 4, onClick: retry }),
  warning: (content: string) => message.warning(content, 3),
  info: (content: string) => message.info(content, 2.5),
}
