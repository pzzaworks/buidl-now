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
  heading: "Kalkulačka spustenia tokenu: počiatočná cena, trhová kapitalizácia a FDV",
  features: [
    "Tokeny pre fond likvidity z celkovej zásoby a alokácie",
    "Počiatočná cena za token z ETH a tokenov vo fonde",
    "Počiatočná trhová kapitalizácia a plne zriedená hodnota v ETH",
    "Celková hodnota počiatočnej pozície likvidity",
    "Pruh distribúcie tokenov pre alokáciu do fondu s upozornením mimo 0-100 %",
    "Voliteľná cieľová cena s množstvom ETH potrebným na štart fondu pri nej",
  ],
  body: (
    <>
      <Section title="Naplánujte čísla spustenia tokenu">
        <P>
          Vyplňte polia a stlačte <strong>Vypočítať metriky spustenia</strong>:
        </P>
        <List>
          <Item>
            <strong>Celková zásoba tokenov</strong>: všetky tokeny, ktoré budú kedy existovať.
          </Item>
          <Item>
            <strong>Alokácia fondu likvidity (%)</strong>: podiel zásoby, ktorý ide do fondu. Hneď
            ako ho zadáte, pruh <strong>Distribúcia tokenov</strong> ukáže rozdelenie, napríklad{" "}
            <C>Fond likvidity: 30%</C> a <C>Zostávajúce: 70.0%</C>.
          </Item>
          <Item>
            <strong>Množstvo ETH pre likviditu</strong>: ETH, ktoré spárujete s týmito tokenmi.
          </Item>
          <Item>
            <strong>Požadovaná počiatočná cena (ETH za token)</strong>: voliteľné, pozrite si
            poznámku nižšie.
          </Item>
        </List>
        <P>
          Výsledky sú <strong>Tokeny pre fond likvidity</strong>,{" "}
          <strong>Skutočná cena za token (ETH)</strong>,{" "}
          <strong>Počiatočná trhová kapitalizácia (ETH)</strong>,{" "}
          <strong>Plne zriedená hodnota (ETH)</strong> a <strong>Hodnota LP tokenu (ETH)</strong>,
          za nimi nasledujú použité vzorce a krátky kontrolný zoznam spustenia. Výsledky sa pri
          úprave poľa neobnovia; stlačte tlačidlo znova. <strong>Obnoviť kalkulačku</strong>{" "}
          všetko vymaže. Všetky hodnoty sú v ETH: nástroj nezisťuje cenu ETH a beží vo vašom
          prehliadači bez sieťovej požiadavky.
        </P>
        <SubSection title="Požadovaná cena je voliteľná">
          <P>
            Pole <strong>Požadovaná počiatočná cena</strong> môžete nechať prázdne; výsledky od
            neho nezávisia. Cena, ktorú dostanete, je vždy množstvo ETH vydelené tokenmi vo fonde.
            Keď zadáte cieľovú cenu, výsledky ukážu aj <strong>ETH potrebné pre požadovanú cenu</strong>,
            vypočítané spätne ako <C>ETH = target price × tokens for pool</C>. Napríklad
            300 000 000 tokenov vo fonde pri 0,00000005 ETH potrebuje <C>15.0000</C> ETH a zadanie
            15 ETH ukáže cenu <C>0.0000000500</C>. Nulový alebo záporný cieľ zobrazí{" "}
            <C>Požadovaná počiatočná cena musí byť kladné číslo. Ostatné výsledky od nej nezávisia.</C>{" "}
            a ostatné výsledky zostanú.
          </P>
        </SubSection>
      </Section>

      <Section title="Ako sa počíta každé číslo">
        <Pre label="Vzorce">{`
tokensForPool = totalSupply × allocation% / 100
price         = ethAmount / tokensForPool
marketCap     = tokensForPool × price        (always equals ethAmount)
FDV           = totalSupply × price          (equals ethAmount × 100 / allocation%)
lpValue       = ethAmount × 2
`}</Pre>
        <SubSection title="Riešené príklady">
          <Table
            head={["Zásoba", "% vo fonde", "ETH", "Tokeny vo fonde", "Cena (ETH)", "Trhová kapitalizácia", "FDV", "Hodnota LP"]}
            rows={exampleRows}
          />
        </SubSection>
      </Section>

      <Section title="Čo výsledky predpokladajú">
        <List>
          <Item>
            <strong>V obehu sú iba tokeny vo fonde.</strong> Trhová kapitalizácia počíta iba
            tokeny vo fonde, takže sa vždy rovná ETH, ktoré pridáte. Ak sú pri spustení odomknuté
            tokeny tímu, predaja alebo airdropu, skutočná obiehajúca zásoba aj trhová kapitalizácia
            sú vyššie.
          </Item>
          <Item>
            <strong>FDV rastie s alokáciou.</strong> FDV je množstvo ETH krát 100 vydelené
            percentom vo fonde: pri 30 % vo fonde je to 3,33-násobok ETH, pri 100 % sa rovná
            trhovej kapitalizácii. Malý podiel vo fonde dáva vysoké FDV pri malej likvidite.
          </Item>
          <Item>
            <strong>Hodnota LP je dvojnásobok ETH.</strong> Pri počiatočnej cene má tokenová strana
            fondu rovnakú hodnotu ako strana ETH. Keď sa začne obchodovať, hodnota pozície sa hýbe
            s cenou a fond s malým množstvom ETH sa pri každom obchode výrazne pohne.{" "}
            <ToolLink id="uniswap-price-calculator" locale="sk">
              Kalkulačka cien Uniswap
            </ToolLink>{" "}
            ukáže cenový dopad konkrétneho obchodu na tieto rezervy.
          </Item>
          <Item>
            <strong>Fond s plným rozsahom a konštantným súčinom.</strong> Cena ako ETH ÷ tokeny
            platí pre fond v štýle Uniswap V2. Vo fonde V3 alebo V4 nastaví tvorca počiatočnú cenu
            priamo a koncentrovaná pozícia nepotrebuje obe strany v tomto pomere.
          </Item>
        </List>
        <P>
          Nástroj robí iba aritmetiku. Nehovorí, či je zásoba, alokácia alebo cena pre projekt
          rozumná.
        </P>
      </Section>

      <Section title="Presnosť a limity vstupu">
        <List>
          <Item>
            <strong>Cena má 10 desatinných miest.</strong> Veľmi lacné tokeny sa zaokrúhlia na
            nulu: pri zásobe 1 000 000 000 000, 50 % vo fonde a 1 ETH ukáže cena{" "}
            <C>0.0000000000</C>, zatiaľ čo trhová kapitalizácia (<C>1.00</C>) a FDV (<C>2.00</C>)
            sú stále správne. Pre viac číslic vydeľte ETH tokenmi vo fonde sami.
          </Item>
          <Item>
            <strong>Tokeny vo fonde používajú číselný formát vášho prehliadača</strong> s najviac 3
            desatinnými miestami: 33,3333 % z 1 000 ukáže <C>333.333</C>.
          </Item>
          <Item>
            <strong>Alokácia musí byť väčšia ako 0 a najviac 100.</strong> Inak sa nezobrazia
            žiadne výsledky a pruh distribúcie ukáže{" "}
            <C>Alokácia do poolu likvidity musí byť viac ako 0% a najviac 100%. Pruh je obmedzený na 0-100%.</C>{" "}
            Samotný pruh je orezaný na tento rozsah, takže 101 % sa vykreslí ako{" "}
            <C>Fond likvidity: 100%</C> a <C>Zostávajúce: 0.0%</C>, nikdy nie ako záporný zvyšok.
            Zásoba a ETH musia byť kladné; inak sa nezobrazia žiadne výsledky.
          </Item>
        </List>
      </Section>

      <Section title="Od plánu k fondu">
        <P>
          Na burze v štýle{" "}
          <Ext href="https://docs.uniswap.org/contracts/v2/concepts/protocol-overview/how-uniswap-works">
            Uniswap V2
          </Ext>{" "}
          určí cenu nového páru ten, kto doň ako prvý pridá likviditu, a to ako pomer dvoch
          vložených množstiev. Ak pár už existuje s rezervami, router namiesto toho pridá
          likviditu v existujúcom pomere. Prvý vklad vytvorí <C>sqrt(amount0 × amount1) - 1000</C>{" "}
          LP tokenov; 1 000 jednotiek <C>MINIMUM_LIQUIDITY</C> je navždy uzamknutých.
        </P>
        <P>
          Kontrakty berú množstvá tokenov ako surové celé čísla, takže 300 000 000 tokenov s 18
          desatinnými miestami je <C>300000000</C>, za ktorým nasleduje 18 núl. Tento prevod robí{" "}
          <ToolLink id="token-decimals-converter" locale="sk">
            prevodník desatinných miest tokenov
          </ToolLink>{" "}
          a{" "}
          <ToolLink id="gas-estimator" locale="sk">
            odhad ceny gasu
          </ToolLink>{" "}
          pomôže naplánovať ETH na nasadenie a transakcie s likviditou.
        </P>
        <P>
          Viac nájdete medzi{" "}
          <PageLink href="/?category=web3" locale="sk">
            všetkými nástrojmi Web3 pre vývojárov
          </PageLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako sa určuje počiatočná cena tokenu vo fonde likvidity?",
      answer:
        "Vo fonde s konštantným súčinom, napríklad Uniswap V2, ju určí prvá likvidita: cena je vložené ETH vydelené vloženými tokenmi. 10 ETH s 300 000 000 tokenmi dá približne 0,0000000333 ETH za token.",
    },
    {
      question: "Prečo sa počiatočná trhová kapitalizácia vždy rovná množstvu ETH?",
      answer:
        "Kalkulačka predpokladá, že pri spustení obiehajú iba tokeny vo fonde. Trhová kapitalizácia je počet týchto tokenov krát cena a cena je ETH vydelené tými istými tokenmi, takže výsledkom je množstvo ETH. Ak sú pri spustení odomknuté aj iné tokeny, skutočná trhová kapitalizácia je vyššia.",
    },
    {
      question: "Aký je tu rozdiel medzi trhovou kapitalizáciou a FDV?",
      answer:
        "Trhová kapitalizácia počíta iba tokeny vo fonde; plne zriedená hodnota počíta celú zásobu pri rovnakej cene. Pri 30 % zásoby vo fonde je FDV 100 / 30, teda približne 3,33-násobok trhovej kapitalizácie.",
    },
    {
      question: "Mení požadovaná počiatočná cena výsledky?",
      answer:
        "Nie. Je voliteľná a zobrazená cena je vždy množstvo ETH vydelené tokenmi vo fonde. Ak ju zadáte, kalkulačka ukáže aj ETH potrebné na štart pri tejto cene, teda cieľovú cenu krát tokeny vo fonde: 300 000 000 tokenov vo fonde pri 0,00000005 ETH potrebuje 15 ETH.",
    },
  ],
};
