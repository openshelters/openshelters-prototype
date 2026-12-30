// npm run i18n:check
// Compares every language in src/locales with English.
import { globSync, readFileSync } from 'node:fs'
import { compareMessages } from './compareMessages.ts'
import { readXliff } from './messages.ts'

const read = (file: string) => readXliff(readFileSync(file, 'utf8'))

const englishFile = 'src/locales/en/common.xlf'
const english = await read(englishFile)
// English is compared with itself too: this finds errors in its ICU syntax.
const files = globSync('src/locales/*/common.xlf')

let problemCount = 0
for (const file of files) {
  for (const problem of compareMessages(english, await read(file))) {
    console.error(`${file}: ${problem}`)
    problemCount++
  }
}

const keyCount = Object.keys(english).length
console.log(
  `Checked ${keyCount} texts in ${files.length} languages: ${problemCount} problems.`,
)
if (problemCount > 0) process.exitCode = 1
