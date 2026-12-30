import { useState } from 'react'
import { Box, Button } from '@chakra-ui/react'
import { useTranslation } from 'react-i18next'
import { useCurrentUser, useTasks } from '@/api/queries'
import type { Task } from '@/api/types'
import { StatusAlert } from '@/components/StatusAlert'
import { useFormat } from '@/i18n/format'
import { needsReminder } from '@/pages/taskAlerts'
import { useRole } from '@/shell/role'

type Status = 'sent' | 'notAllowed' | 'notAvailable' | 'noTask'

/**
 * Shows a real notification of the system about one of the tasks. In the real
 * app, the server sends it at the right time, also when the app is closed.
 */
export function ExampleNotificationButton() {
  const { t, i18n } = useTranslation()
  const { formatTime } = useFormat()
  const { role } = useRole()
  const { data: user } = useCurrentUser()
  const { data: tasks } = useTasks(role)
  const [status, setStatus] = useState<Status | null>(null)

  const show = async (task: Task) => {
    const { id, type, animal, dueAt, takenBy, isImportant } = task
    const name = t(`task.type.${type}`)
    const time = formatTime(new Date(dueAt))
    await showNotification(
      animal ? t('task.about', { task: name, name: animal.name }) : name,
      {
        body: [
          t(isImportant ? 'notification.soon' : 'notification.late', { time }),
          t(takenBy ? 'task.ownerIsYou' : 'notification.free'),
        ].join('\n'),
        icon: '/pwa-192x192.png',
        lang: i18n.language,
        dir: i18n.dir(),
        data: { url: `/tasks#${id}` },
      },
    )
  }

  const showExample = async () => {
    setStatus(null)
    const reminders =
      tasks?.filter(
        (task) =>
          needsReminder(task, new Date()) &&
          (!task.takenBy || task.takenBy.id === user?.id),
      ) ?? []
    // A medicine shows best why reminders are needed.
    const task =
      reminders.find(({ isImportant }) => isImportant) ?? reminders[0]
    if (!task) return setStatus('noTask')
    // On an iPhone, only an installed app has it.
    if (!('Notification' in window)) return setStatus('notAvailable')
    if ((await Notification.requestPermission()) !== 'granted') {
      return setStatus('notAllowed')
    }
    try {
      await show(task)
      setStatus('sent')
    } catch {
      setStatus('notAvailable')
    }
  }

  return (
    <>
      {/* Above the button: below it, the message is under the edge of the sheet. */}
      <Box role="status" _empty={{ srOnly: true }}>
        {status && (
          <StatusAlert status={status === 'sent' ? 'info' : 'warning'}>
            {t(`demo.notification.${status}`)}
          </StatusAlert>
        )}
      </Box>
      <Button
        variant="outline"
        size={{ base: 'lg', md: 'md', _pointerCoarse: 'lg' }}
        height="auto"
        minH={{ base: '11', md: '10', _pointerCoarse: '11' }}
        whiteSpace="normal"
        disabled={!tasks || !user}
        onClick={() => void showExample()}
      >
        {t('demo.notification')}
      </Button>
    </>
  )
}

/** Android shows only the notifications of a service worker. */
async function showNotification(title: string, options: NotificationOptions) {
  const registration = await navigator.serviceWorker?.getRegistration()
  if (!registration) throw new Error('No service worker')
  await registration.showNotification(title, options)
}
