import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every box-shadow and Tailwind value below is asserted in
// src/tools/__tests__/box-shadow-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Generátor CSS box-shadow s vrstvenými tieňmi",
  features: [
    "Až 5 vrstvených tieňov",
    "Horizontálny a vertikálny posun, rozmazanie, rozšírenie, farba a priehľadnosť pre každý tieň",
    "Vnútorné tiene (inset)",
    "Šesť predvolieb: Jemný, Stredný, Veľký, XL, Vnútorný a Obrys",
    "Živý náhľad na farbe pozadia podľa vášho výberu",
    "Kopírovanie ako CSS alebo ako ľubovoľná hodnota Tailwind",
  ],
  body: (
    <>
      <Section title="Navrhnite tieň">
        <P>
          Začnite od predvoľby alebo od predvoleného dvojvrstvového tieňa a potom upravte každý
          tieň v časti <strong>Tiene</strong>. Každý tieň má posuvníky pre posun{" "}
          <strong>Horizontálne</strong> a <strong>Vertikálne</strong> (-50 až 50px),{" "}
          <strong>Rozmazanie</strong> (0 až 100px) a <strong>Rozšírenie</strong> (-50 až 50px),
          výber <strong>Farba</strong> s textovým poľom, posuvník <strong>Priehľadnosť</strong> a
          začiarkavacie políčko <strong>Vnútorný</strong>. <strong>Pridať tieň</strong> pridá ďalšiu
          vrstvu, najviac päť, a <strong>Odstrániť</strong> jednu vymaže, kým zostáva viac než
          jedna.
        </P>
        <P>
          <strong>Náhľad</strong> zobrazuje biely zaoblený štvorec na farbe nastavenej v poli{" "}
          <strong>Pozadie náhľadu</strong>, takže si môžete overiť, ako tieň pôsobí na farbe vašej
          stránky. Pod ním pole <strong>CSS kód</strong> obsahuje deklaráciu a pole{" "}
          <strong>Ľubovoľná hodnota Tailwind</strong> ten istý tieň ako triedu Tailwind:
        </P>
        <Pre label="Predvolený tieň">{`
box-shadow: 0px 4px 6px -1px rgba(0, 0, 0, 0.1), 0px 2px 4px -2px rgba(0, 0, 0, 0.1);
shadow-[0px_4px_6px_-1px_rgba(0,_0,_0,_0.1),_0px_2px_4px_-2px_rgba(0,_0,_0,_0.1)]
`}</Pre>
      </Section>

      <Section title="Predvoľby">
        <P>
          Kliknutie na predvoľbu nahradí všetky aktuálne tiene. Predvoľby výšky (elevation)
          skladajú dve jemné čierne vrstvy, väčšiu rozmazanú a tesnejšiu, čo pôsobí prirodzenejšie
          než jediný tieň.
        </P>
        <Table
          caption="Predvoľby box-shadow a ich CSS"
          head={["Predvoľba", "Hodnota box-shadow"]}
          rows={[
            ["Jemný", <C key="v">0px 1px 3px 0px rgba(0, 0, 0, 0.1), 0px 1px 2px -1px rgba(0, 0, 0, 0.1)</C>],
            ["Stredný", <C key="v">0px 4px 6px -1px rgba(0, 0, 0, 0.1), 0px 2px 4px -2px rgba(0, 0, 0, 0.1)</C>],
            ["Veľký", <C key="v">0px 10px 15px -3px rgba(0, 0, 0, 0.1), 0px 4px 6px -4px rgba(0, 0, 0, 0.1)</C>],
            ["XL", <C key="v">0px 20px 25px -5px rgba(0, 0, 0, 0.1), 0px 8px 10px -6px rgba(0, 0, 0, 0.1)</C>],
            ["Vnútorný", <C key="v">inset 0px 2px 4px 0px rgba(0, 0, 0, 0.06)</C>],
            ["Obrys", <C key="v">0px 0px 0px 3px rgba(59, 130, 246, 0.5)</C>],
          ]}
        />
        <P>
          Obrys nemá posun ani rozmazanie, iba rozšírenie, takže kreslí plný prstenec, ktorý
          kopíruje zaoblené rohy prvku. Preto sa často používa ako indikátor fokusu. Na rozdiel od{" "}
          <C>border</C> tieň v rozložení nezaberá žiadne miesto, takže jeho pridanie nikdy
          neposunie susedné prvky.
        </P>
      </Section>

      <Section title="Ako fungujú hodnoty box-shadow">
        <P>
          Syntax definuje{" "}
          <Ext href="https://www.w3.org/TR/css-backgrounds-3/#box-shadow">
            CSS Backgrounds and Borders Module Level 3
          </Ext>
          . Každý tieň sa zapisuje ako <C>[inset] offset-x offset-y blur spread color</C> a
          viacero tieňov sa oddeľuje čiarkami.
        </P>
        <List>
          <Item>
            <strong>Posuny</strong> presúvajú tieň doprava a nadol; záporné hodnoty ho presúvajú
            doľava a nahor.
          </Item>
          <Item>
            <strong>Rozmazanie</strong> zjemňuje okraj. Nemôže byť záporné, a preto posuvník končí
            na 0.
          </Item>
          <Item>
            <strong>Rozšírenie</strong> zväčší tieň pred rozmazaním; záporné rozšírenie ho
            zmenší, čo zabráni tomu, aby jemný tieň presvital po stranách prvku.
          </Item>
          <Item>
            <strong>Vnútorný tieň</strong> sa kreslí vnútri okraja, akoby bol prvok zatlačený
            dovnútra.
          </Item>
          <Item>
            <strong>Poradie</strong> je dôležité: prvý tieň v zozname sa vykreslí navrchu. Tieň 1
            v nástroji je v CSS prvý.
          </Item>
        </List>
        <P>
          Farba a priehľadnosť sa spoja do jednej hodnoty <C>rgba()</C>, takže čierny tieň s 10 %
          priehľadnosťou sa stane <C>rgba(0, 0, 0, 0.1)</C>. Nový tieň z tlačidla Pridať tieň
          začína na <C>0px 4px 8px 0px rgba(0, 0, 0, 0.15)</C>.
        </P>
      </Section>

      <Section title="Formáty farieb">
        <P>
          Pole farby prijíma štyri tvary CSS HEX, s úvodným <C>#</C> alebo bez neho: <C>#rgb</C>,{" "}
          <C>#rgba</C>, <C>#rrggbb</C> a <C>#rrggbbaa</C>. Krátke kódy sa rozvinú, takže{" "}
          <C>#f00</C> pri predvoľbe Obrys dá <C>0px 0px 0px 3px rgba(255, 0, 0, 0.5)</C>, rovnako
          ako <C>#ff0000</C>. Alfa v kóde sa vynásobí posuvníkom Priehľadnosť:{" "}
          <C>#ff000080</C> (alfa približne 50 %) pri 50 % priehľadnosti dá{" "}
          <C>rgba(255, 0, 0, 0.251)</C>.
        </P>
        <P>
          Čokoľvek iné, napríklad názov farby ako <C>red</C> alebo hodnota <C>rgb()</C>, zobrazí
          pod poľom chybu a polia CSS kód a Tailwind nechá prázdne, kým farbu neopravíte, takže
          nikdy neskopírujete tieň v nesprávnej farbe. Iné formáty prevediete na HEX pomocou{" "}
          <ToolLink id="color-converter" locale="sk">
            prevodníka farieb
          </ToolLink>
          . Pole Pozadie náhľadu prijíma tie isté tvary.
        </P>
      </Section>

      <Section title="Použitie hodnoty pre Tailwind">
        <P>
          Názvy tried Tailwind nemôžu obsahovať medzery, preto nástroj každú medzeru nahradí
          podčiarkovníkom a Tailwind pri zostavovaní CSS premení podčiarkovníky späť na medzery. Ide
          o syntax{" "}
          <Ext href="https://tailwindcss.com/docs/adding-custom-styles#using-arbitrary-values">
            ľubovoľnej hodnoty (arbitrary value)
          </Ext>
          , takže trieda funguje bez pridania tieňa do vašej témy Tailwind. Triedu vložte tak, ako
          je: ak podčiarkovníky premeníte späť na medzery, rozpadne sa na niekoľko nefunkčných
          tried.
        </P>
      </Section>

      <Section title="Časté chyby">
        <List>
          <Item>
            <strong>Tiene, ktoré vyzerajú špinavo.</strong> Vysoká priehľadnosť s veľkým
            rozmazaním sa zmení na sivý opar. Dve vrstvy s nízkou priehľadnosťou, ako v
            predvoľbách, zvyčajne vyzerajú čistejšie než jeden silný tieň.
          </Item>
          <Item>
            <strong>Orezané tiene.</strong> Rodičovský prvok s <C>overflow: hidden</C> odreže časť
            tieňa, ktorá z neho vytŕča. Dajte rodičovi padding alebo presuňte tieň na rodiča.
          </Item>
          <Item>
            <strong>Tiene na texte.</strong> <C>box-shadow</C> sleduje rámec prvku, nie jeho
            glyfy. Text potrebuje <C>text-shadow</C>.
          </Item>
        </List>
      </Section>

      <Section title="Súvisiace nástroje">
        <P>
          Tiene sledujú <C>border-radius</C>, preto najprv vytvarujte rohy pomocou{" "}
          <ToolLink id="border-radius-generator" locale="sk">
            generátora border-radius
          </ToolLink>
          . Ku karte pridajte pozadie z{" "}
          <ToolLink id="gradient-generator" locale="sk">
            generátora prechodov
          </ToolLink>
          , zvoľte farbu značky pre farebný prstenec v{" "}
          <ToolLink id="color-palette-generator" locale="sk">
            generátore farebných paliet
          </ToolLink>{" "}
          a výsledný štýl upracte{" "}
          <ToolLink id="css-formatter" locale="sk">
            CSS formátovačom
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Súkromné v predvolenom nastavení">
        <P>
          Reťazec tieňa sa zostavuje a zobrazuje v náhľade vo vašom prehliadači. Nástroj
          neposiela žiadnu sieťovú požiadavku a nič neukladá; po obnovení stránky sa vráti
          predvolený tieň.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako pridať viac než jeden tieň?",
      answer:
        "Stlačte Pridať tieň a pridáte ďalšiu vrstvu, najviac päť. Nástroj ich zapíše ako jednu hodnotu box-shadow oddelenú čiarkami a prvý tieň v zozname sa vykreslí navrchu.",
    },
    {
      question: "Čo robí spread v box-shadow?",
      answer:
        "Spread (rozšírenie) zväčší tieň na každej strane ešte pred rozmazaním a záporný spread ho zmenší. Bez posunu a bez rozmazania samotný spread nakreslí plný prstenec, ako v predvoľbe Obrys.",
    },
    {
      question: "Ako použiť tieň v Tailwind CSS?",
      answer:
        "Skopírujte pole Ľubovoľná hodnota Tailwind, napríklad shadow-[0px_0px_0px_3px_rgba(59,_130,_246,_0.5)] pre predvoľbu Obrys. Podčiarkovníky zastupujú medzery a Tailwind ich pri generovaní CSS prevedie späť.",
    },
    {
      question: "Aké formáty farieb môžem pre tieň zadať?",
      answer:
        "Akýkoľvek tvar CSS HEX: #rgb, #rgba, #rrggbb alebo #rrggbbaa, s # alebo bez neho. Alfa v kóde sa vynásobí posuvníkom Priehľadnosť. Názvy farieb a hodnoty rgb() zobrazia chybu a polia CSS zostanú prázdne, kým nezadáte HEX kód.",
    },
  ],
};
