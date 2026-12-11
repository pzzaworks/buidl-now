import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every encoded and decoded value below is asserted in
// src/tools/__tests__/url-encoder-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "URL kodér a dekodér (percentuálne kódovanie)",
  features: [
    "Percentuálne kódovanie textu na použitie v časti URL",
    "Dekódovanie percentuálne zakódovaného textu späť na čitateľné znaky",
    "Kódovanie UTF-8 pre písmená s diakritikou, znaky CJK a emoji",
    "Dve upraviteľné polia, kódovanie a dekódovanie oboma smermi",
    "Beží vo vašom prehliadači",
  ],
  body: (
    <>
      <Section title="Kódovanie a dekódovanie časti URL">
        <P>
          Napíšte text do poľa <strong>Dekódovaný text</strong> a stlačte{" "}
          <strong>Zakódovať</strong>; vyplní sa pole <strong>URL zakódovaný text</strong>.
          Zakódovanú hodnotu vložte do dolného poľa a stlačte <strong>Dekódovať</strong>, aby ste
          čitateľný text dostali do horného. Obe polia zostávajú upraviteľné;{" "}
          <strong>Obnoviť</strong> ich vymaže.
        </P>
        <Table
          caption="Príklady kódovania URL"
          head={["Dekódované", "Zakódované"]}
          rows={[
            [<C key="d">Hello World! How are you?</C>, <C key="e">Hello%20World!%20How%20are%20you%3F</C>],
            [<C key="d">a+b=c&amp;d/e?f#g</C>, <C key="e">a%2Bb%3Dc%26d%2Fe%3Ff%23g</C>],
            [<C key="d">café 😀</C>, <C key="e">caf%C3%A9%20%F0%9F%98%80</C>],
          ]}
        />
        <P>
          Nástroj používa funkcie JavaScriptu{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/encodeURIComponent">
            encodeURIComponent()
          </Ext>{" "}
          a{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/decodeURIComponent">
            decodeURIComponent()
          </Ext>
          . Je určený na jednu časť URL naraz: hodnotu parametra dotazu, segment cesty alebo
          fragment.
        </P>
      </Section>

      <Section title="Ako funguje percentuálne kódovanie">
        <P>
          URL smie obsahovať iba obmedzenú množinu znakov ASCII a niektoré z nich, napríklad{" "}
          <C>?</C>, <C>&amp;</C>, <C>=</C>, <C>/</C> a <C>#</C>, jej dávajú štruktúru.
          Percentuálne kódovanie, definované v{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3986#section-2.1">RFC 3986</Ext>, zapíše
          akýkoľvek iný bajt ako <C>%</C> nasledované dvoma hexadecimálnymi číslicami. Text sa
          najprv prevedie na bajty UTF-8, takže z <C>é</C> (2 bajty) sa stane <C>%C3%A9</C> a z
          emoji <C>😀</C> (4 bajty) <C>%F0%9F%98%80</C>.
        </P>
        <P>
          Bez zmeny zostanú: <C>A-Z</C>, <C>a-z</C>, <C>0-9</C> a{" "}
          <C>{"- _ . ! ~ * ' ( )"}</C>. Každý iný znak sa zakóduje vrátane všetkých štrukturálnych,
          o čo práve ide: hodnota ako <C>a+b=c&amp;d</C> prežije ako jeden parameter namiesto
          toho, aby sa rozdelila na niekoľko.
        </P>
        <P>
          RFC 3986 uvádza ako vždy bezpečné iba <C>- _ . ~</C>. Päť ďalších znakov{" "}
          <C>{"! * ' ( )"}</C> je povolených na väčšine miest, v niektorých schémach však majú
          vyhradený význam. Ak API podpisuje požiadavky s prísnym kódovaním podľa RFC 3986, ako
          to robí OAuth 1.0 a AWS Signature Version 4, zakódujte aj týchto päť.
        </P>
      </Section>

      <Section title="Medzery: %20 alebo +?">
        <P>
          Tento nástroj zapisuje medzeru ako <C>%20</C> a <C>+</C> dekóduje ako doslovné znamienko
          plus: <C>a+b%20c</C> sa dekóduje na <C>a+b c</C>. To je správne pre cesty a pre väčšinu
          API.
        </P>
        <P>
          Formuláre HTML a <C>URLSearchParams</C> používajú iný formát,{" "}
          <Ext href="https://url.spec.whatwg.org/#application/x-www-form-urlencoded">
            application/x-www-form-urlencoded
          </Ext>
          , v ktorom sa medzera zapisuje ako <C>+</C>. Ak chcete dekódovať query string
          skopírovaný z odoslaného formulára, najprv nahraďte každé <C>+</C> medzerou, alebo ho
          dekódujte v kóde:
        </P>
        <Pre label="JavaScript">{`
new URLSearchParams("q=hello+world&lang=en").get("q"); // "hello world"
encodeURIComponent("hello world");                     // "hello%20world"
`}</Pre>
      </Section>

      <Section title="Časté chyby">
        <List>
          <Item>
            <strong>Kódovanie celej URL.</strong> Keďže nástroj kóduje aj <C>:</C>, <C>/</C> a{" "}
            <C>?</C>, z <C>https://example.com/a b?q=1</C> sa stane{" "}
            <C>https%3A%2F%2Fexample.com%2Fa%20b%3Fq%3D1</C>, čo už nie je funkčný odkaz.
            Zakódujte iba hodnoty, ktoré vkladáte, a potom URL poskladajte.
          </Item>
          <Item>
            <strong>Poškodený vstup pri dekódovaní.</strong> Osamotené <C>%</C> ako v <C>100%</C>,
            useknutá sekvencia ako <C>%E0%A4%A</C> alebo bajt, ktorý nie je platným UTF-8, ako
            starý tvar Latin-1 <C>caf%E9</C>, sa nedajú dekódovať. Pole Dekódovaný text sa vtedy
            vyprázdni namiesto zobrazenia chyby.
          </Item>
          <Item>
            <strong>Dvojité kódovanie.</strong> Zakódovanie už zakódovanej hodnoty zmení{" "}
            <C>%20</C> na <C>%2520</C>. Ak v URL vidíte <C>%25</C>, dekódujte raz a skontrolujte,
            či nebola zakódovaná dvakrát.
          </Item>
        </List>
      </Section>

      <Section title="Súkromné v predvolenom nastavení">
        <P>
          Kódovanie a dekódovanie beží vo vašom prehliadači pomocou vstavaných funkcií
          JavaScriptu. Nástroj nič neposiela cez sieť a nič neukladá, na čom záleží, keď URL
          obsahuje tokeny, podpísané parametre alebo e-mailové adresy.
        </P>
      </Section>

      <Section title="Súvisiace nástroje">
        <List>
          <Item>
            <ToolLink id="html-encoder" locale="sk">
              Kodér HTML entít
            </ToolLink>{" "}
            pre text vkladaný do HTML namiesto URL.
          </Item>
          <Item>
            <ToolLink id="base64-text" locale="sk">
              Base64 kodér
            </ToolLink>{" "}
            pre text bezpečný pre binárne dáta.
          </Item>
          <Item>
            <ToolLink id="punycode" locale="sk">
              Prevodník Punycode
            </ToolLink>{" "}
            pre medzinárodné doménové mená, ktoré namiesto percentuálneho kódovania používajú
            vlastné kódovanie.
          </Item>
          <Item>
            <ToolLink id="slug-generator" locale="sk">
              Generátor slugov
            </ToolLink>{" "}
            pre čitateľné cesty URL, ktoré nepotrebujú vôbec žiadne kódovanie.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako zakódovať reťazec pre URL?",
      answer:
        "Napíšte ho do poľa Dekódovaný text a stlačte Zakódovať. Každý znak okrem písmen, číslic a - _ . ! ~ * ' ( ) sa nahradí znakom % a hexadecimálnou hodnotou jeho bajtov UTF-8, takže medzera sa zmení na %20.",
    },
    {
      question: "Prečo + pri dekódovaní zostane +?",
      answer:
        "Pri percentuálnom kódovaní je + doslovné znamienko plus. Iba kódovanie formulárov HTML používa + pre medzeru. Pred dekódovaním dát z formulára nahraďte + medzerou alebo v kóde použite URLSearchParams.",
    },
    {
      question: "Mám týmto nástrojom zakódovať celú URL?",
      answer:
        "Nie. Kóduje aj : / ? & = a #, čím rozbije štruktúru URL. Zakódujte každú hodnotu parametra alebo segment cesty samostatne a potom URL zostavte.",
    },
    {
      question: "Prečo je dekódovaný výsledok prázdny?",
      answer:
        "Vstup nie je platné percentuálne kódovanie: % bez dvoch nasledujúcich hexadecimálnych číslic, useknutá sekvencia alebo bajty, ktoré nie sú platným UTF-8. Opravte vstup a stlačte Dekódovať znova.",
    },
  ],
};
