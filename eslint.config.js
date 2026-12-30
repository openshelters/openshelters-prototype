import css from '@eslint/css'
import js from '@eslint/js'
import prettier from 'eslint-config-prettier'
import jsxA11y from 'eslint-plugin-jsx-a11y-x'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'
import globals from 'globals'
import tseslint from 'typescript-eslint'

// The UI rules behind these bans: docs/ui_rules.md → RTL and Colours.

const physicalProps = [
  'left|right|ml|mr|pl|pr',
  '(margin|padding|scrollMargin|scrollPadding)(Left|Right)',
  'border(Left|Right)(Width|Style|Color)?',
  'border(Top|Bottom)(Left|Right)Radius',
  'border(Left|Right)Radius',
  'rounded(Left|Right|TopLeft|TopRight|BottomLeft|BottomRight)',
].join('|')
const physicalValueProps = 'textAlign|float|clear|placement|justifyContent'
const colorProps =
  'color|bg|bgColor|background|backgroundColor|fill|stroke|\\w+Color|bgGradient|gradient(From|To|Via)|(box|text)?[sS]hadow'

const directionMessage =
  'Use a logical property or value (ps/pe, ms/me, insetStart, "start"/"end"), so that the layout works in RTL.'
const colorMessage =
  'Use a colour role (colorPalette.*, bg, fg, border), not a raw colour value.'

// A style can be a JSX prop (<Box ml="2">) or a key in an object
// (css={{ ml: '2' }}), with or without quotes.
const styleNames = (names) => [
  `JSXAttribute[name.name=/^(${names})$/]`,
  `ObjectExpression > Property[key.name=/^(${names})$/]`,
  `ObjectExpression > Property[key.value=/^(${names})$/]`,
]

const directionRules = [
  ...styleNames(physicalProps),
  ...styleNames(physicalValueProps).map(
    (style) => `${style} Literal[value=/^(left|right)(-|$)/]`,
  ),
].map((selector) => ({ selector, message: directionMessage }))

const colorFunction = '(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)[(]'
const hexColor = '#([0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\\b'
const namedColor =
  '^(white|black|gray|grey|red|orange|yellow|green|teal|blue|cyan|purple|pink)$'
const paletteShade =
  '^(white|black|gray|red|orange|yellow|green|teal|blue|cyan|purple|pink)(Alpha)?[.]\\d+'

const colorRules = [
  `Literal[value=/${hexColor}|\\b${colorFunction}/]`,
  `TemplateElement[value.raw=/${hexColor}|\\b${colorFunction}/]`,
  ...styleNames(colorProps).map(
    (style) => `${style} Literal[value=/${namedColor}|${paletteShade}/]`,
  ),
].map((selector) => ({ selector, message: colorMessage }))

export default defineConfig([
  globalIgnores([
    '.claude',
    'dist',
    'playwright-report',
    'screenshots',
    'test-results',
  ]),
  {
    files: ['**/*.{js,ts,tsx}'],
    extends: [js.configs.recommended, tseslint.configs.recommended],
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    extends: [
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
      jsxA11y.configs.recommended,
    ],
    languageOptions: { globals: globals.browser },
    rules: {
      'no-restricted-syntax': ['error', ...directionRules, ...colorRules],
    },
  },
  {
    // The theme is the one place that may define raw colours.
    files: ['src/theme/**/*.{ts,tsx}'],
    rules: { 'no-restricted-syntax': ['error', ...directionRules] },
  },
  {
    files: ['**/*.css'],
    plugins: { css },
    language: 'css/css',
    extends: ['css/recommended'],
    rules: { 'css/prefer-logical-properties': 'error' },
  },
  prettier,
])
