import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The output lines, summaries and fallbacks below are asserted in
// src/tools/__tests__/license-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Generátor open source licencií",
  features: [
    "Osem licencií: MIT, Apache 2.0, GPL 3.0, BSD 3-Clause, BSD 2-Clause, ISC, Unlicense a MPL 2.0",
    "Prehľad povolení, podmienok a obmedzení každej licencie",
    "Úplné, doslovné texty licencií z gnu.org, mozilla.org, apache.org a zo šablón GitHubu",
    "Rok a držiteľ autorských práv doplnené tam, kde ich daná licencia očakáva",
    "Upozornenie pre jednotlivé súbory pri Apache 2.0, GPL 3.0 a MPL 2.0",
    "Kopírovanie textu LICENSE jedným kliknutím",
    "Beží vo vašom prehliadači",
  ],
  body: (
    <>
      <Section title="Vygenerujte súbor LICENSE">
        <P>
          V časti <strong>Vyberte licenciu</strong> zvoľte licenciu, skontrolujte{" "}
          <strong>Rok</strong> (predvolený je aktuálny rok), zadajte{" "}
          <strong>Autor / držiteľ autorských práv</strong> a stlačte{" "}
          <strong>Vygenerovať licenciu</strong>. Text sa zobrazí v poli{" "}
          <strong>Vygenerovaná LICENSE</strong> s tlačidlom na kopírovanie. Uložte ho ako{" "}
          <C>LICENSE</C> (alebo <C>LICENSE.md</C>, <C>LICENSE.txt</C>) do koreňa svojho
          repozitára, kde ho hľadá GitHub aj registre balíkov.
        </P>
        <Pre label="Licencia MIT, prvé riadky">{`
MIT License

Copyright (c) 2024 Example Labs
`}</Pre>
        <P>
          Každá licencia je úplný text presne tak, ako ho šíri jej vydavateľ, ukončený novým
          riadkom, takže ju GitHub aj skenery licencií rozpoznajú. Obe polia sa vložia presne
          tak, ako ste ich napísali, takže rozsah ako <C>2019-2024</C> dá{" "}
          <C>Copyright (c) 2019-2024 Example Labs</C>. Ak autora necháte prázdneho, v texte bude{" "}
          <C>[Author Name]</C>, a prázdny rok sa nahradí aktuálnym rokom. Zmena licencie alebo
          polí neaktualizuje text, ktorý ste už vygenerovali; stlačte znova Vygenerovať licenciu.{" "}
          <strong>Obnoviť</strong> vráti MIT, aktuálny rok a prázdneho autora.
        </P>
      </Section>

      <Section title="Porovnanie licencií">
        <P>
          Nad poliami nástroj zhrnie vybranú licenciu do troch zoznamov:{" "}
          <strong>Povolenia</strong>, <strong>Podmienky</strong> a <strong>Obmedzenia</strong>.
          Tie isté údaje vedľa seba:
        </P>
        <Table
          caption="Ponúkané licencie a ich hlavné podmienky"
          head={["Licencia", "SPDX ID", "Typ", "Podmienky", "Udelenie patentov"]}
          rows={[
            ["MIT License", <C key="s">MIT</C>, "Permisívna", "Zachovať licenciu a upozornenie o autorských právach", "Nie"],
            ["ISC License", <C key="s">ISC</C>, "Permisívna", "Zachovať licenciu a upozornenie o autorských právach", "Nie"],
            ["BSD 2-Clause", <C key="s">BSD-2-Clause</C>, "Permisívna", "Zachovať licenciu a upozornenie o autorských právach", "Nie"],
            ["BSD 3-Clause", <C key="s">BSD-3-Clause</C>, "Permisívna", "Ako 2-Clause a navyše žiadna propagácia s použitím vášho mena", "Nie"],
            ["Apache License 2.0", <C key="s">Apache-2.0</C>, "Permisívna", "Zachovať upozornenia, uviesť zmeny", "Áno"],
            ["Mozilla Public License 2.0", <C key="s">MPL-2.0</C>, "Slabý copyleft (po súboroch)", "Zdieľať zmenené súbory pod MPL", "Áno"],
            ["GNU GPL v3.0", <C key="s">GPL-3.0</C>, "Silný copyleft", "Zdieľať úplný zdrojový kód pod GPL, uviesť zmeny", "Áno"],
            ["The Unlicense", <C key="s">Unlicense</C>, "Venovanie do verejnej domény", "Žiadne", "Nie"],
          ]}
        />
        <P>
          Každá licencia v zozname sa zrieka záruky a zodpovednosti. Apache 2.0 a MPL 2.0 navyše
          uvádzajú ako obmedzenie použitie ochrannej známky: licencia pokrýva kód, nie názov ani
          logo vášho projektu. Presné podmienky nájdete v úplných textoch na{" "}
          <Ext href="https://spdx.org/licenses/">zozname licencií SPDX</Ext> alebo na webe{" "}
          <Ext href="https://opensource.org/licenses">Open Source Initiative</Ext> a{" "}
          <Ext href="https://choosealicense.com/">choosealicense.com</Ext> vysvetľuje výhody a
          nevýhody zrozumiteľným jazykom.
        </P>
      </Section>

      <Section title="Kam patrí rok a autor">
        <P>
          Texty pochádzajú od vydavateľov:{" "}
          <Ext href="https://www.gnu.org/licenses/gpl-3.0.txt">gnu.org/licenses/gpl-3.0.txt</Ext>,{" "}
          <Ext href="https://www.mozilla.org/en-US/MPL/2.0/">mozilla.org/MPL/2.0</Ext>,{" "}
          <Ext href="https://www.apache.org/licenses/LICENSE-2.0.txt">apache.org/licenses/LICENSE-2.0.txt</Ext>{" "}
          a pri krátkych licenciách zo šablón, ktoré GitHub používa na{" "}
          <Ext href="https://choosealicense.com/">choosealicense.com</Ext>. Vyplnia sa iba polia,
          ktoré tieto šablóny označujú; nič iné sa nemení.
        </P>
        <List>
          <Item>
            <strong>MIT, ISC, BSD 2-Clause a BSD 3-Clause</strong> majú blízko začiatku riadok s
            autorskými právami, do ktorého sa doplní rok a autor.
          </Item>
          <Item>
            <strong>Apache 2.0</strong> je úplný text vrátane prílohy „How to apply the Apache
            License to your work“. Príloha žiada nahradiť jej polia <C>[yyyy]</C> a{" "}
            <C>[name of copyright owner]</C>, takže do nich ide rok a autor, rovnako ako to robí
            GitHub.
          </Item>
          <Item>
            <strong>GPL 3.0 a MPL 2.0</strong> sa musia šíriť nezmenené, preto sa do nich rok a
            autor nezapisujú. Patria do upozornenia pod textom licencie.
          </Item>
          <Item>
            <strong>The Unlicense</strong> nemá vôbec žiadny riadok s autorskými právami.
          </Item>
        </List>
        <P>
          Pre Apache 2.0, GPL 3.0 a MPL 2.0 obsahuje druhé pole,{" "}
          <strong>Upozornenie na začiatok každého zdrojového súboru</strong>, upozornenie, ktoré
          vás samotná licencia žiada vložiť do komentára na začiatok každého zdrojového súboru.
          Je skopírované z vlastnej prílohy licencie (pri MPL z Exhibit A) s doplneným rokom a
          menom. Pri GPL 3.0 je prvým riadkom stále výzva licencie na jednoriadkový názov a popis
          vášho programu; nahraďte ju vlastným textom.
        </P>
        <Pre label="Upozornenie GPL 3.0, prvé riadky">{`
<one line to give the program's name and a brief idea of what it does.>
Copyright (C) 2024  Example Labs

This program is free software: you can redistribute it and/or modify
`}</Pre>
        <Pre label="Upozornenie MPL 2.0">{`
Copyright 2024 Example Labs

This Source Code Form is subject to the terms of the Mozilla Public
License, v. 2.0. If a copy of the MPL was not distributed with this
file, You can obtain one at https://mozilla.org/MPL/2.0/.
`}</Pre>
        <P>
          Exhibit A licencie MPL nemá vlastný riadok s autorskými právami, ale povoľuje „additional
          accurate notices of copyright ownership“ (ďalšie presné upozornenia o vlastníctve
          autorských práv), odkiaľ pochádza prvý riadok.
        </P>
      </Section>

      <Section title="Detaily, na ktorých ľudia často zakopnú">
        <List>
          <Item>
            <strong>Riadok s autorskými právami sa líši podľa licencie.</strong> MIT a ISC píšu{" "}
            <C>Copyright (c) 2024 Example Labs</C>; obe varianty BSD pridávajú čiarku,{" "}
            <C>Copyright (c) 2024, Example Labs</C>; Apache píše{" "}
            <C>Copyright 2024 Example Labs</C> a upozornenie GPL{" "}
            <C>Copyright (C) 2024  Example Labs</C> s dvoma medzerami. Ponechajte formu, ktorú
            licencia používa.
          </Item>
          <Item>
            <strong>The Unlicense ignoruje rok aj autora.</strong> Dáva dielo do verejnej domény,
            takže neexistuje riadok s autorskými právami, ktorý by sa dal vyplniť. Niektoré
            jurisdikcie venovanie do verejnej domény neuznávajú; ak na tom záleží, bežnými
            alternatívami sú MIT alebo{" "}
            <Ext href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</Ext>.
          </Item>
          <Item>
            <strong>Kto je držiteľ autorských práv?</strong> Uveďte osobu alebo organizáciu, ktorá
            kód vlastní. Práca vytvorená pre zamestnávateľa často patrí zamestnávateľovi.
          </Item>
          <Item>
            <strong>Neskoršia zmena licencie</strong> vyžaduje súhlas všetkých, ktorí majú ku
            kódu autorské práva, a s pribúdajúcimi prispievateľmi je to čoraz ťažšie. Vyberte si
            skôr, ako začnete prijímať príspevky zvonku.
          </Item>
        </List>
        <P>
          Táto stránka generuje text licencie; nie je to právne poradenstvo. Pri komerčnom kóde
          alebo kóde vo vlastníctve firmy sa poraďte s tým, kto u vás rieši právne otázky.
        </P>
      </Section>

      <Section title="Uveďte licenciu vo svojom projekte">
        <P>
          Okrem súboru LICENSE čítajú správcovia balíkov a skenery aj{" "}
          <Ext href="https://spdx.dev/learn/handling-license-info/">identifikátor SPDX</Ext>.
          Použite ID z tabuľky vyššie:
        </P>
        <Pre label="package.json">{`
{
  "license": "MIT"
}
`}</Pre>
        <Pre label="Hlavička zdrojového súboru (Solidity, JavaScript, Rust...)">{`
// SPDX-License-Identifier: MIT
`}</Pre>
        <P>
          Kompilátor Solidity upozorní, keď zdrojový súbor nemá komentár{" "}
          <C>SPDX-License-Identifier</C>, preto ho repozitáre smart kontraktov zvyčajne majú na
          prvom riadku každého súboru <C>.sol</C>. Licenciu uveďte aj v README;{" "}
          <ToolLink id="readme-generator" locale="sk">
            generátor README
          </ToolLink>{" "}
          pridá sekciu License a{" "}
          <ToolLink id="gitignore-generator" locale="sk">
            generátor .gitignore
          </ToolLink>{" "}
          pokryje ďalší súbor, ktorý potrebuje väčšina nových repozitárov.
        </P>
      </Section>

      <Section title="Beží vo vašom prehliadači">
        <P>
          Všetky texty licencií sú súčasťou stránky a vypĺňa ich JavaScript vo vašom prehliadači.
          Meno a rok, ktoré zadáte, sa neodosielajú na server ani sa neukladajú.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako pridať licenciu do projektu?",
      answer:
        "Vyberte licenciu, zadajte rok a držiteľa autorských práv, stlačte Vygenerovať licenciu a text uložte ako LICENSE do koreňa repozitára. Pri Apache 2.0, GPL 3.0 a MPL 2.0 skopírujte aj vygenerované upozornenie do komentára na začiatku každého zdrojového súboru.",
    },
    {
      question: "Aký je rozdiel medzi MIT a Apache 2.0?",
      answer:
        "Obe sú permisívne. MIT je krátka a žiada iba zachovanie upozornenia o autorských právach a licencii. Apache 2.0 pridáva výslovné udelenie patentov od prispievateľov, vyžaduje, aby upravené súbory uvádzali, že boli zmenené, a hovorí, že licencia neudeľuje práva k ochranným známkam.",
    },
    {
      question: "Ktorá licencia núti ostatných zdieľať svoje zmeny?",
      answer:
        "GPL 3.0 vyžaduje, aby každý, kto šíri softvér alebo odvodené dielo, zverejnil úplný zdrojový kód pod GPL 3.0. MPL 2.0 je slabšia: pod MPL musia zostať iba zmenené súbory, ktoré boli licencované pod MPL. MIT, BSD, ISC, Apache 2.0 a Unlicense zdieľanie zmien nevyžadujú.",
    },
    {
      question: "Prečo Unlicense neobsahuje moje meno?",
      answer:
        "Unlicense dáva dielo do verejnej domény, takže nemá riadok s autorskými právami. Nástroj pri nej polia rok a autor ignoruje.",
    },
  ],
};
