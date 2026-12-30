import { useTranslation } from 'react-i18next'
import { MessagePage } from '@/components/MessagePage'
import { sections, type SectionId } from '@/shell/sections'

/** The page of every section that is planned but not ready. */
export function ComingSoonPage({ section }: { section: SectionId }) {
  const { t } = useTranslation()
  return (
    <MessagePage
      Icon={sections[section].Icon}
      title={t(`section.${section}`)}
      description={t('comingSoon.description')}
    />
  )
}
