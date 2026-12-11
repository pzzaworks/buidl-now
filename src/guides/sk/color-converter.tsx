import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion and message below is asserted in
// src/tools/__tests__/color-converter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Prevodník farieb: HEX, RGB, HSL a HSV",
  features: [
    "Prevod HEX, RGB, HSL alebo názvu farby CSS do všetkých štyroch formátov",
    "3-, 4-, 6- a 8-miestny HEX, rgba() a hsla() s priehľadnosťou",
    "Syntax CSS s čiarkami aj medzerami, desatinné hodnoty",
    "Výstup HSV pre dizajnérske nástroje",
    "Živý náhľad farby",
    "Kopírovanie každého formátu jedným kliknutím",
    "Beží vo vašom prehliadači",
  ],
  body: (
    <>
      <Section title="Preveďte farbu medzi formátmi">
        <P>
          Napíšte alebo vložte farbu do poľa <strong>Vstup farby</strong> a stlačte{" "}
          <strong>Konvertovať</strong>. Nástroj zobrazí <strong>Náhľad farby</strong> a tú istú
          farbu ako <strong>HEX</strong>, <strong>RGB</strong>, <strong>HSL</strong> a{" "}
          <strong>HSV</strong>, každú s vlastným tlačidlom na kopírovanie.{" "}
          <strong>Obnoviť</strong> vymaže pole aj výsledky.
        </P>
        <P>Vstup môže mať ktorúkoľvek z týchto foriem farieb CSS:</P>
        <List>
          <Item>
            <strong>HEX</strong> s 3, 4, 6 alebo 8 číslicami, s <C>#</C> aj bez neho, veľkými
            alebo malými písmenami. Krátke formy každú číslicu zopakujú, takže <C>#F53</C> je{" "}
            <C>#FF5533</C>, a štvrtá alebo posledné dve číslice sú alfa kanál.
          </Item>
          <Item>
            <strong>RGB</strong> ako <C>rgb()</C> alebo <C>rgba()</C>, s kanálmi od 0 do 255 alebo
            v percentách. Funguje syntax s čiarkami <C>rgb(255, 87, 51)</C> aj moderná syntax s
            medzerami <C>rgb(255 87 51 / 50%)</C>, na veľkosti písmen nezáleží a desatinné čísla
            ako <C>rgb(127.5, 0, 0)</C> sú povolené.
          </Item>
          <Item>
            <strong>HSL</strong> ako <C>hsl()</C> alebo <C>hsla()</C>, s odtieňom v stupňoch
            (alebo s jednotkou <C>deg</C>, <C>rad</C>, <C>grad</C> či <C>turn</C>) a sýtosťou a
            svetlosťou od 0 do 100. Znaky percent sú voliteľné a desatinné čísla sú povolené.
          </Item>
          <Item>
            <strong>Názvy farieb</strong>: 148 pomenovaných farieb CSS, napríklad <C>red</C>,{" "}
            <C>tomato</C> alebo <C>RebeccaPurple</C>, a k tomu <C>transparent</C>.
          </Item>
        </List>
        <Pre label="Vstup #FF5733">{`
HEX  #FF5733
RGB  rgb(255, 87, 51)
HSL  hsl(11, 100%, 60%)
HSV  hsv(11, 80%, 100%)
`}</Pre>
        <P>
          Funkcie <C>rgb()</C> a <C>hsl()</C> sa nájdu kdekoľvek v texte, takže môžete vložiť celú
          deklaráciu CSS: <C>color: rgb(1, 2, 3);</C> sa prevedie na <C>#010203</C>. Výstup HEX je
          vždy veľkými písmenami s úvodným <C>#</C> a <C>red</C> dá <C>#FF0000</C>.
        </P>
      </Section>

      <Section title="Vysvetlenie HEX, RGB, HSL a HSV">
        <P>
          Všetky štyri formáty opisujú tie isté farby sRGB, teda farebný priestor, ktorý web
          predvolene používa. Líšia sa v tom, ako farbu rozdelia na čísla:
        </P>
        <Table
          caption="Formáty farieb a význam ich čísel"
          head={["Formát", "Príklad", "Čísla", "Typické použitie"]}
          rows={[
            ["HEX", <C key="e">#627EEA</C>, "Červená, zelená, modrá, každá ako dve hex číslice (00 až FF)", "CSS, odovzdávanie dizajnu, brand manuály"],
            ["RGB", <C key="e">rgb(98, 126, 234)</C>, "Červená, zelená, modrá od 0 do 255", "CSS, canvas, knižnice na prácu s obrázkami"],
            ["HSL", <C key="e">hsl(228, 76%, 65%)</C>, "Uhol odtieňa, sýtosť, svetlosť", "Témy v CSS, svetlejšie alebo tmavšie varianty"],
            ["HSV", <C key="e">hsv(228, 58%, 92%)</C>, "Uhol odtieňa, sýtosť, hodnota (jas)", "Výbery farieb v dizajnérskych a kresliacich aplikáciách"],
          ]}
        />
        <P>
          HEX a RGB sú tie isté čísla v rôznych sústavách: hex <C>62</C> je 98, <C>7E</C> je 126 a{" "}
          <C>EA</C> je 234. HSL a HSV majú spoločný odtieň, uhol na farebnom kruhu, kde 0 je
          červená, 120 zelená a 240 modrá, ale zvyšné dve osi merajú inak. V HSL je 50 % svetlosti
          čistá farba a 100 % je biela. V HSV je 100 % hodnoty najjasnejšia verzia odtieňa a biela
          potrebuje 0 % sýtosti. Preto má <C>#627EEA</C> v HSL sýtosť 76 %, ale v HSV 58 %.
        </P>
        <P>
          CSS podporuje HEX, <C>rgb()</C> a <C>hsl()</C> priamo; HSV nie je funkcia CSS, preto ho
          používajte iba v nástrojoch, ktoré si ho pýtajú. Formáty definuje{" "}
          <Ext href="https://www.w3.org/TR/css-color-4/">CSS Color Module Level 4</Ext>.
        </P>
      </Section>

      <Section title="Zaokrúhľovanie a spätné prevody">
        <P>
          RGB, HSL a HSV sa zobrazujú ako celé čísla, tak ako sa zvyčajne píšu v CSS, takže{" "}
          <C>rgb(127.5, 0, 0)</C> dá <C>rgb(128, 0, 0)</C> a <C>#800000</C>. Zaokrúhlenie je malé,
          ale nie bezstratové. <C>#FF5733</C> sa zmení na <C>hsl(11, 100%, 60%)</C> a spätný
          prevod <C>hsl(11, 100%, 60%)</C> dá <C>#FF5833</C>, o jeden krok vedľa v zelenom kanáli.
          Keď potrebujete presnú farbu značky, ako zdroj pravdy si ponechajte hodnotu HEX alebo
          RGB a HSL berte ako odvodenú hodnotu.
        </P>
        <P>
          Keď zadáte HSL, pole HSL si zachová vaše čísla vrátane desatinných miest a HEX, RGB a HSV
          sa z nich vypočítajú: <C>hsl(9.5, 100%, 60%)</C> dá <C>#FF5333</C>. Odtieň je uhol, takže
          sa na farebnom kruhu pretočí dokola: <C>hsl(360, 100%, 50%)</C> sa zobrazí ako{" "}
          <C>hsl(0, 100%, 50%)</C> a dá <C>#FF0000</C> a <C>hsl(0.5turn 100% 50%)</C> je{" "}
          <C>hsl(180, 100%, 50%)</C>. Šedé farby nemajú odtieň, takže <C>#808080</C> hlási odtieň 0
          a sýtosť 0 %.
        </P>
      </Section>

      <Section title="Priehľadnosť">
        <P>
          Keď má farba alfa kanál menší ako 1, každý výstup CSS si ho zachová: HEX dostane dve
          číslice navyše, z RGB sa stane <C>rgba()</C> a z HSL <C>hsla()</C>. HSV alfa nemá, takže
          ukazuje nepriehľadnú farbu. Náhľad sa vykreslí s priehľadnosťou.
        </P>
        <Pre label="Vstup rgb(255 87 51 / 50%)">{`
HEX  #FF573380
RGB  rgba(255, 87, 51, 0.5)
HSL  hsla(11, 100%, 60%, 0.5)
HSV  hsv(11, 80%, 100%)
`}</Pre>
        <P>
          <C>#FF573380</C> a <C>rgba(255, 87, 51, 0.5)</C> dajú rovnaký výsledok. Alfa sa píše ako
          číslo od 0 do 1 alebo v percentách a <C>transparent</C> sa zmení na{" "}
          <C>rgba(0, 0, 0, 0)</C>.
        </P>
      </Section>

      <Section title="Vstupy, ktoré prevodník odmietne">
        <P>
          Vstup, ktorý nevie prečítať, zobrazí{" "}
          <strong>
            Neplatná farba. Použite HEX (#RGB, #RRGGBB, voliteľne s alfa kanálom), rgb(), rgba(),
            hsl(), hsla() alebo názov farby CSS.
          </strong>{" "}
          Prázdne pole zobrazí <strong>Zadajte hodnotu farby</strong>. Hodnoty mimo rozsahu sa
          nahlásia, nie orežú, takže preklep potichu nezmení farbu:
        </P>
        <Table
          caption="Odmietnuté vstupy farieb"
          head={["Vstup", "Prečo zlyhá"]}
          rows={[
            [<C key="i">rgb(300, 0, 0)</C>, "Kanál nad 255"],
            [<C key="i">rgba(255, 0, 0, 1.5)</C>, "Alfa nad 1"],
            [<C key="i">hsl(11, 120%, 60%)</C>, "Sýtosť nad 100 %"],
            [<C key="i">#12345</C>, "Päť hex číslic"],
            [<C key="i">rgb(1, 2)</C>, "Chýbajúci kanál"],
          ]}
        />
        <P>
          HSV si môžete prečítať z výsledkov, ale nedá sa zadať ako vstup, pretože to nie je
          farebná funkcia CSS.
        </P>
      </Section>

      <Section title="Predvolene súkromné">
        <P>
          Prevod je obyčajná aritmetika v JavaScripte vo vašom prehliadači. Nástroj s vaším vstupom
          neposiela žiadne sieťové požiadavky a neukladá ho.
        </P>
      </Section>

      <Section title="Súvisiace nástroje">
        <List>
          <Item>
            Vyberte farbu priamo zo snímky obrazovky alebo loga pomocou nástroja{" "}
            <ToolLink id="image-color-picker" locale="sk">
              Výber farieb z obrázka
            </ToolLink>
            .
          </Item>
          <Item>
            Zostavte sadu ladiacich farieb v{" "}
            <ToolLink id="color-palette-generator" locale="sk">
              generátore farebných paliet
            </ToolLink>{" "}
            alebo dve z nich prelínajte v{" "}
            <ToolLink id="gradient-generator" locale="sk">
              generátore CSS prechodov
            </ToolLink>
            .
          </Item>
          <Item>
            Jeden kanál, napríklad <C>EA</C>, preveďte medzi hex a desiatkovou sústavou v{" "}
            <ToolLink id="number-base" locale="sk">
              prevodníku číselných sústav
            </ToolLink>
            .
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako previesť HEX na RGB?",
      answer:
        "Vložte HEX kód, s # alebo bez neho, a stlačte Konvertovať. Každá dvojica hex číslic je jeden kanál od 0 do 255, takže #FF5733 sa zmení na rgb(255, 87, 51). Krátka forma #F53 sa číta ako #FF5533.",
    },
    {
      question: "Aký je rozdiel medzi HSL a HSV?",
      answer:
        "Oba používajú ten istý uhol odtieňa. HSL meria svetlosť, kde 50 % je čistá farba a 100 % je biela. HSV meria hodnotu, kde 100 % je najjasnejšia forma odtieňa. Tá istá farba preto má rôzne čísla sýtosti: #627EEA je hsl(228, 76%, 65%) a hsv(228, 58%, 92%).",
    },
    {
      question: "Prečo spätný prevod HSL na HEX dá mierne odlišnú farbu?",
      answer:
        "HSL sa zaokrúhľuje na celé čísla, takže sa stratí trochu presnosti. #FF5733 sa prevedie na hsl(11, 100%, 60%) a táto hodnota HSL sa spätne prevedie na #FF5833. Ako presnú hodnotu si ponechajte HEX alebo RGB.",
    },
    {
      question: "Podporuje prevodník farieb alfa kanál, 3-miestny HEX a názvy farieb?",
      answer:
        "Áno. Číta 3-, 4-, 6- a 8-miestny HEX, rgb(), rgba(), hsl() a hsla() v syntaxi s čiarkami alebo medzerami s desatinnými číslami a 148 názvov farieb CSS. Farba s alfa kanálom sa zobrazí ako 8-miestny HEX, rgba() a hsla(), takže z #FF573380 sa stane rgba(255, 87, 51, 0.5).",
    },
  ],
};
