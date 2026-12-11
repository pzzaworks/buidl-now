import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in src/tools/__tests__/uniswap-price-calculator-guide.test.tsx:
// the swap results against the rendered tool and the Uniswap V2 getAmountOut integer formula,
// the sqrtPriceX96 and tick values against the Uniswap V3 price formulas.
const feeRows = [
  ["0.01%", "998.901199", "0.100000", "0.0999"],
  ["0.05%", "998.501997", "0.500000", "0.0999"],
  ["0.3%", "996.006981", "3.000000", "0.0996"],
  ["1.0%", "989.020869", "10.000000", "0.0989"],
].map(([tier, out, fee, impact]) => [
  tier,
  <C key="o">{out}</C>,
  <C key="f">{fee}</C>,
  <C key="i">{impact}</C>,
]);

export const guide: ToolGuide = {
  heading: "Rechner für Swap-Preis und Price Impact bei Uniswap V2",
  features: [
    "Swap-Ausgabe aus den Pool-Reserven mit der Formel des konstanten Produkts von Uniswap V2 (x * y = k)",
    "Spot-Preis (Mittelpreis) von token1 in token0",
    "Gebühr und Price Impact als getrennte Werte",
    "Impermanent Loss für die Preisbewegung, die der Trade auslöst",
    "Gebührenstufen von 0.01%, 0.05%, 0.3% und 1%, alle auf die V2-Formel angewendet",
  ],
  body: (
    <>
      <Section title="Einen Swap aus den Pool-Reserven berechnen">
        <P>
          Gib <strong>Reserve Token0</strong> und <strong>Reserve Token1</strong> des Pools ein,
          dazu die <strong>Eingabemenge (Token0)</strong>, die du verkaufen willst, wähle eine <strong>Pool-Gebühr</strong>{" "}
          (0.01%, 0.05%, 0.3% oder 1.0%, anfangs ist 0.3% ausgewählt) und klicke auf{" "}
          <strong>Preis &amp; Ausgabemenge berechnen</strong>. Das Tool zeigt:
        </P>
        <List>
          <Item>
            <strong>Preis (Token1 pro Token0)</strong>: den Mittelpreis (Spot-Preis) vor dem Trade,
            reserve1 ÷ reserve0.
          </Item>
          <Item>
            <strong>Ausgabemenge (Token1)</strong>: was der Swap nach Abzug der Gebühr zurückgibt.
          </Item>
          <Item>
            <strong>Gebühr (Token0)</strong>: den Teil der Eingabe, den der Pool für die Liquiditätsanbieter
            einbehält, amountIn × fee.
          </Item>
          <Item>
            <strong>Price Impact (%)</strong>: wie weit der Ausführungspreis unter dem Mittelpreis liegt,
            ohne die Gebühr.
          </Item>
          <Item>
            <strong>Impermanent Loss (%)</strong>: den Verlust, den ein Liquiditätsanbieter hätte, wenn der
            Preis dort bliebe, wo dieser Trade ihn hinterlässt.
          </Item>
        </List>
        <P>
          Der Swap geht immer von token0 zu token1; um die andere Richtung abzubilden, vertausche die beiden
          Reserven. Reserven und Beträge sind einfache Zahlen in den Einheiten deiner Wahl, meist ganze
          Tokens, und nichts wird von einer Chain gelesen. Die Ergebnisse aktualisieren sich nicht, wenn du die Eingaben änderst,
          also klicke den Button erneut. Ist eine Reserve oder der Betrag leer, null oder negativ, verschwinden die
          Ergebnisse ohne Meldung. <strong>Rechner zurücksetzen</strong> leert alles.
          Die Berechnung läuft in deinem Browser ohne Netzwerkanfrage.
        </P>
      </Section>

      <Section title="Die Formel des konstanten Produkts">
        <P>
          Ein Pool von <Ext href="https://uniswap.org/whitepaper.pdf">Uniswap V2</Ext> hält das Produkt
          seiner beiden Reserven, <C>x * y = k</C>, über einen Swap hinweg konstant, nachdem die Gebühr von
          der Eingabe abgezogen wurde. Das Tool wendet dieselbe Regel an, und nur diese:
        </P>
        <Pre label="Formeln">{`
fee              = amountIn × fee%
amountInAfterFee = amountIn - fee
amountOut        = amountInAfterFee × reserve1 / (reserve0 + amountInAfterFee)
executionPrice   = amountOut / amountInAfterFee
priceImpact      = (midPrice - executionPrice) / midPrice × 100
                 = amountInAfterFee / (reserve0 + amountInAfterFee) × 100
`}</Pre>
        <P>
          Die V2-Contracts berechnen die Ausgabe mit Ganzzahlen, wobei die Gebühr von 0.3% als 997/1000 geschrieben wird:{" "}
          <C>amountIn * 997 * reserveOut / (reserveIn * 1000 + amountIn * 997)</C>. Für den Pool
          unten ergeben beide 197,4316 ausgegebene Tokens.
        </P>
        <SubSection title="Durchgerechnetes Beispiel">
          <P>
            Bei Reserven von 10.000 token0 und 20.000 token1 ergibt ein Swap von 100 token0 bei 0.3% einen
            Preis von <C>2.000000</C>, eine Ausgabe von <C>197.431607</C> token1, eine Gebühr von{" "}
            <C>0.300000</C> token0, einen Price Impact von <C>0.9872</C>% und einen Impermanent Loss von{" "}
            <C>0.0049</C>%. Ohne Gebühr und Slippage würden 100 token0 genau 200 token1 kaufen. Von den fehlenden 2,57
            entfallen 0,60 auf die Gebühr (0,3 token0 zum Mittelpreis von 2) und 1,97 auf die Bewegung entlang
            der Kurve, und genau das misst der Price Impact: Die 99,7 token0, die den Pool erreichen,
            kaufen zu 1,980257 statt zu 2.
          </P>
          <P>
            Die Gebührenstufe zählt am meisten bei tiefen Pools, in denen der Price Impact winzig ist. Ein Swap von 1.000
            in einen Pool mit 1.000.000 und 1.000.000:
          </P>
          <Table head={["Pool-Gebühr", "Ausgabemenge", "Gebühr (Token0)", "Price Impact (%)"]} rows={feeRows} />
        </SubSection>
      </Section>

      <Section title="So liest du die Ergebnisse">
        <SubSection title="Gebühr und Price Impact sind getrennt">
          <P>
            Die Gebühr wird auf die Eingabe erhoben und in <strong>Gebühr (Token0)</strong> angezeigt. Der Price
            Impact lässt sie außen vor: Er vergleicht den Ausführungspreis des Teils der Eingabe, der den
            Pool erreicht hat, amountOut ÷ amountInAfterFee, mit dem Mittelpreis. Im tiefen Pool oben bleibt der
            Price Impact bei jeder Stufe nahe 0,1 %, während die Gebühr von 0,1 auf 10 token0 wächst,
            die geringere Ausgabe bei höheren Stufen kommt also von der Gebühr, nicht von einer größeren Preisbewegung.
            Um die Gesamtkosten gegenüber dem Mittelpreis zu sehen, addiere den Gebührenprozentsatz zum Price
            Impact; bei höheren Stufen erreicht ein etwas kleinerer Betrag den Pool, daher sinkt der Impact
            selbst ein wenig.
          </P>
        </SubSection>
        <SubSection title="Impermanent Loss durch die Preisbewegung des Trades">
          <P>
            Nach dem Swap hält der Pool reserve0 + amountIn (die Gebühr bleibt im Pool) und
            reserve1 - amountOut. Das Tool nimmt das Verhältnis r dieses neuen Preises zum alten und
            wendet die Standardformel <C>2 × √r / (1 + r) - 1</C> an, angezeigt als positiver
            Prozentsatz. Das ist der Verlust gegenüber dem bloßen Halten beider Tokens, vor allen verdienten Gebühren,
            falls der Preis dort bliebe. Ein kleiner Trade bewegt ihn kaum (<C>0.0000</C>% im tiefen
            Pool oben), während ein Swap von 1.000 in einen Pool mit 1.000 und 1.000 nach einer Gebühr von{" "}
            <C>3.000000</C> genau <C>499.248873</C> zurückgibt, einen Price Impact von{" "}
            <C>49.9249</C>% hat und den Preis so weit bewegt, dass ein Impermanent Loss von{" "}
            <C>19.9640</C>% entsteht.
          </P>
        </SubSection>
      </Section>

      <Section title="Nur V2-Mathematik, mit V3-Gebührenstufen">
        <P>
          Der Rechner implementiert die Mathematik des konstanten Produkts von Uniswap V2 und sonst nichts. Ein V2-Pool
          verlangt immer 0.3%; 0.01%, 0.05% und 1% sind Gebührenstufen von{" "}
          <Ext href="https://docs.uniswap.org/contracts/v3/overview">Uniswap V3</Ext>,
          die angeboten werden, damit du Gebühren vergleichen kannst, aber sie werden auf dieselbe V2-Formel angewendet. V3- und V4-Pools
          konzentrieren Liquidität in Preisbereichen, und V4-Pools können Hooks ausführen, die den
          Swap verändern. Solange ein V3-Swap im aktuellen Bereich bleibt, verhält sich der Pool wie ein V2-Pool
          mit größeren „virtuellen“ Reserven, doch das Tool kann nicht sehen, wo diese Liquidität
          liegt, also behandle das Ergebnis bei einem V3- oder V4-Pool als grobe Schätzung. Für ein exaktes Angebot
          rufe den Quoter-Contract des Pools auf oder simuliere den Swap.
        </P>
      </Section>

      <Section title="Einen V3-Preis aus sqrtPriceX96 und Ticks ablesen">
        <P>
          Der Rechner liest keinen Zustand von V3-Pools, aber oft musst du diesen erst in einen Preis umrechnen,
          bevor du ihn nutzen kannst. Ein V3-Pool speichert <C>sqrtPriceX96</C>, die Quadratwurzel des Preises
          als Q64.96-Festkommazahl, und den aktuellen <C>tick</C>. Beide beschreiben token1 pro
          token0 in Raw-Einheiten, die Dezimalstellen der Tokens müssen also noch angewendet werden:
        </P>
        <Pre label="Formeln">{`
rawPrice   = (sqrtPriceX96 / 2^96)^2     = 1.0001^tick
humanPrice = rawPrice × 10^(decimals0 - decimals1)     (token1 per token0)
`}</Pre>
        <P>
          Beispiel: In einem USDC/WETH-Pool ist token0 USDC (6 Dezimalstellen), weil seine Adresse kleiner ist,
          und token1 ist WETH (18 Dezimalstellen). Bei einem Beispielpreis von 2.000 USDC pro WETH:
        </P>
        <Pre label="USDC/WETH bei einem Beispielpreis">{`
sqrtPriceX96 = 1771595571142957102961017161607260
rawPrice     = (sqrtPriceX96 / 2^96)^2 = 500000000
humanPrice   = 500000000 × 10^(6 - 18) = 0.0005 WETH per USDC
inverted     = 1 / 0.0005              = 2000 USDC per WETH

tick 200311  → 1.0001^200311 × 10^-12  → about 2000.04 USDC per WETH
tick 200312  →                            about 1999.84 USDC per WETH
`}</Pre>
        <P>
          Jeder Tick ist ein Preisschritt von 0,01 %, und weil USDC token0 ist, bedeutet ein höherer Tick einen
          niedrigeren Dollarpreis für WETH. Um den Rechner mit einem solchen Pool zu nutzen, rechne die Beträge
          zuerst in ganze Tokens um, zum Beispiel mit dem{" "}
          <ToolLink id="token-decimals-converter" locale="de">Token-Dezimalstellen-Konverter</ToolLink>.
        </P>
      </Section>

      <Section title="Häufige Fehler">
        <List>
          <Item>
            <strong>Token-Reihenfolge.</strong> On-chain ist token0 der Token mit der kleineren Adresse, nicht
            der, der in einer Oberfläche zuerst genannt wird. Trage jede Reserve ins richtige Feld ein, sonst kommt der
            Preis invertiert heraus.
          </Item>
          <Item>
            <strong>Gemischte Einheiten.</strong> <C>getReserves()</C> liefert rohe Ganzzahlen. Du kannst
            Raw-Werte eingeben, dann muss aber auch die Eingabemenge in rohen token0-Einheiten angegeben werden, und Preis und Ausgabemenge
            sind dann in Raw-Einheiten. Price Impact und Impermanent Loss sind Verhältnisse und kommen in
            beiden Fällen gleich heraus.
          </Item>
          <Item>
            <strong>Das Ergebnis als Mindestausgabe verwenden.</strong> Das Tool verwendet JavaScript-Gleitkommazahlen.
            Für eine Schätzung reicht das, aber berechne <C>amountOutMin</C> für einen echten
            Swap mit Ganzzahlen aus frischem On-Chain-Zustand, mit einer Slippage-Marge.
          </Item>
        </List>
      </Section>

      <Section title="Verwandte Tools">
        <List>
          <Item>
            Plane Startpreis, Marktkapitalisierung und FDV eines Pools mit dem{" "}
            <ToolLink id="token-launch-calculator" locale="de">Token-Launch-Rechner</ToolLink>.
          </Item>
          <Item>
            Schätze, was die Swap-Transaktion selbst kostet, mit dem{" "}
            <ToolLink id="gas-estimator" locale="de">Gas-Preis-Schätzer</ToolLink>.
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
      question: "Wie wird die Ausgabe eines Swaps bei Uniswap V2 berechnet?",
      answer:
        "Zieh die Gebühr von der Eingabe ab, dann gilt amountOut = amountInWithFee × reserveOut / (reserveIn + amountInWithFee). Bei Reserven von 10.000 und 20.000 liefert ein Swap von 100 Tokens bei 0.3% etwa 197,43 Tokens.",
    },
    {
      question: "Enthält der Price Impact die Pool-Gebühr?",
      answer:
        "Nein. Die Gebühr steht in einer eigenen Zeile als Menge an token0, und der Price Impact vergleicht den Ausführungspreis der Eingabe nach Abzug der Gebühr, amountOut geteilt durch amountInAfterFee, mit dem Mittelpreis. Bei Reserven von 10.000 und 20.000 hat ein Swap von 100 Tokens bei 0.3% eine Gebühr von 0,3 token0 und einen Price Impact von 0.9872%.",
    },
    {
      question: "Unterstützt der Rechner Pools von Uniswap V3?",
      answer:
        "Nein. Er bietet die V3-Gebührenstufen 0.01%, 0.05% und 1% neben der V2-Gebühr von 0.3% an, verwendet aber immer die V2-Formel des konstanten Produkts auf die eingegebenen Reserven. Konzentrierte Liquidität, Ticks, sqrtPriceX96 und V4-Hooks bildet er nicht ab, daher sind Ergebnisse für V3- und V4-Pools grobe Schätzungen.",
    },
    {
      question: "Wie rechne ich sqrtPriceX96 in einen Preis um?",
      answer:
        "Teile sqrtPriceX96 durch 2^96 und quadriere das Ergebnis, um token1 pro token0 in Raw-Einheiten zu erhalten, und multipliziere dann mit 10^(decimals0 - decimals1). Bei einem USDC/WETH-Pool wird aus einem Raw-Preis von 500000000 der Wert 0.0005 WETH pro USDC, also 2.000 USDC pro WETH.",
    },
  ],
};
