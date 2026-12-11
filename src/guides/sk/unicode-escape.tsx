import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Every escaped and decoded value below is asserted in
// src/tools/__tests__/unicode-escape-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Unicode escape a unescape: \\u, \\U, CSS a HTML",
  features: [
    "Escapovanie textu ako sekvencie JavaScript \\uXXXX, Python \\u / \\U, CSS \\XXXX alebo HTML &#x...;",
    "Dekódovanie tých istých štyroch formátov späť na text",
    "Podpora emoji a ďalších znakov nad U+FFFF, v JavaScripte ako surrogate páry",
    "Možnosť escapovať každý znak vrátane ASCII",
    "Beží vo vašom prehliadači",
  ],
  body: (
    <>
      <Section title="Escapujte alebo odescapujte text v Unicode">
        <P>
          Zvoľte <strong>Zakódovať</strong> alebo <strong>Dekódovať</strong>, vyberte{" "}
          <strong>Formát escapovania</strong> (<strong>JavaScript</strong>,{" "}
          <strong>Python</strong>, <strong>CSS</strong> alebo <strong>HTML</strong>), vložte text
          a stlačte tlačidlo <strong>Zakódovať</strong> alebo <strong>Dekódovať</strong> pod
          vstupom. Riadok pod tlačidlami formátov ukazuje syntax zvoleného formátu. Výsledok sa
          zobrazí v poli <strong>Escapovaný výstup</strong> alebo <strong>Dekódovaný text</strong>{" "}
          s tlačidlom na kopírovanie.
        </P>
        <P>
          Pri kódovaní zostanú tlačiteľné znaky ASCII (od medzery po <C>~</C>, U+0020 až U+007E)
          tak, ako sú, a všetko ostatné sa escapuje, vrátane zalomení riadkov a tabulátorov.
          Zaškrtnite <strong>Zakódovať všetky znaky (vrátane ASCII)</strong>, ak chcete escapovať
          každý znak.
        </P>
        <Table
          caption="Text café 😀 nasledovaný zalomením riadka, escapovaný v každom formáte"
          head={["Formát", "Escapovaný výstup"]}
          rows={[
            ["JavaScript", <C key="o">{"caf\\u00e9 \\ud83d\\ude00\\u000a"}</C>],
            ["Python", <C key="o">{"caf\\u00e9 \\U0001f600\\u000a"}</C>],
            ["CSS", <C key="o">{"caf\\e9  \\1f600 \\a "}</C>],
            ["HTML", <C key="o">{"caf&#xe9; &#x1f600;&#xa;"}</C>],
          ]}
        />
        <P>
          So zaškrtnutou možnosťou kódovať všetko sa z <C>Hi!</C> stane{" "}
          <C>{"\\u0048\\u0069\\u0021"}</C> v JavaScripte, <C>{"\\48 \\69 \\21 "}</C> v CSS a{" "}
          <C>{"&#x48;&#x69;&#x21;"}</C> v HTML.
        </P>
      </Section>

      <Section title="Štyri formáty">
        <List>
          <Item>
            <strong>JavaScript</strong>: <C>{"\\u"}</C> a presne štyri hex číslice, syntax{" "}
            <Ext href="https://tc39.es/ecma262/#sec-literals-string-literals">
              reťazcových literálov ECMAScript
            </Ext>{" "}
            aj reťazcov JSON (
            <Ext href="https://www.rfc-editor.org/rfc/rfc8259#section-7">RFC 8259</Ext>). Znak nad
            U+FFFF sa do štyroch číslic nezmestí, preto sa zapíše ako jeho surrogate pár UTF-16:
            z 😀 (U+1F600) sa stane <C>{"\\ud83d\\ude00"}</C>.
          </Item>
          <Item>
            <strong>Python</strong>: <C>{"\\u"}</C> so štyrmi číslicami pre základnú viacjazyčnú
            rovinu (BMP) a <C>{"\\U"}</C> s ôsmimi číslicami nad ňou, ako to opisujú{" "}
            <Ext href="https://docs.python.org/3/reference/lexical_analysis.html#escape-sequences">
              escape sekvencie v Pythone
            </Ext>
            . Z 😀 sa stane <C>{"\\U0001f600"}</C>.
          </Item>
          <Item>
            <strong>CSS</strong>: spätná lomka a jedna až šesť hex číslic, za ktorými nasleduje
            medzera, ktorá escape ukončí, podľa{" "}
            <Ext href="https://www.w3.org/TR/css-syntax-3/#escaping">CSS Syntax Level 3</Ext>.
            Táto medzera patrí k escapu a nezobrazí sa. V <C>café 😀</C> preto po escape{" "}
            <C>{"\\e9"}</C> nasledujú vo výstupe nástroja dve medzery: jedna ukončuje escape a
            druhá je medzera z textu.
          </Item>
          <Item>
            <strong>HTML</strong>: hexadecimálny číselný odkaz na znak, <C>{"&#x"}</C>, kódový
            bod a <C>;</C>, ako ho definuje{" "}
            <Ext href="https://html.spec.whatwg.org/multipage/syntax.html#character-references">
              štandard HTML
            </Ext>
            .
          </Item>
        </List>
        <P>
          Všetky štyri formáty pri kódovaní píšu hex číslice malými písmenami a pri dekódovaní
          prijímajú malé aj veľké.
        </P>
      </Section>

      <Section title="Čo prijíma dekódovanie">
        <Table
          caption="Príklady dekódovania"
          head={["Formát", "Escapovaný vstup", "Dekódovaný text"]}
          rows={[
            ["JavaScript", <C key="i">{"\\u0048\\u0069 \\ud83d\\ude00"}</C>, <C key="o">Hi 😀</C>],
            ["Python", <C key="i">{"\\U0001f600 caf\\u00e9"}</C>, <C key="o">😀 café</C>],
            ["CSS", <C key="i">{"caf\\e9 \\1F600 !"}</C>, <C key="o">café😀!</C>],
            ["HTML", <C key="i">{"&#x48;&#105; &#x1F600;"}</C>, <C key="o">Hi 😀</C>],
          ]}
        />
        <P>
          Surrogate páry vo vstupe JavaScriptu sa spoja späť do jedného znaku. Režim HTML číta
          hexadecimálne (<C>{"&#x48;"}</C>) aj desiatkové (<C>{"&#105;"}</C>) odkazy. Čokoľvek,
          čo zvolený formát nerozpozná, zostane bez zmeny:
        </P>
        <List>
          <Item>
            Formy <C>{"\\u{1F600}"}</C> a <C>{"\\x41"}</C> z JavaScriptu a escapy ako{" "}
            <C>{"\\n"}</C>.
          </Item>
          <Item>
            Pomenované escapy z Pythonu, napríklad <C>{"\\N{BULLET}"}</C>.
          </Item>
          <Item>
            Pomenované HTML entity ako <C>{"&amp;"}</C> alebo <C>{"&eacute;"}</C>; na tie bežné
            použite{" "}
            <ToolLink id="html-encoder" locale="sk">
              dekodér HTML entít
            </ToolLink>
            .
          </Item>
        </List>
        <P>
          Sekvenciu, ktorá označuje kódový bod nad U+10FFFF, napríklad CSS escape{" "}
          <C>{"\\110000"}</C>, nemožno dekódovať a výstup zobrazí{" "}
          <C>Chyba: Neplatný vstup</C>.
        </P>
      </Section>

      <Section title="Typické použitia">
        <List>
          <Item>
            <strong>Hľadanie neviditeľných znakov.</strong> Zakódujte reťazec, ktorý sa odmieta
            zhodovať, a medzera nulovej šírky sa ukáže ako <C>{"\\u200b"}</C>, nezalomiteľná
            medzera ako <C>{"\\u00a0"}</C>.
          </Item>
          <Item>
            <strong>Zdrojové súbory iba v ASCII.</strong> Niektoré build nástroje, súbory Java
            properties a staršie systémy potrebujú text mimo ASCII zapísaný ako escapy{" "}
            <C>{"\\uXXXX"}</C>.
          </Item>
          <Item>
            <strong>Ikony a obsah v CSS.</strong> Ikonové fonty a vlastnosť <C>content</C> často
            odkazujú na znaky kódovým bodom, napríklad <C>{'content: "\\2192"'}</C> pre →.
          </Item>
          <Item>
            <strong>Čítanie logov a JSON.</strong> Serializéry často escapujú text mimo ASCII;
            dekódujte ho, aby ste si prečítali originál.
          </Item>
        </List>
        <P>
          Kódovanie escapuje iba znaky mimo tlačiteľného ASCII. Neescapuje úvodzovky ani spätné
          lomky, takže výstup sám osebe nie je úplný reťazcový literál; na to použite aj nástroj{" "}
          <ToolLink id="escape-unescape" locale="sk">
            Escape / Unescape
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Predvolene súkromné">
        <P>
          Escapovanie aj odescapovanie bežia vo vašom prehliadači. Nástroj nič neposiela cez sieť
          a nič neukladá.
        </P>
      </Section>

      <Section title="Súvisiace nástroje">
        <List>
          <Item>
            <ToolLink id="url-encoder" locale="sk">
              URL kodér
            </ToolLink>{" "}
            pre bajty UTF-8 v percentovom kódovaní.
          </Item>
          <Item>
            <ToolLink id="punycode" locale="sk">
              Prevodník Punycode
            </ToolLink>{" "}
            pre internacionalizované doménové názvy.
          </Item>
          <Item>
            <ToolLink id="hex-text" locale="sk">
              Text na hex
            </ToolLink>{" "}
            a{" "}
            <ToolLink id="binary-text" locale="sk">
              text na binárny kód
            </ToolLink>{" "}
            pre pohľad na úrovni bajtov.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako previesť text na escape sekvencie \\u?",
      answer:
        "Zvoľte Zakódovať a formát JavaScript, vložte text a stlačte Zakódovať. Znaky mimo tlačiteľného ASCII sa zmenia na \\uXXXX, napríklad é sa zmení na \\u00e9.",
    },
    {
      question: "Ako sa v JavaScripte escapujú emoji?",
      answer:
        "Ako surrogate pár UTF-16 z dvoch escapov \\u, pretože \\u prijíma presne štyri hex číslice. Z 😀 (U+1F600) sa stane \\ud83d\\ude00. V Pythone je to \\U0001f600.",
    },
    {
      question: "Ako dekódovať \\u0048\\u0069?",
      answer:
        "Zvoľte Dekódovať a formát JavaScript alebo Python, vložte escapovaný text a stlačte Dekódovať. \\u0048\\u0069 sa dekóduje na Hi.",
    },
    {
      question: "Prečo má výstup CSS za každým escapom medzeru?",
      answer:
        "V CSS môže mať hex escape až šesť číslic a jedna medzera za ním escape ukončí. Medzera je súčasťou escapu a na stránke sa nezobrazí.",
    },
  ],
};
