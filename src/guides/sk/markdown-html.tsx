import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion shown below is asserted in
// src/tools/__tests__/markdown-html-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Prevodník Markdownu na HTML a HTML späť na Markdown",
  features: [
    "Markdown na HTML počas písania, s tabuľkami a prečiarknutím z GitHub Flavored Markdown",
    "HTML na Markdown počas písania, s nadpismi v štýle ATX a ohradenými blokmi kódu",
    "HTML vygenerované z Markdownu sa čistí: skripty, obsluhy udalostí a odkazy javascript: sa odstránia",
    "Tlačidlo Prehodiť na výmenu obsahu oboch polí",
    "Beží vo vašom prehliadači",
  ],
  body: (
    <>
      <Section title="Prevádzajte Markdown a HTML oboma smermi">
        <P>
          Stránka má dve polia, <strong>Markdown</strong> hore a <strong>HTML</strong> pod ním.
          Píšte alebo vkladajte do ktoréhokoľvek z nich a to druhé sa prepíše pri každom stlačení
          klávesu, takže žiadne tlačidlo na prevod nepotrebujete. Okrúhle tlačidlo{" "}
          <strong>Prehodiť</strong> medzi nimi vymení oba texty tak, ako sú, bez opätovného
          prevodu; hodí sa, keď chcete výsledok presunúť do druhého poľa a pokračovať v úpravách
          odtiaľ.
        </P>
        <P>
          Vymazanie jedného poľa vymaže aj druhé, takže nikdy neukazuje výsledok, ktorý už
          nezodpovedá. Ak parser vyhodí chybu, druhé pole sa vyprázdni a správa sa zobrazí v
          červenom rámčeku medzi poliami.
        </P>
        <Pre label="Markdown">{`
# Release notes

This is **bold**, *italic* and \`code\`.

- [Docs](https://example.com)
- Item two
`}</Pre>
        <Pre label="HTML">{`
<h1>Release notes</h1>
<p>This is <strong>bold</strong>, <em>italic</em> and <code>code</code>.</p>
<ul>
<li><a href="https://example.com">Docs</a></li>
<li>Item two</li>
</ul>
`}</Pre>
      </Section>

      <Section title="Ktorý variant Markdownu číta">
        <P>
          Prevod Markdownu na HTML používa parser{" "}
          <Ext href="https://marked.js.org/">marked</Ext> s jeho predvoleným nastavením, ktoré sa
          riadi <Ext href="https://spec.commonmark.org/">CommonMark</Ext> a rozšíreniami{" "}
          <Ext href="https://github.github.com/gfm/">GitHub Flavored Markdown</Ext>. V praxi to
          znamená:
        </P>
        <List>
          <Item>
            Tabuľky so zvislými čiarami sa zmenia na <C>{"<table>"}</C> s <C>{"<thead>"}</C> a{" "}
            <C>{"<tbody>"}</C>.
          </Item>
          <Item>
            <C>~~old~~ new</C> sa zmení na <C>{"<p><del>old</del> new</p>"}</C>.
          </Item>
          <Item>
            Ohradenie s jazykom, napríklad <C>```js</C>, pridá elementu <C>{"<code>"}</C>{" "}
            <C>class=&quot;language-js&quot;</C>, pripravené pre zvýrazňovač syntaxe.
          </Item>
          <Item>
            Jednoduché zalomenie riadka vnútri odseku sa v HTML zachová ako nový riadok a nezmení sa
            na <C>{"<br>"}</C>: <C>line one</C> a <C>line two</C> na dvoch riadkoch zostanú v
            jednom <C>{"<p>"}</C>. Ak chcete riadok zalomiť, ukončite ho dvoma medzerami alebo
            spätnou lomkou, prípadne nechajte prázdny riadok.
          </Item>
        </List>
      </Section>

      <Section title="HTML na Markdown">
        <P>
          Opačný smer používa{" "}
          <Ext href="https://github.com/mixmark-io/turndown">Turndown</Ext>, nastavený tak, aby
          písal nadpisy v štýle <C>#</C>, ohradené bloky kódu a <C>*</C> pre zvýraznenie. Zoznamy
          používajú <C>*</C> nasledovanú tromi medzerami, čo prijme každý renderer Markdownu.
        </P>
        <Pre label="HTML">{`
<h2>Install</h2><p>Run <code>npm i</code> then <a href="https://example.com">read the docs</a>.</p><ul><li>One</li><li>Two</li></ul><pre><code>npm test</code></pre>
`}</Pre>
        <Pre label="Markdown">{`
## Install

Run \`npm i\` then [read the docs](https://example.com).

*   One
*   Two

\`\`\`
npm test
\`\`\`
`}</Pre>
        <P>
          Znaky, ktoré by v Markdowne niečo znamenali, sa v obyčajnom texte escapujú:{" "}
          <C>{"<p>Use * and _ literally</p>"}</C> sa zmení na <C>Use \* and \_ literally</C>.
        </P>
      </Section>

      <Section title="Čo neprežije cestu tam a späť">
        <P>
          Markdown má menej možností ako HTML, takže pri prevode HTML na Markdown sa stratí
          všetko, čo nemá v Markdowne ekvivalent. Tieto prípady pochádzajú priamo z prevodníka:
        </P>
        <Table
          caption="HTML, ktoré sa pri prevode na Markdown zmení"
          head={["Vstup HTML", "Výstup Markdown", "Prečo"]}
          rows={[
            [
              <C key="i">{"<table>...<th>Name</th>...<td>a</td>..."}</C>,
              "Každá bunka v samostatnom odseku",
              "Tabuľky nie sú súčasťou pravidiel prevodu HTML na Markdown, ktoré sa tu používajú",
            ],
            [
              <C key="i">{"<p><del>old</del> <b>new</b> <i>it</i></p>"}</C>,
              <C key="o">{"old **new** *it*"}</C>,
              "Tučné písmo a kurzíva sa zachovajú, prečiarknutie sa zahodí",
            ],
            [
              <C key="i">{`<div><span style="color:red">red</span></div>`}</C>,
              <C key="o">red</C>,
              "Značky bez tvaru v Markdowne si ponechajú iba svoj text",
            ],
            [
              <C key="i">{"<style>p{color:red}</style><p>Hi</p><script>alert(1)</script>"}</C>,
              <C key="o">Hi</C>,
              "Bloky script a style sú kód, takže sa úplne vynechajú",
            ],
          ]}
        />
      </Section>

      <Section title="Surové HTML v Markdowne sa čistí">
        <P>
          Markdown povoľuje surové HTML a parser ho prepúšťa ďalej, ako to vyžaduje CommonMark.
          Keďže pole HTML je určené na vloženie do stránky, vygenerované HTML potom pred
          zobrazením prejde cez <Ext href="https://github.com/cure53/DOMPurify">DOMPurify</Ext>,
          ako uvádza poznámka pod poľom. Skripty, elementy <C>iframe</C>, atribúty obsluhy
          udalostí ako <C>onerror</C> a ciele odkazov <C>javascript:</C> sa odstránia; neškodné
          značky ako <C>{"<kbd>"}</C>, <C>{"<details>"}</C> a <C>{"<img>"}</C> zostanú.
        </P>
        <Pre label="Markdown">{`
Hi <img src="x" onerror="alert(1)"> [click](javascript:alert(1)) <kbd>Ctrl</kbd>
`}</Pre>
        <Pre label="HTML">{`
<p>Hi <img src="x"> <a>click</a> <kbd>Ctrl</kbd></p>
`}</Pre>
        <P>
          Pole Markdown, ktoré obsahuje iba <C>{"<script>alert(1)</script>"}</C>, dá prázdne pole
          HTML. Čistenie zároveň normalizuje značkovanie: hodnoty atribútov sú vždy v úvodzovkách
          a znaky ako <C>&quot;</C>, ktoré parser escapoval, sa tam, kde to HTML dovoľuje, zapíšu
          ako obyčajné znaky. To, čo sami napíšete alebo vložíte do poľa HTML, sa nečistí, pretože
          tento text sa iba prevádza na Markdown.
        </P>
      </Section>

      <Section title="Bežné použitie">
        <List>
          <Item>
            Prevod README alebo záznamu v changelogu na HTML pre web, newsletter alebo pole v CMS.
          </Item>
          <Item>
            Presun stránky z CMS alebo editora formátovaného textu do Markdownu pre repozitár s
            dokumentáciou.
          </Item>
          <Item>
            Kontrola, ako sa kúsok Markdownu spracuje, napríklad či sa rozpozná zoznam alebo
            ohradenie kódu.
          </Item>
        </List>
        <P>
          Ak chcete namiesto zdrojového HTML vidieť vykreslený výsledok, použite{" "}
          <ToolLink id="markdown-preview" locale="sk">
            náhľad Markdownu
          </ToolLink>
          . Na odsadenie vygenerovaného HTML ho vložte do{" "}
          <ToolLink id="html-formatter" locale="sk">
            HTML formátovača
          </ToolLink>{" "}
          a ak chcete HTML na stránke zobraziť ako doslovný text, escapujte ho pomocou{" "}
          <ToolLink id="html-encoder" locale="sk">
            HTML enkodéra
          </ToolLink>
          . Začínate README od nuly?{" "}
          <ToolLink id="readme-generator" locale="sk">
            Generátor README
          </ToolLink>{" "}
          vám Markdown poskladá.
        </P>
      </Section>

      <Section title="Súkromie">
        <P>
          Oba prevodníky sú JavaScriptové knižnice, ktoré bežia vo vašom prehliadači. Nástroj s
          vaším textom neposiela žiadnu sieťovú požiadavku a neukladá ho, takže koncepty, interná
          dokumentácia a nezverejnené príspevky zostávajú vo vašom zariadení.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako previesť Markdown na HTML?",
      answer:
        "Vložte Markdown do poľa Markdown. HTML sa počas písania zobrazí v poli HTML, podľa pravidiel CommonMark doplnených o tabuľky a prečiarknutie z GitHub Flavored Markdown.",
    },
    {
      question: "Môžem previesť HTML späť na Markdown?",
      answer:
        "Áno. Vložte HTML do poľa HTML a pole Markdown sa počas písania prepíše, s nadpismi #, ohradenými blokmi kódu a * pre zvýraznenie aj položky zoznamu.",
    },
    {
      question: "Prečo moja HTML tabuľka pri prevode na Markdown zmizla?",
      answer:
        "Pravidlá prevodu HTML na Markdown, ktoré sa tu používajú, tabuľky nepodporujú, takže text každej bunky vyjde ako samostatný odsek. Prečiarknutie a štylizačné značky ako span sa tiež zahodia a zostane iba ich text.",
    },
    {
      question: "Odstraňuje prevodník z Markdownu značky script?",
      answer:
        "Áno. HTML vygenerované z Markdownu sa čistí pomocou DOMPurify, takže značky script, iframe, atribúty obsluhy udalostí ako onerror a odkazy javascript: sa odstránia. Neškodné HTML ako kbd, details a img sa zachová.",
    },
    {
      question: "Nahráva sa môj text niekam?",
      answer:
        "Nie. Oba prevody bežia vo vašom prehliadači a nástroj váš vstup neposiela ani neukladá.",
    },
  ],
};
