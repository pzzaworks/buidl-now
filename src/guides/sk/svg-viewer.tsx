import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// The sample's size figures and the error messages are asserted in
// src/tools/__tests__/svg-viewer-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "SVG prehliadač: náhľad SVG kódu online",
  features: [
    "Živý náhľad vloženého SVG markupu",
    "Nastaviteľná šírka a výška náhľadu",
    "Zobrazenie kódu so zvýraznením syntaxe a číslami riadkov",
    "Dĺžka kódu v znakoch a veľkosť súboru v KB",
    "Bezpečný náhľad: SVG sa zobrazí ako obrázok, takže skripty sa nespustia",
    "Ukážkové SVG na začiatok",
  ],
  body: (
    <>
      <Section title="Náhľad SVG kódu">
        <P>
          Vložte SVG markup do poľa <strong>SVG kód</strong>. Hneď ako text obsahuje značku{" "}
          <C>{"<svg"}</C>, nástroj zobrazí:
        </P>
        <List>
          <Item>
            <strong>Náhľad SVG</strong>: kresbu zmenšenú tak, aby sa zmestila do rámčeka
            nastaveného poľami <strong>Šírka náhľadu (px)</strong> a{" "}
            <strong>Výška náhľadu (px)</strong> (predvolene 300 na 300), so zachovaním pomeru
            strán;
          </Item>
          <Item>
            kópiu kódu so zvýraznením syntaxe, číslami riadkov a tlačidlom na kopírovanie;
          </Item>
          <Item>
            <strong>Dĺžka kódu</strong> v znakoch a <strong>Veľkosť súboru</strong> v KB, meraná
            ako bajty UTF-8.
          </Item>
        </List>
        <P>
          <strong>Načítať ukážkové SVG</strong> vyplní malý smajlík, na ktorom si nástroj
          vyskúšate: 351 znakov, zobrazených ako 0.34 KB. <strong>Obnoviť</strong> vymaže kód a
          nastaví veľkosť náhľadu späť na 300 na 300.
        </P>
        <P>
          Ak pole obsahuje iba medzery, nástroj vás požiada o zadanie SVG kódu. Bez značky{" "}
          <C>{"<svg>"}</C> namiesto náhľadu zobrazí{" "}
          <strong>Neplatné SVG: musí obsahovať značku &lt;svg&gt;</strong>. SVG je XML, kde sa v
          názvoch značiek rozlišujú veľké a malé písmená, takže <C>{"<SVG>"}</C> alebo{" "}
          <C>{"<Svg>"}</C> by sa nevykreslili: pri nich nástroj ohlási{" "}
          <strong>
            Neplatné SVG: v názvoch značiek sa rozlišujú veľké a malé písmená, preto napíšte
            &lt;svg&gt; malými písmenami
          </strong>
          .
        </P>
      </Section>

      <Section title="Prečo je náhľad obrázok">
        <P>
          Náhľad sa kreslí tak, ako značka <C>{"<img>"}</C> kreslí súbor SVG, nie vložením
          markupu do stránky. Prehliadače uplatňujú na SVG použité ako obrázok prísne pravidlá:
        </P>
        <List>
          <Item>
            Elementy <C>{"<script>"}</C> a obsluhy udalostí ako <C>onload</C> sa nespustia, takže
            vložený súbor nemôže na tejto stránke nič vykonať.
          </Item>
          <Item>
            Externé zdroje sa nenačítajú: obrázky, písma a štýly odkazované cez URL zostanú
            prázdne. Ak sa majú zobraziť, vložte ich ako data URL.
          </Item>
          <Item>
            Animácie napísané v SMIL alebo CSS vnútri súboru sa prehrávajú aj naďalej.
          </Item>
        </List>
        <P>
          Vďaka tomu je bezpečné otvárať tu súbory SVG z neznámych zdrojov. Zároveň to znamená,
          že náhľad zodpovedá tomu, ako bude súbor vyzerať na webovej stránke cez{" "}
          <C>{"<img>"}</C> alebo CSS <C>background-image</C>. Ak SVG nemá atribút <C>xmlns</C>,
          ktorý inline SVG v HTML nepotrebuje, nástroj pre náhľad pridá{" "}
          <C>xmlns=&quot;http://www.w3.org/2000/svg&quot;</C>, aby ho prehliadač stále prečítal
          ako SVG. Váš kód sa nezmení.
        </P>
      </Section>

      <Section title="Keď náhľad zostane prázdny alebo vyzerá zle">
        <List>
          <Item>
            <strong>Pokazené XML.</strong> Nástroj kontroluje iba značku <C>{"<svg"}</C>; markup
            nespracúva. Neuzavretá značka, neescapovaný znak <C>&amp;</C> alebo zatúlaná
            úvodzovka spôsobí, že sa nevykreslí celý obrázok.
          </Item>
          <Item>
            <strong>Chýba viewBox.</strong> Bez <C>viewBox</C> nemôže SVG prispôsobiť obsah
            rámčeku náhľadu, takže kresba sa zobrazí vo vlastnej veľkosti alebo sa oreže. Pridajte{" "}
            <C>viewBox</C>, ktorý zodpovedá súradnicovému systému, napríklad{" "}
            <C>viewBox=&quot;0 0 24 24&quot;</C> pre 24-pixelovú ikonu.
          </Item>
          <Item>
            <strong>Kreslenie mimo viewBox.</strong> Tvary, ktorých súradnice ležia mimo{" "}
            <C>viewBox</C>, sa orežú.
          </Item>
          <Item>
            <strong>Výplne currentColor.</strong> Ikony, ktoré používajú{" "}
            <C>fill=&quot;currentColor&quot;</C>, preberajú farbu z okolitého textu, a obrázok
            žiadny nemá, takže sa vykreslia čiernou.
          </Item>
        </List>
        <Pre label="Minimálne platné SVG">{`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
  <circle cx="12" cy="12" r="10" fill="#4F46E5" />
</svg>
`}</Pre>
        <P>
          Elementy a atribúty definuje{" "}
          <Ext href="https://www.w3.org/TR/SVG2/">špecifikácia SVG 2</Ext>;{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/SVG/Attribute/viewBox">
            referencia viewBox na MDN
          </Ext>{" "}
          vysvetľuje súradnicový systém.
        </P>
      </Section>

      <Section title="Súkromné už v základe">
        <P>
          Náhľad sa zostavuje vo vašom prehliadači z data URL. SVG sa nenahráva, neukladá a nemá
          odkaz na zdieľanie, takže interné ikony a nezverejnená grafika zostanú vo vašom
          počítači.
        </P>
      </Section>

      <Section title="Súvisiace nástroje">
        <List>
          <Item>
            <ToolLink id="image-base64" locale="sk">
              Obrázok na Base64
            </ToolLink>{" "}
            na premenu súboru obrázka na data URL.
          </Item>
          <Item>
            <ToolLink id="favicon-generator" locale="sk">
              Generátor favicon
            </ToolLink>{" "}
            na vytvorenie ikon stránky.
          </Item>
          <Item>
            <ToolLink id="xml-formatter" locale="sk">
              Formátovač XML
            </ToolLink>{" "}
            na odsadenie SVG markupu a kontrolu, či je správne vytvorený.
          </Item>
          <Item>
            <ToolLink id="color-converter" locale="sk">
              Prevodník farieb
            </ToolLink>{" "}
            pre farby výplne a ťahu.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako zobraziť náhľad SVG kódu?",
      answer:
        "Vložte SVG markup do poľa SVG kód. Náhľad sa zobrazí hneď, ako text obsahuje značku <svg>, spolu so zvýraznenou kópiou kódu a jeho veľkosťou.",
    },
    {
      question: "Je bezpečné otvoriť tu SVG z neznámeho zdroja?",
      answer:
        "Áno. Náhľad sa vykresľuje ako obrázok a prehliadače v obrázkoch SVG nespúšťajú skripty ani obsluhy udalostí a nenačítavajú externé zdroje. Súbor sa navyše nikam nenahráva.",
    },
    {
      question: "Prečo sa moje SVG nezobrazuje?",
      answer:
        "Bežné príčiny sú chybné XML, napríklad neuzavretá značka alebo neescapovaný ampersand, chýbajúca značka <svg> alebo chýbajúci viewBox, bez ktorého sa kresba neprispôsobí rámčeku náhľadu.",
    },
    {
      question: "Prečo sa moja ikona vykresľuje čiernou?",
      answer:
        "Pravdepodobne používa fill=\"currentColor\", ktoré preberá farbu z okolitého textu. SVG zobrazené ako obrázok nemá žiadnu farbu okolitého textu, takže sa vráti k čiernej.",
    },
  ],
};
