import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every input and output below is asserted in
// src/tools/__tests__/escape-unescape-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Escapovanie a odescapovanie reťazcov pre JSON a JavaScript",
  features: [
    "Režim reťazca JSON: výstup, ktorý JSON.parse prijme, jednoduché úvodzovky zostanú bez zmeny",
    "Režim reťazca JavaScript: výstup, ktorý funguje v literáloch '...' aj \"...\"",
    "Odescapovanie je presnou inverziou escapovania, takže každý reťazec prejde tam a späť bez zmeny",
    "Dekóduje \\uXXXX v oboch režimoch a v režime JavaScript aj \\xHH, \\u{...} a \\0",
    "Zrozumiteľná chyba s pozíciou neplatnej escape sekvencie",
    "Beží vo vašom prehliadači",
  ],
  body: (
    <>
      <Section title="Escapujte alebo odescapujte reťazec">
        <P>
          Hore zvoľte <strong>Reťazec JSON</strong> alebo <strong>Reťazec JavaScript</strong>,
          vložte text do poľa <strong>Vstupný text</strong> a stlačte{" "}
          <strong>Escapovať</strong>, aby sa špeciálne znaky zmenili na sekvencie so spätnou
          lomkou, alebo <strong>Odescapovať</strong>, aby sa tieto sekvencie zmenili späť na
          skutočné znaky. Výsledok sa zobrazí v poli <strong>Výstup</strong> s tlačidlom na
          kopírovanie. Prepnutie režimu výsledok vymaže; <strong>Obnoviť</strong> vymaže obe
          polia.
        </P>
        <P>
          Escapovanie potrebujete predtým, než text vložíte do reťazca v úvodzovkách: riadok logu
          do JSON fixtúry, viacriadkovú správu do konštanty v JavaScripte alebo cestu vo Windows
          do konfiguračnej hodnoty. Odescapovanie je opačný postup, keď reťazec skopírujete zo
          súboru JSON, zdrojového kódu alebo logu a chcete ho čítať so skutočnými zalomeniami
          riadkov.
        </P>
        <Pre label="Vstupný text">{`
He said "hi"
	it's C:\\temp
`}</Pre>
        <Pre label="Výstup (Reťazec JSON, Escapovať)">{`
He said \\"hi\\"\\n\\tit's C:\\\\temp
`}</Pre>
        <Pre label="Výstup (Reťazec JavaScript, Escapovať)">{`
He said \\"hi\\"\\n\\tit\\'s C:\\\\temp
`}</Pre>
        <P>
          Zalomenie riadka sa zmenilo na <C>\n</C>, tabulátor na <C>\t</C>, dvojité úvodzovky
          dostali spätnú lomku a jednoduchá spätná lomka v ceste sa zdvojila. Jednoduchú
          úvodzovku escapuje iba režim JavaScript: JSON nemá escape <C>\&apos;</C> a parser JSON
          ho odmietne.
        </P>
      </Section>

      <Section title="Dva režimy">
        <Table
          caption="Čo escapuje každý režim"
          head={["Znak", "Reťazec JSON", "Reťazec JavaScript"]}
          rows={[
            ["Spätná lomka", <C key="j">\\</C>, <C key="s">\\</C>],
            ["Dvojitá úvodzovka", <C key="j">\&quot;</C>, <C key="s">\&quot;</C>],
            ["Jednoduchá úvodzovka", "bez zmeny", <C key="s">\&apos;</C>],
            ["Line feed, carriage return, tabulátor", <C key="j">\n \r \t</C>, <C key="s">\n \r \t</C>],
            ["Backspace, form feed", <C key="j">\b \f</C>, <C key="s">\b \f</C>],
            ["Vertikálny tabulátor", <C key="j">\u000b</C>, <C key="s">\v</C>],
            ["Iné riadiace znaky, napríklad U+0001", <C key="j">\u0001</C>, <C key="s">\x01</C>],
            ["Oddeľovače riadkov a odsekov (U+2028, U+2029)", "bez zmeny", <C key="s">\u2028 \u2029</C>],
          ]}
        />
        <P>
          Režim JSON sa riadi{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc8259#section-7">RFC 8259</Ext> a dáva
          rovnaký výsledok ako <C>JSON.stringify</C> bez okolitých úvodzoviek. Režim JavaScript sa
          riadi pravidlami pre reťazcové literály v{" "}
          <Ext href="https://tc39.es/ecma262/#sec-literals-string-literals">ECMAScript</Ext> a
          jeho výstup funguje v jednoduchých aj dvojitých úvodzovkách. V oboch režimoch prejde
          každý iný znak bez zmeny: <C>café 🚀 `tick`</C> sa escapuje na presne ten istý text. Pre
          template literály sa spätné apostrofy a <C>{"${"}</C> neescapujú.
        </P>
      </Section>

      <Section title="Odescapovanie">
        <P>
          Odescapovanie číta text raz zľava doprava, takže escapovaná spätná lomka je vždy jedna
          jednotka. Vďaka tomu je presnou inverziou escapovania: <C>C:\new</C> sa escapuje na{" "}
          <C>C:\\new</C> a odescapovanie <C>C:\\new</C> vráti <C>C:\new</C>, nie zalomenie
          riadka. Skutočné zalomenia riadkov a iné neescapované znaky vo vstupe sa zachovajú.
        </P>
        <Pre label="Vstupný text (Odescapovať)">{`
Line 1\\nLine 2\\t\\"quoted\\"
`}</Pre>
        <Pre label="Výstup">{`
Line 1
Line 2	"quoted"
`}</Pre>
        <P>
          Oba režimy dekódujú <C>\uXXXX</C>, takže z <C>caf\u00e9</C> sa stane <C>café</C> a zo
          surrogate páru <C>\ud83d\ude80</C> sa stane <C>🚀</C>. Režim JavaScript prijíma aj{" "}
          <C>\xHH</C>, <C>{"\\u{...}"}</C>, <C>\v</C>, <C>\0</C> a <C>\&apos;</C>: z{" "}
          <C>{"\\x41 \\u00e9 \\u{1F680}"}</C> sa stane <C>A é 🚀</C>.
        </P>
        <P>
          Sekvencia, ktorú zvolená syntax nedefinuje, sa nahlási aj s pozíciou, namiesto
          hádania. V režime JSON <C>\x41</C> zobrazí{" "}
          <C>Neplatná escape sekvencia \x na pozícii 1.</C> a <C>{"it\\'s"}</C> zobrazí{" "}
          <C>Neplatná escape sekvencia \&apos; na pozícii 3.</C> To isté sa stane pri neúplnom{" "}
          <C>\u00e</C>, pri osamotenej spätnej lomke na konci a pri starých osmičkových escape
          sekvenciách, napríklad <C>\1</C> v režime JavaScript.
        </P>
      </Section>

      <Section title="Obmedzenia">
        <List>
          <Item>
            <strong>Text mimo ASCII sa neescapuje.</strong> Oba režimy ponechajú písmená s
            diakritikou a emoji tak, ako sú, čo je v JSON a JavaScripte v UTF-8 platné. Na ich
            prevod na sekvencie <C>\uXXXX</C> použite{" "}
            <ToolLink id="unicode-escape" locale="sk">
              kódovač Unicode escape sekvencií
            </ToolLink>
            .
          </Item>
          <Item>
            <strong>Nie je určený pre HTML ani URL.</strong> Escape sekvencie so spätnou lomkou
            prehliadaču nič nehovoria. Na markup použite{" "}
            <ToolLink id="html-encoder" locale="sk">
              HTML kódovač
            </ToolLink>{" "}
            a na query stringy{" "}
            <ToolLink id="url-encoder" locale="sk">
              URL kódovač
            </ToolLink>
            .
          </Item>
        </List>
      </Section>

      <Section title="Súvisiace nástroje">
        <P>
          Ak chcete overiť, že dokument JSON s escapovanými reťazcami je platný, vložte ho do{" "}
          <ToolLink id="json-formatter" locale="sk">
            formátovača JSON
          </ToolLink>
          . Ak sa chcete pozrieť na surové bajty reťazca vrátane neviditeľných znakov, preveďte
          ho pomocou{" "}
          <ToolLink id="hex-text" locale="sk">
            hex na text
          </ToolLink>{" "}
          a na zakódovanie celého reťazca na prenos použite{" "}
          <ToolLink id="base64-text" locale="sk">
            Base64 text
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Súkromie">
        <P>
          Escapovanie aj odescapovanie bežia vo vašom prehliadači. Nástroj váš text neposiela ani
          neukladá, takže riadky logov a konfiguračné hodnoty s internými detailmi zostanú vo
          vašom zariadení.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako escapovať reťazec pre JSON?",
      answer:
        "Zvoľte Reťazec JSON, vložte text do poľa Vstupný text a stlačte Escapovať. Spätné lomky sa zdvoja, dvojité úvodzovky dostanú spätnú lomku a riadiace znaky ako nové riadky sa zmenia na \\n alebo \\uXXXX. Jednoduché úvodzovky zostanú tak, ako sú, takže výsledok je platný vnútri reťazca JSON.",
    },
    {
      question: "Ako escapovať reťazec pre JavaScript?",
      answer:
        "Zvoľte Reťazec JavaScript a stlačte Escapovať. Spätné lomky, oba druhy úvodzoviek a riadiace znaky sa escapujú, takže výsledok funguje vnútri reťazcového literálu v jednoduchých aj dvojitých úvodzovkách.",
    },
    {
      question: "Ako zmeniť \\n na skutočné zalomenia riadkov?",
      answer:
        "Vložte escapovaný text a stlačte Odescapovať. Každá escape sekvencia sa nahradí znakom, ktorý zastupuje, a escapovaná spätná lomka nasledovaná písmenom n zostane spätnou lomkou a písmenom n.",
    },
    {
      question: "Prečo odescapovanie hlási neplatnú escape sekvenciu?",
      answer:
        "Text obsahuje sekvenciu so spätnou lomkou, ktorú zvolený režim nedefinuje, napríklad \\x41 alebo \\' v režime JSON. Ak text pochádza zo zdrojového kódu JavaScriptu, prepnite na Reťazec JavaScript, alebo sekvenciu na nahlásenej pozícii opravte.",
    },
  ],
};
