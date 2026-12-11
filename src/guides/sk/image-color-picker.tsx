import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The pixel-to-color conversion and the dominant color ranking described below are
// asserted in src/tools/__tests__/image-color-picker-guide.test.tsx, with a stubbed
// canvas because jsdom cannot decode images.

export const guide: ToolGuide = {
  heading: "Výber farieb z obrázka: získajte HEX a RGB z obrázka",
  features: [
    "Kliknite na ľubovoľný bod obrázka a prečítajte jeho farbu",
    "Vybraná farba ako HEX, RGB a HSL",
    "Extrakcia až 5 dominantných farieb, s podobnými odtieňmi zoskupenými a bez priehľadnosti",
    "Kopírovanie každej hodnoty jedným kliknutím",
    "Obrázky do 5MB, čítané vo vašom prehliadači a nikdy nenahrávané",
  ],
  body: (
    <>
      <Section title="Vyberte farbu z obrázka">
        <List ordered>
          <Item>
            V časti <strong>Vybrať obrázok</strong> zvoľte snímku obrazovky, logo, fotografiu
            alebo maketu zo svojho zariadenia. Funguje akýkoľvek typ obrázka, ktorý váš
            prehliadač dokáže zobraziť, do 5MB.
          </Item>
          <Item>
            Obrázok sa zobrazí pod textom{" "}
            <strong>Kliknutím na obrázok vyberiete farbu</strong> s kurzorom v tvare nitkového
            kríža. Kliknite na miesto, ktoré chcete.
          </Item>
          <Item>
            <strong>Vybraná farba</strong> zobrazí vzorku a farbu ako <strong>HEX</strong>,{" "}
            <strong>RGB</strong> a <strong>HSL</strong>, každú s tlačidlom na kopírovanie. Ďalším
            kliknutím kamkoľvek ju nahradíte.
          </Item>
        </List>
        <P>Pixel s červenou 98, zelenou 126 a modrou 234 sa prečíta ako:</P>
        <Pre label="Vybraná farba">{`
HEX  #627EEA
RGB  rgb(98, 126, 234)
HSL  hsl(228, 76%, 65%)
`}</Pre>
        <P>
          Pri súbore, ktorý nie je obrázkom, sa zobrazí{" "}
          <strong>Vyberte platný obrázkový súbor</strong> a pri súbore nad limitom{" "}
          <strong>Veľkosť obrázka musí byť menšia ako 5MB</strong>. <strong>Obnoviť</strong>{" "}
          odstráni obrázok aj všetky výsledky.
        </P>
      </Section>

      <Section title="Ako výber číta pixel">
        <P>
          Obrázok sa v plnom rozlíšení nakreslí na skryté plátno (canvas) a nástroj prečíta jeden
          pixel pomocou API plátna{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/getImageData">
            getImageData
          </Ext>
          . Pozícia vášho kliknutia sa prepočíta zo zobrazenej veľkosti na skutočnú veľkosť
          obrázka, takže aj veľký obrázok zobrazený na obrazovke zmenšene vráti pixel pod vaším
          kurzorom.
        </P>
        <P>
          Číta presne jeden pixel, bez priemerovania. To je presné pre plné farby v logách,
          snímkach používateľského rozhrania a ikonách, ale vo fotografiách a súboroch JPEG sa
          susedné pixely často líšia o niekoľko stupňov kvôli šumu a kompresii. Kliknite na
          niekoľko bodov v danej oblasti a porovnajte ich, alebo pre širší pohľad použite
          dominantné farby nižšie.
        </P>
      </Section>

      <Section title="Extrahujte dominantné farby">
        <P>
          Stlačte <strong>Extrahovať dominantné farby</strong> a v časti{" "}
          <strong>Dominantné farby</strong> sa vypíše až päť najčastejších farieb celého obrázka,
          od najčastejšej. Každá položka zobrazí vzorku, hodnoty HEX a RGB a tlačidlo na
          kopírovanie, ktoré skopíruje kód HEX.
        </P>
        <P>Keď viete, ako sa zoznam zostavuje, ľahšie ho prečítate:</P>
        <Table
          caption="Ako sa počítajú dominantné farby"
          head={["Krok", "Čo to znamená pre výsledok"]}
          rows={[
            [
              "V obrázkoch do 250 000 pixelov sa číta každý pixel",
              "Väčšie obrázky sa čítajú v pravidelnej mriežke, napríklad pri 1000×1000 každý 2. pixel v oboch smeroch, aby výsledok zostal rýchly",
            ],
            [
              "Prevažne priehľadné pixely sa preskakujú",
              <span key="t">
                Pixely s alfou pod 128 (z 255) sa nezapočítavajú, takže priehľadné pozadie loga sa
                nezobrazí ako čierna. Pri obrázku bez viditeľných pixelov sa zobrazí{" "}
                <strong>
                  Obrázok nemá žiadne viditeľné pixely: je úplne alebo takmer úplne priehľadný.
                </strong>
              </span>,
            ],
            [
              "Podobné odtiene sa zoskupujú",
              <span key="e">
                Farby vo vzdialenosti do 24 v RGB sa počítajú ako jedna farba, zobrazená ako ich
                priemer. Šum, anti-aliasing a artefakty JPEG preto jednu farbu nerozdelia na
                takmer duplicitné položky
              </span>,
            ],
          ]}
        />
        <P>
          Napríklad logo 10×10 s 50 priehľadnými pixelmi, 30 pixelmi <C>#627EEA</C>, 10 pixelmi
          odtieňa z anti-aliasingu <C>#637EEA</C>, 6 pixelmi <C>#FF5733</C> a 4 bielymi vypíše{" "}
          <C>#627EEA</C>, <C>#FF5733</C> a <C>#FFFFFF</C>, v tomto poradí. Dva modré odtiene sa
          zlúčia do jednej položky a priehľadná oblasť sa vynechá.
        </P>
        <P>
          Keďže zoskupené farby sú priemery, položka sa môže od ktoréhokoľvek jednotlivého pixelu
          líšiť o stupeň či dva. Pri presných farbách značky použite zoznam dominantných farieb
          na nájdenie hlavných kandidátov a potom kliknite na danú oblasť, aby ste prečítali
          presnú hodnotu. Ak prehliadač nedokáže prečítať pixely obrázka, nástroj zobrazí{" "}
          <strong>
            Prehliadač nedokázal prečítať pixely obrázka. Skúste to znova alebo použite iný
            prehliadač.
          </strong>
        </P>
      </Section>

      <Section title="HEX, RGB a HSL">
        <P>
          Tieto tri výstupy opisujú tú istú farbu sRGB. HEX zapisuje červenú, zelenú a modrú
          každú ako dve hexadecimálne číslice, RGB ich zapisuje od 0 do 255 a HSL udáva uhol
          odtieňa, sýtosť a svetlosť, zaokrúhlené na celé čísla. Všetky tri môžete použiť priamo
          v CSS; sú definované v{" "}
          <Ext href="https://www.w3.org/TR/css-color-4/">CSS Color Module Level 4</Ext>. Alfa
          vybraného pixelu sa neuvádza.
        </P>
      </Section>

      <Section title="Súkromné v predvolenom nastavení">
        <P>
          Obrázok sa načíta pomocou FileReader prehliadača a analyzuje sa na plátne v stránke. Nič
          sa nenahráva a nič sa neukladá, takže nezverejnené návrhy aj snímky obrazovky so
          súkromnými údajmi zostanú vo vašom zariadení.
        </P>
      </Section>

      <Section title="Súvisiace nástroje">
        <List>
          <Item>
            Vybraný HEX prevediete na HSV alebo skontrolujete iný formát pomocou{" "}
            <ToolLink id="color-converter" locale="sk">
              prevodníka farieb
            </ToolLink>
            .
          </Item>
          <Item>
            Z vybranej základnej farby zostavíte celú paletu pomocou{" "}
            <ToolLink id="color-palette-generator" locale="sk">
              generátora farebných paliet
            </ToolLink>{" "}
            alebo pozadie v CSS pomocou{" "}
            <ToolLink id="gradient-generator" locale="sk">
              generátora prechodov
            </ToolLink>
            .
          </Item>
          <Item>
            Samotný obrázok vložíte do HTML alebo CSS pomocou nástroja{" "}
            <ToolLink id="image-base64" locale="sk">
              obrázok na Base64
            </ToolLink>
            .
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako získať kód HEX farby v obrázku?",
      answer:
        "Vyberte obrázok v časti Vybrať obrázok a kliknite na miesto, ktoré chcete. Panel Vybraná farba zobrazí jej hodnoty HEX, RGB a HSL, každú s tlačidlom na kopírovanie.",
    },
    {
      question: "Nahráva sa môj obrázok?",
      answer:
        "Nie. Obrázok sa číta pomocou FileReader prehliadača a analyzuje sa na plátne v stránke. Nástroj neposiela žiadnu sieťovú požiadavku a nič neukladá.",
    },
    {
      question: "Prečo dostávam mierne odlišné farby, keď kliknem na susedné body?",
      answer:
        "Výber číta presne jeden pixel bez priemerovania. Fotografie a súbory JPEG obsahujú šum a kompresné artefakty, takže susedné pixely sa môžu líšiť o niekoľko stupňov. Plochá grafika, napríklad logá a snímky používateľského rozhrania, dáva konzistentné hodnoty.",
    },
    {
      question: "Počíta sa priehľadné pozadie ako dominantná farba?",
      answer:
        "Nie. Pixely s alfou pod 128 z 255 sa preskakujú, takže priehľadná oblasť okolo loga sa nevypíše ako čierna ani biela. Počítajú sa iba viditeľné farby.",
    },
  ],
};
