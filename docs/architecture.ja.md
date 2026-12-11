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

## 層の間の interface

層どうしは必ず interface で話す。adapter を選ぶのは 1 か所だけで `src/_app/providers/providers.tsx` の組み立ての場所（composition root）。

```mermaid
flowchart LR
    UI["slice の UI"] -- usePort --> Port["port の interface（slice の model）"]
    Root["src/_app の組み立ての場所"] -- Provider --> Port
    Adapter["adapter（slice の api）"] -. 実装 .-> Port
    Root -- 選ぶ --> Adapter
```

| 境 | interface | adapter | 試験の代役 |
| --- | --- | --- | --- |
| 一覧の widget → サーバー | `TaskReader`（`widgets/task-list/model/port.ts`） | `httpTaskReader` | MSW・Playwright の route の差し替え |
| タスクの追加 → サーバー | `TaskCreator`（`features/add-task/model/add-task.ts`） | `httpTaskCreator` | 単体と部品の試験の fake の port |
| タスクの削除 → サーバー | `TaskRemover`（`features/remove-task/model/remove-task.ts`） | `httpTaskRemover` | fake の port |
| サーバーの use case → 保存 | `TaskStore`（`_app/api-routes/task-service.ts`） | `memoryTaskStore` | fake の store |
| サーバーの use case → 時刻と id | `Clock`・`IdGenerator`（`shared/lib/clock.ts`） | `systemClock`・`randomIds` | 固定の時計・連番の id |
| route handler → サーバーの use case | `TaskService` | `createTaskService(deps)` | fake を使った service の試験 |

- UI は context から `usePort` で port を読む。自分の `api` を直に import すると lint で落ちる
- provider を差し忘れると port の名前付きで例外になり 配線の誤りがすぐ分かる
- サーバーの use case は `Result` を返し HTTP を知らない。`Request`・`Response`・`fetch`・`next/*` を使うと lint で落ちる

## 値オブジェクト

| 型 | 作り方 | 保証 |
| --- | --- | --- |
| `TaskTitle` | `parseTitle`・`TaskTitleSchema` | 前後の空白を除き 1〜120 文字 |
| `TaskId` | `parseTaskId`・`TaskIdSchema` | 空でない |
| `Task` | `TaskSchema`・`newTask` | 項目は brand 付き・時刻は UTC の ISO |

zod の brand 付きの型なので `TaskTitle` を求める所にただの `string` を渡すと型の誤りになる。検査していない値は port に届かない。
単体の試験で `@ts-expect-error` と `expectTypeOf` を使って確かめている。

## 決まりを型と lint で守る

| 決まり | 止め方 |
| --- | --- |
| TypeScript の `enum` を使わない。文字の union か `as const` の object にする | `no-restricted-syntax` |
| union の `switch` は `default` があっても全部の値を書く | `@typescript-eslint/switch-exhaustiveness-check`（型を見る lint） |
| 届かない分岐は型の誤り | `default` の `assertNever` |
| 文言の key があり 差し込みの名前がそろう | next-intl の `AppConfig` の型と `en`・`ja` を比べる試験 |
| query の誤りは cast 無しで `ApiError` | TanStack Query の `Register` |
| HTTP の失敗から `SaveError` への対応は 1 か所 | `shared/api` の `toSaveError` |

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

## 非同期と取り消し

非同期は Kotlin のコルーチンと同じ考えで書く。

| Kotlin のコルーチン | この雛形 |
| --- | --- |
| `suspend fun` | `Promise<Result<…>>` を返す `async` 関数 |
| `viewModelScope`（画面が消えたら止まる） | `useLifecycleSignal()` と TanStack Query の `signal`。部品が消えたら止まる |
| `Job.cancel()`・`CancellationException` | `AbortSignal`。ブラウザ側は `ApiError` の `cancelled` に・サーバーの store は `AbortError` で止まる |
| `withTimeout` | どの要求も `REQUEST_TIMEOUT_MS`（10 秒）で止め `timeout` を返す |
| 画面より長く生きる仕事の application scope | Undo は行の `signal` に縛らず 制限時間だけで止める |
| `StateFlow` | TanStack Query の cache と `useReducer` の state |

- port の関数は全部 `signal` を受ける。route handler は `request.signal` を store まで渡す
- 取り消した要求は何も出さない（呼んだ側はもう居ない）。一覧の取り直しを取り消してもデータは残す
- 時間切れはすぐ「やり直す」付きで出す。自動のやり直しは HTTP の 5xx を 1 回だけ（`shouldRetry`）
- `ApiError` に種類を足すと 扱うまで全部の `switch` が型の誤りになる
- `src/_app/ports.test.ts` が `EveryMethodTakesSignal` で 非同期の port が全部 `signal` を受けることを確かめる。`signal` の無い port を足すと `pnpm typecheck` が落ちる

## 試験

| 層 | 道具 | 雛形の見本 |
| --- | --- | --- |
| entities と reducer | Vitest | タイトルの検査・フォームの reducer の遷移・一覧の状態 |
| use case | Vitest と fake の port | 追加と削除の成功と失敗 |
| adapter | Vitest と MSW | parse の失敗・HTTP の誤り・オフライン・時間切れ・取り消し・204 |
| 画面 | Playwright（Chromium と WebKit） | 見本の画面の全状態 |
| サーバーの use case | Vitest と fake の store・固定の時計・連番の id | 作成・戻す・削除と全部の誤り |
| 部品 | Vitest・jsdom・Testing Library と fake の port | 追加のフォーム: 成功・入力の誤り・オフライン・provider の差し忘れ |
| 文言 | Vitest | どの言語も key と差し込みの名前が同じ |
| 関所 | Vitest から ESLint を流す | 誤った import・enum・網羅していない switch は落ち 許した import は通る |

## 見本の画面

タスクの画面に 一覧の画面に要る状態を全部入れた。

| 分類 | 状態 |
| --- | --- |
| 正常 | データあり・0 件（次の一手の案内）・検索で 0 件 |
| 読み込み | 初回の skeleton・ボタンの処理中 |
| エラー | 入力の誤り・読み込みの失敗（やり直し）・オフライン（やり直し）・サーバーの応答が遅い（やり直し） |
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
