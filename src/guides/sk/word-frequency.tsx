import type { ToolGuide } from "@/guides/types";
import { C, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { wordFrequencySample } from "@/guides/en/word-frequency";

// The sample text and every count and percentage below are asserted in
// src/tools/__tests__/word-frequency-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Počítadlo frekvencie slov",
  features: [
    "Spočíta, ako často sa každé slovo vyskytuje, už počas písania",
    "Zoradený zoznam s počtami, percentami a pruhmi",
    "Voliteľný filter pre 119 bežných anglických stop slov",
    "Predvolene nerozlišuje veľkosť písmen, s možnosťou ju rozlišovať",
    "Filter minimálnej dĺžky slova",
    "Funguje s písmenami s diakritikou a akýmkoľvek písmom",
    "Zobrazenie top 1 až 500 slov",
  ],
  body: (
    <>
      <Section title="Spočítajte frekvenciu slov">
        <P>
          Vložte text do poľa <strong>Vstupný text</strong>. Počty sa aktualizujú počas písania.
          Dve políčka zobrazujú <strong>Celkový počet slov</strong> a{" "}
          <strong>Jedinečné slová</strong> a zoznam <strong>Frekvencia slov</strong> zoraďuje
          slová od najčastejšieho po najmenej časté, každé s počtom, podielom na celku a pruhom
          v mierke voči najčastejšiemu slovu.
        </P>
        <P>Výsledok ovplyvňujú štyri nastavenia:</P>
        <List>
          <Item>
            <strong>Zobraziť top N slov</strong>: koľko riadkov vypísať, predvolene 25, najviac
            500. Súčty nad zoznamom vždy zahŕňajú všetky slová.
          </Item>
          <Item>
            <strong>Minimálna dĺžka slova</strong>: preskočí slová kratšie ako táto hodnota,
            predvolene 1.
          </Item>
          <Item>
            <strong>Ignorovať bežné slová (the, and, is, atď.)</strong>, predvolene zapnuté:
            vynechá 119 bežných anglických stop slov.
          </Item>
          <Item>
            <strong>Rozlišovať veľkosť písmen</strong>, predvolene vypnuté: keď je vypnuté,{" "}
            <C>Cat</C> a <C>cat</C> sa počítajú spolu a vypíšu sa malými písmenami. Keď je
            zapnuté, počítajú sa oddelene a vypíšu sa tak, ako sú napísané.
          </Item>
        </List>
      </Section>

      <Section title="Podrobný príklad">
        <Pre label="Text">{wordFrequencySample}</Pre>
        <P>S predvolenými nastaveniami to dá 16 slov celkovo a 12 jedinečných slov:</P>
        <Table
          caption="Najčastejšie slová s predvolenými nastaveniami"
          head={["Poradie", "Slovo", "Počet", "Podiel"]}
          rows={[
            ["1", <C key="w">cat</C>, "2", "12.5%"],
            ["2", <C key="w">hat</C>, "2", "12.5%"],
            ["3", <C key="w">cats</C>, "2", "12.5%"],
            ["4", <C key="w">42</C>, "2", "12.5%"],
            ["5", <C key="w">sat</C>, "1", "6.3%"],
            ["6", <C key="w">mat</C>, "1", "6.3%"],
            ["7", <C key="w">cat&apos;s</C>, "1", "6.3%"],
          ]}
        />
        <P>Ukazuje to niekoľko vecí o tom, ako sa slová počítajú:</P>
        <List>
          <Item>
            <strong>Percentá sú z počítaných slov.</strong> Stop slová sa odstránia ako prvé,
            takže 2 zo 16 je 12,5 %. Zrušte začiarknutie možnosti stop slov a na prvé miesto sa
            dostane <C>the</C> s 5 z 26 slov, 19,2 %.
          </Item>
          <Item>
            <strong>Pri zhode sa zachová poradie prvého výskytu.</strong> <C>cat</C>, <C>hat</C>,{" "}
            <C>cats</C> a <C>42</C> sa vyskytujú dvakrát a sú vypísané v poradí, v akom sa
            prvýkrát objavia.
          </Item>
          <Item>
            <strong>Nepoužíva sa stemming.</strong> <C>cat</C>, <C>cats</C> a <C>cat&apos;s</C>{" "}
            sú tri rôzne slová a rovnako aj <C>hat</C> a <C>hats</C>.
          </Item>
          <Item>
            <strong>Čísla sa počítajú ako slová</strong>, takže <C>42</C> sa v zozname objaví. Ak
            zvýšite minimálnu dĺžku slova na 4, zostanú iba <C>cats</C> (2), <C>cat&apos;s</C>,{" "}
            <C>cat-lovers</C>, <C>rule</C> a <C>hats</C>: 6 slov, 5 jedinečných.
          </Item>
        </List>
      </Section>

      <Section title="Ako sa slová delia">
        <P>
          Slová sa hľadajú pomocou segmentácie slov podľa Unicode, teda podľa rovnakých
          pravidiel, aké prehliadače používajú pri výbere slova dvojklikom. Písmená a číslice v
          akomkoľvek písme patria k slovu a zvyšok je oddeľovač. Výsledkom je, že:
        </P>
        <List>
          <Item>
            Stiahnuté tvary a privlastňovacie tvary zostanú celé: <C>cat&apos;s</C>,{" "}
            <C>don&apos;t</C>.
          </Item>
          <Item>
            Zloženiny so spojovníkom zostanú celé: <C>Cat-lovers</C> je jedno slovo, vypísané ako{" "}
            <C>cat-lovers</C>.
          </Item>
          <Item>
            Interpunkcia ako čiarky, bodky, dvojbodky a dvojité úvodzovky sa k slovu nikdy
            nepriliepa.
          </Item>
          <Item>
            <strong>Písmená s diakritikou a iné písma sú súčasťou slova.</strong>{" "}
            <C>Café naïve résumé café</C> dá <C>café</C> (2), <C>naïve</C> a <C>résumé</C> a{" "}
            <C>Привет мир, привет</C> dá <C>привет</C> (2) a <C>мир</C>. Diakritika zadaná ako
            samostatný kombinujúci znak sa počíta ako to isté slovo ako predkomponované písmeno.
          </Item>
        </List>
      </Section>

      <Section title="Stop slová a veľkosť písmen">
        <P>
          Stop slová sú krátke, časté slová ako členy, zámená, predložky a pomocné slovesá
          (<C>the</C>, <C>and</C>, <C>is</C>, <C>of</C>, <C>you</C>, <C>would</C>). Ich
          odfiltrovanie posunie tematické slová textu na vrchol, čo zvyčajne chcete pri kontrole
          kľúčových slov a analýze obsahu. Zoznam je iba anglický.
        </P>
        <P>
          Stop slová sa porovnávajú bez ohľadu na veľkosť písmen, aj keď je zapnuté{" "}
          <strong>Rozlišovať veľkosť písmen</strong>, takže <C>The</C> s veľkým písmenom na
          začiatku vety sa odfiltruje rovnako ako <C>the</C>. V príklade vyššie režim
          rozlišovania veľkosti písmen stále napočíta 16 slov, 12 jedinečných; jediný rozdiel je,
          že <C>Cat-lovers</C> si zachová veľké písmeno. Rozlišovanie veľkosti písmen zapnite,
          keď potrebujete odlíšiť mená alebo skratky od bežných slov.
        </P>
      </Section>

      <Section title="Na čo ho použiť">
        <List>
          <Item>Na odhalenie nadužívaných slov v koncepte, README alebo poznámkach k vydaniu.</Item>
          <Item>Na kontrolu, ktoré výrazy landing page alebo článok skutočne zdôrazňuje.</Item>
          <Item>
            Na nájdenie najčastejších hodnôt vo vloženom stĺpci, napríklad stavových kódov,
            štítkov alebo názvov udalostí.
          </Item>
        </List>
        <P>
          Všetko beží vo vašom prehliadači počas písania; text sa nikam neodosiela ani
          neukladá.
        </P>
      </Section>

      <Section title="Súvisiace nástroje">
        <List>
          <Item>
            <ToolLink id="text-analyzer" locale="sk">Analyzátor textu</ToolLink> na počty znakov,
            slov, viet a riadkov.
          </Item>
          <Item>
            <ToolLink id="remove-duplicates" locale="sk">Odstránenie duplicitných riadkov</ToolLink>{" "}
            na získanie jedinečných hodnôt zoznamu.
          </Item>
          <Item>
            <ToolLink id="line-sorter" locale="sk">Zoradenie riadkov</ToolLink> od A po Z alebo od
            Z po A.
          </Item>
          <Item>
            <ToolLink id="case-converter" locale="sk">Prevod veľkosti písmen</ToolLink> pred
            počítaním, ak chcete počty s rozlišovaním veľkosti písmen na texte s jednotnou
            veľkosťou písmen.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako spočítať, koľkokrát sa každé slovo vyskytuje?",
      answer:
        "Vložte text do vstupu. Nástroj vypíše každé slovo s jeho počtom a percentuálnym podielom na celku, najčastejšie ako prvé, a aktualizuje sa počas písania.",
    },
    {
      question: "Čo sú stop slová?",
      answer:
        "Stop slová sú veľmi bežné slová ako the, and, is a of. So zapnutou možnosťou Ignorovať bežné slová sa 119 anglických stop slov vynechá z počtov aj percent, aby vynikli významové slová.",
    },
    {
      question: "Počítajú sa cat a cats ako to isté slovo?",
      answer:
        "Nie. Nástroj nepoužíva stemming, takže jednotné a množné číslo, privlastňovacie tvary ako cat's a iné varianty sa počítajú oddelene.",
    },
    {
      question: "Funguje počítadlo slov s písmenami s diakritikou?",
      answer:
        "Áno. Slová sa hľadajú pomocou segmentácie slov podľa Unicode, takže café, naïve a slová v cyrilike, gréčtine či iných písmach sa počítajú celé. Zoznam stop slov je iba anglický.",
    },
  ],
};
