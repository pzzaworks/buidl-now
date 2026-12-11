import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The README output, headings and badge URL below are asserted in
// src/tools/__tests__/readme-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Generátor README pre súbory README.md",
  features: [
    "Tri štýly šablón: Minimálny, Štandardný a Podrobný",
    "Polia pre názov projektu, autora, popis a zoznam funkcií",
    "Vlastné príkazy na inštaláciu a použitie",
    "Výber licencie: MIT, Apache 2.0, GPL 3.0, BSD 3-Clause, ISC alebo Unlicense",
    "Obsah a odznak licencie v štýle Podrobný",
    "Kopírovanie Markdownu jedným kliknutím",
  ],
  body: (
    <>
      <Section title="Vygenerujte README.md">
        <P>
          Vyberte <strong>Štýl šablóny</strong>, vyplňte polia a stlačte{" "}
          <strong>Vygenerovať README</strong>. Markdown sa zobrazí v poli{" "}
          <strong>Vygenerované README.md</strong> s tlačidlom na kopírovanie; uložte ho ako{" "}
          <C>README.md</C> v koreni repozitára. <strong>Názov projektu *</strong> je jediné
          povinné pole. Ak je prázdne, stlačenie Vygenerovať README výstup vymaže namiesto toho,
          aby vytvorilo súbor.
        </P>
        <P>
          <strong>Príkaz na inštaláciu</strong> a <strong>Príkaz na použitie</strong> majú na
          začiatku hodnoty <C>npm install</C> a <C>npm start</C> a <strong>Licencia</strong> je na
          začiatku MIT. Do poľa <strong>Funkcie (jedna na riadok)</strong> píšte jednu funkciu na
          riadok: z každého riadka sa stane odrážka v Markdowne, medzery na okrajoch sa orežú a
          prázdne riadky sa preskočia. Takto vyzerá štýl Minimálny pre malý indexer:
        </P>
        <Pre label="Minimálny">{`
# Transfer Indexer

Indexes ERC-20 Transfer events into Postgres.

## Installation

\`\`\`bash
pnpm install
\`\`\`

## Usage

\`\`\`bash
pnpm dev
\`\`\`

## License

MIT
`}</Pre>
        <P>
          Výstup je snímka. Zmena štýlu ani úprava poľa ho nezmení, kým znova nestlačíte
          Vygenerovať README. <strong>Obnoviť</strong> vráti polia na predvolené hodnoty a vymaže
          výstup, ale zvolený štýl ponechá.
        </P>
      </Section>

      <Section title="Minimálny, Štandardný alebo Podrobný">
        <Table
          caption="Sekcie v jednotlivých štýloch šablóny"
          head={["Štýl", "Sekcie za nadpisom a popisom", "Používa autora a funkcie"]}
          rows={[
            ["Minimálny", "Installation, Usage, License", "Nie"],
            ["Štandardný", "Features, Installation, Usage, Contributing, License, Author", "Áno"],
            [
              "Podrobný",
              "License badge, Table of Contents, Features, Prerequisites, Installation, Usage, Configuration, API Reference, Contributing, Testing, License, Author",
              "Áno",
            ],
          ]}
        />
        <P>
          Minimálny sa hodí pre skripty a malé balíčky. Štandardný je rozumná predvoľba pre
          väčšinu open source projektov. Podrobný je úplná kostra: pridáva kroky na klonovanie a{" "}
          <C>cd</C> zostavené z názvu projektu (malými písmenami, medzery nahradené pomlčkami,
          takže z „Transfer Indexer“ sa stane <C>transfer-indexer</C>), obsah (Table of Contents)
          s odkazmi na jednotlivé nadpisy a očíslovaný postup pre prispievateľov.
        </P>
      </Section>

      <Section title="Zástupné texty na nahradenie">
        <P>
          Štýly Štandardný a Podrobný vypĺňajú medzery ukážkovým textom, aby bola štruktúra
          úplná. Pred zverejnením ich vo výstupe vyhľadajte:
        </P>
        <List>
          <Item>
            <C>- Feature 1</C>, <C>- Feature 2</C>, <C>- Feature 3</C>, keď je pole funkcií
            prázdne, a <C>Your Name</C>, keď je prázdne pole autora.
          </Item>
          <Item>
            V štýle Podrobný: <C>github.com/username/...</C> v URL na klonovanie, používateľské mená{" "}
            <C>@username</C> pre GitHub a Twitter, požiadavky <C>Node.js &gt;= 18.0.0</C> a{" "}
            <C>npm &gt;= 9.0.0</C>, ukážkové premenné v <C>.env</C> a ukážkový endpoint{" "}
            <C>GET /api/example</C>. Sekcie, ktoré sa vás netýkajú, odstráňte; knižnica bez HTTP
            API nepotrebuje API Reference.
          </Item>
          <Item>
            Sekcia Testing vždy uvádza <C>npm test</C>, bez ohľadu na to, aké sú vaše príkazy na
            inštaláciu a použitie.
          </Item>
        </List>
        <P>
          Hodnoty polí sa vkladajú tak, ako sú napísané, bez escapovania, takže Markdown vo vašom
          popise (odkazy, <C>**bold**</C>, inline kód) sa pri zobrazení README vykreslí. To je
          užitočné, ale zatúlaný <C>#</C> alebo <C>*</C> na začiatku riadka sa zmení na nadpis
          alebo odrážku.
        </P>
      </Section>

      <Section title="Odznak licencie v štýle Podrobný">
        <P>
          Podrobný začína{" "}
          <Ext href="https://shields.io/badges/static-badge">statickým odznakom Shields.io</Ext>{" "}
          zostaveným z názvu licencie:
        </P>
        <Pre label="Zvolená licencia Apache 2.0">{`
[![License](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)
`}</Pre>
        <P>
          Shields číta cestu ako <C>label-message-color</C> oddelené jednoduchými pomlčkami, takže
          pomlčku v názve licencie treba zapísať ako <C>--</C> (a podčiarkovník ako <C>__</C>).
          Generátor to urobí za vás: z <C>Apache-2.0</C> sa stane <C>Apache--2.0</C> a z{" "}
          <C>BSD-3-Clause</C> sa stane <C>BSD--3--Clause</C>, pričom odznak stále zobrazuje
          „license: Apache-2.0“. MIT, ISC a Unlicense pomlčku nemajú a použijú sa tak, ako sú.
        </P>
      </Section>

      <Section title="Čo robí README užitočným">
        <P>
          GitHub zobrazuje README na stránke repozitára a{" "}
          <Ext href="https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes">
            opisuje, čo by README malo pokrývať
          </Ext>
          : čo projekt robí, prečo je užitočný, ako začať, kde získať pomoc a kto ho udržiava.
          Vygenerované sekcie tomuto zoznamu zodpovedajú. Niekoľko vecí šablóny vedieť nemôžu a
          mali by ste ich doplniť: jednoriadkový príklad skutočného výstupu, podporované verzie
          alebo siete a stav projektu.
        </P>
        <P>
          Súbor je v{" "}
          <Ext href="https://github.github.com/gfm/">GitHub Flavored Markdown</Ext>, ktorý k{" "}
          <Ext href="https://spec.commonmark.org/">CommonMark</Ext> pridáva tabuľky a ohradené
          bloky kódu. Ak chcete pred pushnutím vidieť, ako sa vykreslí, vložte ho do{" "}
          <ToolLink id="markdown-preview" locale="sk">
            náhľadu Markdownu
          </ToolLink>{" "}
          alebo ho preveďte na HTML nástrojom{" "}
          <ToolLink id="markdown-html" locale="sk">
            Markdown na HTML
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Doplňte ho o LICENSE a .gitignore">
        <P>
          README licenciu iba pomenúva. Právny text patrí do samostatného súboru <C>LICENSE</C>,
          na ktorý už štýl Podrobný odkazuje: vytvorte ho pomocou{" "}
          <ToolLink id="license-generator" locale="sk">
            generátora licencií
          </ToolLink>
          . Pre nový repozitár pokryje{" "}
          <ToolLink id="gitignore-generator" locale="sk">
            generátor .gitignore
          </ToolLink>{" "}
          tretí súbor, ktorým začína väčšina projektov.
        </P>
        <P>
          Všetko generuje JavaScript vo vašom prehliadači. Údaje o projekte, ktoré napíšete, sa
          neposielajú na server ani neukladajú a zatvorením karty sa zahodia.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako vytvoriť súbor README.md?",
      answer:
        "Vyberte štýl šablóny, zadajte aspoň názov projektu, pridajte popis, funkcie a príkazy a stlačte Vygenerovať README. Skopírujte Markdown a uložte ho ako README.md v koreni repozitára.",
    },
    {
      question: "Ktorý štýl README si mám vybrať?",
      answer:
        "Minimálny obsahuje iba inštaláciu, použitie a licenciu. Štandardný pridáva sekcie s funkciami, pokynmi pre prispievateľov a autorom. Podrobný pridáva odznak, obsah, požiadavky, konfiguráciu, referenciu API a testovanie, so zástupným textom, ktorý treba nahradiť.",
    },
    {
      question: "Prečo URL odznaku obsahuje Apache--2.0?",
      answer:
        "Shields.io oddeľuje popis, správu a farbu odznaku jednoduchými pomlčkami, takže pomlčku v názve licencie treba zdvojiť. Generátor zapíše Apache-2.0 ako Apache--2.0, GPL-3.0 ako GPL--3.0 a BSD-3-Clause ako BSD--3--Clause a odznak zobrazí názov s jednoduchými pomlčkami.",
    },
    {
      question: "Vytvorí generátor README aj súbor LICENSE?",
      answer:
        "Nie. Licenciu iba spomenie v README. Na vytvorenie samotného súboru LICENSE použite generátor licencií.",
    },
  ],
};
