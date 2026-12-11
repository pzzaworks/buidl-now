import type { ToolGuide } from "@/guides/types";
import {
  C,
  Ext,
  Item,
  List,
  P,
  PageLink,
  Pre,
  Section,
  SubSection,
  Table,
  ToolLink,
} from "@/guides/blocks";

// The input handling and messages below are asserted in
// src/tools/__tests__/ens-resolver-guide.test.tsx. The vitalik.eth address is the
// name's live ENS record, read through the tool's /api/ens route.

export const guide: ToolGuide = {
  heading: "ENS 名リゾルバー",
  features: [
    ".eth の名前やサブネームを、メインネット上の Ethereum アドレスに解決",
    ".eth のチェックと検索の前に ENSIP-15 で名前を正規化",
    "正規化に失敗した名前には、理由つきのわかりやすいエラーを表示",
    "ワイルドカードのサブネームにも対応する Universal Resolver で検索",
    "3 つのパブリック Ethereum RPC エンドポイント間でフォールバック",
    "任意のカスタム RPC URL に、CCIP-Read を有効にしてブラウザから直接クエリ",
    "EIP-55 チェックサム形式の結果とコピーボタン",
  ],
  body: (
    <>
      <Section title="ENS 名をアドレスに解決する">
        <P>
          <strong>ENS 名</strong>に <C>vitalik.eth</C>{" "}
          のような名前を入力し、<strong>アドレスを解決</strong>を押します。ツールはメインネット上でその名前の Ethereum アドレスレコードを読み取り、EIP-55 のチェックサム形式で<strong>解決された Ethereum アドレス</strong>の下に表示します。そのままコピーできます。<C>vitalik.eth</C> の場合は{" "}
          <C>0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045</C> です。
        </P>
        <P>
          この結果はライブデータです。名前の所有者が現在リゾルバーに設定しているアドレスがそのまま返され、所有者はいつでもそれを変更できます。資金を送る直前にもう一度名前を解決し、最初と最後の数文字だけでなくアドレス全体を照合してください。
        </P>
        <P>
          このツールが行うのは正引き（名前から Ethereum アドレスへの解決）だけです。アドレスのプライマリネーム（逆引き）、アバター、テキストレコード、他のチェーンのアドレスは検索しません。
        </P>
      </Section>

      <Section title="ENS の解決の仕組み">
        <P>
          <Ext href="https://docs.ens.domains/">Ethereum Name Service</Ext>{" "}
          は、Ethereum メインネット上のレジストリコントラクトに名前を保存しています。各名前はリゾルバーコントラクトを指しており、リゾルバーがレコード（Ethereum アドレス、他のチェーンのアドレス、テキストレコードなど）を保持しています。オンチェーンでは名前は namehash（ラベルを再帰的に keccak256 でハッシュしたもの）で識別されるので、各ラベルの綴りが一字一句正確である必要があります。
        </P>
        <P>
          このツールは viem の <C>getEnsAddress</C> を使い、
          <Ext href="https://docs.ens.domains/resolvers/universal">ENS Universal Resolver</Ext>{" "}
          に 1 回の呼び出しを送ります。このコントラクトが名前に対応するリゾルバーを見つけ、アドレスレコードを返します。自身のエントリを持たないサブネームについては、親のワイルドカードリゾルバー（<Ext href="https://docs.ens.domains/ensip/10">ENSIP-10</Ext>）も探します。
        </P>
        <SubSection title="名前の正規化（ENSIP-15）">
          <P>
            検索の前に、名前は ENS アプリやウォレットが適用するのと同じルールである{" "}
            <Ext href="https://docs.ens.domains/ensip/15">ENSIP-15</Ext>{" "}
            で正規化されます。正規化によって文字は小文字になり、等価な文字は 1 つの形に揃えられます。そのため <C>Vitalik.eth</C> と <C> vitalik.eth </C>{" "}
            はどちらも <C>vitalik.eth</C> として、<C>nick.ETH</C> は <C>nick.eth</C>{" "}
            として解決されます。<C>.eth</C>{" "}
            サフィックスのチェックは正規化の後に行われます。正規化できない名前は決して登録できないので、ツールはネットワークリクエストを送らずにそれを拒否し、理由を表示します。たとえば次のとおりです：{" "}
            <C>無効な ENS 名です。ENSIP-15 の正規化に失敗しました: Invalid label &quot;a_b&quot;: underscore allowed only at start</C>
          </P>
          <Table
            head={["入力", "正規化後", "理由"]}
            rows={[
              [<C key="i">Vitalik.eth</C>, <C key="n">vitalik.eth</C>, "文字が小文字になる"],
              [<C key="i">nick.ETH</C>, <C key="n">nick.eth</C>, "サフィックスも小文字になる"],
              [<C key="i">_ab.eth</C>, <C key="n">_ab.eth</C>, "ラベルの先頭ではアンダースコアが使える"],
              [<C key="i">a_b.eth</C>, "無効", <>それ以外の位置のアンダースコアは使えない：<C key="r">underscore allowed only at start</C></>],
              [<C key="i">vitalik..eth</C>, "無効", <>空のラベル：<C key="r">empty label</C></>],
              [<C key="i">abc def.eth</C>, "無効", <>スペースは使えない：<C key="r">disallowed character: &quot; &quot; {"{20}"}</C></>],
            ]}
          />
        </SubSection>
        <SubSection title="オフチェーンの名前（CCIP-Read）">
          <P>
            レコードをメインネットの外に置いている名前もあります。その場合、リゾルバーは{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-3668">EIP-3668 (CCIP-Read)</Ext> の <C>OffchainLookup</C>{" "}
            エラーを返し、クライアントに問い合わせ先のゲートウェイ URL を伝えます。たとえば <C>base.eth</C>{" "}
            配下の名前はこの方式です。デフォルトの検索はサーバー上で実行され、こうしたゲートウェイ URL をたどらないので、このような名前は<strong>ENS 名の解決に失敗しました</strong>で失敗します。解決するにはカスタム RPC URL（後述）を追加してください。その場合の検索は CCIP-Read を有効にした状態でブラウザ内で実行されます。
          </P>
        </SubSection>
      </Section>

      <Section title="独自の RPC エンドポイントを使う">
        <P>
          <strong>詳細設定</strong>を開き、<strong>カスタム RPC URL (任意)</strong>に Ethereum メインネットのエンドポイントを貼り付けます。たとえば、ノードプロバイダーが提供する API キー入りのエンドポイントです。カスタム URL を使うと、ツールはサーバールートをまったく使いません。ブラウザがエンドポイントに直接リクエストを送り、CCIP-Read のゲートウェイ検索をたどり、10 秒のタイムアウトと 1 回の再試行の後で諦めます。ENS の名前はメインネット上にあるので、エンドポイントは Ethereum メインネットの RPC でなければなりません。テストネットや L2 のエンドポイントでは解決できません。また、ブラウザからそのエンドポイントを呼び出せる必要があるので、クロスオリジンリクエストをブロックするエンドポイントでは<strong>ENS 名の解決に失敗しました</strong>と表示されます。
        </P>
      </Section>

      <Section title="エラーメッセージとその意味">
        <Table
          head={["メッセージ", "原因"]}
          rows={[
            ["ENS 名を入力してください", "フィールドが空です。"],
            [
              "ENS 名は .eth で終わる必要があります",
              <>
                正規化後の名前が <C>.eth</C> で終わっていません。たとえば <C>vitalik.com</C>{" "}
                や単なる <C>vitalik</C> です。<C>.com</C> や <C>.xyz</C>{" "}
                のような DNS 名には対応していません。大文字と小文字は区別されないので、<C>nick.ETH</C>{" "}
                は受け付けられます。
              </>,
            ],
            [
              "無効な ENS 名です。ENSIP-15 の正規化に失敗しました: ...",
              "名前に ENSIP-15 で許可されていない文字やラベルが含まれています。理由はコロンの後に表示されます。リクエストは送信されません。",
            ],
            [
              "ENS 名が長すぎます (最大 253 文字)",
              "名前が DNS 名として許される長さを超えています。リクエストは送信されません。",
            ],
            [
              "ENS 名が見つからないか登録されていません",
              "名前に Ethereum アドレスレコードがないか、名前が登録されていません。",
            ],
            [
              "ENS 名の解決に失敗しました",
              "すべての RPC エンドポイントが失敗またはタイムアウトしたか、カスタム RPC に接続できなかったか、名前にオフチェーン（CCIP-Read）の検索が必要なのにカスタム RPC が設定されていません。",
            ],
          ]}
        />
      </Section>

      <Section title="よくあるミス">
        <List>
          <Item>
            <strong>よく似た名前を信用する。</strong>正規化は等価な文字を揃えますが、送られてきた名前が意図したものかどうかまではわかりません。綴りを確認し、解決されたアドレスを信頼できる情報源と照合してください。
          </Item>
          <Item>
            <strong>アドレスが永続的だと思い込む。</strong>名前やその親の名前の所有者は、名前を別のアドレスに向けることができます。また、期限切れの名前は新しい人が登録できます。
          </Item>
          <Item>
            <strong>アドレスレコードと所有者を混同する。</strong>名前が解決されるアドレスは所有者が設定するレコードであり、所有者自身のウォレットである必要はありません。
          </Item>
          <Item>
            <strong>逆引きを期待する。</strong>名前がアドレスに解決されるからといって、そのアドレスがその名前をプライマリネームとして設定しているとは限りません。
          </Item>
        </List>
      </Section>

      <Section title="プライバシー：このツールはネットワークリクエストを送ります">
        <P>
          名前の解決には Ethereum のデータが必要なので、このツールはほとんどの Buidl Now! のツールとは異なり、ブラウザ内だけでは完結しません：
        </P>
        <List>
          <Item>
            <strong>カスタム RPC を使わない場合</strong>、ブラウザは名前を Buidl Now!{" "}
            のサーバールートに送り、サーバールートはいずれかが応答するまでパブリックな Ethereum RPC エンドポイント（PublicNode、1RPC、dRPC の順）に問い合わせます。これらのプロバイダーは <C>eth_call</C>{" "}
            の一部として名前を見ることができます。このルートはリクエストから RPC URL を受け付けることはなく、CCIP-Read のゲートウェイもたどりません。
          </Item>
          <Item>
            <strong>カスタム RPC を使う場合</strong>、Buidl Now!{" "}
            のサーバーは一切経由しません。ブラウザがエンドポイントを直接呼び出し、オフチェーンの名前の場合は、その名前のリゾルバーが指すゲートウェイ URL も呼び出します。API キーはブラウザの中にとどまります。
          </Item>
        </List>
      </Section>

      <Section title="コードで ENS 名を解決する">
        <P>ツールの検索は標準的な viem の呼び出しです：</P>
        <Pre label="TypeScript (viem)">{`
import { createPublicClient, http } from "viem";
import { mainnet } from "viem/chains";
import { normalize } from "viem/ens";

const client = createPublicClient({ chain: mainnet, transport: http() });
const address = await client.getEnsAddress({ name: normalize("vitalik.eth") });
// 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045, or null when there is no record
`}</Pre>
        <P>
          ethers v6 では <C>provider.resolveName(&quot;vitalik.eth&quot;)</C>{" "}
          が同じアドレスを返します。名前をハッシュ化したり解決したりする前に、ユーザー入力は必ず正規化してください。そうしないと namehash が登録されたものと一致しません。
        </P>
        <P>
          貼り付けたアドレスを確認するには<ToolLink id="address-checksum" locale="ja">アドレスチェックサム</ToolLink>ツールを使ってください。署名されたメッセージが解決されたアドレスから来たものかを検証するには<ToolLink id="signature-verifier" locale="ja">署名検証</ToolLink>ツールを使ってください。ほかのツールは{" "}
          <PageLink href="/?category=web3" locale="ja">Web3 開発者ツール</PageLink>にあります。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "ENS 名の Ethereum アドレスを調べるには?",
      answer:
        ".eth の名前をリゾルバーに入力し、「アドレスを解決」を押します。ツールは ENSIP-15 で名前を正規化し、Ethereum メインネット上の ENS Universal Resolver にその名前の Ethereum アドレスレコードを問い合わせて、チェックサム形式のアドレスを表示します。vitalik.eth の場合は 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045 です。",
    },
    {
      question: "ENS 名が見つからないと表示されるのはなぜですか?",
      answer:
        "名前に Ethereum アドレスレコードがないか、名前が登録されていません。登録済みでも、所有者がアドレスレコードを一度も設定していない名前は「見つからない」になります。スペースや、ラベルの先頭以外にあるアンダースコアなど、ENSIP-15 の正規化に失敗する文字を含む名前は、代わりに理由つきの「無効な ENS 名です」という別のエラーになります。",
    },
    {
      question: "base.eth などのオフチェーンの名前が解決できないのはなぜですか?",
      answer:
        "それらのレコードはメインネットの外にあり、EIP-3668 の CCIP-Read ゲートウェイを通じて取得されます。ツールのデフォルトのサーバー検索はゲートウェイ URL をたどらないので、詳細設定で Ethereum メインネットの RPC URL を追加してください。その場合の検索は CCIP-Read を有効にした状態でブラウザ内で実行されます。",
    },
    {
      question: "ENS リゾルバーはクエリをサーバーに送りますか?",
      answer:
        "カスタム RPC を使わない場合は送ります。名前は Buidl Now! のサーバールートに送られ、そこからパブリックな Ethereum RPC プロバイダーに問い合わせます。カスタム RPC URL を使う場合は、ブラウザがそのエンドポイントに直接問い合わせ、Buidl Now! のサーバーは何も経由しません。",
    },
    {
      question: "ENS 名のアドレスは変わることがありますか?",
      answer:
        "はい。アドレスは名前の所有者がいつでも更新できるレコードであり、期限切れの名前は別の人が登録できます。資金を送る直前にもう一度名前を解決してください。",
    },
  ],
};
