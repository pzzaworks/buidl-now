import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/eth-unit-converter-guide.test.tsx,
// against the rendered tool and against viem's parseEther, parseGwei, formatEther and formatGwei.
const exampleRows = [
  ["1", "1000000000", "1000000000000000000", "Jeden ether"],
  ["0.01", "10000000", "10000000000000000", "Malý prevod"],
  ["0.00000002", "20", "20000000000", "Cena gasu 20 gwei"],
  ["0.000021", "21000", "21000000000000", "21 000 gasu pri 1 gwei, poplatok za obyčajný prevod"],
  ["0.000000000000000001", "0.000000001", "1", "Najmenšia suma, aká existuje"],
].map(([eth, gwei, wei, note]) => [
  <C key="eth">{eth}</C>,
  <C key="gwei">{gwei}</C>,
  <C key="wei">{wei}</C>,
  note,
]);

export const guide: ToolGuide = {
  heading: "Prevodník jednotiek ETH: wei, gwei a ether",
  features: [
    "Prevod medzi wei, gwei a ETH oboma smermi už počas písania",
    "Presná celočíselná aritmetika na hodnotách bigint, bez zaokrúhľovania s pohyblivou desatinnou čiarkou",
    "Prísny vstup: neplatné hodnoty a zlomky menšie ako jeden wei zobrazia chybu",
    "Bez hornej hranice, až po maximum uint256 a ďalej",
    "Tlačidlo na kopírovanie pri každom poli a tlačidlo Obnoviť",
  ],
  body: (
    <>
      <Section title="Prevádzajte wei, gwei a ETH">
        <P>
          Prevodník má tri polia: <strong>Wei</strong>, <strong>Gwei (Shannon)</strong> a{" "}
          <strong>ETH (Ether)</strong>. Napíšte sumu do ktoréhokoľvek z nich a zvyšné dve sa
          aktualizujú pri každom stlačení klávesu; žiadne tlačidlo na prevod nie je. Každé pole
          má tlačidlo na kopírovanie a <strong>Obnoviť</strong> nastaví všetky tri späť na{" "}
          <C>0</C>. To isté urobí aj vymazanie poľa.
        </P>
        <P>
          Výpočet používa <C>parseUnits</C> z viem s 18 a 9 desatinnými miestami (to, čo robia{" "}
          <C>parseEther</C> a <C>parseGwei</C>) a <C>formatEther</C> a <C>formatGwei</C>, ktoré
          pracujú s celými číslami wei typu <C>bigint</C>. Vstup sa najprv skontroluje, takže
          viem nikdy nemusí zaokrúhľovať. Výsledky sú presné pri akejkoľvek veľkosti a nikdy do
          nich neprenikne šum z pohyblivej desatinnej čiarky. Všetko beží vo vašom prehliadači
          bez sieťovej požiadavky.
        </P>
      </Section>

      <Section title="Jednotky Etherea">
        <P>
          Wei je najmenšia jednotka etheru a jediná, ktorú protokol pozná: zostatky, hodnoty aj
          poplatky sa ukladajú ako celé čísla wei. Gwei a ether sú zobrazovacie jednotky,
          definované na{" "}
          <Ext href="https://ethereum.org/en/developers/docs/intro-to-ether/#denominations">
            ethereum.org
          </Ext>{" "}
          ako mocniny desiatky:
        </P>
        <Table
          head={["Jednotka", "Vo wei", "V ETH", "Typické použitie"]}
          rows={[
            ["wei", <C key="w">1</C>, <C key="e">10^-18</C>, "Surové hodnoty v transakciách, kontraktoch a odpovediach RPC"],
            ["gwei (shannon)", <C key="w">10^9</C>, <C key="e">10^-9</C>, "Ceny gasu a poplatky"],
            ["ether (ETH)", <C key="w">10^18</C>, <C key="e">1</C>, "Zostatky a sumy zobrazované ľuďom"],
          ]}
        />
        <P>
          Existujú aj staršie názvy ako szabo (10^12 wei) a finney (10^15 wei), dnes sa však
          používajú zriedka a nástroj ponúka iba tri jednotky uvedené vyššie.
        </P>
        <SubSection title="Bežné prevody">
          <P>Napíšte ľubovoľnú hodnotu z jedného stĺpca a nástroj doplní zvyšné dva:</P>
          <Table head={["ETH", "Gwei", "Wei", "Čo to je"]} rows={exampleRows} />
        </SubSection>
      </Section>

      <Section title="Čo polia prijímajú">
        <List>
          <Item>
            <strong>Obyčajné nezáporné desatinné čísla.</strong> Polia ETH a Gwei prijímajú
            číslice a najviac jednu bodku, vrátane neúplného vstupu ako <C>1.</C> alebo <C>.5</C>{" "}
            počas písania. Pole Wei prijíma iba číslice, pretože nič menšie ako jeden wei
            neexistuje.
          </Item>
          <Item>
            <strong>Neplatný vstup zobrazí chybu.</strong> Vedecký zápis (<C>1e18</C>), oddeľovače
            tisícov alebo desatinná čiarka (<C>1,5</C>), znamienko mínus (<C>-0.5</C>) či úvodná
            medzera ponechajú váš text v poli, označia ho ako neplatný a pod ním zobrazia{" "}
            <C>Zadajte nezáporné desatinné číslo len z číslic a najviac jednej bodky.</C> Zvyšné
            dve polia sa vymažú, kým hodnota nebude znova platná. V poli Wei zobrazí bodka,
            znamienko alebo hex s <C>0x</C> správu{" "}
            <C>Wei musí byť nezáporné celé číslo len z číslic.</C> Ak chcete previesť hex hodnotu z
            odpovede RPC, najprv ju zmeňte na desiatkovú pomocou{" "}
            <ToolLink id="number-base" locale="sk">prevodníka číselných sústav</ToolLink>.
          </Item>
          <Item>
            <strong>Príliš veľa desatinných miest je chyba, nie zaokrúhlenie.</strong> ETH má 18
            desatinných miest a gwei 9 a nič menšie ako jeden wei neexistuje. Napíšte{" "}
            <C>0.0000000000000000015</C> ETH (19 miest) a nástroj namiesto výsledku zobrazí{" "}
            <C>Príliš veľa desatinných miest: ETH má najviac 18. Menšie sumy sa nedajú vyjadriť vo wei.</C>
            ; <C>0.0000000005</C> gwei zobrazí rovnakú správu pre Gwei s maximom 9.{" "}
            <C>parseEther</C> a <C>parseGwei</C> z viem by ich potichu zaokrúhlili na 2 wei a 1
            wei. Nuly na konci sa nepočítajú: <C>1.0000000000</C> gwei je <C>1000000000</C> wei.
          </Item>
          <Item>
            <strong>Bez hornej hranice.</strong> Najväčšie <C>uint256</C>, 2^256 - 1 wei, sa
            prevedie na{" "}
            <C>115792089237316195423570985008687907853269984665640564039457.584007913129639935</C> ETH
            bez straty jedinej číslice.
          </Item>
        </List>
      </Section>

      <Section title="Prečo výpočty s wei potrebujú celé čísla, nie floaty">
        <P>
          <C>number</C> v JavaScripte je 64-bitový float. Celé čísla drží presne iba do 2^53 - 1
          (<C>9007199254740991</C>), čo je vo wei približne 0,009 ETH. Za touto hranicou sa
          číslice strácajú: <C>Number(&quot;1000000000000000001&quot;)</C> je{" "}
          <C>1000000000000000000</C>. Ani desatinné zlomky nie sú presné, takže ak najprv
          násobíte a až potom prevádzate, dostanete nesprávne sumy vo wei:
        </P>
        <Pre label="TypeScript">{`
BigInt(1.1 * 1e18)   // 1100000000000000128n  (128 wei too many)
parseEther("1.1")    // 1100000000000000000n  (exact)
`}</Pre>
        <P>
          Sumy majte ako reťazce pri vstupe a zobrazení a ako <C>bigint</C> (alebo <C>uint256</C>{" "}
          v Solidity) pri všetkom ostatnom. Presne tak postupuje aj prevodník, takže jeho výstup
          môžete bezpečne vložiť do transakcie alebo testu.
        </P>
      </Section>

      <Section title="Prevod jednotiek v kóde">
        <P>
          S knižnicou <Ext href="https://viem.sh/docs/utilities/parseEther">viem</Ext> sú to tie
          isté prevody, aké robí nástroj:
        </P>
        <Pre label="TypeScript (viem)">{`
import { formatEther, formatGwei, parseEther, parseGwei } from "viem";

parseEther("0.01");            // 10000000000000000n
parseGwei("20");               // 20000000000n
formatEther(21000000000000n);  // "0.000021"
formatGwei(1n);                // "0.000000001"
`}</Pre>
        <P>
          Solidity má pre číselné literály{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/units-and-global-variables.html#ether-units">
            prípony jednotiek etheru
          </Ext>
          : <C>1 ether == 1e18</C>, <C>1 gwei == 1e9</C> a <C>1 wei == 1</C>. Prípony{" "}
          <C>finney</C> a <C>szabo</C> boli v Solidity 0.7.0 odstránené. S Foundry robia{" "}
          <C>cast to-wei 0.01 ether</C> a <C>cast from-wei 21000000000000</C> rovnaké prevody v
          príkazovom riadku.
        </P>
      </Section>

      <Section title="Súvisiace nástroje">
        <List>
          <Item>
            Tokeny ERC-20 majú vlastný počet desatinných miest, často nie 18 (USDC používa 6).
            Pre ne použite{" "}
            <ToolLink id="token-decimals-converter" locale="sk">prevodník desatinných miest tokenov</ToolLink>.
          </Item>
          <Item>
            Ak chcete cenu gasu v gwei previesť na poplatok v ETH a USD, použite{" "}
            <ToolLink id="gas-estimator" locale="sk">odhadovač ceny gasu</ToolLink>.
          </Item>
          <Item>
            Hex hodnotu <C>value</C> alebo <C>gasPrice</C> zo surovej transakcie prečítate
            pomocou <ToolLink id="transaction-decoder" locale="sk">dekodéra transakcií</ToolLink>{" "}
            alebo{" "}
            <ToolLink id="number-base" locale="sk">prevodníka číselných sústav</ToolLink>.
          </Item>
        </List>
        <P>
          Viac nájdete medzi{" "}
          <PageLink href="/?category=web3" locale="sk">všetkými nástrojmi pre Web3 vývojárov</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Koľko wei je v jednom ETH?",
      answer:
        "Jeden ETH je 10^18 wei, teda 1 000 000 000 000 000 000 wei. Wei je najmenšia jednotka etheru a všetky sumy na chaine sa ukladajú ako celé čísla wei.",
    },
    {
      question: "Koľko gwei je v jednom ETH?",
      answer:
        "Jeden ETH je 10^9 gwei, teda 1 000 000 000 gwei, a jeden gwei je 10^9 wei. Gwei je jednotka, v ktorej sa zvyčajne uvádzajú ceny gasu.",
    },
    {
      question: "Čo sa stane, ak zadám viac desatinných miest, než jednotka dovoľuje?",
      answer:
        "Prevodník namiesto zaokrúhlenia zobrazí chybu, pretože nič menšie ako jeden wei neexistuje. ETH dovoľuje najviac 18 desatinných miest a gwei najviac 9, takže 0.0000000000000000015 ETH alebo 0.0000000005 gwei sa odmietnu. parseEther a parseGwei z viem by ich zaokrúhlili na 2 wei a 1 wei.",
    },
    {
      question: "Môžem tento prevodník použiť pre tokeny ERC-20?",
      answer:
        "Iba pre tokeny s 18 desatinnými miestami, ako DAI alebo WETH. Tokeny ako USDC (6 desatinných miest) alebo WBTC (8 desatinných miest) potrebujú prevodník, v ktorom sa dá nastaviť počet desatinných miest, napríklad prevodník desatinných miest tokenov.",
    },
  ],
};
