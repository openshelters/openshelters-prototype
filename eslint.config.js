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
  // The same CSS properties with hyphens: css={{ 'margin-left': 4 }}.
  '(scroll-)?(margin|padding)-(left|right)',
  'border-((top|bottom)-)?(left|right)(-(width|style|color|radius))?',
].join('|')
const physicalValueProps = [
  'textAlign|text-align|float|clear|placement',
  'justify(Content|Items|Self)|justify-(content|items|self)',
  'transformOrigin|transform-origin|objectPosition|object-position',
  'backgroundPosition|background-position|bgPos',
].join('|')
const gradientProps = 'bgGradient|backgroundGradient|textGradient'
const colorProps = [
  'color|bg|bgColor|background|backgroundColor|fill|stroke|[\\w-]+(C|-c)olor',
  'gradient(From|To|Via)|bgGradient|(bg|background|background-)[iI]mage',
  '(box|text)?-?[sS]hadow|outline',
  'border(-?([tT]op|[bB]ottom|[sS]tart|[eE]nd|[iI]nline|[bB]lock|X|Y))?',
].join('|')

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
// The text can be in quotes ('left') or in backticks (`left`).
const text = (pattern) =>
  `:matches(Literal[value=/${pattern}/], TemplateElement[value.raw=/${pattern}/])`

const directionRules = [
  ...styleNames(physicalProps),
  ...styleNames(physicalValueProps).map(
    (style) => `${style} ${text('\\b(left|right)\\b')}`,
  ),
  ...styleNames(gradientProps).map(
    (style) => `${style} ${text('^to-[tb]?[lr]$')}`,
  ),
  text('gradient[(]to ((top|bottom) )?(left|right)'),
].map((selector) => ({ selector, message: directionMessage }))

const colorFunction = '(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)[(]'
const hexColor = '#([0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\\b'
const palette =
  'white|black|gray|red|orange|yellow|green|teal|blue|cyan|purple|pink'
// All other colour names of CSS.
const cssColor = `
  aliceblue antiquewhite aqua aquamarine azure beige bisque blanchedalmond
  blueviolet brown burlywood cadetblue chartreuse chocolate coral cornflowerblue
  cornsilk crimson darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey
  darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon
  darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet
  deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite
  forestgreen fuchsia gainsboro ghostwhite gold goldenrod greenyellow grey
  honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen
  lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray
  lightgreen lightgrey lightpink lightsalmon lightseagreen lightskyblue
  lightslategray lightslategrey lightsteelblue lightyellow lime limegreen linen
  magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple
  mediumseagreen mediumslateblue mediumspringgreen mediumturquoise
  mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy
  oldlace olive olivedrab orangered orchid palegoldenrod palegreen paleturquoise
  palevioletred papayawhip peachpuff peru plum powderblue rebeccapurple rosybrown
  royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue
  slateblue slategray slategrey snow springgreen steelblue tan thistle tomato
  turquoise violet wheat whitesmoke yellowgreen`
  .trim()
  .split(/\s+/)
  .join('|')
// A whole word, also inside a longer value: '1px solid red'. \x2F is "/".
const namedColor = `(^|[\\s,(])(${palette}|${cssColor})(?=$|[\\s,)!\\x2F])`
// red.500, {colors.red.500}, var(--chakra-colors-red-500)
const paletteShade = `\\b(${palette})(Alpha|-alpha)?[.-]\\d`

const colorRules = [
  text(`${hexColor}|\\b${colorFunction}`),
  ...styleNames(colorProps).map(
    (style) => `${style} ${text(`${namedColor}|${paletteShade}`)}`,
  ),
].map((selector) => ({ selector, message: colorMessage }))

const cssColorRules = [
  'Declaration Hash',
  `Declaration Function[name=/^${colorFunction.replace('[(]', '$')}/i]`,
  `Declaration Identifier[name=/^(${palette}|${cssColor})$/i]`,
].map((selector) => ({ selector, message: colorMessage }))

// The accessibility rules know only HTML elements. This tells them which
// element a Chakra component renders. Add a component here when you start to
// use it, if it renders an image, a link, a heading or a plain container.
const chakraElements = {
  Image: 'img',
  Link: 'a',
  LinkOverlay: 'a',
  Heading: 'h2',
  Button: 'button',
  IconButton: 'button',
  Input: 'input',
  Textarea: 'textarea',
  Text: 'p',
  Span: 'span',
  ...Object.fromEntries(
    [
      'Box',
      'Flex',
      'Stack',
      'HStack',
      'VStack',
      'Wrap',
      'Grid',
      'GridItem',
      'SimpleGrid',
      'Center',
      'Container',
      'Card.Root',
      'Card.Header',
      'Card.Body',
      'Card.Footer',
    ].map((name) => [name, 'div']),
  ),
}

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
    settings: {
      'jsx-a11y-x': { polymorphicPropName: 'as', components: chakraElements },
    },
    rules: {
      // A link can also get its address from "to" (React Router) or from its
      // child (<Link asChild>).
      'jsx-a11y-x/anchor-is-valid': [
        'error',
        { specialLink: ['to', 'asChild'] },
      ],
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
    rules: {
      'css/prefer-logical-properties': 'error',
      'no-restricted-syntax': ['error', ...cssColorRules],
    },
  },
  prettier,
])
