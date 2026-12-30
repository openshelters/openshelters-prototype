import {
  Badge,
  Box,
  Card,
  Heading,
  HStack,
  Span,
  Stack,
  Text,
} from '@chakra-ui/react'
import { HandHeart, MapPin, UserRound } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import type { Person, Task } from '@/api/types'
import { SafetyWarnings } from '@/components/SafetyWarnings'
import { useFormat } from '@/i18n/format'
import { AnimalPhoto } from '@/pages/AnimalPhoto'
import { TaskAlertLabel } from '@/pages/TaskAlertLabel'
import { TaskResultLabel } from '@/pages/TaskResultLabel'
import type { TaskAlert } from '@/pages/taskAlerts'
import { taskIcons } from '@/pages/taskIcons'
import { TaskButtons } from '@/pages/variants/TaskButtons'
import { useRole } from '@/shell/role'

/** b: a card with everything about the task, because there is no panel. */
export function BoardCard({
  task,
  user,
  alert,
}: {
  task: Task
  user: Person
  alert: TaskAlert | null
}) {
  const { t } = useTranslation()
  const { formatTime } = useFormat()
  const { role } = useRole()
  const { type, dueAt, place, instructions, animal, takenBy, result } = task
  const Icon = taskIcons[type]
  return (
    <Card.Root as="li" bg={result ? 'bg.subtle' : undefined}>
      <Card.Body gap="3" p="4">
        <HStack gap="2" align="flex-start">
          <Box asChild flexShrink="0" mt="1">
            <Icon size="20" />
          </Box>
          <Heading as="h3" size="lg" flex="1">
            {t(`task.type.${type}`)}
          </Heading>
          <Text fontWeight="semibold" whiteSpace="nowrap">
            {formatTime(new Date(dueAt))}
          </Text>
        </HStack>
        <HStack gap="2" wrap="wrap" _empty={{ display: 'none' }}>
          {alert && <TaskAlertLabel alert={alert} />}
          {result && <TaskResultLabel type={result.type} />}
          {role === 'staff' && task.isForVolunteers && (
            <Badge size="lg" variant="outline">
              <HandHeart size="16" />
              {t('task.forVolunteers')}
            </Badge>
          )}
          {animal && <SafetyWarnings warnings={animal.warnings} />}
        </HStack>
        {animal && (
          <HStack asChild gap="3" rounded="l2" focusVisibleRing="outside">
            <Link to={`/animals/${animal.id}`}>
              <AnimalPhoto animal={animal} boxSize="12" flexShrink="0" />
              <Stack gap="0" minW="0">
                <Span
                  fontWeight="medium"
                  textDecoration="underline"
                  overflowWrap="anywhere"
                >
                  <bdi>{animal.name}</bdi>
                </Span>
                {animal.cage && (
                  <Span color="fg.muted" textStyle="sm">
                    {t('animal.cage', { cage: animal.cage })}
                  </Span>
                )}
              </Stack>
            </Link>
          </HStack>
        )}
        <Stack gap="1">
          <HStack gap="2" color="fg.muted">
            <Box asChild flexShrink="0">
              <MapPin size="16" />
            </Box>
            <Text dir="auto">{place}</Text>
          </HStack>
          {instructions && <Text dir="auto">{instructions}</Text>}
          {result?.comment && <Text dir="auto">{result.comment}</Text>}
          {takenBy && takenBy.id !== user.id && (
            <HStack gap="2">
              <Box asChild flexShrink="0">
                <UserRound size="16" />
              </Box>
              <Text overflowWrap="anywhere">
                {t('task.owner', { name: takenBy.name })}
              </Text>
            </HStack>
          )}
        </Stack>
        <TaskButtons task={task} user={user} />
      </Card.Body>
    </Card.Root>
  )
}
