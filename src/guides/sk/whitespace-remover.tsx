import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { whitespaceExample } from "@/guides/en/whitespace-remover";

// Spaces and tabs are invisible in a code block, so the example shows them as · and →.
const visible = (text: string) => text.replace(/ /g, "·").replace(/\t/g, "→");

export const guide: ToolGuide = {
  heading: "Odstraňovač bielych znakov: orezanie, zlúčenie alebo odstránenie medzier",
  features: [
    "Orezanie úvodných a koncových bielych znakov na každom riadku",
    "Odstránenie všetkých bielych znakov vrátane tabulátorov a zalomení riadkov",
    "Normalizácia: zlúčenie súvislých bielych znakov a vypustenie prázdnych riadkov",
    "Zvláda tabulátory aj nezlomiteľné medzery",
    "Kopírovanie výsledku jedným kliknutím",
    "Beží vo vašom prehliadači",
  ],
  body: (
    <>
      <Section title="Tri spôsoby, ako upratať biele znaky">
        <P>
          Vložte text do poľa <strong>Vstupný text</strong> a stlačte jedno z troch tlačidiel.
          Každé vychádza z vášho pôvodného vstupu, takže ich môžete vyskúšať jedno po druhom a
          porovnať. Výsledok sa zobrazí v poli <strong>Výstup</strong> s tlačidlom na kopírovanie;{" "}
          <strong>Obnoviť</strong> všetko vymaže.
        </P>
        <Table
          caption="Čo robí ktoré tlačidlo"
          head={["Tlačidlo", "Čo mení", "Čo zachová"]}
          rows={[
            [
              <strong key="b">Orezať riadky</strong>,
              "Odstráni medzery a tabulátory na začiatku a na konci každého riadku",
              "Zalomenia riadkov, prázdne riadky a medzery vnútri riadku",
            ],
            [
              <strong key="b">Odstrániť všetko</strong>,
              "Vymaže každý biely znak: medzery, tabulátory aj zalomenia riadkov",
              "Iba viditeľné znaky, spojené dokopy",
            ],
            [
              <strong key="b">Normalizovať</strong>,
              "Oreže každý riadok, každý súvislý úsek bielych znakov zmení na jednu medzeru a odstráni prázdne riadky",
              "Jeden riadok za každý neprázdny riadok vstupu, s jednoduchými medzerami",
            ],
          ]}
        />
      </Section>

      <Section title="Príklad každého režimu">
        <P>
          Vstup nižšie obsahuje štyri medzery za sebou medzi slovami, koncové medzery, prázdny
          riadok a tabulátor na začiatku a v strede tretieho riadku. Aby boli neviditeľné znaky
          vidieť, <C>·</C> označuje medzeru a <C>→</C> tabulátor:
        </P>
        <Pre label="Vstup">{visible(whitespaceExample.input)}</Pre>
        <Pre label="Orezať riadky">{visible(whitespaceExample.trimLines)}</Pre>
        <Pre label="Odstrániť všetko">{visible(whitespaceExample.removeAll)}</Pre>
        <Pre label="Normalizovať">{visible(whitespaceExample.normalize)}</Pre>
        <P>
          Orezať riadky nechalo štyri medzery aj vnútorný tabulátor na pokoji a ponechalo prázdny
          riadok. Normalizovať nahradilo oboje jednou medzerou a prázdny riadok vypustilo.
          Odstrániť všetko spojilo všetko do jedného slova.
        </P>
      </Section>

      <Section title="Ktoré znaky sa považujú za biele znaky">
        <P>
          Nástroj používa definíciu samotného JavaScriptu: <C>trim()</C> pre konce riadkov a
          triedu regulárneho výrazu <C>\s</C> pre všetko ostatné. Obe pokrývajú medzeru,
          tabulátor, line feed, carriage return, form feed, vertikálny tabulátor, nezlomiteľnú
          medzeru (U+00A0) a ďalšie oddeľovače medzier z Unicode. Úplný zoznam nájdete v{" "}
          <Ext href="https://tc39.es/ecma262/#sec-white-space">
            tabuľke bielych znakov ECMAScript
          </Ext>{" "}
          a na{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Character_classes">
            stránke MDN o triedach znakov
          </Ext>
          .
        </P>
        <P>
          Nezlomiteľné medzery sú častým dôvodom, prečo sa text skopírovaný z webovej stránky
          alebo textového editora nezhoduje: vyzerajú ako bežné medzery, ale sú to iné znaky.
          Všetky tri režimy ich považujú za biele znaky, takže Normalizovať zmení dve z nich za
          sebou na jednu obyčajnú medzeru.
        </P>
        <P>
          Medzera nulovej šírky (U+200B) v JavaScripte <strong>nie je</strong> biely znak a žiadny
          režim ju neodstráni. Ak sa hodnota ani po vyčistení nezhoduje, pravdepodobnou príčinou
          je práve takýto neviditeľný znak;{" "}
          <ToolLink id="unicode-escape" locale="sk">
            nástroj na escapovanie Unicode
          </ToolLink>{" "}
          ho zviditeľní ako{" "}
          <C>​</C>.
        </P>
      </Section>

      <Section title="Kedy použiť ktorý režim">
        <List>
          <Item>
            <strong>Orezať riadky</strong> pre zoznamy a konfiguračné hodnoty skopírované so
            zatúlaným odsadením alebo koncovými medzerami, keď musí štruktúra riadkov zostať
            presne taká, aká je.
          </Item>
          <Item>
            <strong>Normalizovať</strong> pre súvislý text a skopírované odseky: dvojité medzery,
            tabulátory a prázdne riadky zmiznú, ale slová zostanú oddelené.
          </Item>
          <Item>
            <strong>Odstrániť všetko</strong> pre hodnoty, ktoré nikdy nemajú obsahovať biele
            znaky, napríklad hex reťazec, blok Base64 alebo adresu peňaženky rozdelenú na viac
            riadkov. Nepoužívajte ho na vety, pretože slová sa zlejú dokopy.
          </Item>
        </List>
        <P>
          Žiadny z režimov nezaobchádza s odsadením kódu inteligentne: Normalizovať a Orezať
          riadky odstránia úvodné odsadenie, čo pokazí Python alebo YAML. Na kód radšej použite
          formátovač.
        </P>
      </Section>

      <Section title="Súkromné v predvolenom nastavení">
        <P>
          Všetky tri operácie bežia vo vašom prehliadači. Nástroj s vaším textom neposiela žiadne
          sieťové požiadavky a neukladá ho.
        </P>
      </Section>

      <Section title="Súvisiace nástroje">
        <List>
          <Item>
            <ToolLink id="remove-duplicates" locale="sk">
              Odstráňte duplicitné riadky
            </ToolLink>{" "}
            po orezaní, aby sa riadky, ktoré sa líšili iba koncovou medzerou, zlúčili do jedného.
          </Item>
          <Item>
            <ToolLink id="text-analyzer" locale="sk">
              Spočítajte znaky a slová
            </ToolLink>{" "}
            pred vyčistením a po ňom.
          </Item>
          <Item>
            <ToolLink id="slug-generator" locale="sk">
              Premeňte nadpis na URL slug
            </ToolLink>
            , ktorý tiež nahrádza medzery.
          </Item>
          <Item>
            <ToolLink id="case-converter" locale="sk">
              Zmeňte veľkosť písmen
            </ToolLink>{" "}
            vyčisteného textu.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako odstrániť nadbytočné medzery medzi slovami?",
      answer:
        "Vložte text a stlačte Normalizovať. Každý súvislý úsek medzier alebo tabulátorov sa zmení na jednu medzeru, každý riadok sa oreže a prázdne riadky sa odstránia.",
    },
    {
      question: "Ako odstrániť všetky biele znaky vrátane zalomení riadkov?",
      answer:
        "Stlačte Odstrániť všetko. Vymaže každý biely znak vrátane medzier, tabulátorov, zalomení riadkov a nezlomiteľných medzier a zvyšok spojí do jedného riadku.",
    },
    {
      question: "Odstráni Orezať riadky aj prázdne riadky?",
      answer:
        "Nie. Orezať riadky odstráni iba biele znaky na začiatku a na konci každého riadku a prázdne riadky ponechá. Prázdne riadky odstráni Normalizovať.",
    },
    {
      question: "Prečo môj text aj po vyčistení obsahuje neviditeľný znak?",
      answer:
        "Pravdepodobne ide o medzeru nulovej šírky (U+200B) alebo podobný formátovací znak. JavaScript ich nepovažuje za biele znaky, takže ich žiadny z režimov neodstráni.",
    },
  ],
};
