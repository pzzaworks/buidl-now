import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every encoded and decoded value below is asserted in
// src/tools/__tests__/morse-code-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Prekladač morzeovky so zvukom",
  features: [
    "Preklad textu do morzeovky",
    "Dekódovanie morzeovky na text",
    "Písmená, číslice a 18 interpunkčných znamienok",
    "Prehratie morzeovky ako tónu 600 Hz",
    "Vstavaná referenčná tabuľka A-Z a 0-9",
    "Beží vo vašom prehliadači",
  ],
  body: (
    <>
      <Section title="Preložte text do morzeovky a späť">
        <P>
          Zvoľte <strong>Text na morzeovku</strong> alebo <strong>Morzeovka na text</strong>,
          napíšte alebo vložte vstup a stlačte <strong>Previesť na morzeovku</strong> alebo{" "}
          <strong>Previesť na text</strong>. Výsledok sa zobrazí nižšie s tlačidlom na
          kopírovanie. <strong>Obnoviť</strong> vymaže vstup aj výsledok a zastaví prehrávanie.
          Pod nástrojom uvádza <strong>Referencia morzeovky</strong> kódy pre A až Z a 0 až 9.
        </P>
        <Pre label="Text na morzeovku">{`
Hello, World!

.... . .-.. .-.. --- --..-- / .-- --- .-. .-.. -.. -.-.--
`}</Pre>
        <P>
          Výstup používa <C>.</C> pre bodku a <C>-</C> pre čiarku, jednu medzeru medzi písmenami
          a <C>/</C> medzi slovami. Veľké aj malé písmená dávajú rovnaký kód, pretože morzeovka
          veľkosť písmen nerozlišuje.
        </P>
        <P>
          Zalomenia riadkov sa zachovajú. Každý riadok sa prekladá samostatne, takže text na
          viacerých riadkoch dá morzeovku na rovnakom počte riadkov a dekódovanie tejto morzeovky
          zalomenia riadkov obnoví:
        </P>
        <Pre label="Dva riadky">{`
Hello
World

.... . .-.. .-.. ---
.-- --- .-. .-.. -..
`}</Pre>
      </Section>

      <Section title="Dekódovanie morzeovky">
        <P>
          Kód zapíšte rovnakým spôsobom: bodky a čiarky, jedna medzera medzi písmenami a{" "}
          <C>/</C> medzi slovami. Dve medzery za sebou sa tiež počítajú ako medzera medzi slovami
          a každý riadok morzeovky sa dekóduje na jeden riadok textu. Dekódovaný text je veľkými
          písmenami.
        </P>
        <Table
          caption="Príklady dekódovania"
          head={["Vstup morzeovky", "Textový výstup"]}
          rows={[
            [<C key="i">... --- ...</C>, <C key="o">SOS</C>],
            [<C key="i">.... . .-.. .-.. --- / .-- --- .-. .-.. -..</C>, <C key="o">HELLO WORLD</C>],
            [<C key="i">{".-  -..."}</C>, <C key="o">A B</C>],
            [<C key="i">........ .-</C>, <C key="o">?A</C>],
          ]}
        />
        <P>
          Kód, ktorý nezodpovedá žiadnemu znaku, sa zobrazí ako <C>?</C>, takže preklepy ľahko
          nájdete. Ako bodka a čiarka sa čítajú iba bodka a spojovník z ASCII. Kódy skopírované
          zo stránky, ktorá používa odrážku <C>•</C> alebo znamienko mínus <C>−</C>, prípadne
          oddeľuje písmená znakom <C>|</C>, sa dekódujú na <C>?</C>; tieto znaky najprv nahraďte.
        </P>
      </Section>

      <Section title="Podporované znaky">
        <P>
          Prekladač pozná 26 písmen, 10 číslic a 18 interpunkčných znamienok:{" "}
          <C>{`. , ? ' ! / ( ) & : ; = + - _ " $ @`}</C>. Písmená, číslice a väčšina
          interpunkcie zodpovedajú medzinárodnému štandardu{" "}
          <Ext href="https://www.itu.int/rec/R-REC-M.1677-1-200910-I/">ITU-R M.1677-1</Ext>.
          Niekoľko symbolov, napríklad <C>!</C>, <C>$</C>, <C>_</C> a <C>;</C>, v tomto odporúčaní
          nie je, ale rádioamatéri ich bežne používajú.
        </P>
        <Table
          caption="Vybrané kódy interpunkcie"
          head={["Znak", "Kód", "Znak", "Kód"]}
          rows={[
            [<C key="a">.</C>, <C key="b">.-.-.-</C>, <C key="c">?</C>, <C key="d">..--..</C>],
            [<C key="a">,</C>, <C key="b">--..--</C>, <C key="c">@</C>, <C key="d">.--.-.</C>],
            [<C key="a">/</C>, <C key="b">-..-.</C>, <C key="c">=</C>, <C key="d">-...-</C>],
          ]}
        />
        <P>Pri kódovaní sa znaky mimo tejto sady bez varovania vynechajú:</P>
        <List>
          <Item>
            Písmená s diakritikou, iné písma a symboly ako <C>#</C> sa zahodia, ale medzery okolo
            nich stále vytvoria medzery medzi slovami: z <C># ok</C> sa stane{" "}
            <C>/ --- -.-</C>.
          </Item>
          <Item>
            Prosigny (servisné znaky) nie sú podporované. <C>SOS</C> sa zakóduje ako tri písmená
            s medzerami, <C>... --- ...</C>, kým rádiooperátori ho vysielajú ako jeden neprerušený
            signál.
          </Item>
        </List>
      </Section>

      <Section title="Počúvanie kódu">
        <P>
          Po prevode textu na morzeovku stlačte <strong>Prehrať zvuk</strong>, aby ste ju
          počuli; počas prehrávania sa tlačidlo zmení na <strong>Zastaviť zvuk</strong>. Zvuk sa
          generuje v prehliadači pomocou Web Audio API ako sínusový tón 600 Hz:
        </P>
        <List>
          <Item>bodka trvá 80 ms a čiarka 240 ms, teda trikrát dlhšie;</Item>
          <Item>pauza medzi bodkami a čiarkami jedného písmena je 80 ms (1 jednotka);</Item>
          <Item>
            pauza medzi písmenami je 240 ms (3 jednotky) a medzi slovami 560 ms (7 jednotiek).
            Zalomenie riadku zaznie ako medzera medzi slovami.
          </Item>
        </List>
        <P>
          Ide o štandardné časovanie a 80 ms bodka zodpovedá podľa bežného štandardu PARIS
          rýchlosti 15 slov za minútu, takže prehrávanie poslúži aj na nácvik rytmu.
        </P>
      </Section>

      <Section title="Ako je morzeovka štruktúrovaná">
        <P>
          Morzeovka dáva častým písmenám krátke kódy: <C>E</C> je jediná bodka a <C>T</C> jediná
          čiarka, kým zriedkavejšie písmená ako <C>Q</C> (<C>--.-</C>) majú štyri prvky. Zvyšok
          významu nesie časovanie: čiarka je dlhá ako tri bodky, medzera vnútri písmena má dĺžku
          jednej bodky, medzi písmenami troch bodiek a medzi slovami siedmich bodiek. Písaná
          morzeovka tieto medzery nahrádza medzerami a lomkami.
        </P>
      </Section>

      <Section title="Súkromné v predvolenom nastavení">
        <P>
          Preklad aj zvuk bežia vo vašom prehliadači. Nástroj nič neposiela cez sieť a nič
          neukladá.
        </P>
      </Section>

      <Section title="Súvisiace nástroje">
        <List>
          <Item>
            <ToolLink id="binary-text" locale="sk">
              Prevodník binárneho kódu na text
            </ToolLink>{" "}
            pre ďalší kód zložený z dvoch symbolov.
          </Item>
          <Item>
            <ToolLink id="rot13" locale="sk">
              Kodér ROT13
            </ToolLink>{" "}
            pre jednoduchú substitúciu písmen.
          </Item>
          <Item>
            <ToolLink id="ascii-art" locale="sk">
              Generátor ASCII artu
            </ToolLink>{" "}
            pre veľké textové bannery.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako preložiť text do morzeovky?",
      answer:
        "Zvoľte Text na morzeovku, napíšte text a stlačte Previesť na morzeovku. Písmená sú oddelené medzerami a slová lomkou, napríklad z SOS sa stane ... --- ...",
    },
    {
      question: "Ako dekódovať morzeovku?",
      answer:
        "Zvoľte Morzeovka na text, zadajte bodky a čiarky s medzerou medzi písmenami a lomkou medzi slovami a stlačte Previesť na text. Neznáme kódy sa zobrazia ako otáznik.",
    },
    {
      question: "Zachováva prekladač zalomenia riadkov?",
      answer:
        "Áno. Každý riadok sa prekladá zvlášť, takže Hello a World na dvoch riadkoch sa zmenia na .... . .-.. .-.. --- a .-- --- .-. .-.. -.. na dvoch riadkoch a dekódovanie dá opäť HELLO a WORLD na dvoch riadkoch.",
    },
    {
      question: "Môžem si morzeovku vypočuť?",
      answer:
        "Áno. Po prevode textu na morzeovku stlačte Prehrať zvuk. Kód zaznie ako tón 600 Hz s bodkami dlhými 80 ms, teda približne 15 slov za minútu, so štandardnými medzerami 1, 3 a 7 dĺžok bodky. Zastaviť zvuk ho ukončí.",
    },
    {
      question: "Ktoré znaky sú podporované?",
      answer:
        "Písmená A až Z, číslice 0 až 9 a 18 interpunkčných znamienok: . , ? ' ! / ( ) & : ; = + - _ \" $ @. Ostatné znaky, napríklad písmená s diakritikou, sa pri kódovaní preskočia, zalomenia riadkov sa však zachovajú.",
    },
  ],
};
