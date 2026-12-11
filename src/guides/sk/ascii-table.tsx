import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Rows, counts and search results below are asserted against the tool in
// src/tools/__tests__/ascii-table-guide.test.tsx.

const controlRows = [
  ["0", "0x00", "NUL", <C key="e">\0</C>, "Ukončenie reťazca v C"],
  ["9", "0x09", "HT", <C key="e">\t</C>, "Tabulátor"],
  ["10", "0x0A", "LF", <C key="e">\n</C>, "Koniec riadka v Linuxe a macOS"],
  ["13", "0x0D", "CR", <C key="e">\r</C>, "V páre s LF (CR LF) vo Windows a v hlavičkách HTTP"],
  ["27", "0x1B", "ESC", <C key="e">\x1b</C>, "Začína sekvencie farieb a kurzora v termináli"],
  ["127", "0x7F", "DEL", "", "Zmazanie"],
];

export const guide: ToolGuide = {
  heading: "Tabuľka ASCII: desiatkové, hexadecimálne, osmičkové a binárne kódy",
  features: [
    "Všetkých 128 znakov ASCII s desiatkovou, hexadecimálnou, osmičkovou a 8-bitovou binárnou hodnotou",
    "Názvy a skratky 33 riadiacich znakov",
    "Vyhľadávanie podľa desiatkovej hodnoty, hex, znaku alebo popisu",
    "Filtrovanie podľa desiatkového rozsahu",
    "Zobrazenie iba tlačiteľných alebo iba riadiacich znakov",
  ],
  body: (
    <>
      <Section title="Nájdite kód znaku">
        <P>
          Tabuľka uvádza všetkých 128 znakov ASCII, jeden na riadok, so stĺpcami{" "}
          <strong>Dec</strong>, <strong>Hex</strong>, <strong>Oct</strong>,{" "}
          <strong>Binárne</strong>, <strong>Znak</strong> a <strong>Popis</strong>. Zúžiť ju
          môžete tromi spôsobmi, ktoré sa dajú kombinovať:
        </P>
        <List>
          <Item>
            <strong>Hľadať</strong> porovnáva desiatkovú hodnotu, hexadecimálnu hodnotu, znak a
            názvy riadiacich znakov bez ohľadu na veľkosť písmen. Hexadecimálne, osmičkové a
            binárne hodnoty s predponou, napríklad <C>0x41</C>, sa vyhľadajú presne.
          </Item>
          <Item>
            <strong>Filtrovať podľa rozsahu (decimálne)</strong> ponechá riadky od Začiatku po
            Koniec vrátane. 48 až 57 dá desať číslic.
          </Item>
          <Item>
            <strong>Všetky (128)</strong>, <strong>Tlačiteľné (95)</strong> a{" "}
            <strong>Riadiace (33)</strong> prepínajú medzi skupinami znakov.{" "}
            <strong>Obnoviť</strong> zruší všetky filtre.
          </Item>
        </List>
        <P>Hľadanie <C>65</C> vráti dva riadky, pretože 65 je desiatková aj hexadecimálna hodnota:</P>
        <Table
          caption="Výsledok hľadania pre 65"
          head={["Dec", "Hex", "Oct", "Binárne", "Znak", "Popis"]}
          rows={[
            ["65", "0x41", "101", "01000001", "A", "Znak „A“"],
            ["101", "0x65", "145", "01100101", "e", "Znak „e“"],
          ]}
        />
      </Section>

      <Section title="Tipy na vyhľadávanie">
        <List>
          <Item>
            <strong>Čísla s predponou sú presné.</strong> <C>0x41</C> alebo <C>\x41</C> (hex),{" "}
            <C>0o101</C> (osmičkovo) a <C>0b1000001</C> (binárne) vrátia iba riadok pre 65,{" "}
            <C>A</C>.
          </Item>
          <Item>
            <strong>Čísla bez predpony sa hľadajú kdekoľvek v Dec alebo Hex.</strong> <C>41</C>{" "}
            nájde 41 (<C>)</C>) aj 0x41 (<C>A</C>).
          </Item>
          <Item>
            <strong>Jeden znak nájde tento znak.</strong> <C>a</C> (alebo{" "}
            <C>&apos;a&apos;</C> s úvodzovkami) vráti <C>A</C> aj <C>a</C>, pretože vyhľadávanie
            nerozlišuje veľkosť písmen. Jedna číslica zodpovedá aj kódu s touto desiatkovou
            hodnotou: <C>5</C> vráti ENQ (5) a číslicu <C>5</C> (53).
          </Item>
          <Item>
            <strong>Riadiace znaky hľadajte podľa názvu.</strong> <C>LF</C> nájde line feed (10),{" "}
            <C>del</C> nájde 127 a <C>esc</C> nájde ESC (27) aj DLE (16), ktorého názov je Data
            Link Escape. Popis tlačiteľných riadkov v tvare Znak „X“ sa neprehľadáva, takže slovo ako{" "}
            <C>character</C> nenájde nič.
          </Item>
          <Item>
            <strong>Medzery okolo dotazu sa ignorujú.</strong> Vloženie <C> 65 </C> funguje
            rovnako ako <C>65</C>.
          </Item>
          <Item>
            <strong>Začiatok musí byť menší ako Koniec.</strong> Rozsah ako 90 až 65 nezobrazí
            žiadne riadky.
          </Item>
        </List>
      </Section>

      <Section title="Ako je ASCII usporiadané">
        <P>
          ASCII je 7-bitový kód: 128 hodnôt, 0 až 127, štandardizovaný ako ANSI X3.4 a pre
          sieťové použitie opísaný v <Ext href="https://www.rfc-editor.org/rfc/rfc20">RFC 20</Ext>
          . Nástroj zobrazuje binárny stĺpec s 8 číslicami, pretože hodnota sa nachádza v jednom
          bajte s vynulovaným najvyšším bitom.
        </P>
        <Table
          caption="Rozsahy ASCII"
          head={["Rozsah (desiatkovo)", "Hex", "Obsah"]}
          rows={[
            ["0-31 a 127", "0x00-0x1F, 0x7F", "Riadiace znaky (33)"],
            ["32", "0x20", "Medzera, v stĺpci Znak zobrazená ako ␣"],
            ["48-57", "0x30-0x39", "Číslice 0-9"],
            ["65-90", "0x41-0x5A", "Veľké písmená A-Z"],
            ["97-122", "0x61-0x7A", "Malé písmená a-z"],
            ["Zvyšok 33-126", "", "Interpunkcia a symboly"],
          ]}
        />
        <P>Usporiadanie má niekoľko užitočných vlastností:</P>
        <List>
          <Item>
            Veľké písmeno a jeho malá podoba sa líšia o 32 (<C>0x20</C>, jeden bit): <C>A</C> je
            65 a <C>a</C> je 97, takže prepnutím tohto bitu sa zmení veľkosť písmena.
          </Item>
          <Item>
            Hodnota číslice je jej kód mínus 48: <C>7</C> je 55.
          </Item>
          <Item>
            Skupina Tlačiteľné (32 až 126) zahŕňa medzeru. Skupina Riadiace je 0 až 31 plus 127
            (DEL), a preto má 33 položiek.
          </Item>
        </List>
      </Section>

      <Section title="Riadiace znaky, s ktorými sa stretnete">
        <Table
          caption="Bežné riadiace znaky"
          head={["Dec", "Hex", "Názov", "Escape", "Kde ho uvidíte"]}
          rows={controlRows}
        />
        <P>
          Konce riadkov sú obvyklým zdrojom problémov: súbor zapísaný vo Windows končí každý riadok
          znakmi CR LF (13 10), zatiaľ čo unixové nástroje očakávajú iba LF. Zatúlané <C>\r</C> na
          konci riadka pokazí shell skripty aj porovnávanie reťazcov.{" "}
          <ToolLink id="hex-text" locale="sk">
            Hex kódovač/dekodér
          </ToolLink>{" "}
          ukáže surové bajty textu, takže páry <C>0d 0a</C> ľahko odhalíte.
        </P>
      </Section>

      <Section title="ASCII v kóde">
        <Pre label="JavaScript">{`
"A".charCodeAt(0);                       // 65
String.fromCharCode(0x41);               // "A"
(65).toString(16);                       // "41"
(65).toString(2).padStart(8, "0");       // "01000001"
String.fromCharCode("g".charCodeAt(0) ^ 0x20); // "G"
`}</Pre>
        <Pre label="Shell">{`
printf '%d\\n' "'A"    # 65
printf '\\x41\\n'      # A
printf 'A' | xxd      # hex dump shows the byte 41
`}</Pre>
      </Section>

      <Section title="Za hranicou 127">
        <P>
          Tabuľka končí na 127, pretože tam končí ASCII. Hodnoty 128 až 255 nie sú ASCII:
          takzvané rozšírené tabuľky ASCII sú samostatné kódové stránky, napríklad ISO-8859-1
          alebo Windows 1252, ktoré sa navzájom nezhodujú. Dnes je text takmer vždy v{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3629">UTF-8</Ext>, ktoré ponecháva 0 až
          127 presne ako ASCII a každý iný znak kóduje ako dva až štyri bajty, každý s hodnotou
          128 alebo vyššou. Každý súbor ASCII je preto zároveň platným UTF-8.
        </P>
        <P>
          Pre znaky mimo ASCII použite{" "}
          <ToolLink id="unicode-escape" locale="sk">
            kódovač Unicode escape sekvencií
          </ToolLink>
          ; na prevod celých reťazcov{" "}
          <ToolLink id="binary-text" locale="sk">
            binárny kódovač/dekodér
          </ToolLink>
          ; a pre jednotlivé hodnoty v ľubovoľnej sústave{" "}
          <ToolLink id="number-base" locale="sk">
            prevodník číselných sústav
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Súkromie">
        <P>
          Tabuľka sa generuje vo vašom prehliadači a vyhľadávanie nikdy neopustí stránku. Nič, čo
          napíšete, sa neposiela na server.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Aký je kód ASCII písmena A?",
      answer:
        "Veľké A je 65 v desiatkovej sústave, 0x41 v hexadecimálnej, 101 v osmičkovej a 01000001 v binárnej. Malé a je 97 (0x61), presne o 32 viac, čo platí pre každé písmeno.",
    },
    {
      question: "Koľko je znakov ASCII?",
      answer:
        "128, očíslovaných od 0 po 127. 95 z nich je tlačiteľných (32 až 126 vrátane medzery) a 33 sú riadiace znaky (0 až 31 a k tomu 127 pre DEL).",
    },
    {
      question: "Aký je rozdiel medzi LF a CR?",
      answer:
        "LF (line feed, 10, \\n) ukončuje riadok v Linuxe a macOS. CR (carriage return, 13, \\r) sa používa spolu s LF ako CR LF vo Windows a v protokoloch ako HTTP. Ich miešanie je častou príčinou pokazených skriptov a neúspešných porovnaní textu.",
    },
    {
      question: "Ako vyhľadám znak podľa jeho hexadecimálneho kódu?",
      answer:
        "Napíšte kód s predponou, napríklad 0x41 alebo \\x41, a tabuľka ukáže presne tento riadok (65, A). Bez predpony sa 41 hľadá kdekoľvek v desiatkovom a hexadecimálnom stĺpci, takže vráti 41 aj 0x41. Osmičkové (0o101) a binárne (0b1000001) predpony fungujú rovnako.",
    },
    {
      question: "Je zahrnuté rozšírené ASCII (128 až 255)?",
      answer:
        "Nie. ASCII definuje iba 0 až 127. Vyššie hodnoty patria iným kódovaniam, ako ISO-8859-1, Windows 1252 alebo UTF-8, a v každom znamenajú iné znaky, takže ich tabuľka neuvádza.",
    },
  ],
};
