import { useId, type ReactNode } from 'react'
import {
  Box,
  Flex,
  Heading,
  HStack,
  Skeleton,
  Stack,
  Text,
  type FlexProps,
} from '@chakra-ui/react'
import { useTranslation } from 'react-i18next'

/** A block of the home screen and of Help. */
export function HomeCard(props: FlexProps) {
  return (
    <Flex
      as="section"
      direction="column"
      overflow="hidden"
      bg="bg.panel"
      borderWidth="1px"
      borderColor="border.muted"
      rounded="2xl"
      shadow="xs"
      {...props}
    />
  )
}

/**
 * A block with a title and rows (CardRow.tsx). Without rows, it says so in one
 * sentence.
 */
export function HomeListCard<Item>({
  icon,
  title,
  count,
  items,
  emptyText,
  action,
  columns,
  children,
}: {
  /** At the start of the title. */
  icon?: ReactNode
  title: string
  /** When it is not the number of the rows. null: the title has no number. */
  count?: number | null
  /** undefined while the data loads. */
  items: Item[] | undefined
  /** Not needed for a block that is hidden when it is empty. */
  emptyText?: string
  /** A link at the end of the title. */
  action?: ReactNode
  /** The number of columns on each size of the screen. */
  columns?: FlexProps['gridTemplateColumns']
  children: (item: Item) => ReactNode
}) {
  const { t } = useTranslation()
  const titleId = useId()
  return (
    <HomeCard aria-labelledby={titleId} aria-busy={!items} height="full">
      <HStack
        justify="space-between"
        // A long title takes the whole line, and the link goes under it.
        wrap="wrap"
        columnGap="3"
        rowGap="0"
        minH="3.25rem"
        px={{ base: '4', md: '5' }}
        py="1"
      >
        <HStack gap="3" minW="0">
          {icon}
          <Heading as="h2" id={titleId} size="md" py="2">
            {items && count !== null
              ? t('filter.option', {
                  name: title,
                  count: count ?? items.length,
                })
              : title}
          </Heading>
        </HStack>
        {action}
      </HStack>
      {!items && (
        <Stack gap="4" px={{ base: '4', md: '5' }} pb="5">
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} height="14" />
          ))}
        </Stack>
      )}
      {items?.length === 0 && (
        <Text color="fg.muted" px={{ base: '4', md: '5' }} pb="5">
          {emptyText}
        </Text>
      )}
      {items && items.length > 0 && (
        <Box
          as="ul"
          listStyleType="none"
          // The rows share the free height when the card next to it is higher.
          flex="1"
          display="grid"
          gridTemplateColumns={columns ?? 'minmax(0, 1fr)'}
        >
          {items.map(children)}
        </Box>
      )}
    </HomeCard>
  )
}
