import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in src/tools/__tests__/gas-estimator-guide.test.tsx against
// the rendered tool, with the ETH amounts cross-checked against viem's parseGwei and formatEther.
// ETH prices here are example inputs, not market data.
const exampleRows = [
  ["ETH prevod (21 000)", "20", "$2,500", "420,000", "0.00042", "$1.05"],
  ["ERC20 prevod (65 000)", "50", "$2,500", "3,250,000", "0.00325", "$8.13"],
  ["Swap na DEX (150 000)", "100", "$2,500", "15,000,000", "0.015", "$37.50"],
  ["Interakcia s kontraktom (200 000)", "30", "$2,000", "6,000,000", "0.006", "$12.00"],
].map(([type, gwei, price, totalGwei, totalEth, totalUsd]) => [
  type,
  gwei,
  price,
  <C key="g">{totalGwei}</C>,
  <C key="e">{totalEth}</C>,
  <C key="u">{totalUsd}</C>,
]);

export const guide: ToolGuide = {
  heading: "Kalkulačka poplatkov za gas na Ethereum",
  features: [
    "Poplatok za transakciu v gwei, ETH a USD z gas limitu, ceny gasu a ceny ETH",
    "Prednastavené gas limity pre prevody ETH, prevody ERC-20, swapy na DEX, prevody NFT a volania kontraktov",
    "Prednastavené ceny gasu 10, 20, 50 a 100 gwei",
    "Voliteľný vlastný gas limit",
    "Presná aritmetika s bigint, takže drobné poplatky na L2 sa nikdy nezobrazia ako nula",
    "Výsledky sa aktualizujú počas písania",
  ],
  body: (
    <>
      <Section title="Odhadnite poplatok za transakciu">
        <P>Vyberte typ transakcie, zadajte cenu gasu a cenu ETH a prečítajte si výsledok:</P>
        <List ordered>
          <Item>
            <strong>Typ transakcie</strong> nastaví typický gas limit: <strong>ETH prevod</strong>{" "}
            21 000, <strong>ERC20 prevod</strong> 65 000, <strong>NFT prevod</strong> 100 000,{" "}
            <strong>DEX Swap</strong> 150 000 a <strong>Interakcia s kontraktom</strong> 200 000.
          </Item>
          <Item>
            <strong>Cena gas (Gwei)</strong> je cena za jednotku gasu. Tlačidlá pod ňou vyplnia{" "}
            <strong>Nízka</strong> (10), <strong>Stredná</strong> (20), <strong>Vysoká</strong>{" "}
            (50) alebo <strong>Veľmi vysoká</strong> (100).
          </Item>
          <Item>
            <strong>Cena ETH (USD)</strong> prepočíta poplatok na doláre.
          </Item>
          <Item>
            <strong>Vlastný gas limit (voliteľné)</strong> nahradí prednastavený limit, keď poznáte
            skutočnú hodnotu, napríklad z <C>eth_estimateGas</C> alebo z minulej transakcie. Jeho
            zástupný text ukazuje prednastavenú hodnotu, ktorú nahrádza, napríklad{" "}
            <C>Predvolené: 21,000</C>.
          </Item>
        </List>
        <P>
          <strong>Gas limit</strong>, <strong>Celkovo Gwei</strong>, <strong>Celkovo ETH</strong> a{" "}
          <strong>Celkovo USD</strong> sa aktualizujú počas písania. <strong>Obnoviť</strong> vráti
          prevod ETH pri 20 gwei a 2 500 $ bez vlastného limitu.
        </P>
        <P>
          Nástroj nič nevyhľadáva. Cena gasu a cena ETH sú čísla, ktoré zadáte vy, a počiatočné
          hodnoty 20 gwei a 2 500 $ sú len predvolené, nie aktuálne údaje zo siete či z trhu.
          Výpočet prebieha vo vašom prehliadači bez sieťovej požiadavky.
        </P>
      </Section>

      <Section title="Ako sa poplatok počíta">
        <Pre label="Vzorec">{`
fee (gwei) = gas limit × gas price (gwei)
fee (ETH)  = fee (gwei) ÷ 10^9
fee (USD)  = fee (ETH) × ETH price
`}</Pre>
        <SubSection title="Riešené príklady">
          <P>S týmito ukážkovými vstupmi nástroj zobrazí:</P>
          <Table
            head={["Typ transakcie", "Gwei", "Cena ETH", "Celkovo Gwei", "Celkovo ETH", "Celkovo USD"]}
            rows={exampleRows}
          />
          <P>
            Obyčajný prevod ETH pri 20 gwei stojí 420 000 gwei, teda 0,00042 ETH, bez ohľadu na to,
            koľko ETH stojí. Od zadanej ceny ETH závisí iba stĺpec v dolároch.
          </P>
        </SubSection>
      </Section>

      <Section title="Cena gasu podľa EIP-1559">
        <P>
          Od <Ext href="https://eips.ethereum.org/EIPS/eip-1559">EIP-1559</Ext> transakcia
          nenastavuje jednu cenu gasu. Nastavuje <C>maxFeePerGas</C> a{" "}
          <C>maxPriorityFeePerGas</C> a cena za gas, ktorú skutočne zaplatí, je základný poplatok
          (base fee) bloku plus prioritný poplatok (tip), nikdy však viac než <C>maxFeePerGas</C>.
          Základný poplatok sa spáli a tip dostane navrhovateľ bloku.
        </P>
        <P>
          Tento nástroj má jediné pole <strong>Cena gas (Gwei)</strong>. Ak chcete odhadnúť, koľko
          transakcia bude stáť, zadajte základný poplatok plus tip, ktorý plánujete zaplatiť. Ak
          chcete vidieť, koľko môže stáť najviac, zadajte svoj <C>maxFeePerGas</C>.{" "}
          <Ext href="https://ethereum.org/en/developers/docs/gas/">Stránka o gase na ethereum.org</Ext>{" "}
          vysvetľuje trh s poplatkami podrobnejšie.
        </P>
        <SubSection title="Gas limit vs. spotrebovaný gas">
          <P>
            Platíte za gas, ktorý transakcia skutočne spotrebuje, nie za jej limit; nevyužitá časť
            sa neúčtuje. Limit iba obmedzuje, koľko sa môže minúť, a transakcia, ktorej dôjde gas,
            skončí revertom a za spotrebovaný gas aj tak zaplatí. Nástroj násobí limitom, takže pri
            štedrom vlastnom limite ukazuje hornú hranicu, a nie pravdepodobný poplatok.
          </P>
          <P>
            Pevne daných je iba 21 000 gasu pri obyčajnom prevode ETH na adresu bez kódu. Ostatné
            prednastavené hodnoty sú hrubé typické odhady: skutočný prevod ERC-20, swap alebo prevod
            NFT spotrebuje viac alebo menej v závislosti od kontraktu, trasy a stavu storage. Zápis
            do slotu storage, ktorý bol nulový, napríklad pri prvom prevode novému držiteľovi, stojí
            viac než aktualizácia slotu, ktorý už hodnotu obsahuje.
          </P>
        </SubSection>
      </Section>

      <Section title="Presnosť a obmedzenia">
        <List>
          <Item>
            <strong>Každý súčet vychádza z presného poplatku vo wei.</strong> Nástroj vynásobí gas
            limit cenou gasu ako <C>bigint</C> vo wei, podobne ako <C>parseGwei</C> z viem, a
            zaokrúhľuje až pri formátovaní čísla na zobrazenie. Súčty v ETH a USD preto vždy
            opisujú tú istú sumu: pri 0,5 gwei prevod ukáže <C>0.0000105</C> ETH a pri 2 500 $ je
            to 0,02625 $, zobrazené ako <C>$0.03</C>.
          </Item>
          <Item>
            <strong>Celkovo ETH je presné.</strong> Zobrazuje každú číslicu až po wei, takže veľmi
            nízke ceny gasu, bežné na L2, sa nikdy nezaokrúhlia na nulu: prevod pri 0,1 gwei je
            2 100 gwei a ukáže <C>0.0000021</C> ETH a pri 0,001 gwei ukáže <C>0.000000021</C> ETH.
          </Item>
          <Item>
            <strong>
              Celkovo USD sa zaokrúhľuje na centy, alebo pod jeden cent na 3 platné číslice.
            </strong>{" "}
            Prevod pri 0,1 gwei a 2 000 $ ukáže <C>$0.0042</C> namiesto 0,00 $ a prevod pri 0,001
            gwei a 2 500 $ ukáže <C>$0.0000525</C>. Sumy od jedného centa vyššie sa zaokrúhľujú
            polovicou nahor na dve desatinné miesta.
          </Item>
          <Item>
            <strong>Celkovo Gwei zachováva všetky desatinné miesta</strong>, s oddeľovačmi tisícov
            podľa formátu čísel vášho prehliadača: 0,123456 gwei × 21 000 ukáže v angličtine{" "}
            <C>2,592.576</C>. Ceny gasu s viac než 9 desatinnými miestami sa zaokrúhlia na
            najbližší wei, rovnako ako to robí <C>parseGwei</C>.
          </Item>
          <Item>
            <strong>Vlastné gas limity sú celé čísla.</strong> Desatinná časť sa odreže (
            <C>21000.9</C> sa použije ako 21 000) a prázdna, nulová alebo záporná hodnota sa vráti k
            prednastavenej.
          </Item>
          <Item>
            <strong>Prázdne ceny sa počítajú ako nula.</strong> Vymazanie ceny gasu alebo ceny ETH
            dá súčet 0, nie chybu. Záporné alebo chybne zapísané ceny sa tiež počítajú ako nula.
          </Item>
          <Item>
            <strong>Poplatky za dáta na L1 nie sú zahrnuté.</strong> Rollupy ako Optimism, Arbitrum
            alebo Base si navyše k exekučnému gasu na L2 účtujú aj zverejnenie dát transakcie na
            Ethereum. Nástroj počíta iba gas krát cena gasu.
          </Item>
        </List>
      </Section>

      <Section title="Získanie skutočných hodnôt v kóde">
        <P>
          Pre presný odhad sa opýtajte uzla, koľko gasu volanie potrebuje a aké sú aktuálne
          odporúčané poplatky. S{" "}
          <Ext href="https://viem.sh/docs/actions/public/estimateFeesPerGas">viem</Ext>:
        </P>
        <Pre label="TypeScript (viem)">{`
import { formatEther } from "viem";

const gas = await client.estimateGas({ account, to, value, data });
const { maxFeePerGas, maxPriorityFeePerGas } = await client.estimateFeesPerGas();

// Upper bound for the fee, in ETH
formatEther(gas * maxFeePerGas);
`}</Pre>
        <P>
          Vo Foundry načítajú aktuálne ceny <C>cast gas-price</C> a <C>cast base-fee</C> a{" "}
          <C>cast estimate</C> vráti gas, ktorý by volanie spotrebovalo. Vložte tieto čísla do
          nástroja a prepočítajte ich na ETH a USD.
        </P>
      </Section>

      <Section title="Súvisiace nástroje">
        <List>
          <Item>
            Prevádzajte cenu gasu alebo poplatok medzi wei, gwei a ETH pomocou{" "}
            <ToolLink id="eth-unit-converter" locale="sk">
              prevodníka jednotiek ETH
            </ToolLink>
            .
          </Item>
          <Item>
            Polia gas limitu a poplatkov podpísanej transakcie prečítate pomocou{" "}
            <ToolLink id="transaction-decoder" locale="sk">
              dekodéra transakcií
            </ToolLink>
            .
          </Item>
        </List>
        <P>
          Viac nájdete medzi{" "}
          <PageLink href="/?category=web3" locale="sk">
            všetkými Web3 nástrojmi pre vývojárov
          </PageLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako sa počíta poplatok za transakciu na Ethereum?",
      answer:
        "Vynásobte gas, ktorý transakcia spotrebuje, cenou za gas. Pri 20 gwei stojí obyčajný prevod ETH s 21 000 gasu 420 000 gwei, čo je 0,00042 ETH. Podľa EIP-1559 je cena za gas základný poplatok plus prioritný poplatok.",
    },
    {
      question: "Koľko gasu spotrebuje prevod ETH?",
      answer:
        "Obyčajný prevod ETH na adresu bez kódu spotrebuje presne 21 000 gasu. Prevody na kontrakty, prevody ERC-20 a swapy spotrebujú viac a množstvo závisí od kontraktu.",
    },
    {
      question: "Používa tento odhad gasu živé ceny gasu alebo ETH?",
      answer:
        "Nie. Cenu gasu aj cenu ETH zadávate sami; predvolené hodnoty 20 gwei a 2 500 USD sú len počiatočné. Nástroj neposiela žiadnu sieťovú požiadavku.",
    },
    {
      question: "Platím za celý gas limit?",
      answer:
        "Nie. Platíte za skutočne spotrebovaný gas a zvyšok limitu sa neúčtuje. Ak transakcii dôjde gas, skončí revertom a za spotrebovaný gas aj tak zaplatí.",
    },
  ],
};
