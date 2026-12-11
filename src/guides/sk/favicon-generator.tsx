import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Canvas sizes, font scaling, file names, the link tag and the two-character
// limit are asserted in src/tools/__tests__/favicon-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Generátor favicon: favicony z textu a emoji vo formáte PNG",
  features: [
    "Favicony z jedného alebo dvoch písmen alebo z emoji",
    "Predvoľby písmen, emoji a farieb",
    "Vlastná farba pozadia a textu, rodina písma, veľkosť písma a zaoblenie rohov",
    "Náhľad pri 64, 32 a 16 pixeloch a v karte prehliadača",
    "Stiahnutie PNG vo veľkostiach 16, 32, 48, 64, 128, 180, 192 a 512 pixelov",
    "Base64 data URL ikony s veľkosťou 128 px a link tag pripravený na vloženie",
    "Beží vo vašom prehliadači",
  ],
  body: (
    <>
      <Section title="Vytvorte favicon z textu alebo emoji">
        <P>
          Napíšte jeden alebo dva znaky do poľa <strong>Text alebo emoji</strong>, alebo vyberte
          jednu z položiek <strong>Predvoľby písmen</strong> (B, A, X, N, S, D) či{" "}
          <strong>Predvoľby emoji</strong>. Vzorka v časti <strong>Predvoľby farieb</strong>{" "}
          nastaví farbu pozadia aj textu naraz; <strong>Farba pozadia</strong> a{" "}
          <strong>Farba textu</strong> ich nastavia každú zvlášť pomocou výberu farby alebo kódu
          HEX. Potom zvoľte <strong>Rodina písma</strong>, <strong>Veľkosť písma</strong> a{" "}
          <strong>Zaoblenie rohov</strong>.
        </P>
        <P>
          <strong>Náhľad</strong> zobrazuje ikonu pri 64, 32 a 16 pixeloch vedľa makety karty
          prehliadača, kde zistíte, či sú dve písmená pri 16 px ešte čitateľné. V časti{" "}
          <strong>Stiahnuť</strong> každé tlačidlo veľkosti uloží PNG pomenované podľa svojej
          veľkosti, napríklad <C>favicon-32x32.png</C>.
        </P>
      </Section>

      <Section title="Ako sa ikona kreslí">
        <P>
          Nástroj kreslí ikonu pomocou API{" "}
          <Ext href="https://html.spec.whatwg.org/multipage/canvas.html">canvas</Ext> prehliadača:
          zaoblený štvorec vo farbe pozadia a navrchu vycentrovaný text. Náhľad a{" "}
          <strong>Base64 data URL</strong> pochádzajú z plátna s rozmermi 128 x 128 pixelov. Každé
          tlačidlo na stiahnutie nakreslí ikonu znova vo svojej veľkosti namiesto zmeny veľkosti
          náhľadu, takže ikona s 512 px zostane ostrá.
        </P>
        <Table
          caption="Nastavenia favicon a ako sa škálujú"
          head={["Nastavenie", "Rozsah", "Účinok"]}
          rows={[
            [
              "Veľkosť písma",
              "24 až 96 px",
              "Meria sa na plátne 128 px a škáluje sa spolu s ikonou: 64 px sa v stiahnutom súbore 32x32 zmení na 16 px",
            ],
            [
              "Zaoblenie rohov",
              "0 až 100%",
              "Podiel z polovice šírky ikony: 20% dá rohy 12,8 px pri 128 px a 3,2 px pri 32 px",
            ],
          ]}
        />
        <P>
          Pri 100% sa rohy stretnú v strede každej strany a ikona je blízko kruhu, ale nie presne
          kruh, pretože rohy sa kreslia ako krivky, nie ako kruhové oblúky. Zaoblené rohy sú v PNG
          priehľadné.
        </P>
      </Section>

      <Section title="Ktoré veľkosti stiahnuť">
        <Table
          caption="Bežné veľkosti favicon a ich použitie"
          head={["Veľkosť", "Typické použitie"]}
          rows={[
            ["16x16, 32x32, 48x48", "Karty prehliadača, záložky a panel s adresou, pri normálnej aj vysokej hustote pixelov"],
            ["180x180", "Apple touch icon pre domovské obrazovky iOS"],
            ["192x192, 512x512", "Ikony uvedené v manifeste webovej aplikácie, pre Android a nainštalované webové aplikácie"],
            ["64x64, 128x128", "Väčšie použitie na stránke alebo ako zdroj pre iné nástroje"],
          ]}
        />
        <P>
          Prehliadače vyberajú ikonu z prvkov <C>link</C> v hlavičke vašej stránky.{" "}
          <Ext href="https://html.spec.whatwg.org/multipage/links.html#rel-icon">
            rel=&quot;icon&quot; zo štandardu HTML
          </Ext>{" "}
          umožňuje uviesť viacero veľkostí a{" "}
          <Ext href="https://www.w3.org/TR/appmanifest/#icons-member">manifest webovej aplikácie</Ext>{" "}
          má vlastný zoznam ikon. So stiahnutými súbormi v koreni vášho webu vyzerá typická
          hlavička takto:
        </P>
        <Pre label="HTML">{`
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">
<link rel="apple-touch-icon" sizes="180x180" href="/favicon-180x180.png">
`}</Pre>
        <P>
          iOS zaobľuje ikony na domovskej obrazovke sám, preto pred stiahnutím súboru 180x180
          nastavte Zaoblenie rohov na 0. Nástroj vytvára iba PNG; nevytvára súbor <C>.ico</C>,
          ikonu SVG ani súbor manifestu.
        </P>
      </Section>

      <Section title="Polia s link tagom a data URL">
        <P>
          Pole <strong>HTML značka link</strong> obsahuje kompletný tag s celou data URL v tvare{" "}
          <C>{`<link rel="icon" href="data:image/png;base64,…" type="image/png">`}</C>.
          Skopírujte ho do hlavičky svojej stránky a ikona bude fungovať bez akéhokoľvek súboru.
          Pole <strong>Base64 data URL</strong> obsahuje tú istú data URL samostatne.
        </P>
        <P>
          Data URL vloží PNG s veľkosťou 128 px priamo do vášho HTML, takže ikona nepotrebuje
          žiadnu ďalšiu požiadavku. Daňou je dlhší súbor HTML, ktorý prehliadače nedokážu
          ukladať do cache samostatne, čo je v poriadku pre prototypy a interné nástroje, ale pre
          verejný web je to zvyčajne horšie ako súbor. Ak chcete existujúci obrázok zmeniť na
          data URL, použite{" "}
          <ToolLink id="image-base64" locale="sk">
            prevodník obrázkov na Base64
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Časté úskalia">
        <List>
          <Item>
            <strong>Emoji vyzerajú na iných systémoch inak.</strong> Emoji sa kreslí písmom emoji
            vášho operačného systému, takže stiahnuté PNG zobrazí dizajn emoji od Apple, Windows
            alebo Google, ktorý vidíte vy. Každý návštevník vášho webu potom uvidí ten istý
            obrázok.
          </Item>
          <Item>
            <strong>Písma musia byť nainštalované.</strong> Plátno môže používať iba písma vo
            vašom zariadení. Ak niektoré z uvedených písiem chýba, prehliadač bez upozornenia
            použije iné písmo, preto si pred stiahnutím skontrolujte náhľad.
          </Item>
          <Item>
            <strong>Najviac dva znaky.</strong> Pole ponechá dva znaky tak, ako ich vidíte. Emoji
            zložené z viacerých kódových bodov, napríklad vlajka, variant s farbou pleti alebo
            emoji rodiny, sa počíta ako jeden, takže môžete skombinovať dve také emoji alebo
            písmeno a emoji. Ak napíšete alebo vložíte viac, ponechajú sa iba prvé dva.
          </Item>
          <Item>
            <strong>Nízky kontrast pri 16 px.</strong> Tenké písma a podobné farby sa v karte
            zlejú. Pri malých veľkostiach najlepšie obstoja tučné písmená a výrazne kontrastné
            farby.
          </Item>
        </List>
      </Section>

      <Section title="Súvisiace nástroje">
        <P>
          Farby značky vyberte pomocou{" "}
          <ToolLink id="color-palette-generator" locale="sk">
            generátora farebných paliet
          </ToolLink>{" "}
          alebo preveďte kód farby pomocou{" "}
          <ToolLink id="color-converter" locale="sk">
            prevodníka farieb
          </ToolLink>
          . Ak je vaše logo v SVG, najprv si ho prezrite v{" "}
          <ToolLink id="svg-viewer" locale="sk">
            prehliadači SVG
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Súkromné v predvolenom nastavení">
        <P>
          Ikona sa kreslí na plátno vo vašom prehliadači a súbory na stiahnutie sa z tohto plátna
          vytvárajú lokálne. Nástroj neposiela žiadnu sieťovú požiadavku a nič nenahráva.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako vytvoriť favicon z písmena alebo emoji?",
      answer:
        "Napíšte až dva znaky do poľa Text alebo emoji, alebo vyberte predvoľbu písmena či emoji, potom zvoľte farby, písmo, veľkosť písma a zaoblenie rohov. Vlajky, varianty s farbou pleti a ďalšie viaczložkové emoji sa počítajú ako jeden znak. Potrebné veľkosti si stiahnite ako súbory PNG.",
    },
    {
      question: "Aké veľkosti favicon potrebujem?",
      answer:
        "Zvyčajne 16x16 a 32x32 pre karty prehliadača, 180x180 pre Apple touch icon a 192x192 a 512x512 pre manifest webovej aplikácie. Nástroj všetky tieto veľkosti stiahne ako súbory PNG.",
    },
    {
      question: "Môžem HTML link tag skopírovať priamo?",
      answer:
        "Áno. Pole HTML značka link obsahuje kompletnú data URL ikony s veľkosťou 128 px, takže tag môžete vložiť do hlavičky stránky tak, ako je. Pre verejný web je zvyčajne lepšie odkazovať na stiahnuté súbory PNG, pretože ich prehliadače dokážu ukladať do cache.",
    },
    {
      question: "Vytvára generátor favicon súbor .ico?",
      answer:
        "Nie. Vytvára iba súbory PNG. Všetky súčasné prehliadače prijímajú favicony vo formáte PNG cez tag link rel=\"icon\".",
    },
    {
      question: "Nahráva sa môj favicon niekam?",
      answer:
        "Nie. Ikona sa kreslí na plátno vo vašom prehliadači a súbory PNG sa vytvárajú vo vašom zariadení.",
    },
  ],
};
