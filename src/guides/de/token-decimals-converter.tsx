import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/token-decimals-converter-guide.test.tsx,
// against the rendered tool and, where they agree, against viem's parseUnits and formatUnits.
const tokenRows = [
  ["USDC, USDT", "6", "100", "100000000"],
  ["WBTC", "8", "0.1", "10000000"],
  ["DAI, WETH", "18", "1.5", "1500000000000000000"],
].map(([token, decimals, human, raw]) => [
  token,
  decimals,
  <C key="human">{human}</C>,
  <C key="raw">{raw}</C>,
]);

export const guide: ToolGuide = {
  heading: "Token-Dezimalstellen-Konverter: lesbare Beträge in Raw-Einheiten",
  features: [
    "Lesbare Token-Beträge in rohe Ganzzahl-Einheiten umrechnen",
    "Raw-Einheiten zurück in einen lesbaren Betrag umrechnen",
    "Beliebige Dezimalstellen von 0 bis 77",
    "Exakte bigint-Umrechnung mit parseUnits und formatUnits von viem, ohne Gleitkomma",
    "Klare Fehlermeldungen bei ungültiger Eingabe und bei mehr Nachkommastellen, als der Token hat",
    "Kopier-Buttons an beiden Ergebnissen",
  ],
  body: (
    <>
      <Section title="Token-Beträge in Raw-Einheiten umrechnen und zurück">
        <P>
          Setze <strong>Dezimalstellen</strong> auf den Wert von <C>decimals()</C> des Tokens (standardmäßig 18)
          und nutze dann eine der beiden Richtungen:
        </P>
        <List ordered>
          <Item>
            <strong>Lesbar → Raw</strong>: Gib den Betrag in{" "}
            <strong>Betrag (lesbar)</strong> ein und klicke auf <strong>In Raw umwandeln</strong>. Das
            Ergebnis erscheint in <strong>Raw-Betrag (Wei-ähnlich)</strong>.
          </Item>
          <Item>
            <strong>Raw → Lesbar</strong>: Klicke auf <strong>In lesbar umwandeln</strong>. Das liest
            das Feld <strong>Raw-Betrag (Wei-ähnlich)</strong>, das du auch direkt bearbeiten oder befüllen
            kannst, zum Beispiel mit einem Ergebnis von <C>balanceOf</C>, und schreibt das Ergebnis in{" "}
            <strong>Lesbarer Betrag</strong>.
          </Item>
        </List>
        <P>
          Die Ergebnisse aktualisieren sich nicht von selbst, wenn du die Dezimalstellen änderst; klicke den Button erneut.{" "}
          <strong>Zurücksetzen</strong> leert die Beträge und setzt die Dezimalstellen wieder auf 18. Die
          Umrechnung nutzt <C>parseUnits</C> und <C>formatUnits</C> von viem auf{" "}
          <C>bigint</C>-Werten und ist daher für Zahlen beliebiger Länge exakt. Bei ungültiger Eingabe erscheint statt eines
          Ergebnisses eine Fehlermeldung unter dem Button. Alles läuft in deinem Browser ohne Netzwerkanfrage.
        </P>
      </Section>

      <Section title="Was Token-Dezimalstellen sind">
        <P>
          ERC-20-Contracts speichern jeden Kontostand und jeden Transferbetrag als vorzeichenlose Ganzzahl. Die
          optionale Funktion <C>decimals()</C> aus{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-20">ERC-20</Ext> sagt Wallets und Apps,
          wo sie das Dezimaltrennzeichen setzen sollen, wenn sie diese Ganzzahl anzeigen. Der Standard kennzeichnet sie als
          optional und für die Benutzerfreundlichkeit gedacht; <C>balanceOf</C>, <C>transfer</C> und{" "}
          <C>approve</C> nehmen und liefern immer die rohe Ganzzahl.
        </P>
        <Pre label="Formel">{`
raw   = human × 10^decimals
human = raw ÷ 10^decimals
`}</Pre>
        <SubSection title="Dezimalstellen gängiger Tokens">
          <P>
            Das sind die Dezimalstellen der wichtigsten Contracts im Ethereum-Mainnet, jeweils mit einer Umrechnung,
            die das Tool dafür liefert:
          </P>
          <Table head={["Token", "Dezimalstellen", "Lesbarer Betrag", "Raw-Betrag"]} rows={tokenRows} />
          <P>
            Umgekehrt ergibt raw <C>1234567</C> mit 6 Dezimalstellen <C>1.234567</C>, und raw{" "}
            <C>1</C> mit 18 Dezimalstellen ergibt <C>0.000000000000000001</C>. Gebridgte oder neu deployte
            Versionen eines Tokens auf anderen Chains können andere Dezimalstellen als das Original verwenden, also
            lies <C>decimals()</C> aus genau dem Contract aus, mit dem du arbeitest.
          </P>
        </SubSection>
      </Section>

      <Section title="Wie der Konverter mit Grenzfällen umgeht">
        <List>
          <Item>
            <strong>Nur einfache, nicht negative Dezimalzahlen.</strong> Verwende Ziffern und höchstens einen
            Punkt; Teilformen wie <C>1.</C> und <C>.5</C> sind in Ordnung. Alles andere, etwa{" "}
            <C>1,5</C>, <C>1e3</C>, <C>1.2.3</C> oder <C>-0.5</C>, zeigt den Fehler{" "}
            <C>Gib eine nicht negative Dezimalzahl nur mit Ziffern und höchstens einem Punkt ein, zum Beispiel 1.5.</C>{" "}
            und lässt das Ergebnis leer. Das Raw-Feld nimmt nur Ziffern an, daher zeigen <C>1.5</C>,{" "}
            <C>-1</C> oder <C>0x10</C> dort{" "}
            <C>Gib den Rohbetrag als nicht negative ganze Zahl nur mit Ziffern ein.</C>
          </Item>
          <Item>
            <strong>Zusätzliche Nachkommastellen sind ein Fehler und werden nie stillschweigend abgeschnitten.</strong>{" "}
            <C>1.2345678</C> mit 6 Dezimalstellen zeigt{" "}
            <C>Zu viele Nachkommastellen: Dieser Token hat 6 Dezimalstellen. Entferne die überzähligen Ziffern; der Konverter rundet nicht.</C>{" "}
            statt eines Ergebnisses, und dasselbe gilt für <C>1.9</C> mit 0 Dezimalstellen. <C>parseUnits</C>{" "}
            von viem würde dieselbe Eingabe auf <C>1234568</C> runden; der Konverter lässt dich
            die Ziffern selbst wählen. Nullen am Ende zählen nicht: <C>1.50000000</C> mit 6
            Dezimalstellen ergibt <C>1500000</C>.
          </Item>
          <Item>
            <strong>Nullen werden entfernt.</strong> Bei der Umrechnung in die lesbare Form fallen Nullen am Ende
            des Nachkommaanteils und führende Nullen im Raw-Wert weg: raw <C>1000000</C> mit 6 Dezimalstellen ergibt{" "}
            <C>1</C>, und raw <C>000123</C> mit 2 Dezimalstellen ergibt <C>1.23</C>.
          </Item>
          <Item>
            <strong>Dezimalstellen sind ganze Zahlen von 0 bis 77.</strong> Alles andere, auch ein
            Bruch wie <C>6.5</C>, zeigt <C>Ungültige Dezimalstellen (0-77)</C>. Die Grenze von 77
            folgt aus <C>uint256</C>: Sein Maximum, 2^256 - 1, hat 78 Ziffern (etwa 1,16 ×
            10^77), sodass ein Token mit 77 Dezimalstellen höchstens etwa 1,16 ganze Tokens fassen könnte.
          </Item>
        </List>
      </Section>

      <Section title="Häufige Fehler mit Dezimalstellen">
        <List>
          <Item>
            <strong>18 annehmen.</strong> Wer <C>parseEther(&quot;100&quot;)</C> an einen USDC-Transfer
            übergibt, fordert 100 × 10^12 USDC an. Verwende immer die Dezimalstellen des jeweiligen Tokens.
          </Item>
          <Item>
            <strong>Raw-Beträge verschiedener Tokens vergleichen.</strong> Raw <C>1000000</C> ist 1
            USDC, aber nur 0,000000000001 WETH. Bringe beide in lesbare Einheiten oder skaliere sie auf dieselben
            Dezimalstellen, bevor du sie vergleichst oder teilst.
          </Item>
          <Item>
            <strong>Gleitkommazahlen.</strong> <C>amount * 10 ** decimals</C> auf einer{" "}
            <C>number</C> in JavaScript verliert bei Tokens mit 18 Dezimalstellen an Genauigkeit. Halte Beträge als Strings und{" "}
            <C>bigint</C>, wie es dieses Tool und viem tun.
          </Item>
          <Item>
            <strong>Zu früh dividieren in Solidity.</strong> Ganzzahldivision schneidet ab, also
            multipliziere vor dem Dividieren, wenn du einen Betrag zwischen Dezimalstellen skalierst.
          </Item>
        </List>
      </Section>

      <Section title="Im Code umrechnen">
        <P>
          Mit <Ext href="https://viem.sh/docs/utilities/parseUnits">viem</Ext> liest du die Dezimalstellen
          aus dem Contract und übergibst sie an <C>parseUnits</C> und <C>formatUnits</C>:
        </P>
        <Pre label="TypeScript (viem)">{`
import { erc20Abi, formatUnits, parseUnits } from "viem";

const decimals = await client.readContract({
  address: token,
  abi: erc20Abi,
  functionName: "decimals",
});

parseUnits("100", 6);          // 100000000n
formatUnits(1234567n, 6);      // "1.234567"
parseUnits("1.2345678", 6);    // 1234568n (viem rounds; this tool shows an error)
`}</Pre>
        <P>In Solidity skalierst du mit den Dezimalstellen des Tokens und multiplizierst zuerst:</P>
        <Pre label="Solidity">{`
uint256 raw = 100 * 10 ** IERC20Metadata(token).decimals();
`}</Pre>
      </Section>

      <Section title="Verwandte Tools">
        <List>
          <Item>
            Für ETH selbst, mit Wei und Gwei nebeneinander, nutze den{" "}
            <ToolLink id="eth-unit-converter" locale="de">ETH-Einheitenkonverter</ToolLink>.
          </Item>
          <Item>
            Um einen Raw-Betrag in Calldata einzusetzen, zum Beispiel für <C>transfer(address,uint256)</C>,
            nutze den <ToolLink id="abi-encoder" locale="de">ABI-Encoder</ToolLink>; um ihn wieder aus einer
            Transaktion auszulesen, den <ToolLink id="transaction-decoder" locale="de">Transaktions-Decoder</ToolLink>.
          </Item>
        </List>
        <P>
          Mehr findest du unter <PageLink href="/?category=web3" locale="de">alle Web3-Entwicklertools</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Was sind die Dezimalstellen eines ERC-20-Tokens?",
      answer:
        "Die Dezimalstellen sagen Wallets, wo das Dezimaltrennzeichen hingehört. Ein Token speichert Beträge als Ganzzahlen, und bei 6 Dezimalstellen wird der Raw-Wert 1000000 als 1 Token angezeigt. Die Funktion decimals() betrifft nur die Anzeige; die Berechnungen im Contract verwenden immer die rohe Ganzzahl.",
    },
    {
      question: "Wie viele Dezimalstellen haben USDC, WBTC und DAI?",
      answer:
        "Im Ethereum-Mainnet haben USDC und USDT 6 Dezimalstellen, WBTC hat 8, DAI und WETH haben 18. Versionen auf anderen Chains können abweichen, also lies decimals() aus dem Contract aus, den du verwendest.",
    },
    {
      question: "Wie rechne ich einen Token-Betrag in seinen Raw-Wert um?",
      answer:
        "Multipliziere den Betrag mit 10 hoch der Anzahl Dezimalstellen des Tokens. 100 USDC mit 6 Dezimalstellen sind 100000000, und 1.5 DAI mit 18 Dezimalstellen sind 1500000000000000000. Der Konverter oben macht das exakt, ohne Gleitkommafehler.",
    },
    {
      question: "Was passiert, wenn ich mehr Nachkommastellen eingebe, als der Token hat?",
      answer:
        "Dieser Konverter zeigt dann statt eines Ergebnisses einen Fehler, 1.2345678 mit 6 Dezimalstellen wird also abgelehnt, statt auf 1234567 abgeschnitten oder gerundet zu werden. parseUnits von viem rundet dieselbe Eingabe stillschweigend auf 1234568, also prüfe die Ziffern, bevor du umrechnest.",
    },
  ],
};
