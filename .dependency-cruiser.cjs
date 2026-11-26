/**
 * 依存の向きの点検（ADR-086・087）。破れたら CI が止まる。
 * 向きは技術整理文書「コンポーネントの分け方」の表に従う:
 *   types ← data ← engine ← tools、types ← record ← tools、types・record ← render ← app（app は engine・data も使う）、types・data ← economy ← app・server、types・data・engine・record ← server
 *   （ui・server は作ったときに足す）
 */
const pkg = (name) => `^packages/${name}/src`;
module.exports = {
  forbidden: [
    { name: 'no-circular', severity: 'error', comment: '循環する依存は禁止', from: {}, to: { circular: true } },
    {
      name: 'types-depends-on-nothing',
      severity: 'error',
      comment: 'types はほかのどのパッケージにも依存しない',
      from: { path: pkg('types') },
      to: { path: '^packages/(?!types/)' },
    },
    {
      name: 'data-only-types',
      severity: 'error',
      comment: 'data が使ってよいのは types だけ',
      from: { path: pkg('data') },
      to: { path: '^packages/(?!(types|data)/)' },
    },
    {
      name: 'engine-only-types-data',
      severity: 'error',
      comment: 'engine が使ってよいのは types と data だけ',
      from: { path: pkg('engine') },
      to: { path: '^packages/(?!(types|data|engine)/)' },
    },
    {
      name: 'record-only-types',
      severity: 'error',
      comment: 'record が使ってよいのは types だけ（エンジンを知らずに記録を読み書きできるように）',
      from: { path: pkg('record') },
      to: { path: '^packages/(?!(types|record)/)' },
    },
    {
      name: 'economy-only-types-data',
      severity: 'error',
      comment: 'economy が使ってよいのは types と data だけ（本体とサーバーで同じお金の計算を使う、ADR-127）',
      from: { path: pkg('economy') },
      to: { path: '^packages/(?!(types|data|economy)/)' },
    },
    {
      name: 'render-only-types-record',
      severity: 'error',
      comment: 'render が使ってよいのは types と record（と three）だけ。記録だけを見て描き、エンジンを知らない',
      from: { path: pkg('render') },
      to: { path: '^packages/(?!(types|record|render)/)' },
    },
    {
      name: 'render-no-node',
      severity: 'error',
      comment: 'render は Node を知らない（ブラウザと Electron の画面で動く）',
      from: { path: pkg('render') },
      to: { dependencyTypes: ['core'] },
    },
    {
      name: 'server-only-core',
      severity: 'error',
      comment: 'server が使ってよいのは types・data・engine・record・economy（と Node）だけ。画面や道具を知らない',
      from: { path: pkg('server') },
      to: { path: '^packages/(?!(types|data|engine|record|economy|server)/)' },
    },
    {
      name: 'nothing-depends-on-server',
      severity: 'error',
      comment: 'server はほかのパッケージから使わない（本体とは HTTP でだけつながる）',
      from: { path: '^packages/(?!server/)' },
      to: { path: '^packages/server/' },
    },
    {
      name: 'nothing-depends-on-app',
      severity: 'error',
      comment: 'app は一番上。ほかのパッケージは app を使わない',
      from: { path: '^packages/(?!app/)' },
      to: { path: '^packages/app/' },
    },
    {
      name: 'pure-packages-no-node',
      severity: 'error',
      comment:
        'types・data・engine・record・economy は Node を知らない（ブラウザ・Electron・サーバーで同じものを使うため）',
      from: { path: '^packages/(types|data|engine|record|economy)/src' },
      to: { dependencyTypes: ['core'] },
    },
    {
      name: 'pure-packages-no-npm',
      severity: 'error',
      comment: 'types・data・engine・record・economy は外部ライブラリに頼らない（決定性と移植性のため）',
      from: { path: '^packages/(types|data|engine|record|economy)/src' },
      to: {
        dependencyTypes: ['npm', 'npm-dev', 'npm-optional', 'npm-peer', 'npm-no-pkg', 'npm-unknown'],
        pathNot: '^packages/',
      },
    },
    {
      name: 'mask-data-only-tools',
      severity: 'error',
      comment: 'パーツの見立て（マスクデータ、ADR-121）は分析用。画面に出さないので、使ってよいのは tools だけ',
      from: { path: '^packages/(?!(tools|data)/)' },
      to: { path: '^packages/data/(src/analysis|json/analysis/)' },
    },
    {
      name: 'no-unresolvable',
      severity: 'error',
      comment: '解決できない import',
      from: {},
      to: { couldNotResolve: true },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    exclude: { path: '(\\.test\\.ts$|/test/)' },
    tsConfig: { fileName: 'tsconfig.json' },
    tsPreCompilationDeps: true,
    enhancedResolveOptions: {
      exportsFields: ['exports'],
      conditionNames: ['import', 'require', 'node', 'default'],
      extensions: ['.ts', '.js', '.json'],
    },
  },
};
