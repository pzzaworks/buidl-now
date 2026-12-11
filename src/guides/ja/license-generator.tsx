import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The output lines, summaries and fallbacks below are asserted in
// src/tools/__tests__/license-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "オープンソースライセンスジェネレーター",
  features: [
    "8 種類のライセンス: MIT、Apache 2.0、GPL 3.0、BSD 3-Clause、BSD 2-Clause、ISC、Unlicense、MPL 2.0",
    "各ライセンスの許可、条件、制限の概要",
    "gnu.org、mozilla.org、apache.org、GitHub のテンプレートに基づく、完全で原文どおりのライセンス文",
    "各ライセンスが想定する位置に年と著作権者を挿入",
    "Apache 2.0、GPL 3.0、MPL 2.0 用のファイルごとの告知文",
    "LICENSE の本文をワンクリックでコピー",
    "ブラウザ内で動作",
  ],
  body: (
    <>
      <Section title="LICENSE ファイルを生成する">
        <P>
          <strong>ライセンスを選択</strong>でライセンスを選び、<strong>年</strong> (初期値は今年) を確認して<strong>作者 / 著作権者</strong>を入力し、<strong>ライセンスを生成</strong>を押します。本文がコピーボタン付きで<strong>生成された LICENSE</strong>に表示されます。GitHub やパッケージレジストリが探す場所であるリポジトリのルートに、<C>LICENSE</C> (または <C>LICENSE.md</C>、<C>LICENSE.txt</C>) として保存してください。
        </P>
        <Pre label="MIT License の冒頭部分">{`
MIT License

Copyright (c) 2024 Example Labs
`}</Pre>
        <P>
          どのライセンスも発行元が配布しているとおりの完全な本文で、末尾は改行で終わるので、GitHub やライセンススキャナーが認識できます。2 つのフィールドは入力したとおりに挿入されるので、<C>2019-2024</C> のような範囲は <C>Copyright (c) 2019-2024 Example Labs</C> になります。作者を空欄にすると本文には <C>[Author Name]</C> と入り、年が空欄の場合は今年が使われます。ライセンスやフィールドを変更しても、すでに生成した本文は更新されないので、もう一度ライセンスを生成を押してください。<strong>リセット</strong>は MIT、今年、空の作者の状態に戻します。
        </P>
      </Section>

      <Section title="ライセンスを比較する">
        <P>
          フィールドの上では、選択したライセンスを<strong>許可</strong>、<strong>条件</strong>、<strong>制限</strong>の 3 つのリストにまとめて表示します。同じデータを並べると次のようになります。
        </P>
        <Table
          caption="提供しているライセンスと主な条件"
          head={["ライセンス", "SPDX ID", "種類", "条件", "特許の許諾"]}
          rows={[
            ["MIT License", <C key="s">MIT</C>, "寛容型", "ライセンスと著作権の表示を残す", "なし"],
            ["ISC License", <C key="s">ISC</C>, "寛容型", "ライセンスと著作権の表示を残す", "なし"],
            ["BSD 2-Clause", <C key="s">BSD-2-Clause</C>, "寛容型", "ライセンスと著作権の表示を残す", "なし"],
            ["BSD 3-Clause", <C key="s">BSD-3-Clause</C>, "寛容型", "2-Clause と同じ条件に加え、あなたの名前を使った推奨の禁止", "なし"],
            ["Apache License 2.0", <C key="s">Apache-2.0</C>, "寛容型", "表示を残し、変更点を明示する", "あり"],
            ["Mozilla Public License 2.0", <C key="s">MPL-2.0</C>, "弱いコピーレフト (ファイル単位)", "変更したファイルを MPL で公開する", "あり"],
            ["GNU GPL v3.0", <C key="s">GPL-3.0</C>, "強いコピーレフト", "ソースコード全体を GPL で公開し、変更点を明示する", "あり"],
            ["The Unlicense", <C key="s">Unlicense</C>, "パブリックドメインへの献呈", "なし", "なし"],
          ]}
        />
        <P>
          リストのどのライセンスも、保証と責任を否認しています。Apache 2.0 と MPL 2.0 は、商標の使用も制限として挙げています。ライセンスが対象とするのはコードであり、プロジェクト名やロゴではありません。正確な条件については <Ext href="https://spdx.org/licenses/">SPDX License List</Ext> や <Ext href="https://opensource.org/licenses">Open Source Initiative</Ext> で全文を読んでください。<Ext href="https://choosealicense.com/">choosealicense.com</Ext> では、それぞれの長所と短所がわかりやすい言葉で説明されています。
        </P>
      </Section>

      <Section title="年と作者が入る場所">
        <P>
          本文は発行元から取得しています。<Ext href="https://www.gnu.org/licenses/gpl-3.0.txt">gnu.org/licenses/gpl-3.0.txt</Ext>、<Ext href="https://www.mozilla.org/en-US/MPL/2.0/">mozilla.org/MPL/2.0</Ext>、<Ext href="https://www.apache.org/licenses/LICENSE-2.0.txt">apache.org/licenses/LICENSE-2.0.txt</Ext>、そして短いライセンスについては GitHub が <Ext href="https://choosealicense.com/">choosealicense.com</Ext> で使っているテンプレートです。入力されるのはそれらのテンプレートが示すフィールドだけで、それ以外は何も変更しません。
        </P>
        <List>
          <Item>
            <strong>MIT、ISC、BSD 2-Clause、BSD 3-Clause</strong>は冒頭付近に著作権の行があり、そこに年と作者が入ります。
          </Item>
          <Item>
            <strong>Apache 2.0</strong>は付録「How to apply the Apache License to your work」を含む全文です。付録では <C>[yyyy]</C> と <C>[name of copyright owner]</C> のフィールドを置き換えるよう求めているので、GitHub と同じように、そこに年と作者が入ります。
          </Item>
          <Item>
            <strong>GPL 3.0 と MPL 2.0</strong>は改変せずに配布する必要があるので、年と作者は本文には書き込まれません。それらはライセンス本文の下にある告知文に入ります。
          </Item>
          <Item>
            <strong>The Unlicense</strong>には著作権の行がまったくありません。
          </Item>
        </List>
        <P>
          Apache 2.0、GPL 3.0、MPL 2.0 では、2 つ目のボックス<strong>各ソースファイルの先頭に記載する告知文</strong>に、ライセンス自体がすべてのソースファイルの先頭にコメントとして入れるよう求めている告知文が表示されます。これはライセンス自身の付録 (MPL の場合は Exhibit A) からコピーしたもので、あなたの年と名前が入ります。GPL 3.0 の 1 行目は、プログラムの名前と説明を 1 行で書くようライセンスが求める文のままなので、自分のものに置き換えてください。
        </P>
        <Pre label="GPL 3.0 の告知文の冒頭部分">{`
<one line to give the program's name and a brief idea of what it does.>
Copyright (C) 2024  Example Labs

This program is free software: you can redistribute it and/or modify
`}</Pre>
        <Pre label="MPL 2.0 の告知文">{`
Copyright 2024 Example Labs

This Source Code Form is subject to the terms of the Mozilla Public
License, v. 2.0. If a copy of the MPL was not distributed with this
file, You can obtain one at https://mozilla.org/MPL/2.0/.
`}</Pre>
        <P>
          MPL の Exhibit A には独自の著作権の行はありませんが、「additional accurate notices of copyright ownership」(著作権の所有に関する正確な追加の表示) を認めており、1 行目はそれに基づいています。
        </P>
      </Section>

      <Section title="つまずきやすい細かな点">
        <List>
          <Item>
            <strong>著作権の行はライセンスごとに異なります。</strong>MIT と ISC は <C>Copyright (c) 2024 Example Labs</C>、BSD の 2 つの版はカンマを加えた <C>Copyright (c) 2024, Example Labs</C>、Apache は <C>Copyright 2024 Example Labs</C>、GPL の告知文は 2 つのスペースを含む <C>Copyright (C) 2024  Example Labs</C> と書きます。ライセンスが使う形式をそのまま保ってください。
          </Item>
          <Item>
            <strong>The Unlicense は年と作者を無視します。</strong>著作物をパブリックドメインに捧げるので、入力する著作権の行がありません。パブリックドメインへの献呈を認めない法域もあります。それが重要な場合は、MIT や <Ext href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</Ext> がよく使われる代替手段です。
          </Item>
          <Item>
            <strong>著作権者は誰か。</strong>コードを所有する個人または組織を指定してください。雇用主のために行った仕事は、多くの場合雇用主のものになります。
          </Item>
          <Item>
            <strong>後からライセンスを変更する</strong>には、そのコードの著作権を持つ全員の同意が必要で、コントリビューターが増えるほど難しくなります。外部からのコントリビューションを受け入れる前に決めてください。
          </Item>
        </List>
        <P>
          このページはライセンス文を生成するものであり、法的助言ではありません。商用のコードや会社が所有するコードについては、法務を担当する人に確認してください。
        </P>
      </Section>

      <Section title="プロジェクトでライセンスを宣言する">
        <P>
          LICENSE ファイルのほかに、パッケージマネージャーやスキャナーは <Ext href="https://spdx.dev/learn/handling-license-info/">SPDX 識別子</Ext>を読み取ります。上の表の ID を使ってください。
        </P>
        <Pre label="package.json">{`
{
  "license": "MIT"
}
`}</Pre>
        <Pre label="ソースファイルのヘッダー (Solidity、JavaScript、Rust など)">{`
// SPDX-License-Identifier: MIT
`}</Pre>
        <P>
          Solidity コンパイラは、ソースファイルに <C>SPDX-License-Identifier</C> コメントがないと警告を出すので、スマートコントラクトのリポジトリでは通常、すべての <C>.sol</C> ファイルの 1 行目にこれを入れます。README にもライセンスを記載してください。<ToolLink id="readme-generator" locale="ja">README ジェネレーター</ToolLink>は License セクションを追加し、<ToolLink id="gitignore-generator" locale="ja">.gitignore ジェネレーター</ToolLink>は、新しいリポジトリの多くが必要とするもう 1 つのファイルを作成します。
        </P>
      </Section>

      <Section title="ブラウザ内で動作">
        <P>
          すべてのライセンス文はページに同梱されており、ブラウザ内の JavaScript で入力されます。入力した名前と年がサーバーに送信されたり保存されたりすることはありません。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "プロジェクトにライセンスを追加するには?",
      answer:
        "ライセンスを選び、年と著作権者を入力してライセンスを生成を押し、本文をリポジトリのルートに LICENSE として保存します。Apache 2.0、GPL 3.0、MPL 2.0 の場合は、生成された告知文も各ソースファイルの先頭にコメントとしてコピーしてください。",
    },
    {
      question: "MIT と Apache 2.0 の違いは何ですか?",
      answer:
        "どちらも寛容型です。MIT は短く、著作権とライセンスの表示を残すことだけを求めます。Apache 2.0 はコントリビューターによる明示的な特許の許諾を加え、改変したファイルに変更した旨を明記することを求め、ライセンスが商標権を付与しないことを定めています。",
    },
    {
      question: "他の人に変更の公開を求めるライセンスはどれですか?",
      answer:
        "GPL 3.0 は、ソフトウェアやその派生物を配布する人に、ソースコード全体を GPL 3.0 で公開することを求めます。MPL 2.0 はそれより弱く、MPL でライセンスされていたファイルのうち変更したものだけを MPL のままにする必要があります。MIT、BSD、ISC、Apache 2.0、Unlicense は変更の公開を求めません。",
    },
    {
      question: "Unlicense に名前が入らないのはなぜですか?",
      answer:
        "Unlicense は著作物をパブリックドメインに捧げるため、著作権の行がありません。ツールは Unlicense では年と作者のフィールドを無視します。",
    },
  ],
};
