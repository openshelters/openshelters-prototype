import { Box, Heading, Link, Stack, Text } from '@chakra-ui/react'
import { OctagonAlert } from 'lucide-react'
import Markdown, { type Components } from 'react-markdown'

// The article looks like normal text from a text editor. Only a quote has its own
// look: in an article, it is a warning.
const components: Components = {
  p: ({ children }) => <Text>{children}</Text>,
  h2: ({ children }) => (
    <Heading as="h2" textStyle="lg" fontWeight="semibold" mt="2">
      {children}
    </Heading>
  ),
  ul: ({ children }) => (
    <Stack
      as="ul"
      listStyleType="disc"
      gap="1.5"
      ps="5"
      css={{ '& > li::marker': { color: 'fg.muted' } }}
    >
      {children}
    </Stack>
  ),
  ol: ({ children }) => (
    <Stack
      as="ol"
      listStyleType="decimal"
      gap="2.5"
      ps="6"
      css={{ '& > li::marker': { fontWeight: 'semibold' } }}
    >
      {children}
    </Stack>
  ),
  li: ({ children }) => (
    <Box as="li" ps="1">
      {children}
    </Box>
  ),
  a: ({ children, href }) => (
    <Link href={href} variant="underline">
      {children}
    </Link>
  ),
  blockquote: ({ children }) => (
    <Box
      as="blockquote"
      display="flex"
      gap="3"
      p="4"
      rounded="l3"
      colorPalette="red"
      bg="colorPalette.subtle"
      color="colorPalette.fg"
    >
      {/* In the middle of the first line. */}
      <Box asChild flexShrink="0" mt="0.5">
        <OctagonAlert size="20" />
      </Box>
      <Stack gap="2" minW="0">
        {children}
      </Stack>
    </Box>
  ),
}

/**
 * The text of an article. Everything that is not in the list, for example a
 * picture, is shown as its plain text or not at all.
 */
export function HelpMarkdown({ children }: { children: string }) {
  return (
    <Stack
      dir="auto"
      gap="4"
      maxW="68ch"
      textStyle="md"
      lineHeight="1.6"
      overflowWrap="anywhere"
    >
      <Markdown
        allowedElements={[...Object.keys(components), 'strong', 'em']}
        unwrapDisallowed
        components={components}
      >
        {children}
      </Markdown>
    </Stack>
  )
}
