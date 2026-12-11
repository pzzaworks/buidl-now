import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted against the tool in
// src/tools/__tests__/chmod-calculator-guide.test.tsx.

const digitRows = [
  ["0", "---", "アクセス不可"],
  ["1", "--x", "実行のみ"],
  ["2", "-w-", "書き込みのみ"],
  ["3", "-wx", "書き込みと実行"],
  ["4", "r--", "読み取りのみ"],
  ["5", "r-x", "読み取りと実行"],
  ["6", "rw-", "読み取りと書き込み"],
  ["7", "rwx", "読み取り、書き込み、実行"],
].map(([digit, symbolic, meaning]) => [<C key="d">{digit}</C>, <C key="s">{symbolic}</C>, meaning]);

export const guide: ToolGuide = {
  heading: "chmod 計算ツール: 8 進数とシンボリック表記のファイルパーミッション",
  features: [
    "所有者、グループ、その他の読み取り・書き込み・実行をチェックボックスで設定",
    "3 桁または 4 桁の 8 進数モードを rwx 表記に変換し、その逆も可能",
    "setuid、setgid、スティッキービットに対応し、シンボリック表記では s、S、t、T で表示",
    "読み取れない入力にはわかりやすいエラーを表示",
    "そのままコピーできる chmod コマンド",
    "755、644、777、700、600、444 のプリセット",
    "ロールごとのパーミッション内訳テーブル",
  ],
  body: (
    <>
      <Section title="chmod の値を求める">
        <P>
          この計算ツールは、同じパーミッションを 3 つの表示で同期させます。
          <strong>所有者 (User)</strong>、<strong>グループ</strong>、
          <strong>その他 (World)</strong> それぞれの <strong>読み取り (r)</strong>、
          <strong>書き込み (w)</strong>、<strong>実行 (x)</strong> のボックスにチェックを入れるか、
          <strong>数値 (8 進数)</strong> に 3 桁または 4 桁の数字を入力するか、
          <strong>シンボリック</strong> に 9 文字を入力します。どれを変更しても、残りの 2 つが追従します。
        </P>
        <P>
          入力欄の下の <strong>chmod コマンド</strong> には、実行するコマンドが表示されます (例:{" "}
          <C>chmod 640 filename</C>)。コピーして <C>filename</C> を自分のパスに置き換えてください。
          <strong>よく使うプリセット</strong> のボタンは 755、644、777、700、600、444 を読み込み、
          <strong>デフォルトに戻す (755)</strong> は <C>rwxr-xr-x</C> に戻します。
          <strong>パーミッションの内訳</strong> テーブルには、ロールごとに 4、2、1 の各ビット、桁の値、rwx
          の 3 文字が一覧表示されます。
        </P>
      </Section>

      <Section title="8 進数パーミッションの仕組み">
        <P>
          3 つのロールにはそれぞれ 8 進数の 1 桁が割り当てられ、読み取り (4)、書き込み (2)、実行 (1)
          を足し合わせて作ります。1 桁目がファイルの所有者、2 桁目がグループ、3 桁目がそれ以外のすべてのユーザーです。
          <C>640</C> と入力すると <C>rw-r-----</C> になります。所有者は読み書きができ (4 + 2)、グループは読み取りができ
          (4)、その他は何もできません (0)。シンボリックに <C>rwxr-x---</C> と入力すると <C>750</C>{" "}
          になります。
        </P>
        <Table caption="8 進数パーミッションの各桁" head={["桁", "シンボリック", "意味"]} rows={digitRows} />
        <P>
          この形式は POSIX で定義されています。完全な構文については{" "}
          <Ext href="https://pubs.opengroup.org/onlinepubs/9699919799/utilities/chmod.html">
            chmod の仕様
          </Ext>{" "}
          と{" "}
          <Ext href="https://www.gnu.org/software/coreutils/manual/html_node/chmod-invocation.html">
            GNU coreutils のマニュアル
          </Ext>{" "}
          を参照してください。
        </P>
      </Section>

      <Section title="よく使うパーミッション値">
        <Table
          caption="よく使う chmod の値と用途"
          head={["8 進数", "シンボリック", "主な用途"]}
          rows={[
            [<C key="o">755</C>, <C key="s">rwxr-xr-x</C>, "ディレクトリ、誰でも実行できるスクリプトやバイナリ"],
            [<C key="o">644</C>, <C key="s">rw-r--r--</C>, "通常のファイル: Web ページ、設定ファイル、ソースコード"],
            [<C key="o">700</C>, <C key="s">rwx------</C>, "~/.ssh のような非公開ディレクトリ"],
            [<C key="o">600</C>, <C key="s">rw-------</C>, "秘密情報: SSH 秘密鍵、.env ファイル、トークン"],
            [<C key="o">444</C>, <C key="s">r--r--r--</C>, "誰にも変更させたくないファイル"],
            [<C key="o">777</C>, <C key="s">rwxrwxrwx</C>, "誰でも変更や置き換えができる。避けるべき"],
          ]}
        />
        <P>
          「permission denied」エラーを直すために 777 に頼ると、本当の問題が隠れてしまうことがほとんどです。原因の多くは所有者やグループの誤りです。モードを広げる前に <C>ls -l</C> で確認し、<C>chown</C> で修正してください。また OpenSSH
          は、他のユーザーが読み取れる秘密鍵の使用を拒否するため、鍵には 600 (または 400) が必要です。
        </P>
      </Section>

      <Section title="ファイルとディレクトリの違い">
        <P>同じビットでも、ディレクトリでは意味が変わります。</P>
        <List>
          <Item>
            <strong>r</strong> はディレクトリ内の名前を一覧表示します。
          </Item>
          <Item>
            <strong>w</strong> はディレクトリ内のエントリを作成、名前変更、削除します (x と組み合わせた場合)。
          </Item>
          <Item>
            <strong>x</strong> はディレクトリに入り、その中のファイルにアクセスできるようにします。x
            がなければ、読み取り権限だけでは名前はわかってもファイルには届きません。
          </Item>
        </List>
        <P>
          そのため、ディレクトリは通常 755 か 700、ファイルは 644 か 600 にします。再帰的な{" "}
          <C>chmod -R 644</C> はすべてのディレクトリから x を外してしまい、中に入れなくなります。大文字の{" "}
          <C>X</C> を使えば、ディレクトリと、すでに実行権限を持つファイルにだけ実行権限が付きます。
        </P>
        <Pre label="Shell">{`
chmod 640 notes.txt            # same as: chmod u=rw,g=r,o= notes.txt
chmod -R u=rwX,go=rX site/     # directories 755, plain files 644
stat -c '%a %A' notes.txt      # Linux: 640 -rw-r-----
stat -f '%Lp %Sp' notes.txt    # macOS: 640 -rw-r-----
`}</Pre>
      </Section>

      <Section title="setuid、setgid、スティッキービット">
        <P>
          他の 3 桁の前に置く 4 桁目の 8 進数には、特殊ビットとして setuid (4)、setgid (2)、スティッキー (1)
          が入ります。<strong>数値 (8 進数)</strong> に 4 桁のモードを入力するか、<strong>特殊ビット</strong>{" "}
          の下にある <strong>Setuid (4)</strong>、<strong>Setgid (2)</strong>、
          <strong>スティッキー (1)</strong> のボックスにチェックを入れます。特殊ビットが 1 つも設定されていない場合、モードは
          3 桁で表示されるので、<C>0755</C> は <C>chmod 755 filename</C> になります。
        </P>
        <Table
          caption="特殊パーミッションビット"
          head={["8 進数", "シンボリック", "意味"]}
          rows={[
            [<C key="o">4755</C>, <C key="s">rwsr-xr-x</C>, "Setuid: プログラムがファイル所有者の権限で実行される (passwd、sudo)"],
            [<C key="o">2755</C>, <C key="s">rwxr-sr-x</C>, "Setgid: ファイルのグループの権限で実行される。ディレクトリでは、新しいファイルがそのグループを継承する"],
            [<C key="o">1777</C>, <C key="s">rwxrwxrwt</C>, "/tmp のような共有ディレクトリのスティッキー: ファイルを削除できるのはその所有者だけ"],
            [<C key="o">4644</C>, <C key="s">rwSr--r--</C>, "実行権限のない setuid。大文字の S で表示される (たいていは誤り)"],
          ]}
        />
        <P>
          シンボリック表記では、特殊ビットはいずれかのロールの実行文字を置き換えます。setuid は所有者の位置の{" "}
          <C>s</C>、setgid はグループの位置の <C>s</C>、スティッキーは最後の位置の <C>t</C> です。小文字は実行権限も設定されていることを、大文字の{" "}
          <C>S</C> や <C>T</C> は設定されていないことを表すので、<C>rwxrwxrwT</C> は <C>1776</C> です。GNU chmod
          は、3 桁のモードを指定してもディレクトリの setuid と setgid のビットを保持します。消すには{" "}
          <C>chmod 00755 dir</C> のように先頭にゼロを明示してください。
        </P>
      </Section>

      <Section title="この計算ツールで扱わないもの">
        <List>
          <Item>
            <strong>相対的なシンボリックモード。</strong> <C>u+x</C>、<C>g-w</C>、<C>a=r</C> は chmod
            の構文ですが、シンボリック欄が受け付けるのは 9 文字の <C>rwxr-xr-x</C> 形式だけで、<C>S</C> と{" "}
            <C>T</C> を除いて小文字で入力します。
          </Item>
          <Item>
            <strong>ファイルタイプを表す文字。</strong> <C>ls -l</C> は <C>-rw-r--r--</C> や{" "}
            <C>drwxr-xr-x</C> のような 10 文字を表示します。貼り付けるのは最後の 9 文字だけにしてください。
          </Item>
        </List>
        <P>
          シンボリックの各位置は決まった文字か <C>-</C> しか受け付けないので、<C>wr-r--r--</C>{" "}
          は別の意味に解釈されることなく拒否されます。合わない入力 (7 より大きい数字、3 桁未満、位置の違う文字、大文字の{" "}
          <C>RWX</C>) では、欄の下に{" "}
          <C>無効なモードです。755 や 4755 のように 3 桁または 4 桁の 8 進数 (0-7) を入力してください。</C>{" "}
          のようなエラーが表示され、入力が直るまで他の表示は最後の有効な値を保ちます。
        </P>
        <P>
          新しいファイルのモードはプロセスの <C>umask</C> で決まります。一般的な umask の <C>022</C>{" "}
          では、ファイルは 644 (666 から 022 を除いたもの)、ディレクトリは 755 から始まります。
        </P>
      </Section>

      <Section title="プライバシーと関連ツール">
        <P>
          計算はすべてブラウザ内で行われ、入力した内容がどこかへ送信されることはありません。その他の 8 進数、2 進数、16
          進数の変換には <ToolLink id="number-base" locale="ja">基数変換</ToolLink> を使ってください。サーバーを構築するときは、
          <ToolLink id="crontab-guru" locale="ja">crontab Guru</ToolLink> が cron スケジュールを説明し、
          <ToolLink id="cidr-calculator" locale="ja">CIDR 計算ツール</ToolLink> がファイアウォールの範囲を計算します。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "chmod 755 とはどういう意味ですか?",
      answer:
        "755 は rwxr-xr-x です。所有者は読み取り、書き込み、実行ができ (7 = 4 + 2 + 1)、グループとその他のユーザーは読み取りと実行ができますが (5 = 4 + 1)、書き込みはできません。ディレクトリや、他の人も実行するスクリプトやプログラムによく使われるモードです。",
    },
    {
      question: "chmod 644 と 755 の違いは何ですか?",
      answer:
        "どちらも書き込みができるのは所有者だけです。644 (rw-r--r--) は誰にも実行権限を与えないので、通常のファイルに向いています。755 (rwxr-xr-x) は全員に実行権限を加えます。ディレクトリに入るためにも、スクリプトを実行するためにも、この権限が必要です。",
    },
    {
      question: "rwx のパーミッションを数値に変換するにはどうすればよいですか?",
      answer:
        "9 文字を 3 文字ずつ 3 つのグループに分け、各グループで r なら 4、w なら 2、x なら 1 を足します。rw-r----- は 6、4、0 なので 640 になります。シンボリック欄に文字列を入力すると、計算ツールが数値と chmod コマンドを表示します。",
    },
    {
      question: "この計算ツールは setuid、setgid、スティッキービットに対応していますか?",
      answer:
        "はい。4755、2755、1777 のような 4 桁のモードを入力するか、Setuid (4)、Setgid (2)、スティッキー (1) のボックスにチェックを入れるか、シンボリック欄の実行位置に s、S、t、T を入力します。4755 は rwsr-xr-x、1777 は rwxrwxrwt と表示されます。",
    },
    {
      question: "chmod 777 がよくないのはなぜですか?",
      answer:
        "777 にすると、システム上のすべてのユーザーがファイルを変更したり置き換えたりでき、ディレクトリなら中の任意のファイルを削除できます。パーミッションエラーの本当の原因はたいてい所有者やグループの誤りなので、777 で解決することはまれです。chown で所有権を直し、代わりに 755 や 644 を使ってください。",
    },
  ],
};
