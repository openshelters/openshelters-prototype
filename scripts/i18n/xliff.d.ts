// The package has no types of its own. Only what we use is described here.
declare module 'xliff/xliff12ToJs' {
  type Unit = { source?: string; target?: string }

  export default function xliff12ToJs(
    xml: string,
    options: { inlineAsString: true },
  ): Promise<{
    sourceLanguage: string
    targetLanguage?: string
    resources: Record<string, Record<string, Unit>>
  }>
}
