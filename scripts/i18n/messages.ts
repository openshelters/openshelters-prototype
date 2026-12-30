import {
  createLiteralElement,
  isArgumentElement,
  isDateElement,
  isLiteralElement,
  isNumberElement,
  isPluralElement,
  isPoundElement,
  isSelectElement,
  isTimeElement,
  parse,
  type MessageFormatElement,
} from '@formatjs/icu-messageformat-parser'
import { printAST } from '@formatjs/icu-messageformat-parser/printer.js'
import xliff12ToJs from 'xliff/xliff12ToJs'

/** Texts by key. The texts use the ICU MessageFormat syntax. */
export type Messages = Record<string, string>

export type Translation = {
  language: string
  /** The English text that each translation was made from. */
  sources: Messages
  messages: Messages
}

/** Reads one XLIFF file. In the English file, the messages are the sources. */
export async function readXliff(xml: string): Promise<Translation> {
  const { sourceLanguage, targetLanguage, resources } = await xliff12ToJs(xml, {
    inlineAsString: true,
  })
  const sources: Messages = {}
  const targets: Messages = {}
  for (const units of Object.values(resources)) {
    for (const [key, { source, target }] of Object.entries(units)) {
      if (source) sources[key] = source
      if (target) targets[key] = target
    }
  }
  return {
    language: targetLanguage ?? sourceLanguage,
    sources,
    messages: targetLanguage ? targets : sources,
  }
}

// The same option as in i18next-icu: tags such as <b> are normal text for the
// parser, and react-i18next replaces them later.
export const parseMessage = (text: string) => parse(text, { ignoreTag: true })

/** Changes every part of a message, also inside plural and select forms. */
function mapElements(
  elements: MessageFormatElement[],
  change: (element: MessageFormatElement) => MessageFormatElement[],
): MessageFormatElement[] {
  return elements.flatMap((element) => {
    if (!isPluralElement(element) && !isSelectElement(element)) {
      return change(element)
    }
    const options = Object.fromEntries(
      Object.entries(element.options).map(([form, { value }]) => [
        form,
        { value: mapElements(value, change) },
      ]),
    )
    return [{ ...element, options }]
  })
}

const firstStrongIsolate = '⁨'
const popDirectionalIsolate = '⁩'

/**
 * Puts invisible direction marks (FSI…PDI) around every value of a message, so
 * that a Latin name does not move the text near it in an Arabic sentence.
 */
export function isolateValues(text: string): string {
  const isolated = mapElements(parseMessage(text), (element) => {
    const showsValue =
      isArgumentElement(element) ||
      isNumberElement(element) ||
      isDateElement(element) ||
      isTimeElement(element) ||
      isPoundElement(element)
    if (!showsValue) return [element]
    return [
      createLiteralElement(firstStrongIsolate),
      element,
      createLiteralElement(popDirectionalIsolate),
    ]
  })
  return printAST(isolated)
}

const letters = 'abcdefghijklmnoprstuwyzABCDEFGHIJKLMNOPRSTUWYZ'
const accents = 'åƀçðéƒĝĥïĵķļɱñöþŕšţüŵýžÅƁÇÐÉƑĜĤÏĴĶĻṀÑÖÞŔŠŢÛŴÝŽ'
const tag = /<\/?\w+\s*\/?>/g
const tagOrLetter = new RegExp(`${tag.source}|[a-z]`, 'gi')

const addAccents = (text: string) =>
  text.replace(tagOrLetter, (match) => {
    const index = match.length === 1 ? letters.indexOf(match) : -1
    return index === -1 ? match : accents[index]
  })

/** The length of the text without values and tags; the longest plural form. */
function textLength(elements: MessageFormatElement[]): number {
  let length = 0
  for (const element of elements) {
    if (isLiteralElement(element)) {
      length += element.value.replace(tag, '').length
    } else if (isPluralElement(element) || isSelectElement(element)) {
      const forms = Object.values(element.options)
      length += Math.max(...forms.map(({ value }) => textLength(value)))
    }
  }
  return length
}

// docs/ui_rules.md → i18n: short strings grow most in real translations.
function growth(length: number) {
  if (length <= 5) return 3
  if (length <= 10) return 2.2
  if (length <= 20) return 1.8
  if (length <= 50) return 1.5
  return 1.3
}

const filler = ' ļöŕéɱ ïþšüɱ ðöļöŕ šïţ åɱéţ çöñšéçţéţüŕ åðïþïšçïñĝ éļïţ'

/** Turns an English message into a test message: "Shy" → "[Šĥý ļöŕéɱ]". */
export function pseudoLocalize(text: string): string {
  const elements = parseMessage(text)
  const length = textLength(elements)
  const extraLength = Math.round(length * (growth(length) - 1))
  const extra = filler
    .repeat(Math.ceil(extraLength / filler.length))
    .slice(0, extraLength)
    // A space before "]" would let the bracket move to a new line alone.
    .replace(/ $/, 'ö')

  return printAST([
    createLiteralElement('['),
    ...mapElements(elements, (element) =>
      isLiteralElement(element)
        ? [createLiteralElement(addAccents(element.value))]
        : [element],
    ),
    createLiteralElement(`${extra}]`),
  ])
}
