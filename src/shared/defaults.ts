export type Preferences = typeof defaultPreferences

export const defaultPreferences = {
  enable: true,
  enableFolderUrl: true,
  enableTxtExt: true,
  centered: true,
  wideTables: false,
  codeWrap: false,
  refresh: false,
  refreshInterval: 0.5,
  sideCollapsed: false,
  sideWidth: 260,
  charsetCompat: false,
  enableCustomCSS: false,
  customCSS: '',
  pageTheme: 'auto', // 'auto' | 'light' | 'dark'
  globalTheme: 'classic', // 'classic' | 'registration' | 'blueprint' | 'specimen'
  pageStyle: 'default', // 'default' | 'github' | 'lightmind' | 'bloom-ink' | 'maple'
  codeBlockDayTheme: 'github',
  codeBlockNightTheme: 'github-dark',
  textFont: 'Default',
  textSize: 'Normal', // Tiny | Small | Normal | Large | X-Large | XX-Large
  language: '',
  mode: 'md', // 'md' | 'txt'
  plugins: {
    breaks: { enable: false, options: {} },
    linkify: { enable: true, options: { fuzzyLink: true, fuzzyIP: false, fuzzyEmail: true } },
    typographer: { enable: true, options: {} },
    emoji: { enable: true, options: {} },
    sup: { enable: true, options: {} },
    sub: { enable: true, options: {} },
    ins: { enable: true, options: {} },
    mark: { enable: true, options: {} },
    taskLists: { enable: true, options: { label: true } },
    deflist: { enable: true, options: {} },
    multimdTable: { enable: true, options: {} },
    katex: { enable: true, options: { throwOnError: false, bareBlocks: false } },
    mermaid: { enable: true, options: { theme: 'auto' } },
    plantuml: { enable: false, options: {} },
    toc: { enable: true, options: { includeLevel: [1, 2] } },
    footnote: { enable: true, options: {} },
    frontMatter: { enable: true, options: {} },
  },
}
