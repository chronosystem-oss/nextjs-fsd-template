# アーキテクチャ

[English](architecture.md)

この雛形は Web の製品を最初の commit から境のはっきりした形で始めるための物です。
層は [Feature-Sliced Design](https://feature-sliced.design/)（FSD）に従い 境は文書だけでなく
[eslint-plugin-boundaries](https://www.jsboundaries.dev/) と試験で守ります。

## 範囲

| 含める | 含めない（製品ごとに足す） |
| --- | --- |
| 層の並びと境の lint | 認証 |
| 誤った import で規則が落ちることを確かめる関所の試験 | DB |
| 層ごとの試験の見本 | デザインシステムの作り込み |
| 手元の関門（`pnpm check`） | 配備の台本 |
| 状態を網羅した見本の画面 1 つ | |

## 層

```mermaid
flowchart TD
    route["app/ と proxy.ts（Next.js の route）"] --> app
    app["src/_app（providers・i18n・styles・API の route handler）"] --> pages
    pages["src/_pages（画面）"] --> widgets
    widgets["src/widgets（画面の大きな塊）"] --> features
    features["src/features（利用者の操作: use case・adapter・UI）"] --> entities
    entities["src/entities（業務の規則・型・schema）"] --> shared
    shared["src/shared（UI の部品・HTTP・utils・設定）"]
```

- import は上から下への一方向だけ。逆向きと 同じ層の別の slice への import は lint で落ちる
- slice の外からは `index.ts`（サーバーにだけ置く物は `index.server.ts`）だけを import できる
- `app/` の route は `src/_pages` か `src/_app` から re-export するだけ

### Next.js との置き方

[FSD の Next.js の案内](https://feature-sliced.design/docs/guides/tech/with-nextjs)に従う。

| 置き場 | 中身 |
| --- | --- |
| 根の `app/` | Next.js の route だけ |
| 根の `proxy.ts` | 言語の振り分け。Next.js 16 は proxy（旧 middleware）を根に置く決まり |
| `src/_app/` | FSD の app 層 |
| `src/_pages/` | FSD の pages 層。`_` を付けて Pages Router と見なされないようにする |
| `src/widgets`・`features`・`entities`・`shared` | FSD のまま |

## 関所

| 関所 | 越えてよい物 | 止め方 |
| --- | --- | --- |
| 層の向き | 下の層への import | `boundaries/dependencies` |
| slice の公開の口 | `index.ts` が出した物 | `boundaries/dependencies`（`fileInternalPath`） |
| 層の外の file | 無し | `boundaries/no-unknown-files` |
| Server と Client | JSON にできる props だけ | Client の部品の props は DTO の型にする |
| サーバーにだけ置く物 | 無し | `import 'server-only'`。ブラウザ側で読むと `next build` が落ちる |
| 外への口（API・時計・保存） | port の interface | adapter は slice の `api` に置く。`model` の use case と entities は `shared/api` と `../api` を読めない |
| 外から入る値 | zod で検査した型 | route handler と API の応答で parse する |
| file の大きさ | 1 file 300 行 | `scripts/check-lines.mjs`。例外は理由付きで 一覧は減らす向きにだけ変える |

`tests/boundaries` はわざと誤った import を lint する。規則が効かなくなると `pnpm check` が落ちる。

## 単方向のデータの流れ（UDF）

```mermaid
flowchart LR
    V[画面] -- action --> R[reducer]
    R -- 新しい state --> V
    V -- command --> E[use case]
    E -- 結果の action --> R
```

- 状態は `dispatch(action)` でだけ変える
- reducer は純粋な関数にし Vitest で試す
- 状態は判別できる union にし `switch` の最後の `assertNever` で処理の漏れを型の誤りにする
- サーバーのデータは TanStack Query に置き store に入れない。画面の状態は `useReducer`

## 試験

| 層 | 道具 | 雛形の見本 |
| --- | --- | --- |
| entities と reducer | Vitest | タイトルの検査・フォームの reducer の遷移・一覧の状態 |
| use case | Vitest と fake の port | 追加と削除の成功と失敗 |
| adapter | Vitest と MSW | parse の失敗・HTTP の誤り・オフライン・204 |
| 画面 | Playwright（Chromium と WebKit） | 見本の画面の全状態 |
| 関所 | Vitest から ESLint を流す | 誤った import は落ち 許した import は通る |

## 見本の画面

タスクの画面に 一覧の画面に要る状態を全部入れた。

| 分類 | 状態 |
| --- | --- |
| 正常 | データあり・0 件（次の一手の案内）・検索で 0 件 |
| 読み込み | 初回の skeleton・ボタンの処理中 |
| エラー | 入力の誤り・読み込みの失敗（やり直し）・オフライン（やり直し） |
| 一時の知らせ | 保存した・Undo 付きの削除 |

デザインの決まり: 押せる所は 44px 以上・文字の対比は 4.5:1 以上・状態は色だけでなく文字とアイコンで示す・
日付は右寄せで桁をそろえる・toast は下の中央に 5 秒。

## 手元の関門

GitHub Actions は使わない。PR の前に手元で流す。

```text
pnpm check = format → lint（境を含む） → typecheck → 単体の試験 → 関所の試験 → 行数の上限
pnpm e2e   = build・起動・Playwright（UI を変えたとき）
```

## 版

2026-12-11 に npm で確かめた。版の表は [English](architecture.md#versions) と同じ。

- typescript-eslint と eslint-config-next が TypeScript `<6.1.0` を求めるので `typescript` を `@typescript/typescript6` の別名にし 型の検査は `@typescript/native`（7.0.2）で流す
- pnpm 12 は公開から 1 日経たない版を入れない（`minimumReleaseAge`）。この決まりは緩めず 1 つ前の版を選ぶ

## 製品を始めるとき

1. GitHub の「Use this template」を押す
2. `package.json` の名前と `README.md` の見出しを変える
3. 見本の `tasks` の slice を自分の物に置き換える。関所の試験は通したままにする
4. `pnpm check` と `pnpm e2e` を流す
