import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// Every input and output below is asserted in
// src/tools/__tests__/html-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "HTML formátovač: skrášlite alebo minifikujte HTML online",
  features: [
    "Formátovanie HTML pomocou Prettier s odsadením 2 medzery na úroveň vnorenia",
    "Správne spracovanie inline elementov, blokov pre a inline skriptov a štýlov",
    "Minifikácia HTML odstránením komentárov a bielych znakov, ktoré prehliadač nevykresľuje",
    "Pri formátovaní hlásenie chybného markupu s riadkom a stĺpcom",
    "Kopírovanie výsledku jedným kliknutím",
    "Beží vo vašom prehliadači",
  ],
  body: (
    <>
      <Section title="Formátujte alebo minifikujte HTML">
        <P>
          Hore vyberte režim, <strong>Formátovať</strong> alebo <strong>Minifikovať</strong>,
          vložte markup do poľa <strong>HTML vstup</strong> a stlačte{" "}
          <strong>Formátovať HTML</strong> alebo <strong>Minifikovať HTML</strong>. Výsledok sa
          zobrazí nižšie ako <strong>Formátované HTML</strong> alebo{" "}
          <strong>Minifikované HTML</strong> s tlačidlom na kopírovanie. Prepnutie režimu vymaže
          predchádzajúci výsledok a <strong>Obnoviť</strong> vyprázdni obe polia.
        </P>
        <P>
          Formátovanie parsuje markup pomocou <Ext href="https://prettier.io/">Prettier</Ext> a
          potomkov odsadí o dve medzery. Krátke elementy ako nadpis alebo položka zoznamu
          zostanú na jednom riadku. Prázdne (void) elementy, teda tie, ktoré{" "}
          <Ext href="https://html.spec.whatwg.org/multipage/syntax.html#void-elements">
            štandard HTML
          </Ext>{" "}
          definuje bez uzatváracej značky (<C>meta</C>, <C>img</C>, <C>br</C>, <C>input</C>,{" "}
          <C>link</C> a ďalšie), dostanú zakončenie <C>{" />"}</C> a komentáre sa zachovajú:
        </P>
        <Pre label="Vstup">{`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Docs</title></head><body><!-- main --><main><h1>Hello</h1><ul><li>One</li><li>Two</li></ul></main></body></html>`}</Pre>
        <Pre label="Formátovať HTML">{`
<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>Docs</title>
  </head>
  <body>
    <!-- main -->
    <main>
      <h1>Hello</h1>
      <ul>
        <li>One</li>
        <li>Two</li>
      </ul>
    </main>
  </body>
</html>
`}</Pre>
        <P>
          Minifikácia toho istého vstupu odstráni komentár a biele znaky medzi značkami a
          všetko ostatné ponechá:
        </P>
        <Pre label="Minifikovať HTML">{`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Docs</title></head><body><main><h1>Hello</h1><ul><li>One</li><li>Two</li></ul></main></body></html>`}</Pre>
      </Section>

      <Section title="Ako formátovanie číta váš markup">
        <P>
          Keďže sa markup parsuje, formátovač vie, ktoré elementy sú inline. Text s odkazmi a
          zdôraznením zostane spolu ako odsek a zalomí sa na 80 znakoch bez toho, aby sa zmenilo,
          kde prehliadač zobrazuje medzery:
        </P>
        <Pre label="Formátovať HTML">{`
<div>
  <p>
    Read the <a href="/docs">documentation</a> and the
    <strong>changelog</strong> before you upgrade to the next major version of
    the library.
  </p>
</div>
`}</Pre>
        <P>
          Keď sa dva inline elementy dotýkajú bez medzery, pridanie zalomenia riadku by pridalo
          viditeľnú medzeru. Prettier preto zalomí vnútri značky, takže <C>{">"}</C> sa presunie
          na ďalší riadok. Vyzerá to nezvyčajne, ale stránka sa vykreslí presne ako predtým:
        </P>
        <Pre label="Formátovať HTML">{`
<p>
  <span class="label label-primary">First label</span
  ><span class="label label-secondary">Second label</span>
</p>
`}</Pre>
        <P>
          Obsah <C>{"<script>"}</C> a <C>{"<style>"}</C> sa formátuje ako JavaScript a CSS, takže{" "}
          <C>{"<"}</C> v skripte je porovnanie, nie značka. Obsah <C>{"<pre>"}</C> si zachová
          presné biele znaky; formátovač iba pridá zalomenie riadku hneď za <C>{"<pre>"}</C>,
          ktoré prehliadače ignorujú:
        </P>
        <Pre label="Formátovať HTML">{`
<script>
  if (a < b) {
    go();
  }
</script>
<p>x</p>
`}</Pre>
        <Pre label="Formátovať HTML">{`
<pre>
a
   b</pre>
`}</Pre>
        <P>
          Markup, ktorý parser nedokáže prečítať, sa nahlási namiesto formátovania. Pre{" "}
          <C>{"<div><span>x</div>"}</C> chyba začína textom{" "}
          <C>{'Unexpected closing tag "div".'}</C> a končí pozíciou <C>(1:13)</C>. Formátovač
          však nie je validátor: na úplnú kontrolu použite{" "}
          <Ext href="https://validator.w3.org/nu/">W3C Nu HTML Checker</Ext>.
        </P>
      </Section>

      <Section title="Čo minifikácia odstraňuje">
        <P>
          Minifikácia číta markup ako značky, text a surový text. Odstráni komentáre, každý úsek
          bielych znakov v texte zlúči do jednej medzery a zahodí biele znaky, ktoré sa dotýkajú
          blokovej značky ako <C>p</C>, <C>div</C>, <C>li</C> alebo <C>body</C>, alebo ktoré sú
          medzi elementmi v <C>head</C>, pretože tam ich prehliadače nevykresľujú. Medzi inline
          elementmi jedna medzera zostane, aby sa slová nezliali:
        </P>
        <Pre label="Vstup">{`
<!-- nav -->
<p>
  <b>Bold</b> <i>italic</i>
</p>
`}</Pre>
        <Pre label="Minifikovať HTML">{`<p><b>Bold</b> <i>italic</i></p>`}</Pre>
        <P>
          Vnútri značiek sa biele znaky medzi atribútmi zmenia na jednu medzeru, zatiaľ čo
          hodnoty atribútov zostanú tak, ako sú napísané. Obsah <C>pre</C>, <C>textarea</C>,{" "}
          <C>script</C>, <C>style</C> a <C>title</C> sa skopíruje bez zmeny, takže blok{" "}
          <C>pre</C> obsahujúci <C>a</C>, zalomenie riadku a odsadené <C>b</C> zostane presne
          taký, aký bol. Inline skripty a štýly sa neminifikujú; ak to potrebujete, najprv ich
          spracujte minifikátorom{" "}
          <ToolLink id="js-formatter" locale="sk">
            JavaScriptu
          </ToolLink>{" "}
          alebo{" "}
          <ToolLink id="css-formatter" locale="sk">
            CSS
          </ToolLink>
          .
        </P>
        <P>
          Minifikácia markup nekontroluje a o tom, čo je inline, rozhoduje podľa názvu značky.
          Ak vaše CSS mení inline element na blokový alebo naopak, alebo nastavuje{" "}
          <C>white-space: pre</C> na inom elemente ako <C>pre</C>, skontrolujte túto časť
          výstupu.
        </P>
      </Section>

      <Section title="Kedy formátovať a kedy minifikovať">
        <P>
          Formátujte, keď chcete čítať markup, ktorý ste nepísali: zdrojový kód stránky, šablónu
          vykreslenú frameworkom, e-mailovú šablónu alebo HTML skopírované z vývojárskych
          nástrojov prehliadača. Je to aj rýchly spôsob, ako pred ručnou úpravou zistiť, kde sa
          ktorý element zatvára.
        </P>
        <P>
          Minifikujte, keď na veľkosti záleží viac ako na čitateľnosti, napríklad pri útržku
          HTML uloženom v reťazci JSON alebo v premennej prostredia. Pri produkčných stránkach
          serverová kompresia gzip alebo Brotli zvyčajne ušetrí viac ako odstránenie bielych
          znakov a nástroje na build dokážu zároveň minifikovať aj inline skripty a štýly.
        </P>
      </Section>

      <Section title="Súkromné v predvolenom nastavení">
        <P>
          Formátovanie aj minifikácia prebiehajú vo vašom prehliadači. Nástroj váš markup nikam
          neodosiela, neukladá ho a nemá odkazy na zdieľanie, takže vložením šablóny s internými
          URL alebo údajmi zákazníkov ju nezverejníte.
        </P>
      </Section>

      <Section title="Súvisiace nástroje">
        <P>
          Ak chcete zobraziť HTML ako text vnútri stránky, escapujte ho pomocou{" "}
          <ToolLink id="html-encoder" locale="sk">
            HTML enkodéra
          </ToolLink>
          . Na prevod Markdownu na HTML použite{" "}
          <ToolLink id="markdown-html" locale="sk">
            Markdown na HTML
          </ToolLink>{" "}
          alebo si ho pozrite živo vykreslený v{" "}
          <ToolLink id="markdown-preview" locale="sk">
            náhľade Markdownu
          </ToolLink>
          . Pre XML dokumenty a feedy{" "}
          <ToolLink id="xml-formatter" locale="sk">
            XML formátovač
          </ToolLink>{" "}
          navyše overí, že vstup je správne utvorený (well-formed).
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako skrášliť HTML online?",
      answer:
        "Vyberte Formátovať, vložte HTML do vstupu a stlačte Formátovať HTML. Prettier ho odsadí o dve medzery na úroveň vnorenia, inline elementy ponechá s ich textom a naformátuje inline skripty a štýly; výsledok potom môžete skopírovať.",
    },
    {
      question: "Validuje HTML formátovač moje HTML?",
      answer:
        "Formátovanie nahlási markup, ktorý nedokáže parsovať, napríklad uzatváraciu značku, ktorá nesedí, s riadkom a stĺpcom. Nie je to úplný validátor; na to použite W3C Nu HTML Checker. Minifikácia markup nekontroluje.",
    },
    {
      question: "Čo odstraňuje minifikácia HTML?",
      answer:
        "Komentáre, biele znaky vedľa blokových značiek a medzi elementmi v head, nadbytočné medzery vnútri značiek a opakované biele znaky v texte, ktoré sa zmenia na jednu medzeru. Hodnoty atribútov a obsah pre, textarea, script a style sa zachovajú.",
    },
    {
      question: "Môže minifikácia HTML pokaziť moju stránku?",
      answer:
        "Zachováva biele znaky, ktoré prehliadače štandardne vykresľujú: jednu medzeru medzi inline elementmi a všetko vnútri pre a textarea. Na odstránenej medzere môže záležať iba vtedy, ak CSS mení display alebo white-space elementu.",
    },
    {
      question: "Odosiela sa moje HTML na server?",
      answer:
        "Nie. Formátovanie aj minifikácia prebiehajú vo vašom prehliadači a nástroj markup nenahráva ani neukladá.",
    },
  ],
};
