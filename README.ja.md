# nextjs-fsd-template

[English](README.md)

Web の製品を毎回同じ形で始める Next.js の雛形です。
[Feature-Sliced Design](https://feature-sliced.design/) の層を
[eslint-plugin-boundaries](https://www.jsboundaries.dev/) と試験で最初の commit から守ります。

![見本のタスクの画面](docs/images/tasks-ja.png)

## 技術

Next.js 16（App Router）・React 19・TypeScript（strict）・next-intl（英語・日本語）・TanStack Query・zod・
Tailwind CSS・Vitest・MSW・Playwright（Chromium・WebKit）・pnpm

## 置き場

```text
app/            Next.js の route だけ。src/_pages か src/_app から re-export する
proxy.ts        言語の振り分け（Next.js 16 の proxy）
src/_app/       app 層: providers・i18n・global の style・API の route handler
src/_pages/     pages 層（_ を付けて Next.js の Pages Router と見なされないようにする）
src/widgets/    画面の大きな塊
src/features/   利用者の操作: use case（model）・adapter（api）・UI
src/entities/   業務の規則・型・schema
src/shared/     UI の部品・HTTP・utils・設定
```

import は上から下への一方向だけ。slice の外からは `index.ts`（サーバーにだけ置く物は `index.server.ts`）だけを読めます。
adapter は `index.adapters.ts` から出し `src/_app` だけが読めます。
関所・データの流れ・試験・版は [docs/architecture.ja.md](docs/architecture.ja.md) にあります。

## コマンド

```sh
pnpm install
pnpm dev        # http://localhost:3500/en/tasks
pnpm check      # 公開前の点検（gitleaks が要る）・format・lint・typecheck・単体の試験・関所の試験・行数の上限
pnpm e2e        # build・起動・Playwright
```

PR の前に `pnpm check` を流します（UI を変えたときは `pnpm e2e` も）。一度 `lefthook install` すると push の前に毎回 `pnpm check` が流れます。

## リリース

main は PR でしか変えないので 2 段で出します。

```sh
pnpm release prepare 0.2.0   # main で: release/v0.2.0 の枝で版を上げ pnpm check を流し PR を作る
pnpm release publish         # merge 後の main で: pnpm check と pnpm e2e を流し tag v0.2.0 と GitHub Release を作る
```

Release の本文には 前の tag から merge した PR の一覧と試験の件数が入ります。
`--dry-run` を付けると 試験だけ流し 何をするかを表示して何も変えません。

## ライセンス

[Apache License, Version 2.0](LICENSE-APACHE) と [MIT license](LICENSE-MIT) のどちらかを選んで使えます。
