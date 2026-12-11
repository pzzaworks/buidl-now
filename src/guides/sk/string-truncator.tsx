import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every truncated string and length below is asserted in
// src/tools/__tests__/string-truncator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Skracovač reťazcov: skrátenie textu s výpustkou",
  features: [
    "Skrátenie textu na maximálnu dĺžku vrátane výpustky",
    "Výpustka na konci, v strede alebo na začiatku",
    "Voliteľné rešpektovanie hraníc slov, aby sa slová nerozsekli na polovicu",
    "Vlastné znaky výpustky, napríklad …",
    "Dĺžka vstupu a výstupu zobrazená naživo, emoji sa počíta ako jeden znak",
    "Kopírovanie výsledku jedným kliknutím",
  ],
  body: (
    <>
      <Section title="Skrátenie reťazca">
        <P>
          Vložte text do poľa <strong>Vstupný text</strong> a nastavte{" "}
          <strong>Maximálna dĺžka</strong> (predvolene 50). Výsledok sa počas písania zobrazuje v
          poli <strong>Skrátený text</strong> a riadok nad možnosťami ukazuje dĺžku vstupu a dĺžku
          výstupu v znakoch. Text, ktorý sa už zmestí, sa vráti nezmenený.
        </P>
        <P>Ostatné nastavenia:</P>
        <List>
          <Item>
            <strong>Znak(y) výpustky</strong>: čím sa označí miesto skrátenia, predvolene{" "}
            <C>...</C>. Môžete použiť jediný znak <C>…</C> (U+2026) a ušetriť tak dva znaky,
            alebo akúkoľvek inú značku. Prázdne pole sa vráti k <C>...</C>.
          </Item>
          <Item>
            <strong>Pozícia výpustky</strong>: <strong>Koniec</strong> ponechá začiatok,{" "}
            <strong>Začiatok</strong> ponechá koniec a <strong>Stred</strong> ponechá oba konce.
          </Item>
          <Item>
            <strong>Rešpektovať hranice slov (vyhnúť sa rezaniu slov)</strong>, predvolene
            zapnuté, presunie miesto rezu na medzeru, aby sa žiadne slovo nerozdelilo.
          </Item>
        </List>
        <P>
          Výpustka sa započítava do limitu, takže Maximálna dĺžka 20 dá vždy najviac 20 znakov
          vrátane značky. <strong>Obnoviť</strong> vymaže text a obnoví všetky predvolené
          hodnoty.
        </P>
      </Section>

      <Section title="Porovnanie konca, stredu a začiatku">
        <P>
          Všetky riadky nižšie skracujú <C>The quick brown fox jumps over the lazy dog</C> (43
          znakov) na Maximálnu dĺžku 20 s predvolenou výpustkou <C>...</C>:
        </P>
        <Table
          caption="Výsledky skrátenia podľa pozície a nastavenia hraníc slov"
          head={["Pozícia", "Hranice slov", "Výsledok", "Dĺžka"]}
          rows={[
            ["Koniec", "Zapnuté", <C key="r">The quick brown...</C>, "18"],
            ["Koniec", "Vypnuté", <C key="r">The quick brown f...</C>, "20"],
            ["Stred", "Zapnuté aj vypnuté", <C key="r">The quick...lazy dog</C>, "20"],
            ["Začiatok", "Zapnuté", <C key="r">...the lazy dog</C>, "15"],
            ["Začiatok", "Vypnuté", <C key="r">...over the lazy dog</C>, "20"],
          ]}
        />
        <P>
          Pri zapnutých hraniciach slov môže byť výsledok kratší ako limit: nástroj radšej obetuje
          pár znakov, než by nechal visieť <C>f...</C>. Miesto rezu presunie iba vtedy, keď je
          medzera dostatočne blízko. Na konci musí posledná medzera ležať za prvými 30% limitu;
          inak sa slovo odreže tam, kde padne limit, takže aj jedno veľmi dlhé slovo alebo URL sa
          skráti.
        </P>
        <P>
          S výpustkou <C>…</C> bude výsledok pre Koniec <C>The quick brown…</C>, 16 znakov.
        </P>
      </Section>

      <Section title="Kedy použiť ktorú pozíciu">
        <List>
          <Item>
            <strong>Koniec</strong> pre nadpisy, ukážky, meta popisy a bunky tabuliek, kde význam
            nesie začiatok.
          </Item>
          <Item>
            <strong>Stred</strong> pre identifikátory, pri ktorých záleží na oboch koncoch,
            napríklad cesty k súborom, hashe transakcií a adresy peňaženiek.
          </Item>
          <Item>
            <strong>Začiatok</strong> pre hodnoty, pri ktorých najviac záleží na konci, napríklad
            koniec dlhej cesty alebo riadku logu.
          </Item>
        </List>
        <P>
          42-znaková adresa Etherea skrátená v strede na 13 znakov si ponechá predponu <C>0x</C>{" "}
          s ďalšími tromi znakmi a posledných päť znakov:
        </P>
        <Pre label="Adresa a potom Stred pri Maximálnej dĺžke 13">{`
0x71C7656EC7ab88b098defB751B7401B5f6d8976F
0x71C...8976F
`}</Pre>
        <P>
          Keď zobrazujete skrátenú adresu, nechajte plnú hodnotu dostupnú na kopírovanie a pred
          odoslaním prostriedkov porovnajte viac než len viditeľné znaky. Podobne vyzerajúce
          adresy sa vytvárajú práve tak, aby sa zhodovali v prvých a posledných pár znakoch.
        </P>
      </Section>

      <Section title="Hraničné prípady">
        <List>
          <Item>
            <strong>Emoji a písmená s diakritikou sa počítajú ako jeden znak.</strong> Dĺžky sa
            počítajú v znakoch tak, ako ich vidíte (grafémové klastre, zistené pomocou{" "}
            <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter">
              Intl.Segmenter
            </Ext>
            ), nie v kódových jednotkách UTF-16, takže <C>Hi 😀😀😀 there</C> sa zobrazí ako 12
            znakov a rez nikdy nepadne dovnútra emoji. Pri Maximálnej dĺžke 7, pozícii Koniec a
            vypnutých hraniciach slov z neho bude <C>Hi 😀...</C>. Aj rodinné emoji ako{" "}
            <C>👨‍👩‍👧</C>, zložené z viacerých kódových bodov, sa počíta ako jeden znak a ponechá sa
            alebo vypustí celé: <C>👨‍👩‍👧 family photo</C> pri Maximálnej dĺžke 6 dá{" "}
            <C>👨‍👩‍👧 f...</C>.
          </Item>
          <Item>
            <strong>Výsledok nikdy neprekročí Maximálnu dĺžku.</strong> Keď limit nie je dlhší ako
            výpustka, na text nezostane miesto, takže sa na limit oreže samotná výpustka, rovnako
            ako to robí CSS <C>text-overflow</C>: Maximálna dĺžka 2 dá <C>..</C> a 3 dá{" "}
            <C>...</C>. V režime Stred pripadne nepárny znak začiatku, takže Maximálna dĺžka 4 dá{" "}
            <C>T...</C> a 5 dá <C>T...g</C>.
          </Item>
          <Item>
            <strong>0 alebo prázdna Maximálna dĺžka znamená 50.</strong> Pole sa vráti k svojej
            predvolenej hodnote namiesto toho, aby vytvorilo prázdny reťazec.
          </Item>
          <Item>
            <strong>Limity v bajtoch sú iné.</strong> Stĺpce databáz, segmenty SMS a niektoré API
            obmedzujú bajty, nie znaky. V UTF-8 zaberajú písmená s diakritikou 2 bajty a emoji 4,
            takže reťazec s 50 znakmi môže mať oveľa viac než 50 bajtov.
          </Item>
        </List>
      </Section>

      <Section title="Skracovanie v kóde a v CSS">
        <P>Ak ide iba o zobrazenie, CSS dokáže pridať výpustku bez zmeny textu:</P>
        <Pre label="CSS (jeden riadok)">{`
.title {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
`}</Pre>
        <P>
          Pozrite si{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/CSS/text-overflow">
            text-overflow na MDN
          </Ext>
          . Samotný reťazec skracujte vtedy, keď je limit súčasťou dát, napríklad pri názve
          stránky, notifikácii alebo poli s maximálnou dĺžkou.
        </P>
      </Section>

      <Section title="Súkromné v predvolenom nastavení">
        <P>
          Skracovanie prebieha vo vašom prehliadači počas písania. Nástroj váš text neposiela ani
          neukladá.
        </P>
      </Section>

      <Section title="Súvisiace nástroje">
        <List>
          <Item>
            <ToolLink id="text-analyzer" locale="sk">
              Spočítajte znaky, slová a riadky
            </ToolLink>{" "}
            predtým, ako zvolíte limit.
          </Item>
          <Item>
            <ToolLink id="slug-generator" locale="sk">
              Vygenerujte URL slug
            </ToolLink>{" "}
            z nadpisu.
          </Item>
          <Item>
            <ToolLink id="whitespace-remover" locale="sk">
              Zlúčte nadbytočné biele znaky
            </ToolLink>{" "}
            najprv, aby medzery nespotrebovali limit.
          </Item>
          <Item>
            <ToolLink id="address-checksum" locale="sk">
              Overte kontrolný súčet adresy Etherea
            </ToolLink>{" "}
            predtým, ako ju skrátite na zobrazenie.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Započítava sa výpustka do maximálnej dĺžky?",
      answer:
        "Áno. Pri Maximálnej dĺžke 20 a predvolenej výpustke z troch bodiek sa ponechá najviac 17 znakov textu, takže výsledok nikdy nie je dlhší ako 20 znakov. Ak limit nie je väčší ako výpustka, skráti sa samotná výpustka, aby sa zmestila.",
    },
    {
      question: "Ako skrátiť text bez rozseknutia slov na polovicu?",
      answer:
        "Ponechajte zapnuté Rešpektovať hranice slov. Miesto rezu sa posunie späť k najbližšej medzere, takže výsledok môže byť o pár znakov kratší ako limit. The quick brown fox jumps over the lazy dog pri 20 znakoch sa zmení na The quick brown... namiesto The quick brown f...",
    },
    {
      question: "Ako skrátiť adresu peňaženky alebo hash v strede?",
      answer:
        "Ako pozíciu výpustky zvoľte Stred a nastavte požadovanú dĺžku. Z adresy Etherea pri Maximálnej dĺžke 13 zostane prvých päť a posledných päť znakov s ... medzi nimi, napríklad 0x71C...8976F.",
    },
    {
      question: "Ako sa počítajú emoji a písmená s diakritikou?",
      answer:
        "Každé ako jeden znak. Nástroj počíta grafémové klastre, teda znaky, ktoré vidíte, takže emoji, vlajka alebo písmeno s kombinovanou diakritikou sa započíta raz a nikdy sa nerozsekne na polovicu. Vlastnosť length reťazca v JavaScripte namiesto toho počíta kódové jednotky UTF-16 a pri emoji dáva vyššie číslo.",
    },
  ],
};
