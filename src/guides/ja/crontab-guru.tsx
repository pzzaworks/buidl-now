import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every description, normalized field list, run list and error below is asserted
// in src/tools/__tests__/crontab-guru-guide.test.tsx.

const exampleRows = [
  ["*/15 * * * *", "15 分ごと", "*/15 * * * *"],
  ["0 9 * * MON-FRI", "0 分に, 9 時に, 曜日 1-5 に", "0 9 * * 1-5"],
  ["0 */2 * * *", "0 分に, 2 時間ごと", "0 */2 * * *"],
  ["30 4 1,15 * *", "30 分に, 4 時に, 月の 1,15 日に", "30 4 1,15 * *"],
  ["0 12 * JAN,JUL *", "0 分に, 12 時に, 1,7 月に", "0 12 * 1,7 *"],
  ["5 4 * * sun", "5 分に, 4 時に, 日曜日 に", "5 4 * * 0"],
  ["@weekly", "0 分に, 0 時に, 日曜日 に", "0 0 * * 0"],
  ["@yearly", "0 分に, 0 時に, 月の 1 日に, 1月 に", "0 0 1 1 *"],
  ["23 0-20/2 * * *", "スケジュールに従って実行されます", "23 0-20/2 * * *"],
].map(([expression, description, fields]) => [<C key="e">{expression}</C>, description, <C key="f">{fields}</C>]);

export const guide: ToolGuide = {
  heading: "crontab Guru: crontab のスケジュールを解説",
  features: [
    "5 フィールドの crontab スケジュールをわかりやすい言葉で説明",
    "名前やマクロを数値に正規化したフィールドの内訳",
    "次回の実行時刻 5 件を ISO 8601 の UTC で表示",
    "標準マクロ: @yearly、@annually、@monthly、@weekly、@daily、@hourly",
    "ワンクリックで読み込めるよく使う式 12 種類",
  ],
  body: (
    <>
      <Section title="crontab の行を解説する">
        <P>
          crontab の行のうちスケジュール部分の 5 つのフィールドを <strong>Cron 式</strong>に入力し、<strong>式を解析</strong>または Enter を押します。コマンド部分は含めないでください。<C>30 4 1,15 * * /usr/local/bin/backup.sh</C> ではなく <C>30 4 1,15 * *</C> と入力します。結果は 3 つの部分で構成されます。
        </P>
        <List>
          <Item>スケジュールを 1 行で説明した文</Item>
          <Item>
            <strong>フィールドの内訳</strong>。5 つの各フィールドを正規化した後の、実際に適用される形で、それぞれの名前 (分、時、日、月、曜日) の下に表示します
          </Item>
          <Item>
            ISO 8601 タイムスタンプによる<strong>次回の実行時刻 5 件 (UTC)</strong>
          </Item>
        </List>
        <P>
          <strong>よく使う Cron 式</strong>のリストでは、説明付きの 12 種類の典型的なスケジュールをクリック 1 つで読み込めます。解析にはオープンソースの <Ext href="https://www.npmjs.com/package/cron-parser">cron-parser</Ext> ライブラリをブラウザ内で使っており、サーバーには何も送信されません。
        </P>
      </Section>

      <Section title="crontab の 5 つのフィールド">
        <Pre label="crontab の行">{`
┌───────── minute (0-59)
│ ┌─────── hour (0-23)
│ │ ┌───── day of month (1-31)
│ │ │ ┌─── month (1-12 or JAN-DEC)
│ │ │ │ ┌─ day of week (0-7 or SUN-SAT, 0 and 7 are Sunday)
│ │ │ │ │
30 4 1,15 * *  /usr/local/bin/backup.sh
`}</Pre>
        <P>
          各フィールドには、任意の値を表す <C>*</C>、数値、リスト (<C>1,15</C>)、範囲 (<C>1-5</C>)、ステップ (<C>*/15</C>、<C>0-20/2</C>) を指定できます。月と曜日の名前は大文字と小文字を区別しません。形式は <Ext href="https://man7.org/linux/man-pages/man5/crontab.5.html">crontab(5)</Ext> のマニュアルページに記載されており、POSIX の基本仕様については <Ext href="https://pubs.opengroup.org/onlinepubs/9799919799/utilities/crontab.html">POSIX crontab</Ext> の仕様に記載されています。POSIX の仕様には名前、ステップ、マクロは含まれていません。
        </P>
      </Section>

      <Section title="スケジュールの例">
        <P>
          各式に対してツールが表示する説明と正規化されたフィールドです。名前は数値になり、日曜日の <C>7</C> は <C>0</C> になり、マクロは展開されます。
        </P>
        <Table
          caption="ツールの説明とフィールドの内訳付きの crontab の例"
          head={["式", "説明", "フィールドの内訳"]}
          rows={exampleRows}
        />
        <P>
          説明は短いフレーズを組み合わせて作られ、単純な数値、リスト、範囲、<C>*/n</C> のステップに対応しています。ステップ付きの範囲 (<C>0-20/2</C>)、<C>L</C>、<C>#</C>、両方の日のフィールドを指定したスケジュールなど、それ以外の形については、ツールは推測せずに <C>スケジュールに従って実行されます</C> と表示します。その場合は実行時刻のリストで確認してください。
        </P>
      </Section>

      <Section title="次回の実行時刻とタイムゾーン">
        <P>
          実行時刻はブラウザのローカルタイムゾーンで計算され、UTC で表示されます。10:07 UTC に開始した場合、<C>*/15 * * * *</C> では次のように表示されます。
        </P>
        <Pre label="次回の実行時刻 5 件 (UTC)">{`
1.  2026-01-15T10:15:00.000Z
2.  2026-01-15T10:30:00.000Z
3.  2026-01-15T10:45:00.000Z
4.  2026-01-15T11:00:00.000Z
5.  2026-01-15T11:15:00.000Z
`}</Pre>
        <P>
          決まった時刻を指定する場合は、タイムゾーンが重要です。サーバー上の cron デーモンはサーバーのタイムゾーン (多くの場合 UTC) を使うので、<C>0 9 * * *</C> はそこでは 09:00 に実行されます。冬にベルリンに設定されたブラウザでは、ツールはベルリン時間の 09:00 として評価するため、同じ式を <C>08:00:00.000Z</C> と表示します。UTC の時刻は自分の時計ではなく、サーバーの時計と比べてください。
        </P>
      </Section>

      <Section title="よくある間違い">
        <List>
          <Item>
            <strong>日と曜日を同時に指定する</strong>: cron はどちらかのフィールドが一致すれば実行されます。<C>0 0 1-7 * 1</C> は最初の月曜日だけでなく、毎週月曜日と、1 日から 7 日の各日に実行されます。ツールはこのことを説明の下に注記します。そのため <C>1-31</C> のようにすべての日をカバーするフィールドを指定すると、スケジュールは毎日になります。<C>0 0 1-31 * 1</C> は <C>0 0 * * *</C>、<C>毎日午前0時</C> と表示されます。
          </Item>
          <Item>
            <strong><C>*</C> で始まる日のフィールド</strong>はルールを反転させます。この場合 Vixie cron と cronie は両方のフィールドに一致する日にだけ実行するので、<C>0 0 */2 * 1</C> は毎週月曜日と奇数日のすべてではなく、月の奇数日に当たる月曜日 (2026 年 1 月では 5 日と 19 日) に実行されます。実行時刻のリストはこのルールに従っていますが、cron-parser 単体では従いません。
          </Item>
          <Item>
            <strong>6 つのフィールド</strong>: crontab には秒のフィールドがないので、<C>0 30 9 * * *</C> は <C>crontab のスケジュールは、ちょうど 5 つのフィールド (分 時 日 月 曜日) か、@daily などのマクロで指定します。</C> というメッセージで拒否されます。表示するスケジュールがない <C>@reboot</C> や、<C>@midnight</C> のように cron が定義していないマクロにも同じメッセージが表示されます。
          </Item>
          <Item>
            <strong>範囲外の値</strong>: <C>60 * * * *</C> では <C>Constraint error, got value 60 expected range 0-59</C>、<C>0 0 * * 8</C> では <C>Constraint error, got value 8 expected range 0-7</C> が表示されます。
          </Item>
          <Item>
            <strong>サポートされていない文字</strong>: <C>a b c d e</C> では <C>Invalid characters, got value: a</C> が表示されます。
          </Item>
          <Item>
            <strong>拡張構文</strong>: ツールは cron-parser の拡張である <C>L</C>、<C>#</C>、<C>?</C> も受け付けます。標準の Vixie cron と cronie はこれらに対応していないので、そうしたスケジュールは実際に実行するシステムでテストしてください。
          </Item>
          <Item>
            <strong>パーセント記号</strong>: 実際の crontab の行のコマンド部分では、エスケープされていない <C>%</C> は標準入力の開始を意味するので、<C>date +%F</C> は <C>date +\%F</C> と書く必要があります。
          </Item>
        </List>
      </Section>

      <Section title="関連ツール">
        <P>
          最大 20 件の実行時刻、秒を含む 6 フィールドの式、完全な構文リファレンスが必要なら、<ToolLink id="cron-parser" locale="ja">CRON 式パーサー</ToolLink>を使ってください。式を入力する代わりにドロップダウンから組み立てるなら <ToolLink id="cron-generator" locale="ja">CRON 式ジェネレーター</ToolLink>、実行時刻をログ内の Unix タイムスタンプと比べるなら <ToolLink id="epoch-converter" locale="ja">エポックタイムスタンプ変換</ToolLink>を使ってください。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "crontab の */15 * * * * はどういう意味ですか?",
      answer:
        "15 分ごと、つまり毎日、毎時の 0 分、15 分、30 分、45 分に実行されます。分のフィールドの */15 は、0-59 の範囲全体に対するステップです。",
    },
    {
      question: "cron ジョブを平日だけ実行するには?",
      answer:
        "曜日のフィールドに 1-5 (または MON-FRI) を指定します。0 9 * * 1-5 は月曜日から金曜日の 09:00 に実行され、ツールはこれを「0 分に, 9 時に, 曜日 1-5 に」と説明します。",
    },
    {
      question: "cron では日曜日は 0 と 7 のどちらですか?",
      answer:
        "どちらもです。曜日の 0 と 7 はどちらも日曜日で、ツールはフィールドの内訳で 7 を 0 に正規化します。月曜日は 1、土曜日は 6 です。",
    },
    {
      question: "6 フィールドの式が拒否されるのはなぜですか?",
      answer:
        "crontab の行には、分から始まるちょうど 5 つのスケジュールフィールドがあります。秒を表す 6 つ目のフィールドは一部のライブラリやスケジューラーの機能で、cron の機能ではありません。6 フィールドの式には、このサイトの CRON 式パーサーを使ってください。",
    },
    {
      question: "cron はどのタイムゾーンを使いますか?",
      answer:
        "cron デーモンを実行するマシンやサービスのタイムゾーンで、多くのサーバーでは UTC です。このツールはブラウザのタイムゾーンでスケジュールを評価し、実行時刻を UTC で一覧表示するので、決まった時刻に頼る前にサーバーのタイムゾーンを確認してください。",
    },
  ],
};
