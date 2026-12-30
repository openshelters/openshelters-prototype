// npm run i18n:check
// Compares every language in src/locales with English. Missing and outdated
// translations are only listed, because the texts change often while the app is
// being built. Before the app is shown to people, they must be errors too:
// npm run i18n:check -- --strict
import { globSync, readFileSync } from 'node:fs'
import { compareMessages } from './compareMessages.ts'
import { readXliff } from './messages.ts'

const isStrict = process.argv.includes('--strict')
const read = (file: string) => readXliff(readFileSync(file, 'utf8'))

const english = (await read('src/locales/en/common.xlf')).messages
// English is compared with itself too: this finds errors in its ICU syntax.
const files = globSync('src/locales/*/common.xlf')

let errorCount = 0
let toTranslateCount = 0
for (const file of files) {
  const { errors, toTranslate } = compareMessages(english, await read(file))
  for (const text of errors) console.error(`error  ${file}: ${text}`)
  for (const text of toTranslate) console.warn(`later  ${file}: ${text}`)
  errorCount += errors.length
  toTranslateCount += toTranslate.length
}

console.log(
  `Checked ${Object.keys(english).length} texts in ${files.length} languages: ` +
    `${errorCount} errors, ${toTranslateCount} to translate.`,
)
if (errorCount > 0 || (isStrict && toTranslateCount > 0)) process.exitCode = 1
