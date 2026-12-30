import { Button, Flex } from '@chakra-ui/react'
import { Check } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { Person, Task } from '@/api/types'
import { taskButtonStyle } from '@/pages/taskButtonStyle'
import { useTaskActions } from '@/pages/useTaskActions'
import { useRole } from '@/shell/role'

/**
 * Everything that the user can do with a task, with the sheets for it. Nothing
 * when another person took the task and the user cannot release it.
 */
export function TaskButtons({ task, user }: { task: Task; user: Person }) {
  const { t } = useTranslation()
  const { role } = useRole()
  const actions = useTaskActions(task, user)
  const { takenBy, result } = task
  const isMine = takenBy?.id === user.id
  return (
    <Flex gap="2" wrap="wrap" _empty={{ display: 'none' }}>
      {!takenBy && (
        <Button
          {...taskButtonStyle}
          loading={actions.isSavingOwner}
          onClick={actions.take}
        >
          {t('task.take')}
        </Button>
      )}
      {isMine && !result && (
        <>
          <Button {...taskButtonStyle} onClick={actions.markDone}>
            <Check />
            {t('task.result.done')}
          </Button>
          <Button
            {...taskButtonStyle}
            variant="outline"
            aria-haspopup="dialog"
            onClick={actions.openResult}
          >
            {t('task.notDone')}
          </Button>
          {/* Away from the results, so that nobody returns it by accident. */}
          <Button
            {...taskButtonStyle}
            variant="ghost"
            ms="auto"
            loading={actions.isSavingOwner}
            onClick={actions.giveBack}
          >
            {t('task.return')}
          </Button>
        </>
      )}
      {role === 'staff' && takenBy && !isMine && !result && (
        <Button
          {...taskButtonStyle}
          variant="outline"
          aria-haspopup="dialog"
          onClick={actions.openRelease}
        >
          {t('task.release')}
        </Button>
      )}
      {result && (isMine || result.author.id === user.id) && (
        <Button
          {...taskButtonStyle}
          variant="outline"
          aria-haspopup="dialog"
          onClick={actions.openResult}
        >
          {t('task.change')}
        </Button>
      )}
      {actions.sheets}
    </Flex>
  )
}
