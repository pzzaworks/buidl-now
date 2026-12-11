import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// Every formatted and minified result below is asserted in
// src/tools/__tests__/js-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Formátovač a minifikátor JavaScriptu",
  features: [
    "Formátovanie JavaScriptu, TypeScriptu a JSX v predvolenom štýle Prettier",
    "Minifikácia JavaScriptu pomocou Terser: odstránené komentáre a biele znaky, skrátené lokálne názvy",
    "Správne spracovanie reťazcov, template literálov, komentárov a kódu bez bodkočiarok",
    "Syntaktické chyby hlásené s riadkom a stĺpcom",
    "Kopírovanie výsledku jedným kliknutím",
    "Beží vo vašom prehliadači",
  ],
  body: (
    <>
      <Section title="Formátujte alebo minifikujte JavaScript">
        <P>
          Zvoľte <strong>Formátovať</strong> alebo <strong>Minifikovať</strong>, vložte kód do
          poľa <strong>JavaScript / TypeScript vstup</strong> a stlačte{" "}
          <strong>Formátovať kód</strong> alebo <strong>Minifikovať kód</strong>. Výsledok sa
          zobrazí v poli <strong>Formátovaný kód</strong> alebo{" "}
          <strong>Minifikovaný kód</strong> s tlačidlom na kopírovanie. Prepnutie režimu výsledok
          vymaže a <strong>Obnoviť</strong> vyprázdni obe polia.
        </P>
        <Pre label="Vstup">{`
const greeting = 'Hello'; function sayHello() { console.log(greeting); }
`}</Pre>
        <Pre label="Formátovaný kód">{`
const greeting = "Hello";
function sayHello() {
  console.log(greeting);
}
`}</Pre>
        <Pre label="Minifikovaný kód">{`
const greeting="Hello";function sayHello(){console.log("Hello")}
`}</Pre>
      </Section>

      <Section title="Ako funguje formátovanie">
        <P>
          Formátovanie analyzuje kód pomocou <Ext href="https://prettier.io/">Prettier</Ext> a
          znova ho vypíše v predvolenom štýle Prettier: odsadenie 2 medzerami, dvojité úvodzovky,
          bodkočiarky na konci príkazov, koncové čiarky tam, kde sú povolené, a zalamovanie
          riadkov na 80 znakoch. Kód, ktorý sa zmestí na jeden riadok, na ňom zostane, a dlhšie
          reťazenia sa rozdelia:
        </P>
        <Pre label="Formátovaný kód">{`
const user = { name: "Ada", langs: ["en", "fr"] };
for (let i = 0; i < 3; i++) {
  log(i);
}
`}</Pre>
        <Pre label="Formátovaný kód">{`
const items = [1, 2, 3]
  .map((n) => n * 2)
  .filter((n) => n > 2)
  .reduce((sum, n) => sum + n, 0);
`}</Pre>
        <P>
          Keďže sa kód analyzuje, text vnútri reťazcov, template literálov a regulárnych výrazov
          sa nikdy nemení, okrem štýlu úvodzoviek, a komentáre zostanú tam, kde ste ich napísali.
          Kód, ktorý vynecháva bodkočiarky, sa číta tak, ako ho číta engine JavaScriptu, takže
          formátovaná verzia ich doplní na správne miesta:
        </P>
        <Pre label="Vstup">{`
const url = "https://example.com/a" // home page
const label = \`Go to \${url}\`
let n = a
++b
`}</Pre>
        <Pre label="Formátovaný kód">{`
const url = "https://example.com/a"; // home page
const label = \`Go to \${url}\`;
let n = a;
++b;
`}</Pre>
        <P>
          Formátuje sa aj TypeScript a JSX. Parser TypeScriptu číta aj obyčajný JavaScript a pri
          syntaxi, ktorú pozná iba Babel, napríklad typoch Flow alebo návrhoch ako pipeline
          operátor, prevezme prácu Babel.
        </P>
        <Pre label="Formátovaný kód">{`
type User = { id: number; name?: string };
export function getName(user: User): string {
  return user.name ?? "anonymous";
}
`}</Pre>
      </Section>

      <Section title="Ako funguje minifikácia">
        <P>
          Minifikácia spúšťa <Ext href="https://terser.org/">Terser</Ext> s jeho predvolenými
          nastaveniami. Odstráni komentáre a biele znaky, premenuje lokálne premenné a parametre
          na krátke názvy a prepíše jednoduchý kód na kratší ekvivalent, napríklad spojí
          deklarácie alebo vloží konštantu, ktorá sa použije iba raz. Názvy deklarované na
          najvyššej úrovni sa zachovajú, takže ich iné skripty stále môžu volať. Blokové
          komentáre, ktoré začínajú <C>{"/*!"}</C> alebo obsahujú <C>@license</C>,{" "}
          <C>@preserve</C> či <C>@copyright</C>, sa zachovajú.
        </P>
        <Pre label="Minifikovaný kód">{`
function add(t,d){return t+d}const total=add(1,2);
`}</Pre>
        <P>
          Reťazce a pravidlá pre bodkočiarky sa rešpektujú, takže príklad s URL a chýbajúcimi
          bodkočiarkami vyššie sa minifikuje na funkčný kód:
        </P>
        <Pre label="Minifikovaný kód">{`
const url="https://example.com/a",label=\`Go to \${url}\`;let n=a;++b;
`}</Pre>
        <P>
          Minifikácia prijíma iba JavaScript. Typy TypeScriptu sú v nej syntaktickou chybou,
          preto TypeScript formátujte alebo ho najprv skompilujte do JavaScriptu a potom
          minifikujte výsledok.
        </P>
      </Section>

      <Section title="Syntaktické chyby">
        <P>
          Keď sa kód nedá analyzovať, nezobrazí sa žiadny výsledok. Namiesto neho chyba uvedie
          problém a jeho riadok a stĺpec, napríklad <C>Expression expected. (1:11)</C> pri
          formátovaní alebo <C>Unexpected token: punc (;) (1:11)</C> pri minifikácii pre{" "}
          <C>const x = ;</C>.
        </P>
      </Section>

      <Section title="Súkromné v predvolenom nastavení">
        <P>
          Prettier aj Terser bežia vo vašom prehliadači. Kód sa neposiela na server, nespúšťa sa
          ani neukladá.
        </P>
      </Section>

      <Section title="Súvisiace nástroje">
        <List>
          <Item>
            <ToolLink id="json-formatter" locale="sk">
              JSON formátovač
            </ToolLink>{" "}
            pre JSON, ktorý analyzuje aj validuje.
          </Item>
          <Item>
            <ToolLink id="css-formatter" locale="sk">
              CSS formátovač
            </ToolLink>{" "}
            a{" "}
            <ToolLink id="html-formatter" locale="sk">
              HTML formátovač
            </ToolLink>{" "}
            pre zvyšok stránky.
          </Item>
          <Item>
            <ToolLink id="diff-viewer" locale="sk">
              Prehliadač rozdielov
            </ToolLink>{" "}
            na porovnanie výstupu s pôvodným kódom.
          </Item>
          <Item>
            <ToolLink id="regex-tester" locale="sk">
              Tester regulárnych výrazov
            </ToolLink>{" "}
            pre regulárne výrazy vo vašom kóde.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako naformátovať minifikovaný JavaScript?",
      answer:
        "Zvoľte Formátovať, vložte kód a stlačte Formátovať kód. Prettier kód analyzuje a vypíše ho s odsadením 2 medzerami, dvojitými úvodzovkami a bodkočiarkami, pričom riadky zalamuje na 80 znakoch. Syntaktické chyby sa hlásia s riadkom a stĺpcom.",
    },
    {
      question: "Ako minifikovať JavaScript?",
      answer:
        "Zvoľte Minifikovať, vložte kód a stlačte Minifikovať kód. Terser odstráni komentáre a biele znaky, skráti lokálne názvy a zhustí jednoduché výrazy. Reťazce a kód bez bodkočiarok sa spracujú správne.",
    },
    {
      question: "Podporuje formátovač TypeScript?",
      answer:
        "Formátovanie áno: používa parser TypeScriptu z Prettier, ktorý číta aj JavaScript a JSX. Minifikácia prijíma iba JavaScript, preto TypeScript pred minifikáciou skompilujte do JavaScriptu.",
    },
    {
      question: "Premenúva minifikácia premenné?",
      answer:
        "Áno, lokálne premenné a parametre dostanú krátke názvy. Názvy na najvyššej úrovni sa zachovajú, takže funkcie a premenné, ktoré používajú iné skripty, fungujú ďalej.",
    },
  ],
};
