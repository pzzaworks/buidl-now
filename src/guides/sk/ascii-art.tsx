import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { asciiArtExamples } from "@/guides/en/ascii-art";

// A code block trims its content, which would shift the first row of the art. Shown as a
// code comment instead, the way banners usually end up in source files.
const asComment = (art: string, marker: string) =>
  art
    .split("\n")
    .map((line) => `${marker} ${line}`.trimEnd())
    .filter((line) => line !== marker)
    .join("\n");

export const guide: ToolGuide = {
  heading: "Generátor ASCII art textu",
  features: [
    "Premena textu na bannery ASCII art počas písania",
    "10 písiem FIGlet: Standard, Banner, Doom, Big, Slant, Small, Script, Mini, Block a Lean",
    "Výstup ako obyčajný text na skopírovanie do kódu, README a terminálov",
    "Tmavý panel náhľadu",
    "Beží vo vašom prehliadači",
  ],
  body: (
    <>
      <Section title="Vytvorte ASCII art z textu">
        <P>
          Napíšte slovo alebo krátky riadok do poľa <strong>Textový vstup</strong> a vyberte
          písmo v časti <strong>Štýl písma</strong>. Obrázok sa počas písania zobrazuje v poli{" "}
          <strong>Výstup ASCII art</strong>, ktoré má tlačidlo na kopírovanie, a ešte raz v
          paneli <strong>Náhľad</strong> so svetlým textom na tmavom pozadí, približne tak, ako
          vyzerá v termináli. <strong>Obnoviť</strong> vymaže text a prepne späť na písmo
          Standard.
        </P>
        <P>
          Výstupom je obyčajný text z bežných znakov klávesnice, ako <C>_</C>, <C>|</C>,{" "}
          <C>/</C> a <C>#</C>, takže ho vložíte kamkoľvek, kde sa zobrazuje neproporcionálne
          písmo. Tu je <C>Hi</C> v písme Standard, vložené do komentára v JavaScripte:
        </P>
        <Pre label="Standard">{asComment(asciiArtExamples.standard, "//")}</Pre>
        <P>To isté slovo v písmach Small a Mini, ako komentáre v shelli:</P>
        <Pre label="Small">{asComment(asciiArtExamples.small, "#")}</Pre>
        <Pre label="Mini">{asComment(asciiArtExamples.mini, "#")}</Pre>
      </Section>

      <Section title="Písma">
        <P>
          Obrázok kreslí <Ext href="https://github.com/patorjk/figlet.js">figlet.js</Ext>, port
          programu <Ext href="http://www.figlet.org/">FIGlet</Ext> do JavaScriptu, ktorý vytvára
          textové bannery od roku 1991. Každé písmo je súbor písma FIGlet, ktorý definuje každý
          znak ako malý blok riadkov plus pravidlá, ako sa susedné písmená môžu prekrývať. Nástroj
          používa vlastné predvolené rozostupy každého písma.
        </P>
        <Table
          caption="Desať písiem a výška ich výstupu"
          head={["Písmo", "Vzhľad", "Riadky pre Hi"]}
          rows={[
            ["Standard", "Klasický vzhľad FIGlet, kreslený znakmi | a _", "6"],
            ["Small", "Kompaktná verzia písma Standard", "5"],
            ["Mini", "Dva riadky ťahov, najmenšie písmo v ponuke", "4"],
            ["Big", "Vyššia verzia písma Standard", "8"],
            ["Doom", "Vysoké písmená ako Big, so zošikmenými rohmi", "8"],
            ["Slant", "Kurzíva naklonená doprava, kreslená znakmi / a _", "6"],
            ["Banner", "Písmená kreslené znakmi #", "8"],
            ["Block", "Písmená kreslené ťahmi _|", "8"],
            ["Lean", "Šikmé písmená kreslené ťahmi _/", "8"],
            ["Script", "Tenké písmená v štýle rukopisu", "7"],
          ]}
        />
        <P>
          Počty riadkov zahŕňajú prázdne výplňové riadky, ktoré niektoré písma pridávajú nad
          písmená alebo pod ne. Každé písmo je širšie ako obyčajný text, takže pri dlhšom texte si
          pred vložením do terminálu, ktorý zalamuje na 80 stĺpcoch, overte šírku.
        </P>
      </Section>

      <Section title="Znaky, ktoré sa nevykreslia">
        <P>
          Písma FIGlet pokrývajú tlačiteľné znaky ASCII a niektoré pridávajú pár písmen s
          diakritikou. Znaky, ktoré písmo nedefinuje, sa bez chyby preskočia:
        </P>
        <List>
          <Item>
            Emoji zmiznú: v <C>Hello 😀 World</C> sa vykreslia iba dve slová a medzery okolo
            emoji.
          </Item>
          <Item>
            Symboly mimo ASCII, napríklad <C>€</C> v písme Standard, nedajú žiadny výstup, ak sú
            jediným vstupom.
          </Item>
          <Item>Nelatinkové písma, napríklad cyrilika, gréčtina alebo čínština, sa nevykreslia.</Item>
        </List>
        <P>
          Každý riadok obrázka tiež potrebuje na zarovnanie neproporcionálne písmo. V
          proporcionálnych písmach, aké má väčšina chatovacích aplikácií a textových editorov, sa
          písmená rozpadnú. Keď obrázok vkladáte do README, issue alebo chatu, obaľte ho blokom
          kódu (tri spätné apostrofy v Markdowne).
        </P>
      </Section>

      <Section title="Kde sa ASCII bannery používajú">
        <List>
          <Item>
            <strong>CLI nástroje a servery</strong> ho vypíšu pri štarte s názvom a verziou.
          </Item>
          <Item>
            <strong>Zdrojové súbory</strong> ich používajú ako nadpisy sekcií v dlhých
            konfiguračných súboroch alebo ako podpis na začiatku kontraktu či skriptu.
          </Item>
          <Item>
            <strong>README</strong> ich používajú ako textové logo, ktoré funguje bez obrázkov.
          </Item>
          <Item>
            <strong>Logy</strong> nimi označujú začiatok nasadenia alebo testovacieho behu, aby sa
            dal pri posúvaní ľahko nájsť.
          </Item>
        </List>
        <P>
          Vykresľovanie prebieha vo vašom prehliadači s písmami pribalenými do stránky; text sa
          nikam neposiela.
        </P>
      </Section>

      <Section title="Súvisiace nástroje">
        <List>
          <Item>
            <ToolLink id="ascii-table" locale="sk">
              Tabuľka ASCII
            </ToolLink>{" "}
            na vyhľadanie kódov znakov.
          </Item>
          <Item>
            <ToolLink id="readme-generator" locale="sk">
              Generátor README
            </ToolLink>{" "}
            na zostavenie zvyšku README okolo vášho bannera.
          </Item>
          <Item>
            <ToolLink id="morse-code" locale="sk">
              Prekladač morzeovky
            </ToolLink>{" "}
            a{" "}
            <ToolLink id="binary-text" locale="sk">
              prevodník binárneho textu
            </ToolLink>{" "}
            pre iné spôsoby zápisu textu.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako vytvoriť ASCII art z textu?",
      answer:
        "Napíšte text, vyberte jedno z 10 písiem a výsledok skopírujte z poľa Výstup ASCII art. Obrázok sa aktualizuje počas písania.",
    },
    {
      question: "Čo je FIGlet?",
      answer:
        "FIGlet je program z roku 1991, ktorý pomocou súborov písiem kreslí veľké písmená z obyčajných znakov. Tento nástroj používa figlet.js, port do JavaScriptu, s 10 pribalenými písmami FIGlet.",
    },
    {
      question: "Prečo sa niektoré znaky nezobrazia?",
      answer:
        "Písma FIGlet definujú iba tlačiteľné ASCII a niekoľko ďalších písmen. Emoji, väčšina symbolov mimo ASCII a nelatinkové písma sa bez chyby preskočia.",
    },
    {
      question: "Prečo môj ASCII art po vložení vyzerá rozbitý?",
      answer:
        "ASCII art potrebuje neproporcionálne písmo. Vložte ho do bloku kódu alebo terminálu; v proporcionálnych písmach stĺpce prestanú byť zarovnané.",
    },
  ],
};
