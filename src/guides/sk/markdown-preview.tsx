import type { ToolGuide } from "@/guides/types";
import { C, Ext, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every input and output below is asserted in
// src/tools/__tests__/markdown-preview-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Náhľad Markdownu: vykreslený Markdown už počas písania",
  features: [
    "Živý náhľad, ktorý sa aktualizuje pri každom stlačení klávesu",
    "Syntax CommonMark plus tabuľky, prečiarknutie a zoznamy úloh",
    "Holé URL sa menia na odkazy",
    "Jednoduché zalomenia riadkov zostávajú zalomeniami riadkov",
    "Surové HTML je povolené a pred vykreslením sa sanitizuje",
    "Vygenerovaný HTML výstup s tlačidlom na kopírovanie",
    "Beží vo vašom prehliadači",
  ],
  body: (
    <>
      <Section title="Živý náhľad Markdownu">
        <P>
          Napíšte alebo vložte Markdown do poľa <strong>Vstup Markdown</strong>. Panel{" "}
          <strong>Živý náhľad</strong> ho vykresľuje počas písania bez stláčania tlačidla a pole{" "}
          <strong>Vygenerovaný HTML</strong> nižšie zobrazuje HTML za náhľadom, pripravené na
          skopírovanie do stránky, CMS alebo šablóny e-mailu. Pri prázdnom vstupe náhľad namiesto
          toho zobrazí krátku zástupnú správu.
        </P>
        <Pre label="Vstup Markdown">{`
# Release notes

Fixed **two** bugs and ~~one~~ typo.
See https://example.com
`}</Pre>
        <Pre label="Vygenerovaný HTML">{`
<h1>Release notes</h1>
<p>Fixed <strong>two</strong> bugs and <s>one</s> typo.<br>
See <a href="https://example.com">https://example.com</a></p>
`}</Pre>
        <P>
          Okrem základnej syntaxe sa stali tri veci: z jednoduchého zalomenia riadku sa stal{" "}
          <C>{"<br>"}</C>, z holej URL odkaz a z <C>~~one~~</C> prečiarknutý text.
        </P>
      </Section>

      <Section title="Ktorý Markdown je podporovaný">
        <P>
          Nástroj vykresľuje pomocou knižnice{" "}
          <Ext href="https://github.com/markdown-it/markdown-it">markdown-it</Ext>, ktorá sa riadi{" "}
          <Ext href="https://spec.commonmark.org/">špecifikáciou CommonMark</Ext> a pridáva
          tabuľky a prečiarknutie z{" "}
          <Ext href="https://github.github.com/gfm/">GitHub Flavored Markdown</Ext>. Nástroj k
          tomu pridáva zoznamy úloh GFM. Zapnuté sú štyri možnosti markdown-it:
        </P>
        <Table
          caption="Možnosti vykresľovania a ich účinok"
          head={["Možnosť", "Účinok", "Príklad"]}
          rows={[
            ["Zalomenia riadkov", "Jednoduchý nový riadok v odseku sa zmení na <br>", "Dva riadky zostanú dvoma riadkami"],
            ["Linkify", "Holé URL sa zmenia na odkazy", <C key="e">https://example.com</C>],
            [
              "Typographer",
              "Rovné úvodzovky sa zmenia na typografické, (c) na ©, ... na …",
              <C key="e">{'"quotes" (c) ...  →  “quotes” © …'}</C>,
            ],
            ["HTML", "Surové HTML značky vo vstupe sa po sanitizácii vykreslia", <C key="e">{"<kbd>Ctrl</kbd>"}</C>],
          ]}
        />
        <P>
          Vykreslia sa nadpisy, zvýraznenie, odkazy, obrázky, citácie, číslované aj odrážkové
          zoznamy, inline kód, ohradené bloky kódu, vodorovné čiary a tabuľky so zvislými čiarami.
          Ohradený blok s jazykom, napríklad <C>```js</C>, dostane na svojom elemente <C>code</C>{" "}
          <C>class=&quot;language-js&quot;</C>, takže ho zvýrazňovač na vašom webe dokáže
          rozpoznať; samotný náhľad kód nefarbí.
        </P>
      </Section>

      <Section title="Zoznamy úloh">
        <P>
          Položka zoznamu, ktorá začína <C>[ ]</C> alebo <C>[x]</C> (či <C>[X]</C>) a za ktorou
          nasleduje medzera, sa zmení na zaškrtávacie políčko ako na GitHube. Políčka sú
          neaktívne, takže ukazujú stav zapísaný v Markdowne a v náhľade sa nedajú zaškrtnúť.
          Položky bez značky v tom istom zozname si ponechajú odrážku.
        </P>
        <Pre label="Vstup Markdown">{`
## Release checklist

- [x] Fix task lists
- [ ] Update the guide
- Ship it
`}</Pre>
        <Pre label="Vygenerovaný HTML">{`
<h2>Release checklist</h2>
<ul class="contains-task-list">
<li class="task-list-item"><input type="checkbox" class="task-list-item-checkbox" disabled="" checked=""> Fix task lists</li>
<li class="task-list-item"><input type="checkbox" class="task-list-item-checkbox" disabled=""> Update the guide</li>
<li>Ship it</li>
</ul>
`}</Pre>
        <P>
          Názvy tried sú tie, ktoré používa GitHub, takže štýly napísané pre zoznamy úloh v štýle
          GitHubu fungujú aj na skopírovanom HTML. Značka musí byť v položke prvá a musí za ňou
          nasledovať medzera: <C>- [ ]x</C> zostane bežnou položkou zoznamu s textom <C>[ ]x</C>.
          Zoznamy úloh fungujú aj v číslovaných, vnorených a voľných zoznamoch.
        </P>
      </Section>

      <Section title="Rozdiely oproti GitHubu">
        <P>
          Náhľad je blízko GitHubu, ale nie je s ním totožný, na čom záleží, keď kontrolujete
          README pred pushnutím:
        </P>
        <Table
          caption="Kde sa náhľad líši od GitHubu"
          head={["Vstup", "Tento náhľad", "README na GitHube"]}
          rows={[
            [<C key="i">Text[^1]</C>, "Žiadna poznámka pod čiarou; [^1] s definíciou sa vykreslí ako odkaz", "Číslovaná poznámka pod čiarou"],
            ["Jednoduché zalomenie riadku", "Zalomenie riadku <br>", "Medzera; riadky sa spoja"],
            [<C key="i">{'"quotes"'}</C>, "Typografické úvodzovky", "Rovné úvodzovky"],
          ]}
        />
        <P>
          GitHub v issues a komentároch k pull requestom jednoduché zalomenia riadkov na{" "}
          <C>{"<br>"}</C> mení, takže tam sa náhľad zhoduje. V súboroch README ukončite riadok
          dvoma medzerami alebo spätnou lomkou, ak potrebujete tvrdé zalomenie, ktoré zobrazí aj
          GitHub.
        </P>
      </Section>

      <Section title="Surové HTML a bezpečnosť">
        <P>
          Markdown povoľuje surové HTML, takže vložené README môže obsahovať značky. Skôr než sa
          čokoľvek zobrazí, vykreslené HTML prejde cez{" "}
          <Ext href="https://github.com/cure53/DOMPurify">DOMPurify</Ext>, ktorý odstráni skripty a
          atribúty obsluhy udalostí. markdown-it navyše odmietne vytvoriť odkaz z URL{" "}
          <C>javascript:</C> a ponechá ich ako obyčajný text:
        </P>
        <Pre label="Vstup Markdown">{`
<img src=x onerror="alert(1)"><script>alert(1)</script>

[link](javascript:alert(1))
`}</Pre>
        <Pre label="Vygenerovaný HTML">{`
<p><img src="x"></p>
<p>[link](javascript:alert(1))</p>
`}</Pre>
        <P>
          Vygenerovaný HTML je práve táto sanitizovaná verzia. Ak ho vložíte na iný web, ten by mal
          aj tak sanitizovať obsah, ktorý sám nenapísal.
        </P>
      </Section>

      <Section title="Súkromie">
        <P>
          Vykresľovanie prebieha vo vašom prehliadači; Markdown sa nenahráva ani neukladá. Jedna
          výnimka vyplýva zo samotného obsahu: obrázok ako{" "}
          <C>![logo](https://example.com/logo.png)</C> váš prehliadač načíta z danej adresy, aby
          ho zobrazil v náhľade, rovnako ako akýkoľvek obrázok na webovej stránke.
        </P>
      </Section>

      <Section title="Súvisiace nástroje">
        <P>
          Ak chcete previesť Markdown na HTML bez živého náhľadu, použite{" "}
          <ToolLink id="markdown-html" locale="sk">
            Markdown na HTML
          </ToolLink>
          . README projektu začnite v{" "}
          <ToolLink id="readme-generator" locale="sk">
            generátore README
          </ToolLink>{" "}
          a zobrazte si ho tu. Vygenerovaný kód upravte{" "}
          <ToolLink id="html-formatter" locale="sk">
            HTML formátovačom
          </ToolLink>{" "}
          alebo z dát zostavte tabuľku v Markdowne pomocou{" "}
          <ToolLink id="ascii-table" locale="sk">
            generátora tabuliek ASCII
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako si zobraziť náhľad Markdownu online?",
      answer:
        "Napíšte alebo vložte Markdown do vstupu. Živý náhľad sa aktualizuje počas písania a pole Vygenerovaný HTML nižšie zobrazuje HTML, ktoré môžete skopírovať.",
    },
    {
      question: "Podporuje náhľad GitHub Flavored Markdown?",
      answer:
        "Väčšinou áno. Tabuľky, prečiarknutie, zaškrtávacie políčka zoznamov úloh a automatické odkazy sa vykreslia. Poznámky pod čiarou nie a jednoduché zalomenia riadkov sa stanú zalomeniami riadkov, čo GitHub robí v komentároch, ale nie v súboroch README.",
    },
    {
      question: "Môžem v Markdowne použiť HTML?",
      answer:
        "Áno. Surové HTML značky sa vykreslia, ale výstup sa najprv sanitizuje, takže skripty, atribúty obsluhy udalostí a odkazy javascript: sa odstránia alebo ponechajú ako text.",
    },
    {
      question: "Prečo moje úvodzovky v HTML vyzerajú inak?",
      answer:
        "Možnosť typographer je zapnutá, takže rovné úvodzovky sa menia na typografické a sekvencie ako (c) a ... sa menia na © a …. GitHub to nerobí.",
    },
    {
      question: "Posiela sa môj Markdown na server?",
      answer:
        "Nie. Vykresľuje sa vo vašom prehliadači a neukladá sa. Obrázky, na ktoré Markdown odkazuje, sa načítajú z ich URL, aby ich náhľad mohol zobraziť.",
    },
  ],
};
