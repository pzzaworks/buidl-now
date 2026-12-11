import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every color value below is asserted in
// src/tools/__tests__/color-palette-generator-guide.test.tsx, with Math.random
// fixed so the base color is #3B82F6.

export const guide: ToolGuide = {
  heading: "Generátor farebných paliet: náhodné, komplementárne, analógové a monochromatické",
  features: [
    "Náhodné palety s 2 až 10 farbami",
    "Komplementárne, analógové a monochromatické palety z náhodnej základnej farby",
    "Každá farba zobrazená ako HEX, RGB a HSL",
    "Kopírovanie jedného HEX kódu alebo všetkých naraz, jeden na riadok",
    "Beží vo vašom prehliadači",
  ],
  body: (
    <>
      <Section title="Vygenerujte farebnú paletu">
        <P>
          Zvoľte <strong>Typ palety</strong> a stlačte <strong>Vygenerovať paletu</strong>. Každá
          farba sa zobrazí ako vzorka so svojím HEX kódom (veľkými písmenami), hodnotou{" "}
          <C>rgb()</C> a hodnotou <C>hsl()</C>. Okrúhle tlačidlo vedľa HEX kódu skopíruje túto
          jednu farbu a <strong>Kopírovať všetky hex kódy</strong> skopíruje každý HEX kód palety,
          jeden na riadok, pripravené pre súbor dizajnových tokenov alebo zoznam vlastných
          vlastností CSS. Obe kopírovanie potvrdia: okrúhle tlačidlo zobrazí zaškrtnutie a
          Kopírovať všetky hex kódy na dve sekundy ukáže <strong>Skopírované!</strong>.
        </P>
        <P>
          Každé stlačenie začína od novej náhodnej farby, takže farbu, ktorá sa vám páči, nemôžete
          uzamknúť a ostatné prehodiť nanovo. Kódy, ktoré si chcete ponechať, skopírujte pred
          ďalším generovaním.
        </P>
        <Table
          caption="Typy paliet a koľko farieb každý vytvorí"
          head={["Typ palety", "Farby", "Ako vznikajú"]}
          rows={[
            ["Náhodná", "2 až 10", "Každá farba je nezávislá náhodná hodnota RGB"],
            ["Komplementárna", "2", "Náhodná základná farba a odtieň oproti nej (o 180 stupňov ďalej)"],
            ["Analógová", "3", "Náhodná základná farba a odtiene o 30 stupňov na oboch stranách"],
            ["Monochromatická", "5", "Základná farba a štyri ďalšie úrovne svetlosti jej odtieňa"],
          ]}
        />
        <P>
          <strong>Počet farieb (2-10)</strong> sa zobrazuje iba pri type Náhodná a prijíma celé
          číslo od 2 do 10. Čokoľvek iné, napríklad 0, 1, 25, 2.5 alebo prázdne pole, zobrazí pod
          poľom <strong>Zadajte celé číslo od 2 do 10.</strong> a vypne Vygenerovať paletu, kým to
          neopravíte, takže nikdy nedostanete iný počet, než ste žiadali.
        </P>
      </Section>

      <Section title="Ako funguje každý typ palety">
        <P>
          Schémy sú otočenia na farebnom kruhu HSL, kde odtieň je uhol od 0 do 360 stupňov a
          sýtosť a svetlosť sú percentá. HSL definuje{" "}
          <Ext href="https://www.w3.org/TR/css-color-4/#the-hsl-notation">CSS Color Module Level 4</Ext>
          . S tou istou základnou farbou, <C>#3B82F6</C> (<C>hsl(217, 91%, 60%)</C>), nástroj
          vytvorí:
        </P>
        <Pre label="Komplementárna">{`
#3B82F6  rgb(59, 130, 246)  hsl(217, 91%, 60%)
#F6AF3C  rgb(246, 175, 60)  hsl(37, 91%, 60%)
`}</Pre>
        <Pre label="Analógová">{`
#3B82F6  rgb(59, 130, 246)  hsl(217, 91%, 60%)
#523CF6  rgb(82, 60, 246)   hsl(247, 91%, 60%)
#3CE0F6  rgb(60, 224, 246)  hsl(187, 91%, 60%)
`}</Pre>
        <Pre label="Monochromatická">{`
#052861  hsl(217, 91%, 20%)
#0846AA  hsl(217, 91%, 35%)
#0B64F4  hsl(217, 91%, 50%)
#3B82F6  hsl(217, 91%, 60%)
#9EC1FA  hsl(217, 91%, 80%)
`}</Pre>
        <P>
          Komplementárna paleta zachová sýtosť a svetlosť a otočí odtieň o 180 stupňov, z 217 na
          37, takže svetlomodrá dostane rovnako svetlú oranžovú. Analógová paleta zachová sýtosť a
          svetlosť a posunie odtieň o +30 a -30 stupňov.
        </P>
        <P>
          Monochromatická paleta zachová odtieň a sýtosť a vychádza z pevných krokov svetlosti 20,
          35, 50, 65 a 80 percent. Základná farba vždy nahradí krok, ktorý je najbližšie k jej
          vlastnej svetlosti, takže sa objaví vo vlastnej palete a odtiene zostanú zoradené od
          tmavých po svetlé. Tu základná farba so 60 % nahradí krok 65 %.
        </P>
        <P>
          Vygenerované farby vychádzajú z hodnôt HSL základnej farby po zaokrúhlení na celé čísla.
          Spätný prevod na RGB preto môže skončiť o krok vedľa matematicky presného otočenia, čo
          vizuálne nevadí, ale vysvetľuje drobné rozdiely oproti iným nástrojom. Ak chcete
          ktorýkoľvek HEX kód skontrolovať v inom formáte, použite{" "}
          <ToolLink id="color-converter" locale="sk">
            prevodník farieb
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Časté úskalia">
        <List>
          <Item>
            <strong>Náhodná znamená náhodná.</strong> Režim Náhodná ťahá každý kanál z{" "}
            <C>Math.random()</C> bez akéhokoľvek pravidla harmónie, takže je to rýchly zdroj
            nápadov, nie hotová schéma. Keď farby musia navzájom ladiť, použite niektorý z
            ostatných režimov.
          </Item>
          <Item>
            <strong>Kontrast sa nekontroluje.</strong> Susedné farby v analógovej palete môžu byť
            pre text na pozadí príliš blízko. Dvojice textu a pozadia pred použitím porovnajte s{" "}
            <Ext href="https://www.w3.org/TR/WCAG22/#contrast-minimum">minimálnym kontrastom WCAG</Ext>{" "}
            (4,5:1 pre bežný text).
          </Item>
          <Item>
            <strong>Veľmi tmavé alebo sivé základné farby.</strong> Keď má základná farba nízku
            sýtosť, každá analógová a monochromatická farba je tiež blízko sivej, pretože sýtosť sa
            kopíruje bez zmeny.
          </Item>
          <Item>
            <strong>Počet platí iba pre typ Náhodná.</strong> Ostatné režimy vždy vrátia 2, 3 alebo
            5 farieb bez ohľadu na to, čo bolo v poli pred prepnutím.
          </Item>
        </List>
      </Section>

      <Section title="Použitie farieb">
        <P>
          Kopírovať všetky hex kódy dá obyčajné riadky ako <C>#3B82F6</C>, ktoré sa dajú priamo
          vložiť do zoznamu vlastných vlastností CSS alebo do súboru témy. Odtiaľ vytvoríte
          pozadie pomocou{" "}
          <ToolLink id="gradient-generator" locale="sk">
            generátora CSS prechodov
          </ToolLink>
          , farebný prstenec fokusu pomocou{" "}
          <ToolLink id="box-shadow-generator" locale="sk">
            generátora box-shadow
          </ToolLink>{" "}
          alebo ikonu webu vo farbách palety pomocou{" "}
          <ToolLink id="favicon-generator" locale="sk">
            generátora favicon
          </ToolLink>
          . Ak chcete začať od farieb, ktoré už máte na snímke obrazovky alebo v logu, odoberte ich
          pomocou{" "}
          <ToolLink id="image-color-picker" locale="sk">
            výberu farieb z obrázka
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Súkromné v predvolenom nastavení">
        <P>
          Palety generuje JavaScript vo vašom prehliadači. Nástroj neposiela žiadnu sieťovú
          požiadavku, nič neukladá a nemá odkazy na zdieľanie, takže nič o farbách, ktoré
          vygenerujete, neopustí vaše zariadenie.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako vygenerovať farebnú paletu?",
      answer:
        "V časti Typ palety zvoľte Náhodná, Komplementárna, Analógová alebo Monochromatická a stlačte Vygenerovať paletu. Každá farba sa zobrazí ako HEX, RGB a HSL a Kopírovať všetky hex kódy skopíruje celú paletu, jeden kód na riadok.",
    },
    {
      question: "Koľko farieb môže mať paleta?",
      answer:
        "Náhodné palety majú 2 až 10 farieb, nastavených v poli Počet farieb. Komplementárna vždy dá 2 farby, Analógová 3 a Monochromatická 5.",
    },
    {
      question: "Aký je rozdiel medzi analógovými a monochromatickými farbami?",
      answer:
        "Analógové farby majú susedné odtiene, tu o 30 stupňov na oboch stranách od základnej farby, s rovnakou sýtosťou a svetlosťou. Monochromatické farby zdieľajú jeden odtieň a sýtosť a líšia sa iba svetlosťou: základná farba plus štyri z krokov 20, 35, 50, 65 a 80 percent, pričom základná farba nahradí krok najbližší k jej vlastnej svetlosti.",
    },
    {
      question: "Ako sa počíta komplementárna farba?",
      answer:
        "Odtieň sa na farebnom kruhu HSL otočí o 180 stupňov, zatiaľ čo sýtosť a svetlosť zostanú rovnaké, takže #3B82F6, hsl(217, 91%, 60%), dostane #F6AF3C, hsl(37, 91%, 60%). Každá vzorka zobrazuje vlastné hodnoty HEX, RGB a HSL.",
    },
    {
      question: "Kontroluje generátor paliet farebný kontrast?",
      answer:
        "Nie. Kontrast medzi farbami nemeria, preto dvojice textu a pozadia pred použitím porovnajte s minimom WCAG 4,5:1 pre bežný text.",
    },
  ],
};
