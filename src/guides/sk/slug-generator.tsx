import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Every slug below is asserted in src/tools/__tests__/slug-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Generátor slugov: z nadpisu URL slug",
  features: [
    "Slug vhodný pre URL sa generuje počas písania",
    "Oddeľovač pomlčka alebo podčiarknutie",
    "Voliteľný prevod na malé písmená",
    "Transliterácia latinských písmen s diakritikou (é na e, ő na o, İ na I, ß na ss, ł na l)",
    "Interpunkcia a symboly sa odstránia, opakované oddeľovače sa zlúčia",
    "Kopírovanie slugu jedným kliknutím",
  ],
  body: (
    <>
      <Section title="Vygenerujte slug">
        <P>
          Napíšte alebo vložte nadpis do poľa <strong>Vstupný text</strong>. Slug sa počas písania
          zobrazí v poli <strong>Vygenerovaný slug</strong> s tlačidlom na kopírovanie; nie je
          potrebné stláčať žiadne tlačidlo. Z <C>Hello World!</C> sa stane <C>hello-world</C>.
        </P>
        <P>Výsledok menia tri možnosti a slug sa aktualizuje hneď, ako niektorú zmeníte:</P>
        <List>
          <Item>
            <strong>Previesť na malé písmená</strong> (predvolene zapnuté). Vypnite ho, ak chcete
            zachovať pôvodné veľké písmená: <C>Hello-World</C>.
          </Item>
          <Item>
            <strong>Transliterovať špeciálne znaky</strong> (predvolene zapnuté). Ešte pred
            všetkým ostatným nahradí latinské písmená s diakritikou obyčajnými.
          </Item>
          <Item>
            <strong>Oddeľovač</strong>: <strong>Pomlčka (-)</strong> alebo{" "}
            <strong>Podčiarknutie (_)</strong>. S podčiarknutím sa z <C>Hello World!</C> stane{" "}
            <C>hello_world</C>.
          </Item>
        </List>
        <P>
          <strong>Obnoviť</strong> vymaže text a vaše možnosti ponechá tak, ako sú.
        </P>
      </Section>

      <Section title="Ako vzniká slug">
        <List ordered>
          <Item>
            Ak je táto možnosť zapnutá, písmená s diakritikou sa transliterujú: <C>é</C> na{" "}
            <C>e</C>, <C>ş</C> na <C>s</C>, <C>İ</C> na <C>I</C>, <C>ß</C> na <C>ss</C>,{" "}
            <C>æ</C> na <C>ae</C>, <C>ł</C> na <C>l</C>. Veľké písmená zostanú veľké.
          </Item>
          <Item>Ak je táto možnosť zapnutá, text sa prevedie na malé písmená.</Item>
          <Item>
            Každý znak, ktorý nie je písmeno ASCII, číslica, podčiarkovník, spojovník ani medzera,
            sa vymaže. Apostrofy zmiznú bez medzery, takže z <C>Don&apos;t</C> sa stane{" "}
            <C>dont</C>.
          </Item>
          <Item>
            Každý súvislý úsek medzier, spojovníkov a podčiarkovníkov sa zmení na jeden oddeľovač
            a oddeľovače na začiatku a na konci sa odstránia.
          </Item>
        </List>
        <Table
          caption="Ukážkové slugy s predvolenými možnosťami"
          head={["Vstup", "Slug"]}
          rows={[
            [<C key="i">Crème Brûlée &amp; Café</C>, <C key="o">creme-brulee-cafe</C>],
            [<C key="i">Top 10 Tips (2024 Edition)</C>, <C key="o">top-10-tips-2024-edition</C>],
            [<C key="i">Don&apos;t Stop Me Now</C>, <C key="o">dont-stop-me-now</C>],
            [<C key="i">C++ vs C#</C>, <C key="o">c-vs-c</C>],
            [<C key="i">--Already--slugged__text</C>, <C key="o">already-slugged-text</C>],
            [<C key="i">İstanbul&apos;da Şehir Gezisi</C>, <C key="o">istanbulda-sehir-gezisi</C>],
            [<C key="i">Ærø Øl</C>, <C key="o">aero-ol</C>],
          ]}
        />
      </Section>

      <Section title="Diakritika, iné písma a symboly">
        <P>
          Transliterácia najprv použije kanonický rozklad Unicode (
          <Ext href="https://unicode.org/reports/tr15/">NFD</Ext>), ktorý rozdelí písmeno ako{" "}
          <C>é</C>, <C>ő</C> alebo <C>İ</C> na základné písmeno a jeho diakritické znamienka, a
          potom znamienka zahodí. To pokryje každé latinské písmeno s diakritikou, ktoré Unicode
          dokáže rozložiť, v akomkoľvek jazyku: z <C>Szőlő és bor</C> sa stane{" "}
          <C>szolo-es-bor</C>. Písmená, ktoré rozklad nemajú, pochádzajú z malej tabuľky:{" "}
          <C>æ</C>, <C>œ</C>, <C>ß</C>, <C>ð</C>, <C>đ</C>, <C>þ</C>, <C>ø</C>, <C>ł</C>,{" "}
          <C>ı</C> a niekoľko zriedkavejších, takže z <C>Đorđe Łódź</C> sa stane{" "}
          <C>dorde-lodz</C>. Každé písmeno sa mapuje na jeden obyčajný tvar, takže nemecké
          prehlásky stratia bodky namiesto toho, aby získali <C>e</C>: z{" "}
          <C>Ärger über Straße</C> sa stane <C>arger-uber-strasse</C>, nie{" "}
          <C>aerger-ueber-strasse</C>.
        </P>
        <P>Niekoľko výsledkov, ktoré sa ľahko prehliadnu:</P>
        <List>
          <Item>
            <strong>Veľké písmená transliteráciu prežijú.</strong> S vypnutou možnosťou{" "}
            <strong>Previesť na malé písmená</strong> sa z <C>İstanbul&apos;da Şehir Gezisi</C>{" "}
            stane <C>Istanbulda-Sehir-Gezisi</C> a z <C>Ærø Øl Straße</C> sa stane{" "}
            <C>Aero-Ol-Strasse</C>.
          </Item>
          <Item>
            <strong>Nelatinské písma úplne zmiznú.</strong> Cyrilika, gréčtina, arabčina,
            čínština a ďalšie písma sa netransliterujú, takže z <C>Привет мир</C> nezostane nič a
            nezobrazí sa žiadny slug. Pre takéto stránky napíšte latinský nadpis, alebo ponechajte
            pôvodné písmo a nechajte prehliadač, aby ho zakódoval percentovým kódovaním.
          </Item>
          <Item>
            <strong>Symboly nenesú význam.</strong> <C>C++</C> aj <C>C#</C> sa zmenia na{" "}
            <C>c</C> a <C>&amp;</C> sa odstráni namiesto toho, aby sa vypísal slovom. Ak na
            rozdiele záleží, napíšte do nadpisu <C>and</C>, <C>plus</C> alebo <C>sharp</C>.
          </Item>
          <Item>
            <strong>Vypnutie transliterácie vymaže písmená s diakritikou.</strong>{" "}
            <C>Crème Brûlée &amp; Café</C> potom dá <C>crme-brle-caf</C>, preto túto možnosť
            nechajte zapnutú, pokiaľ váš vstup nie je čisté ASCII.
          </Item>
        </List>
      </Section>

      <Section title="Pomlčky alebo podčiarknutia?">
        <P>
          Pre URL používajte pomlčky.{" "}
          <Ext href="https://developers.google.com/search/docs/crawling-indexing/url-structure">
            Odporúčania Google pre štruktúru URL
          </Ext>{" "}
          na oddeľovanie slov uprednostňujú spojovníky pred podčiarkovníkmi a väčšina blogov, CMS
          a frameworkov generuje slugy s pomlčkami. Podčiarkovníky sa hodia pre identifikátory,
          ktoré nie sú URL, napríklad názvy súborov, databázové kľúče alebo názvy v štýle
          premenných prostredia.
        </P>
        <P>
          Oba oddeľovače patria medzi nerezervované znaky podľa{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3986#section-2.3">RFC 3986</Ext>, spolu s
          písmenami ASCII, číslicami, bodkou a vlnovkou. Keďže slug z tohto nástroja obsahuje iba
          tieto znaky, nikdy nepotrebuje percentové kódovanie a v adresnom riadku, v logoch aj v
          odkazoch vyzerá rovnako.
        </P>
        <P>
          Nástroj slugy neskracuje ani neodstraňuje slová ako <C>a</C> alebo <C>the</C>, takže z
          dlhého nadpisu vznikne dlhý slug. Ak chcete kompaktnú URL, skráťte nadpis alebo slug
          upravte ručne.
        </P>
      </Section>

      <Section title="Predvolene súkromné">
        <P>
          Slug sa počíta vo vašom prehliadači počas písania. Nič sa neodosiela na server ani
          neukladá.
        </P>
      </Section>

      <Section title="Súvisiace nástroje">
        <List>
          <Item>
            <ToolLink id="case-converter" locale="sk">
              Prevádzajte medzi camelCase, snake_case a kebab-case
            </ToolLink>{" "}
            pre identifikátory v kóde.
          </Item>
          <Item>
            <ToolLink id="url-encoder" locale="sk">
              Zakódujte text pre URL
            </ToolLink>
            , keď potrebujete zachovať znaky, ktoré by slug zahodil.
          </Item>
          <Item>
            <ToolLink id="punycode" locale="sk">
              Preveďte internacionalizovaný doménový názov
            </ToolLink>{" "}
            do tvaru <C>xn--</C>.
          </Item>
          <Item>
            <ToolLink id="whitespace-remover" locale="sk">
              Vyčistite biele znaky
            </ToolLink>{" "}
            v zdrojovom texte.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Čo je URL slug?",
      answer:
        "Slug je čitateľná časť URL, ktorá pomenúva stránku, napríklad hello-world v example.com/blog/hello-world. Zvyčajne obsahuje iba malé písmená, číslice a spojovníky.",
    },
    {
      question: "Majú slugy používať spojovníky alebo podčiarkovníky?",
      answer:
        "Spojovníky. Google odporúča na oddeľovanie slov v URL spojovníky pred podčiarkovníkmi. Tento nástroj predvolene používa pomlčku a ponúka možnosť podčiarknutia pre identifikátory, ktoré nie sú URL.",
    },
    {
      question: "Ako sa spracúvajú znaky s diakritikou?",
      answer:
        "So zapnutou možnosťou Transliterovať špeciálne znaky sa diakritika odstráni pomocou rozkladu Unicode, takže é sa zmení na e, ő na o a İ na I, a písmená bez rozkladu pochádzajú z malej tabuľky, napríklad ß sa zmení na ss a ł na l. Nelatinské písma sa odstránia.",
    },
    {
      question: "Prečo je môj slug prázdny?",
      answer:
        "Všetko, čo nie je písmeno ASCII, číslica, medzera, spojovník ani podčiarkovník, sa odstráni. Z nadpisu napísaného iba v cyrilike, čínštine alebo inom nelatinskom písme, prípadne iba zo symbolov, nezostane nič.",
    },
  ],
};
