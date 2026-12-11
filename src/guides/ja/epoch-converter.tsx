import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

export const guide: ToolGuide = {
  heading: "エポック変換: Unix タイムスタンプと日付の相互変換",
  features: [
    "現在の Unix エポック時刻をリアルタイム表示",
    "Unix タイムスタンプを ISO 8601 の日付 (UTC) に変換",
    "日付を Unix タイムスタンプに変換",
    "秒、ミリ秒、マイクロ秒、ナノ秒を自動判別",
    "1 行に 1 つのタイムスタンプで一括変換",
    "秒数を日、時間、分、秒に分解",
  ],
  body: (
    <>
      <Section title="Unix タイムスタンプを変換する">
        <P>
          上部のボックスには、現在の Unix エポック時刻が秒単位で表示され、1 秒ごとに進みます。その下には同じ瞬間が UTC
          の日付で表示されます。さらにその下に 4 つのパネルがあります。
        </P>
        <List>
          <Item>
            <strong>タイムスタンプと日付。</strong> タイムスタンプを入力または貼り付けると、入力に合わせて ISO 8601
            の日付が表示され、判別された単位 (<C>s</C>、<C>ms</C>、<C>µs</C>、<C>ns</C>) が欄の横に示されます。逆方向にも使えます。2
            つ目の欄に日付を入力すると、秒単位のタイムスタンプが表示されます。空欄のまま{" "}
            <strong>タイムスタンプから人間が読める日付へ</strong> を押すと、現在の秒が読み込まれます。
          </Item>
          <Item>
            <strong>手動日付入力。</strong> 年、月、日と、必要に応じて時、分、秒を入力すると、秒単位のタイムスタンプが得られます。これらの欄はブラウザのローカルタイムゾーンで解釈されます。
          </Item>
          <Item>
            <strong>一括変換。</strong> 1 行に 1 つずつ多数のタイムスタンプを貼り付けて、まとめて変換できます。
          </Item>
          <Item>
            <strong>秒を日、時間、分へ。</strong> 期間を構成要素に分解します。<C>90061</C> は{" "}
            <C>1 日 1 時間 1 分 1 秒</C> になります。
          </Item>
        </List>
        <P>計算はすべてブラウザ内で行われ、ツールがタイムスタンプを送信したり保存したりすることはありません。</P>
      </Section>

      <Section title="秒かミリ秒か">
        <P>
          Unix タイムスタンプは 1970-01-01T00:00:00Z からの経過時間を数えますが、システムによって単位が異なります。Unix
          のツールやほとんどの API は秒、JavaScript はミリ秒を使い、一部のデータベース、トレーシングシステム、高精度のログはマイクロ秒やナノ秒を使います。この変換ツールは数値の大きさから単位を判別します。
        </P>
        <Table
          caption="タイムスタンプの単位と判別方法"
          head={["単位", "現在の桁数", "この単位として読む値の範囲", "2024-01-01T00:00:00Z"]}
          rows={[
            ["秒 (s)", "10", "10^11 未満", <C key="e">1704067200</C>],
            ["ミリ秒 (ms)", "13", "10^11 以上 10^14 未満", <C key="e">1704067200000</C>],
            ["マイクロ秒 (µs)", "16", "10^14 以上 10^17 未満", <C key="e">1704067200000000</C>],
            ["ナノ秒 (ns)", "19", "10^17 以上", <C key="e">1704067200000000000</C>],
          ]}
        />
        <P>
          桁数を数えるのではなく大きさを比較するので、短い値や負の値も正しく扱えます。<C>946684800</C> は 9
          桁しかありませんが秒として読まれ、<C>2000-01-01T00:00:00.000Z</C> になります。<C>0</C> はエポックそのもので、
          <C>-86400</C> はその 1 日前の <C>1969-12-31T00:00:00.000Z</C> です。小数も受け付けるので、Python の{" "}
          <C>time.time()</C> の値 <C>1700000000.123</C> は <C>2023-11-14T22:13:20.123Z</C> になります。
        </P>
        <P>
          知っておくべき制限が 2 つあります。出力の精度はミリ秒までなので、それより細かいマイクロ秒やナノ秒の桁は切り捨てられます。
          <C>1704067200123456789</C> は <C>2024-01-01T00:00:00.123Z</C>{" "}
          と表示されます。また、範囲が重なるのは境界部分だけです。1973-03-03 より前 (10^11 未満) のミリ秒タイムスタンプは秒として読まれ、5138
          年より後の秒の値はミリ秒として読まれます。
        </P>
      </Section>

      <Section title="各言語で現在のエポックを取得する">
        <P>各行に、秒とミリ秒のどちらを返すかを書いてあります。この 2 つの取り違えは、タイムスタンプで最もよくあるバグです。</P>
        <Pre label="JavaScript / TypeScript">{`Math.floor(Date.now() / 1000);              // seconds
Date.now();                                 // milliseconds
new Date(1704067200 * 1000).toISOString();  // "2024-01-01T00:00:00.000Z"`}</Pre>
        <Pre label="Python">{`import time
from datetime import datetime, timezone

int(time.time())   # seconds
time.time_ns()     # nanoseconds
datetime.fromtimestamp(1704067200, tz=timezone.utc).isoformat()
# '2024-01-01T00:00:00+00:00'`}</Pre>
        <Pre label="Go">{`time.Now().Unix()       // seconds
time.Now().UnixMilli()  // milliseconds (Go 1.17+)
time.Unix(1704067200, 0).UTC().Format(time.RFC3339)  // "2024-01-01T00:00:00Z"`}</Pre>
        <Pre label="Rust">{`use std::time::{SystemTime, UNIX_EPOCH};

let since_epoch = SystemTime::now()
    .duration_since(UNIX_EPOCH)
    .expect("system clock is before 1970");
let seconds: u64 = since_epoch.as_secs();   // seconds
let millis: u128 = since_epoch.as_millis(); // milliseconds`}</Pre>
        <Pre label="Solidity">{`uint256 nowSeconds = block.timestamp; // seconds`}</Pre>
        <Pre label="SQL">{`-- PostgreSQL
SELECT floor(extract(epoch FROM now()))::bigint;  -- seconds
SELECT to_timestamp(1704067200);                  -- timestamptz

-- MySQL
SELECT UNIX_TIMESTAMP();                          -- seconds

-- SQLite 3.38+
SELECT unixepoch();                               -- seconds
SELECT datetime(1704067200, 'unixepoch');         -- '2024-01-01 00:00:00'`}</Pre>
        <Pre label="Shell">{`date +%s                  # seconds
date -u -d @1704067200    # GNU date (Linux): timestamp to date
date -u -r 1704067200     # BSD date (macOS): timestamp to date`}</Pre>
      </Section>

      <Section title="UTC、ISO 8601、タイムゾーン">
        <P>
          Unix タイムスタンプにはタイムゾーンがありません。1 つの瞬間を指し、それはどこでも同じです。この変換ツールはその瞬間を UTC の ISO 8601
          形式で表示します (例: <C>2024-01-01T00:00:00.000Z</C>)。末尾の <C>Z</C> は UTC (オフセット 0) を意味します。ローカル時刻で読むにはオフセットを足します。同じ瞬間は東京
          (UTC+9) では 1 月 1 日の 09:00、ニューヨーク (UTC-5) では 12 月 31 日の 19:00 です。また Unix 時間はうるう秒を無視するので、1
          日は常にちょうど 86,400 秒です。
        </P>
        <SubSection title="入力した日付の解釈">
          <List>
            <Item>
              <C>Z</C> またはオフセットがあれば、日付は厳密に決まります。<C>2024-01-01T03:00:00+03:00</C> は{" "}
              <C>1704067200</C> になります。
            </Item>
            <Item>
              <C>2024-01-01</C> のような日付だけの入力は UTC の午前 0 時とみなされ、こちらも <C>1704067200</C>{" "}
              になります。
            </Item>
            <Item>
              <C>2024-01-01T00:00:00</C> のようにオフセットのない日付と時刻、および手動日付入力の欄は、ブラウザのローカルタイムゾーンを使います。UTC
              のつもりなら <C>Z</C> を付けてください。
            </Item>
          </List>
        </SubSection>
      </Section>

      <Section title="タイムスタンプを一括変換する">
        <P>
          ログ、CSV、データベースの結果からタイムスタンプの列をコピーして一括変換に貼り付け、ボタンを押します。各行はそれぞれ独立して単位が判別されて変換されるので、秒とミリ秒が混在していても構いません。空行はスキップされ、タイムスタンプでないものには無効と表示されます。
        </P>
        <Pre label="タイムスタンプ (1 行に 1 つ)">{`1609459200
1640995200000
1672531200
hello`}</Pre>
        <Pre label="結果">{`1609459200 → 2021-01-01T00:00:00.000Z
1640995200000 → 2022-01-01T00:00:00.000Z
1672531200 → 2023-01-01T00:00:00.000Z
hello → 無効`}</Pre>
        <P>結果にはコピーボタンがあるので、変換した列をメモやチケットにそのまま貼り戻せます。</P>
      </Section>

      <Section title="2038 年問題">
        <P>
          古いシステムの多くは、Unix 時間を秒単位の符号付き 32 ビット整数で保存しています。その最大値は 2<sup>31</sup> - 1 ={" "}
          <C>2147483647</C> で、<C>2038-01-19T03:14:07.000Z</C> にあたります。その 1 秒後にカウンターは{" "}
          <C>-2147483648</C> に戻り、そうしたシステムはこれを <C>1901-12-13T20:45:52.000Z</C> と解釈します。
        </P>
        <P>
          解決策は 64 ビットの時刻値で、現代の 64 ビット OS や言語はすでにこれを使っています。リスクがあるのは古い 32
          ビットのデバイス、ファイル形式、プロトコル、データベースの列です。たとえば MySQL の <C>TIMESTAMP</C> 型は 2038-01-19
          03:14:07 UTC で上限に達します。符号なし 32 ビットのフィールドはもっと長く持ち、<C>4294967295</C> ={" "}
          <C>2106-02-07T06:28:15.000Z</C> までです。JavaScript の日付は影響を受けません。64
          ビットの浮動小数点数でミリ秒を数えており、どちらの日付よりもはるか先まで表せます。
        </P>
      </Section>

      <Section title="ブロックチェーンのタイムスタンプ">
        <P>
          Ethereum などの EVM チェーンも同じ時計を使います。Solidity の <C>block.timestamp</C>{" "}
          はブロックの時刻を Unix 秒で表した <C>uint256</C>{" "}
          なので、そのまま変換ツールに貼り付けられます。The Merge 以降、Ethereum のスロットは 12 秒間隔なので、メインネットの 2
          つのブロックの時刻差は常に 12 秒の倍数です。タイムスタンプはブロックのものであり、トランザクションが送信された瞬間のものではない点に注意してください。
        </P>
        <P>
          ブロック高からその時刻を求めるには、
          <ToolLink id="block-timestamp-converter" locale="ja">ブロック番号 ⇔ タイムスタンプ</ToolLink>{" "}
          を使ってください。エポックそのものの背景については{" "}
          <Ext href="https://en.wikipedia.org/wiki/Unix_time">Wikipedia の Unix 時間の記事</Ext>{" "}
          を参照してください。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "現在の Unix エポック時刻とは何ですか?",
      answer:
        "1970-01-01T00:00:00Z からの経過秒数で、このページ上部のボックスに 1 秒ごとに更新されながらリアルタイムで表示されます。コードでは、JavaScript の Math.floor(Date.now() / 1000) や Python の int(time.time()) が同じ値を返します。",
    },
    {
      question: "タイムスタンプが 13 桁なのはなぜですか?",
      answer:
        "ミリ秒単位だからです。JavaScript の Date.now() が使う単位です。1000 で割れば秒になりますが、そのまま貼り付けても構いません。この変換ツールはミリ秒を自動で判別し、16 桁のマイクロ秒や 19 桁のナノ秒も判別します。",
    },
    {
      question: "エポック時刻を日付に変換するにはどうすればよいですか?",
      answer:
        "Unix タイムスタンプ欄にタイムスタンプを貼り付けると、入力に合わせて UTC の ISO 8601 日付が表示されます。たとえば 1704067200 は 2024-01-01T00:00:00.000Z になります。",
    },
    {
      question: "Unix タイムスタンプは UTC ですか?",
      answer:
        "Unix タイムスタンプ自体にはタイムゾーンがありません。1970 年 1 月 1 日の UTC 午前 0 時からの秒数を数えるので、同じ数値はどこでも同じ瞬間を意味します。この変換ツールは、末尾が Z の UTC の日付として表示します。",
    },
    {
      question: "2038 年には何が起きますか?",
      answer:
        "2038-01-19T03:14:07Z に、Unix 時間は符号付き 32 ビット整数の最大値 2147483647 を超えます。時刻をまだ 32 ビットで保存しているシステムでは値が負に戻り、1901 年 12 月として読まれてしまいます。64 ビットのシステムは影響を受けません。",
    },
    {
      question: "JavaScript や Python で現在のタイムスタンプを取得するにはどうすればよいですか?",
      answer:
        "JavaScript では Date.now() がミリ秒を、Math.floor(Date.now() / 1000) が秒を返します。Python では int(time.time()) が秒を、time.time_ns() がナノ秒を返します。",
    },
  ],
};
