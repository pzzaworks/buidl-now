import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// Every formatted and minified result below is asserted in
// src/tools/__tests__/css-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "CSS formátovač a minifikátor",
  features: [
    "Formátovanie CSS pomocou Prettier: jedna deklarácia na riadok, vnorené bloky odsadené",
    "Minifikácia CSS odstránením komentárov a medzier, ktoré CSS ignoruje",
    "Reťazce, hodnoty url() a významové medzery v selektoroch zostanú nedotknuté",
    "Syntaktické chyby nahlásené pri formátovaní s riadkom a stĺpcom",
    "Kopírovanie výsledku jedným kliknutím",
    "Beží vo vašom prehliadači",
  ],
  body: (
    <>
      <Section title="Naformátujte alebo minifikujte CSS">
        <P>
          Hore vyberte <strong>Formátovať</strong> alebo <strong>Minifikovať</strong>, vložte
          štýly do poľa <strong>CSS vstup</strong> a stlačte tlačidlo pod ním, ktoré má rovnaký
          názov ako režim. Výsledok sa zobrazí v poli <strong>Formátované CSS</strong> alebo{" "}
          <strong>Minifikované CSS</strong> s tlačidlom na kopírovanie. Prepnutie režimu vymaže
          výsledok a <strong>Obnoviť</strong> vymaže obe polia.
        </P>
        <Pre label="CSS vstup">{`
/* nav */ .nav a:hover,.nav a:focus{color:#fff;padding:4px 8px}
`}</Pre>
        <Pre label="Formátované CSS">{`
/* nav */
.nav a:hover,
.nav a:focus {
  color: #fff;
  padding: 4px 8px;
}
`}</Pre>
      </Section>

      <Section title="Ako funguje formátovanie">
        <P>
          Formátovanie spracuje štýly pomocou <Ext href="https://prettier.io/">Prettier</Ext> a
          znova ich vypíše: každý selektor zo zoznamu na vlastnom riadku, každú deklaráciu na
          vlastnom riadku s medzerou za dvojbodkou a koncovou bodkočiarkou a každú úroveň
          vnorenia odsadenú o ďalšie dve medzery. To zahŕňa pravidlá vnútri <C>@media</C> a{" "}
          <C>@supports</C> aj natívne vnorenie CSS:
        </P>
        <Pre label="Formátované CSS">{`
@media (max-width: 600px) {
  .card {
    padding: 8px;
  }
  .title {
    font-size: 18px;
  }
}
`}</Pre>
        <Pre label="Formátované CSS">{`
.card {
  padding: 8px;
  &:hover {
    color: red;
  }
}
`}</Pre>
        <P>
          Komentáre sa zachovajú. Reťazce a hodnoty <C>url()</C> zostanú tak, ako sú napísané,
          takže bodkočiarka vnútri <C>{`content: "a;b"`}</C> alebo data URL zostane tam, kde je:
        </P>
        <Pre label="Formátované CSS">{`
a::before {
  content: "a;b";
}
.icon {
  background: url("data:image/svg+xml;utf8,<svg></svg>");
}
`}</Pre>
        <P>
          Keďže sa štýly spracúvajú parserom, neplatné CSS sa namiesto naformátovania nahlási:{" "}
          <C>{".a { color: red"}</C> zobrazí <C>CssSyntaxError: Unclosed block (1:1)</C>.
        </P>
      </Section>

      <Section title="Čo minifikácia odstráni">
        <P>
          Minifikácia číta štýly token po tokene. Vymaže komentáre, vrátane licenčných komentárov
          označených <C>{"/*!"}</C>, zalomenia riadkov a odsadenie a odstráni medzery okolo{" "}
          <C>{"{"}</C>, <C>{"}"}</C>, <C>;</C>, <C>,</C>, <C>{">"}</C> a <C>~</C>, za <C>:</C> a{" "}
          <C>(</C> a pred <C>)</C> a <C>!</C>. Ostatné série bielych znakov sa zmenia na jednu
          medzeru, takže hodnoty ako <C>4px 8px</C> a medzery, ktoré <C>calc()</C> potrebuje okolo{" "}
          <C>+</C> a <C>-</C>, si oddeľovač zachovajú.
        </P>
        <Pre label="CSS vstup">{`
@media (max-width: 600px) { .card { padding: 8px; } .title { font-size: 18px } }
`}</Pre>
        <Pre label="Minifikované CSS">{`
@media (max-width:600px){.card{padding:8px;}.title{font-size:18px}}
`}</Pre>
        <P>
          Reťazce, hodnoty <C>url()</C> a escapované znaky sa skopírujú bez zmeny. Medzera pred
          dvojbodkou sa zachová, pretože v selektore je to kombinátor potomka:{" "}
          <C>.list :first-child</C> (akýkoľvek prvý potomok vnútri <C>.list</C>) nie je to isté
          ako <C>.list:first-child</C>.
        </P>
        <Pre label="Minifikované CSS">{`
.list :first-child{margin:0}.list *:first-child{margin:0}
`}</Pre>
        <P>
          Minifikácia nekontroluje syntax a neprepisuje hodnoty: farby, jednotky, nuly aj
          posledná bodkočiarka pravidla zostanú tak, ako sú napísané, a duplicitné pravidlá sa
          nezlučujú. Build nástroje ako{" "}
          <Ext href="https://cssnano.github.io/cssnano/">cssnano</Ext> alebo{" "}
          <Ext href="https://lightningcss.dev/">Lightning CSS</Ext> idú ďalej a zvyčajne ušetria
          viac. Servery navyše CSS komprimujú pomocou gzip alebo Brotli, čo opakované medzery
          dobre zmenší, takže minifikácia má najväčší význam pri inline štýloch a v prostrediach
          s obmedzenou veľkosťou.
        </P>
      </Section>

      <Section title="Ako fungujú biele znaky v CSS">
        <P>
          Mimo reťazcov CSS považuje akúkoľvek sériu medzier, tabulátorov a zalomení riadkov za
          jednu medzeru a okolo zložených zátvoriek, bodkočiarok a čiarok sú biele znaky
          voliteľné. Preto môžu oba režimy voľne meniť rozloženie bez zmeny významu. Výnimkami
          sú kombinátor potomka, kde je medzera v selektore sama osebe operátorom, a operátory{" "}
          <C>+</C> a <C>-</C> v <C>calc()</C>, ktoré okolo seba potrebujú medzery. Pravidlá sú v{" "}
          <Ext href="https://www.w3.org/TR/css-syntax-3/">CSS Syntax Module Level 3</Ext>.
        </P>
      </Section>

      <Section title="Súkromné v predvolenom stave">
        <P>
          Formátovanie aj minifikácia prebiehajú vo vašom prehliadači. Nástroj nič neodosiela
          cez sieť a nič neukladá.
        </P>
      </Section>

      <Section title="Súvisiace nástroje">
        <List>
          <Item>
            <ToolLink id="html-formatter" locale="sk">HTML formátovač</ToolLink> a{" "}
            <ToolLink id="js-formatter" locale="sk">JavaScript formátovač</ToolLink> pre zvyšok
            stránky.
          </Item>
          <Item>
            <ToolLink id="color-converter" locale="sk">Prevodník farieb</ToolLink> pre hodnoty
            HEX, RGB a HSL.
          </Item>
          <Item>
            <ToolLink id="box-shadow-generator" locale="sk">Generátor tieňov</ToolLink>,{" "}
            <ToolLink id="gradient-generator" locale="sk">generátor prechodov</ToolLink> a{" "}
            <ToolLink id="border-radius-generator" locale="sk">generátor zaoblenia rohov</ToolLink>{" "}
            na vizuálne písanie deklarácií.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako naformátovať CSS online?",
      answer:
        "Vyberte Formátovať, vložte CSS a stlačte Formátovať. Prettier dá každú deklaráciu na vlastný riadok, vnorené bloky odsadí o 2 medzery a komentáre, reťazce a hodnoty url() ponechá tak, ako sú napísané.",
    },
    {
      question: "Ako minifikovať CSS?",
      answer:
        "Vyberte Minifikovať, vložte CSS a stlačte Minifikovať. Komentáre, zalomenia riadkov a medzery, ktoré CSS ignoruje, sa odstránia, kým reťazce, hodnoty url() a medzera selektora potomka sa zachovajú.",
    },
    {
      question: "Overuje formátovač moje CSS?",
      answer:
        "Formátovanie áno: spracuje štýly a zobrazí syntaktickú chybu, napríklad neuzavretý blok, s jej riadkom a stĺpcom. Minifikácia syntax nekontroluje.",
    },
    {
      question: "Môže minifikácia pokaziť moje CSS?",
      answer:
        "Je navrhnutá tak, aby nie. Odstraňuje iba komentáre a medzery, ktoré CSS ignoruje, a zachová reťazce, hodnoty url(), kombinátor potomka pred pseudotriedou a medzery, ktoré potrebuje calc().",
    },
  ],
};
