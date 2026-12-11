import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every match list, copied text and error message below is asserted in
// src/tools/__tests__/regex-tester-guide.test.tsx (messages as produced by V8).

export const guide: ToolGuide = {
  heading: "Tester regulárnych výrazov: testujte regulárne výrazy JavaScriptu online",
  features: [
    "Testovanie vzoru na texte vlastným regex enginom JavaScriptu v prehliadači",
    "Príznaky g, i, m, s, u a ďalšie, ktoré JavaScript podporuje",
    "Každá zhoda s pozíciou a zachytávacími skupinami",
    "Chybové hlásenie enginu pri neplatných vzoroch alebo príznakoch",
    "Kopírovanie všetkých zhôd ako text",
    "Beží vo vašom prehliadači",
  ],
  body: (
    <>
      <Section title="Otestujte regulárny výraz">
        <P>
          Napíšte vzor do poľa <strong>Vzor regulárneho výrazu</strong> bez okolitých lomiek,
          nastavte <strong>Príznaky (flags)</strong> (na začiatku je tam <C>g</C>) a vložte svoj
          text do poľa <strong>Testovací reťazec</strong>. Výsledky sa obnovia hneď, ako sa
          zmení ktorékoľvek z troch polí, či už píšete, vkladáte alebo mažete.
        </P>
        <P>
          V časti <strong>Zhody</strong> dostanete počet a jeden záznam pre každú zhodu: zhodný
          text, jeho <strong>Pozícia:</strong> (index znaku v testovacom reťazci počítaný od nuly)
          a, ak má vzor zachytávacie skupiny, <strong>Skupiny:</strong> ako <C>$1</C>, <C>$2</C>{" "}
          a tak ďalej. Keď sa nič nezhoduje, uvidíte <strong>Nenašli sa žiadne zhody</strong>.
        </P>
        <Pre label="Vzor, príznaky a testovací reťazec">{`
(\\w+)@(\\w+)\\.com      flags: g
alice@example.com, bob@test.com
`}</Pre>
        <Pre label="Zhody (2)">{`
Match 1: "alice@example.com"
Position: 0
Groups: $1="alice", $2="example"
Match 2: "bob@test.com"
Position: 19
Groups: $1="bob", $2="test"
`}</Pre>
        <P>
          Tlačidlo na kopírovanie vedľa počtu vloží celý zoznam do schránky, jednu zhodu na
          riadok:
        </P>
        <Pre label="Skopírovaný text">{`
Match 1: "alice@example.com" (Position: 0) [Groups: $1="alice", $2="example"]
Match 2: "bob@test.com" (Position: 19) [Groups: $1="bob", $2="test"]
`}</Pre>
      </Section>

      <Section title="Príznaky">
        <P>
          Vzor sa kompiluje pomocou <C>RegExp</C> z JavaScriptu, takže syntax aj príznaky sú
          tie z{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions">
            regulárnych výrazov JavaScriptu
          </Ext>
          , definovaných v{" "}
          <Ext href="https://tc39.es/ecma262/#sec-regexp-regular-expression-objects">
            špecifikácii ECMAScript
          </Ext>
          . Vzor, ktorý funguje tu, funguje rovnako v Node.js aj v kóde v prehliadači.
        </P>
        <Table
          caption="Príznaky regexu a ich účinok, s výsledkami z tohto nástroja"
          head={["Príznak", "Účinok", "Príklad"]}
          rows={[
            [
              <C key="f">g</C>,
              "Nájde každú zhodu. Bez neho sa zobrazí iba prvá zhoda.",
              "Vzor pre e-mail vyššie dá s g 2 zhody a bez neho 1.",
            ],
            [
              <C key="f">i</C>,
              "Ignoruje veľkosť písmen.",
              <span key="e">
                <C>error</C> s <C>gi</C> zachytí Error, error aj ERROR.
              </span>,
            ],
            [
              <C key="f">m</C>,
              <span key="d">
                <C>^</C> a <C>$</C> sa zhodujú pri každom zalomení riadku, nielen na začiatku a na
                konci.
              </span>,
              <span key="e">
                <C>^\w+</C> na dvoch riadkoch: 1 zhoda s <C>g</C>, 2 s <C>gm</C>.
              </span>,
            ],
            [
              <C key="f">s</C>,
              <span key="d">
                <C>.</C> sa zhoduje aj so zalomeniami riadkov.
              </span>,
              <span key="e">
                <C>a.c</C> nájde <C>a</C>, nový riadok, <C>c</C> iba so <C>s</C>.
              </span>,
            ],
            [<C key="f">u</C>, "Režim Unicode: kódové body, escape sekvencie \\u{...} a escape sekvencie vlastností ako \\p{L}.", "-"],
          ]}
        />
        <P>
          Engine prijíma aj <C>y</C> (sticky), <C>d</C> (indexy zhôd) a <C>v</C> (novší režim
          množín Unicode) v prehliadačoch, ktoré ich podporujú. Písmená, ktoré nepozná, vyvolajú
          chybu.
        </P>
      </Section>

      <Section title="Chyby a prekvapenia">
        <Table
          caption="Neplatné vzory a príznaky a zobrazené hlásenie"
          head={["Vstup", "Hlásenie (Chromium, Node.js)"]}
          rows={[
            [<C key="i">(abc</C>, <C key="m">Invalid regular expression: /(abc/g: Unterminated group</C>],
            [<C key="i">flags gx</C>, <C key="m">{"Invalid flags supplied to RegExp constructor 'gx'"}</C>],
          ]}
        />
        <P>
          Hlásenie pochádza z prehliadača, takže Firefox a Safari ho formulujú inak. Niekoľko
          ďalších vecí, ktoré sa oplatí vedieť:
        </P>
        <List>
          <Item>
            <strong>Pomenované skupiny sú očíslované.</strong>{" "}
            <C>{"(?<year>\\d{4})-(?<month>\\d{2})"}</C> na <C>v2024-05 and 2025-11</C> vypíše{" "}
            <C>$1=&quot;2024&quot;, $2=&quot;05&quot;</C>; názvy sa nezobrazujú.
          </Item>
          <Item>
            <strong>Skupiny, ktoré sa nezúčastnili</strong>, sú označené <C>(nezachytené)</C>:{" "}
            <C>(a)(b)?</C> na <C>a ab</C> dá pri prvej zhode{" "}
            <C>$1=&quot;a&quot;, $2 (nezachytené)</C> a pri druhej{" "}
            <C>$1=&quot;a&quot;, $2=&quot;b&quot;</C>. Skupina, ktorá zachytila prázdny reťazec,
            sa zobrazí ako <C>&quot;&quot;</C>, takže oba prípady zostanú rozlíšené.
          </Item>
          <Item>
            <strong>Escapujte iba raz.</strong> Vzor píšte tak, ako by ste ho písali medzi
            lomkami: <C>\d+</C>, nie zdvojené <C>\\d+</C>, ktoré potrebujete vnútri reťazca v
            zdrojovom kóde.
          </Item>
          <Item>
            <strong>Prázdne zhody sa vypisujú.</strong> Vzory, ktoré môžu nezachytiť nič,
            napríklad <C>a*</C> alebo <C>^</C>, sa zhodujú aj s prázdnym reťazcom medzi znakmi.
            Nástroj sa po každej prázdnej zhode posunie o jeden znak ďalej, ako to robí{" "}
            <C>String.prototype.matchAll</C>, takže <C>a*</C> na <C>baac</C> dá 4 zhody:{" "}
            <C>&quot;&quot;</C> na 0, <C>&quot;aa&quot;</C> na 1, <C>&quot;&quot;</C> na 3 a{" "}
            <C>&quot;&quot;</C> na 4. S <C>u</C> alebo <C>v</C> sa posúva o celý kódový bod, takže
            emoji sa nikdy nerozdelí.
          </Item>
          <Item>
            <strong>Dlhé výsledky sú obmedzené.</strong> Počet zahŕňa každú zhodu, ale vypíše a
            skopíruje sa iba prvých 1 000, s poznámkou, ktorá na to upozorní.
          </Item>
        </List>
      </Section>

      <Section title="Vzory pre dáta Web3">
        <P>
          Rýchly spôsob, ako vytiahnuť hex hodnoty z logov, trace výpisov alebo stránok
          explorera, je trieda znakov s pevnou dĺžkou. <C>0x[0-9a-fA-F]{"{40}"}</C> nájde adresy
          EVM:
        </P>
        <Pre label="Testovací reťazec">{`
to 0x52908400098527886E0F7030069857D2E4169EE7 ok
`}</Pre>
        <Pre label="Zhody (1)">{`
Match 1: "0x52908400098527886E0F7030069857D2E4169EE7"
Position: 3
`}</Pre>
        <P>
          Pre hashe transakcií a storage sloty použite <C>{"0x[0-9a-fA-F]{64}"}</C> a pre
          selektory funkcií <C>{"0x[0-9a-fA-F]{8}"}</C>. Regex kontroluje iba tvar: na overenie
          kontrolného súčtu adresy použite{" "}
          <ToolLink id="address-checksum" locale="sk">
            nástroj na kontrolný súčet adresy
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Súvisiace nástroje a súkromie">
        <P>
          Potrebujete východiskový vzor pre e-maily, URL alebo dátumy?{" "}
          <ToolLink id="regex-generator" locale="sk">
            Generátor regexov
          </ToolLink>{" "}
          zostaví bežné vzory aj s vysvetlením. Ak chcete zachytené riadky upratať, zoraďte ich a
          odstráňte duplicity pomocou{" "}
          <ToolLink id="line-sorter" locale="sk">
            triediča riadkov
          </ToolLink>
          .
        </P>
        <P>
          Vzory aj testovacie reťazce vyhodnocuje engine JavaScriptu vo vašom prehliadači.
          Nástroj s nimi neodosiela žiadnu sieťovú požiadavku a nič neukladá, takže môžete
          testovať aj na skutočných riadkoch logov.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Akú variantu regexov tento tester používa?",
      answer:
        "JavaScript. Vzor sa kompiluje pomocou RegExp prehliadača, takže syntax, príznaky aj chybové hlásenia sú rovnaké ako v JavaScripte v prehliadači a v Node.js. Lookbehind, pomenované skupiny a escape sekvencie vlastností Unicode fungujú v aktuálnych prehliadačoch.",
    },
    {
      question: "Prečo môj regex nájde iba prvú zhodu?",
      answer:
        "Chýba príznak g. Bez g sa zobrazí iba prvá zhoda. Pole Príznaky (flags) začína s g, takže skontrolujte, či ste ho neodstránili.",
    },
    {
      question: "Ako hľadať zhody naprieč viacerými riadkami?",
      answer:
        "Pridajte m, aby sa ^ a $ zhodovali na začiatku a konci každého riadku, a pridajte s, aby sa bodka zhodovala aj so zalomeniami riadkov.",
    },
    {
      question: "Čo vo výsledkoch znamená Pozícia?",
      answer:
        "Je to index prvého znaku zhody v testovacom reťazci počítaný od nuly. Pozícia 0 je úplne prvý znak.",
    },
    {
      question: "Posielajú sa moje testovacie reťazce na server?",
      answer:
        "Nie. Hľadanie zhôd beží vo vašom prehliadači jeho vlastným regex enginom a nástroj neodosiela ani neukladá to, čo napíšete.",
    },
  ],
};
