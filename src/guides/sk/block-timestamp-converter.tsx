import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in
// src/tools/__tests__/block-timestamp-converter-guide.test.tsx. The reference pair
// (block 20,000,000 at 1717281407), the real timestamps of blocks 21,000,000
// (1729345547) and 18,000,000 (1693066895) and the built-in references are
// mainnet block headers.

export const guide: ToolGuide = {
  heading: "Prevodník čísla bloku na časovú značku",
  features: [
    "Odhad časovej značky čísla bloku",
    "Odhad čísla bloku pre Unix časovú značku alebo dátum",
    "Časy blokov pre Ethereum, Polygon, BSC, Arbitrum a Optimism",
    "Vstavaný nedávny referenčný blok pre každý chain alebo vlastný referenčný bod",
    "Prijíma čísla s oddeľovačmi tisícov",
    "Počet blokov za deň pre zvolený chain",
    "Beží vo vašom prehliadači",
  ],
  body: (
    <>
      <Section title="Odhadnite čas bloku alebo blok pre daný čas">
        <P>
          Vyberte chain v časti <strong>Vyberte reťazec</strong> a potom režim:{" "}
          <strong>Blok → Časová značka</strong> alebo <strong>Časová značka → Blok</strong>.
          Zadajte <strong>Číslo bloku</strong> (alebo <strong>Cieľová časová značka (Unix)</strong>{" "}
          či <strong>Cieľový dátum</strong>) a stlačte <strong>Konvertovať</strong>. Výsledok
          zobrazí odhadovaný blok alebo Unix časovú značku, dátum v časovom pásme vášho
          prehliadača a pod ním tvar ISO 8601 v UTC, počet blokov za deň a použitý čas bloku.
        </P>
        <P>
          Nástroj sa chainu nepýta. Vynásobí pevný čas bloku daného chainu vzdialenosťou od
          referenčného bodu, teda bloku, ktorého časová značka je známa:
        </P>
        <Pre label="Vzorce">{`
timestamp = referenceTimestamp + (block - referenceBlock) * blockTime
block     = referenceBlock + floor((timestamp - referenceTimestamp) / blockTime)
`}</Pre>
        <P>
          Ak necháte <strong>Referenčný blok</strong> a <strong>Referenčná časová značka</strong>{" "}
          prázdne, nástroj použije nedávny blok zvoleného chainu, ktorého časová značka z
          hlavičky je vstavaná, a poznámka pod výsledkom ho uvedie. Ak chcete namiesto toho
          použiť vlastnú referenciu, vyplňte obe polia; vyplnenie iba jedného z nich je chyba.
        </P>
        <Table
          caption="Časy blokov a vstavané referencie"
          head={["Chain", "Použitý čas bloku", "Blokov za deň", "Vstavaná referencia"]}
          rows={[
            ["Ethereum", "12 s", "7,200", "blok 26,600,000 s časovou značkou 1796908139"],
            ["Polygon", "1.5 s", "57,600", "blok 98,800,000 s časovou značkou 1796905507"],
            ["BSC", "0.45 s", "192,000", "blok 138,000,000 s časovou značkou 1796666834"],
            ["Arbitrum", "0.25 s", "345,600", "blok 530,000,000 s časovou značkou 1796360537"],
            ["Optimism", "2 s", "43,200", "blok 160,000,000 s časovou značkou 1795598777"],
          ]}
        />
        <P>
          Číselné polia prijímajú oddeľovače tisícov, takže <C>20,000,000</C>, <C>20_000_000</C>{" "}
          aj <C>20 000 000</C> znamenajú blok 20 000 000. Čokoľvek iné, čo nie je celé číslo,
          napríklad <C>20abc</C> alebo <C>1,0000</C>, sa odmietne s chybou. Prepnutie chainu
          alebo režimu vymaže výsledok, ale ponechá to, čo ste napísali, vrátane referenčného
          bodu. Všetko sa počíta vo vašom prehliadači a nič z toho, čo zadáte, sa nikam
          neodosiela.
        </P>
      </Section>

      <Section title="Podrobný príklad a o koľko sa odchyľuje">
        <P>
          Blok Ethereum 20 000 000 má v hlavičke časovú značku <C>1717281407</C>. S ním ako
          referenciou vyjde blok 21 000 000 takto:
        </P>
        <Pre label="Blok → Časová značka, Ethereum">{`
Reference Block      20000000
Reference Timestamp  1717281407
Block Number         21000000

Unix Timestamp       1729281407
ISO:                 2024-10-18T19:56:47.000Z
`}</Pre>
        <P>
          Skutočná časová značka bloku 21 000 000 je <C>1729345547</C>, o 64 140 sekúnd (takmer 18
          hodín) neskôr. Ethereum má slot každých 12 sekúnd, no niektoré sloty nedostanú žiadny
          blok, takže milión blokov trvá dlhšie ako 12 miliónov sekúnd. Opačným smerom sa
          skutočná časová značka <C>1729345547</C> prevedie na blok <C>21,005,345</C> namiesto
          21 000 000.
        </P>
        <P>
          Chyba rastie so vzdialenosťou od referencie. S prázdnymi referenčnými poľami sa tá istá
          časová značka počíta späť od vstavaného bloku 26 600 000 a skončí na bloku{" "}
          <C>20,969,784</C> a blok 18 000 000 vyjde ako <C>1693708139</C> (2023-09-03T02:28:59Z),
          o 641 244 sekúnd (približne 7,4 dňa) po svojej skutočnej časovej značke{" "}
          <C>1693066895</C>. Pri starých blokoch zadajte referenciu blízko svojho cieľa. Chainy sa
          navyše odchyľujú aj z vlastných dôvodov:
        </P>
        <List>
          <Item>
            <strong>Arbitrum</strong> vytvára bloky podľa toho, ako prichádzajú transakcie, nie
            podľa pevných hodín, takže 0,25 sekundy je iba hrubý priemer. Jeho{" "}
            <Ext href="https://docs.arbitrum.io/build-decentralized-apps/arbitrum-vs-ethereum/block-numbers-and-time">
              dokumentácia k číslam blokov a času
            </Ext>{" "}
            tiež vysvetľuje, prečo tam <C>block.number</C> vnútri kontraktu vracia číslo bloku
            Etherea.
          </Item>
          <Item>
            <strong>BNB Smart Chain</strong> a <strong>Polygon</strong> v minulých hard forkoch
            skrátili intervaly blokov (BSC začínal na 3 sekundách, Polygon približne na 2), takže
            súčasný čas bloku pre staršie bloky neplatí. Použite referenčný bod blízko svojho
            cieľa.
          </Item>
          <Item>
            <strong>Ethereum</strong> mal pred The Merge (blok 15 537 394) proof-of-work bloky v
            priemere približne každých 13 sekúnd. Majte referenciu na rovnakej strane tohto bloku
            ako svoj cieľ.
          </Item>
        </List>
      </Section>

      <Section title="Časté chyby">
        <List>
          <Item>
            <strong>Stlačenie Použiť teraz bez zodpovedajúceho bloku.</strong>{" "}
            <strong>Použiť teraz</strong> vyplní iba referenčnú časovú značku aktuálnym časom.
            Referenčný blok musí byť číslo najnovšieho bloku chainu v tom okamihu, zistené z
            explorera alebo uzla; ak je vyplnené iba jedno z dvoch polí, nástroj si vypýta to
            druhé.
          </Item>
          <Item>
            <strong>Milisekundy namiesto sekúnd.</strong> Časové značky blokov sú Unix sekundy,
            pre súčasné dátumy 10 číslic. 13-ciferná hodnota z <C>Date.now()</C> v JavaScripte je
            v milisekundách.
          </Item>
          <Item>
            <strong>Referencia z iného chainu.</strong> Referenčný bod musí pochádzať z chainu
            zvoleného v časti <strong>Vyberte reťazec</strong>; číslo bloku z jedného chainu na
            inom nič neznamená.
          </Item>
        </List>
        <P>
          <strong>Cieľový dátum</strong> sa číta ako polnoc UTC: z <C>2024-10-19</C> sa stane{" "}
          <C>1729296000</C>, čo sa s vyššie uvedenou referenciou bloku 20 000 000 prevedie na blok{" "}
          <C>21,001,216</C>. Odhady blokov sa zaokrúhľujú nadol a čas pred prvým blokom chainu sa
          odmietne.
        </P>
      </Section>

      <Section title="Ako získať presnú hodnotu">
        <P>
          Každá hlavička bloku ukladá vlastnú časovú značku, takže keď potrebujete skutočnú
          hodnotu, a nie odhad, opýtajte sa uzla. Metóda JSON-RPC{" "}
          <Ext href="https://ethereum.org/en/developers/docs/apis/json-rpc/#eth_getblockbynumber">
            eth_getBlockByNumber
          </Ext>{" "}
          ju vracia ako hex a{" "}
          <Ext href="https://getfoundry.sh/cast/overview">cast z Foundry</Ext> má príkazy pre oba
          smery:
        </P>
        <Pre label="Shell (Foundry)">{`
# Timestamp of a block
cast block 21000000 --field timestamp --rpc-url $RPC_URL

# Block closest to a timestamp
cast find-block 1729345547 --rpc-url $RPC_URL
`}</Pre>
        <P>
          Odhad je aj tak užitočný pri plánovaní: koľko blokov pokryje 2-dňový timelock alebo
          približne kedy sa uzavrie hlasovanie governance, ktoré končí v danom bloku. Ak chcete
          výsledok v Unix čase previesť do iných formátov, použite{" "}
          <ToolLink id="epoch-converter" locale="sk">prevodník Unix časových značiek</ToolLink>.
          Pri oneskoreniach meraných v sekundách vám s prípravou naplánovaného volania pomôže{" "}
          <ToolLink id="timelock-transaction-builder" locale="sk">zostavovač timelock
          transakcií</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako previesť číslo bloku Ethereum na dátum?",
      answer:
        "Pre presnú odpoveď prečítajte hlavičku bloku: eth_getBlockByNumber vracia jeho časovú značku v Unix sekundách. Pre odhad zadajte blok do tohto prevodníka; na Ethereu pripočíta 12 sekúnd za blok, počítané od vstavaného nedávneho bloku alebo od referenčného bloku a časovej značky, ktoré zadáte.",
    },
    {
      question: "Koľko blokov sa vytvorí za deň?",
      answer:
        "S časmi blokov, ktoré používa tento nástroj: 7 200 na Ethereu (12 s), 57 600 na Polygone (1,5 s), 192 000 na BSC (0,45 s), 345 600 na Arbitrume (0,25 s) a 43 200 na Optimisme (2 s). Skutočné počty sa líšia, pretože Ethereum vynechá niektoré sloty a Arbitrum vytvára bloky na požiadanie.",
    },
    {
      question: "Prečo sa odhad líši od block explorera?",
      answer:
        "Nástroj predpokladá, že každý blok trvá presne čas bloku daného chainu. Skutočné chainy vynechávajú sloty, vytvárajú bloky nepravidelne alebo zmenili čas bloku v hard forku, takže chyba rastie so vzdialenosťou od referenčného bloku. Od bloku 20 000 000 po 21 000 000 na Ethereu je odhad približne o 18 hodín skôr.",
    },
    {
      question: "Potrebujem referenčný blok?",
      answer:
        "Nie. Bez neho nástroj počíta od nedávneho bloku zvoleného chainu so známou časovou značkou hlavičky. Pre bloky alebo dátumy ďaleko od tohto bloku zadajte referenčný blok a jeho časovú značku blízko svojho cieľa, aby bol odhad lepší.",
    },
    {
      question: "Volá prevodník RPC uzol?",
      answer:
        "Nie. Výpočet robí vo vašom prehliadači z pevných časov blokov a vstavaného alebo zadaného referenčného bodu a nič neodosiela cez sieť.",
    },
  ],
};
