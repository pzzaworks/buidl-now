import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in src/tools/__tests__/token-launch-calculator-guide.test.tsx
// against the rendered tool. All supplies, ETH amounts and prices are example inputs.
const exampleRows = [
  ["1,000,000,000", "30", "10", "300,000,000", "0.0000000333", "10.00", "33.33", "20.0000"],
  ["100,000,000", "40", "75", "40,000,000", "0.0000018750", "75.00", "187.50", "150.0000"],
  ["1,000,000", "35", "10", "350,000", "0.0000285714", "10.00", "28.57", "20.0000"],
].map((row) => row.map((cell, index) => (index < 3 ? cell : <C key={index}>{cell}</C>)));

export const guide: ToolGuide = {
  heading: "Token-Launch-Rechner: Anfangspreis, Marktkapitalisierung und FDV",
  features: [
    "Tokens für den Liquidity Pool aus Gesamt-Supply und Zuteilung",
    "Startpreis pro Token aus dem ETH und den Tokens im Pool",
    "Initiale Marktkapitalisierung und Fully Diluted Value in ETH",
    "Gesamtwert der initialen Liquiditätsposition",
    "Balken zur Token-Verteilung für die Pool-Zuteilung, mit Warnung außerhalb von 0-100%",
    "Optionaler Zielpreis, mit dem ETH, das nötig ist, um den Pool zu diesem Preis zu starten",
  ],
  body: (
    <>
      <Section title="Die Zahlen eines Token-Launches planen">
        <P>Fülle die Felder aus und klicke auf <strong>Launch-Metriken berechnen</strong>:</P>
        <List>
          <Item>
            <strong>Gesamt-Token-Supply</strong>: alle Tokens, die es jemals geben wird.
          </Item>
          <Item>
            <strong>Liquidity-Pool-Zuteilung (%)</strong>: der Anteil des Supplies, der in den
            Pool fließt. Sobald du ihn eingibst, zeigt ein Balken <strong>Token-Verteilung</strong> die
            Aufteilung, zum Beispiel <C>Liquidity Pool: 30%</C> und <C>Verbleibend: 70.0%</C>.
          </Item>
          <Item>
            <strong>ETH-Menge für Liquidität</strong>: das ETH, das du mit diesen Tokens paarst.
          </Item>
          <Item>
            <strong>Gewünschter Anfangspreis (ETH pro Token)</strong>: optional, siehe den Hinweis unten.
          </Item>
        </List>
        <P>
          Die Ergebnisse sind <strong>Tokens für Liquidity Pool</strong>,{" "}
          <strong>Tatsächlicher Preis pro Token (ETH)</strong>, <strong>Initiale Marktkapitalisierung (ETH)</strong>,{" "}
          <strong>Fully Diluted Value (ETH)</strong> und <strong>LP-Token-Wert (ETH)</strong>,
          gefolgt von den verwendeten Formeln und einer kurzen Launch-Checkliste. Die Ergebnisse aktualisieren sich nicht, wenn
          du ein Feld änderst; klicke den Button erneut. <strong>Rechner zurücksetzen</strong> leert
          alles. Alle Werte sind in ETH: Das Tool ruft keinen ETH-Preis ab und läuft in
          deinem Browser ohne Netzwerkanfrage.
        </P>
        <SubSection title="Der gewünschte Preis ist optional">
          <P>
            Du kannst <strong>Gewünschter Anfangspreis</strong> leer lassen; die Ergebnisse hängen nicht
            davon ab. Der Preis, den du erhältst, ist immer die ETH-Menge geteilt durch die Pool-Tokens. Wenn du
            einen Zielpreis eingibst, zeigen die Ergebnisse zusätzlich <strong>Benötigtes ETH für den Wunschpreis</strong>,
            rückwärts berechnet als <C>ETH = target price × tokens for pool</C>. Zum Beispiel brauchen
            300.000.000 Pool-Tokens bei 0.00000005 ETH <C>15.0000</C> ETH, und wenn du 15 ETH eingibst,
            wird ein Preis von <C>0.0000000500</C> angezeigt. Ein Zielpreis von null oder ein negativer zeigt{" "}
            <C>Der gewünschte Startpreis muss eine positive Zahl sein. Die übrigen Ergebnisse hängen nicht davon ab.</C>{" "}
            und die übrigen Ergebnisse bleiben stehen.
          </P>
        </SubSection>
      </Section>

      <Section title="Wie jede Zahl berechnet wird">
        <Pre label="Formeln">{`
tokensForPool = totalSupply × allocation% / 100
price         = ethAmount / tokensForPool
marketCap     = tokensForPool × price        (always equals ethAmount)
FDV           = totalSupply × price          (equals ethAmount × 100 / allocation%)
lpValue       = ethAmount × 2
`}</Pre>
        <SubSection title="Durchgerechnete Beispiele">
          <Table
            head={["Supply", "Pool-%", "ETH", "Pool-Tokens", "Preis (ETH)", "Marktkap.", "FDV", "LP-Wert"]}
            rows={exampleRows}
          />
        </SubSection>
      </Section>

      <Section title="Wovon die Ergebnisse ausgehen">
        <List>
          <Item>
            <strong>Nur Pool-Tokens sind im Umlauf.</strong> Die Marktkapitalisierung zählt nur die Tokens im
            Pool und entspricht daher immer dem ETH, das du einzahlst. Wenn Team-, Sale- oder Airdrop-Tokens
            zum Launch freigeschaltet sind, sind der tatsächliche Umlauf und die Marktkapitalisierung höher.
          </Item>
          <Item>
            <strong>Der FDV skaliert mit der Zuteilung.</strong> Der FDV ist die ETH-Menge mal 100 geteilt
            durch den Pool-Prozentsatz: Mit 30% im Pool ist er das 3,33-Fache des ETH, mit 100% entspricht er
            der Marktkapitalisierung. Ein kleiner Pool-Anteil ergibt einen hohen FDV bei wenig Liquidität.
          </Item>
          <Item>
            <strong>Der LP-Wert ist doppelt so hoch wie das ETH.</strong> Zum Startpreis ist die Token-Seite des
            Pools so viel wert wie die ETH-Seite. Sobald der Handel beginnt, schwankt der Wert der Position
            mit dem Preis, und ein Pool mit wenig ETH bewegt sich bei jedem Trade stark. Der{" "}
            <ToolLink id="uniswap-price-calculator" locale="de">Uniswap-Preisrechner</ToolLink> zeigt den
            Price Impact eines bestimmten Trades auf diese Reserven.
          </Item>
          <Item>
            <strong>Ein Full-Range-Pool mit konstantem Produkt.</strong> Der Preis als ETH ÷ Tokens gilt für
            einen Pool im Stil von Uniswap V2. In einem V3- oder V4-Pool legt der Ersteller den Startpreis
            direkt fest, und eine konzentrierte Position braucht die beiden Seiten nicht in diesem Verhältnis.
          </Item>
        </List>
        <P>
          Das Tool rechnet nur. Es sagt nicht, ob ein Supply, eine Zuteilung oder ein Preis für ein
          Projekt sinnvoll ist.
        </P>
      </Section>

      <Section title="Genauigkeit und Eingabegrenzen">
        <List>
          <Item>
            <strong>Der Preis hat 10 Nachkommastellen.</strong> Sehr günstige Tokens werden auf null gerundet: Bei
            1.000.000.000.000 Supply, 50% im Pool und 1 ETH zeigt der Preis{" "}
            <C>0.0000000000</C>, während Marktkapitalisierung (<C>1.00</C>) und FDV (<C>2.00</C>) weiterhin
            stimmen. Teile das ETH selbst durch die Pool-Tokens, wenn du mehr Stellen brauchst.
          </Item>
          <Item>
            <strong>Pool-Tokens verwenden das Zahlenformat deines Browsers</strong> mit bis zu 3 Nachkommastellen:
            33.3333% von 1.000 ergibt <C>333.333</C>.
          </Item>
          <Item>
            <strong>Die Zuteilung muss über 0 und höchstens 100 liegen.</strong> Andernfalls erscheinen keine Ergebnisse,
            und der Verteilungsbalken zeigt{" "}
            <C>Die Liquiditätspool-Zuteilung muss größer als 0% und höchstens 100% sein. Der Balken wird auf 0-100% begrenzt.</C>{" "}
            Der Balken selbst wird auf diesen Bereich begrenzt, 101% wird also als <C>Liquidity Pool: 100%</C>{" "}
            und <C>Verbleibend: 0.0%</C> gezeichnet, nie mit einem negativen Rest. Supply und ETH müssen
            positiv sein; andernfalls erscheinen keine Ergebnisse.
          </Item>
        </List>
      </Section>

      <Section title="Vom Plan zum Pool">
        <P>
          Auf einer Börse im Stil von <Ext href="https://docs.uniswap.org/contracts/v2/concepts/protocol-overview/how-uniswap-works">
            Uniswap V2
          </Ext>{" "}
          legt derjenige, der einem neuen Paar die erste Liquidität hinzufügt, dessen Preis fest, und zwar als
          Verhältnis der beiden eingezahlten Beträge. Existiert das Paar bereits mit Reserven, fügt der Router
          die Liquidität stattdessen zum bestehenden Verhältnis hinzu. Die erste Einzahlung erzeugt{" "}
          <C>sqrt(amount0 × amount1) - 1000</C> LP-Tokens; die 1.000 Einheiten{" "}
          <C>MINIMUM_LIQUIDITY</C> sind für immer gesperrt.
        </P>
        <P>
          Contracts nehmen Token-Beträge als rohe Ganzzahlen an, 300.000.000 Tokens mit 18 Dezimalstellen sind also{" "}
          <C>300000000</C> gefolgt von 18 Nullen. Der{" "}
          <ToolLink id="token-decimals-converter" locale="de">Token-Dezimalstellen-Konverter</ToolLink> übernimmt diese
          Umrechnung, und der <ToolLink id="gas-estimator" locale="de">Gaspreis-Schätzer</ToolLink> hilft dir,
          das ETH für Deployment- und Liquiditätstransaktionen einzuplanen.
        </P>
        <P>
          Mehr findest du unter <PageLink href="/?category=web3" locale="de">alle Web3-Entwicklertools</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie wird der Startpreis eines Tokens in einem Liquidity Pool festgelegt?",
      answer:
        "In einem Pool mit konstantem Produkt wie Uniswap V2 legt ihn die erste Liquidität fest: Der Preis ist das eingezahlte ETH geteilt durch die eingezahlten Tokens. 10 ETH mit 300.000.000 Tokens ergeben etwa 0.0000000333 ETH pro Token.",
    },
    {
      question: "Warum entspricht die initiale Marktkapitalisierung immer der ETH-Menge?",
      answer:
        "Der Rechner geht davon aus, dass zum Launch nur die Tokens im Pool im Umlauf sind. Die Marktkapitalisierung ist diese Tokens mal dem Preis, und der Preis ist das ETH geteilt durch dieselben Tokens, also ergibt sich die ETH-Menge. Wenn zum Launch weitere Tokens freigeschaltet sind, ist die tatsächliche Marktkapitalisierung höher.",
    },
    {
      question: "Was ist hier der Unterschied zwischen Marktkapitalisierung und FDV?",
      answer:
        "Die Marktkapitalisierung zählt nur die Pool-Tokens; der Fully Diluted Value zählt den gesamten Supply zum selben Preis. Mit 30% des Supplies im Pool ist der FDV 100 / 30, also etwa das 3,33-Fache der Marktkapitalisierung.",
    },
    {
      question: "Ändert der gewünschte Anfangspreis die Ergebnisse?",
      answer:
        "Nein. Er ist optional, und der angezeigte Preis ist immer die ETH-Menge geteilt durch die Pool-Tokens. Wenn du einen eingibst, zeigt der Rechner zusätzlich das ETH, das nötig ist, um zu diesem Preis zu starten, also den Zielpreis mal die Pool-Tokens: 300.000.000 Pool-Tokens bei 0.00000005 ETH brauchen 15 ETH.",
    },
  ],
};
