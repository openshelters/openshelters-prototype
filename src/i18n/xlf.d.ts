// scripts/i18n/vitePlugin.ts makes these imports work.
declare module '*.xlf' {
  const messages: Record<string, string>
  export default messages
}
declare module '*.xlf?pseudo' {
  const messages: Record<string, string>
  export default messages
}
