import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The data URLs, sizes and the size note below are asserted in
// src/tools/__tests__/image-base64-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Obrázok na Base64: prevod obrázka na dátovú URL",
  features: [
    "Prevod obrázkov PNG, JPG, GIF, SVG, WebP a ďalších na dátovú URL v Base64",
    "Náhľad obrázka",
    "Pôvodná a zakódovaná veľkosť vedľa seba",
    "Kopírovanie dátovej URL jedným kliknutím",
    "Súbory do 5MB",
    "Súbor sa číta vo vašom prehliadači, nikdy sa nenahráva",
  ],
  body: (
    <>
      <Section title="Preveďte obrázok na Base64">
        <P>
          V časti <strong>Vybrať obrázok</strong> zvoľte súbor zo svojho zariadenia. Nástroj ho
          okamžite prečíta a zobrazí <strong>Náhľad obrázka</strong>,{" "}
          <strong>Pôvodná veľkosť</strong> súboru, <strong>Zakódovaná veľkosť</strong> výsledku
          a celú <strong>Base64 data URL</strong> s tlačidlom na kopírovanie.{" "}
          <strong>Obnoviť</strong> všetko vymaže, aby ste mohli vybrať iný súbor.
        </P>
        <P>
          Výber súboru prijme akýkoľvek typ obrázka, ktorý váš prehliadač rozpozná, vrátane PNG,
          JPEG, GIF, SVG a WebP, do 5MB. Súbor, ktorý nie je obrázok, zobrazí{" "}
          <strong>Vyberte platný obrázkový súbor</strong> a väčší súbor zobrazí{" "}
          <strong>Veľkosť obrázka musí byť menšia ako 5MB</strong>.
        </P>
        <P>70-bajtový PNG s rozmerom 1×1 pixel dá túto dátovú URL s dĺžkou 118 znakov:</P>
        <Pre label="Base64 data URL">{`
data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==
`}</Pre>
      </Section>

      <Section title="Čo je dátová URL">
        <P>
          Dátová URL nesie súbor priamo v sebe namiesto toho, aby naň odkazovala. Formát
          definuje <Ext href="https://www.rfc-editor.org/rfc/rfc2397">RFC 2397</Ext>:
        </P>
        <Pre label="Štruktúra dátovej URL">{`
data:<media type>;base64,<data>
data:image/png;base64,iVBORw0KGgo...
`}</Pre>
        <P>
          Typ média pochádza zo súboru, ktorý prehliadač prečítal, napríklad <C>image/png</C>,{" "}
          <C>image/jpeg</C> alebo <C>image/svg+xml</C>. Dáta sú bajty súboru v štandardnom Base64
          podľa <Ext href="https://www.rfc-editor.org/rfc/rfc4648">RFC 4648</Ext>: každé 3 bajty
          sa zmenia na 4 znaky z <C>A-Z</C>, <C>a-z</C>, <C>0-9</C>, <C>+</C> a <C>/</C> s
          dopĺňaním <C>=</C> na konci. Výstup pochádza z funkcie prehliadača{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/FileReader/readAsDataURL">
            FileReader.readAsDataURL
          </Ext>
          , takže bajty sa zakódujú presne tak, ako sú; obrázok sa nezmenšuje ani znova
          nekomprimuje.
        </P>
      </Section>

      <Section title="O koľko sa zakódovaný obrázok zväčší">
        <P>
          Base64 zväčší dáta zhruba o tretinu, pretože z 3 bajtov sa stanú 4 znaky.{" "}
          <strong>Zakódovaná veľkosť</strong> počíta znaky celej dátovej URL vrátane predpony{" "}
          <C>data:image/png;base64,</C>. Veľkosti používajú 1024 bajtov na KB.
        </P>
        <Table
          caption="Pôvodné a zakódované veľkosti"
          head={["Súbor", "Pôvodná veľkosť", "Zakódovaná veľkosť", "Nárast v poznámke"]}
          rows={[
            ["PNG 1×1", "70 bajtov", "118 bajtov", "69 %"],
            ["Malá ikona SVG", "110 bajtov", "174 bajtov", "58 %"],
            ["PNG s 30 000 bajtmi", "29.3 KB", "39.08 KB", "33 %"],
          ]}
        />
        <P>
          Pod dátovou URL uvádza poznámka nárast pre váš súbor, napríklad{" "}
          <strong>
            Poznámka: dátová URL je o 33 % väčšia ako pôvodný súbor. Base64 zväčší každý súbor
            približne o 33 %, preto pri veľkých obrázkoch zvážte priamy odkaz na súbor.
          </strong>{" "}
          Pri veľmi malých súboroch je číslo vyššie, pretože predpona{" "}
          <C>data:image/png;base64,</C> a dopĺňanie tvoria veľkú časť výsledku.
        </P>
      </Section>

      <Section title="Kedy obrázok vložiť priamo (inline)">
        <P>
          Vloženie priamo ušetrí HTTP požiadavku a súbor zostane sebestačný. URL vložte všade,
          kde sa očakáva URL:
        </P>
        <Pre label="HTML">{`<img src="data:image/png;base64,iVBORw0KGgo..." alt="Logo" width="32" height="32">`}</Pre>
        <Pre label="CSS">{`.icon {
  background-image: url("data:image/png;base64,iVBORw0KGgo...");
}`}</Pre>
        <List>
          <Item>
            <strong>Vhodné použitie:</strong> malé ikony a zástupné obrázky, obrázky v HTML
            e-mailoch alebo jednosúborových reportoch, testovacie fixtures a on-chain NFT metadáta,
            kde pole <C>image</C> často obsahuje URL <C>data:image/svg+xml;base64,</C>.
          </Item>
          <Item>
            <strong>Nevhodné použitie:</strong> veľké fotografie a obrázky používané na mnohých
            stránkach. Priamo vložený obrázok sa nedá cachovať samostatne, sťahuje sa znova s
            každou stránkou alebo štýlom, ktorý ho obsahuje, a zväčšuje HTML alebo CSS, ktoré
            treba sparsovať.
          </Item>
          <Item>
            <strong>SVG:</strong> nástroj zakóduje SVG do Base64 ako akýkoľvek iný súbor. SVG je
            text, takže pre CSS ho môžete namiesto toho zakódovať ako URL, čo je často menšie.
          </Item>
        </List>
      </Section>

      <Section title="Súkromné v predvolenom nastavení">
        <P>
          Súbor sa číta pomocou API FileReader v prehliadači a nikdy neopustí vaše zariadenie:
          nástroj nič nenahráva, neposiela žiadne sieťové požiadavky a nič neukladá. Preto sa
          hodí aj na snímky obrazovky a nezverejnené návrhy, pokiaľ dôverujete zariadeniu, na
          ktorom pracujete.
        </P>
      </Section>

      <Section title="Súvisiace nástroje">
        <List>
          <Item>
            Kódujte alebo dekódujte text v Base64 pomocou{" "}
            <ToolLink id="base64-text" locale="sk">
              Base64 na text
            </ToolLink>
            .
          </Item>
          <Item>
            Zobrazte a preskúmajte markup SVG v{" "}
            <ToolLink id="svg-viewer" locale="sk">
              prehliadači SVG
            </ToolLink>{" "}
            alebo vytvorte veľkosti ikon pomocou{" "}
            <ToolLink id="favicon-generator" locale="sk">
              generátora favicon
            </ToolLink>
            .
          </Item>
          <Item>
            Vložte dátovú URL do poľa <C>image</C> vo svojich NFT metadátach, zmeňte metadáta na
            token URI pomocou{" "}
            <ToolLink id="token-uri-generator" locale="sk">
              generátora token URI
            </ToolLink>{" "}
            a skontrolujte ich{" "}
            <ToolLink id="nft-metadata-validator" locale="sk">
              validátorom NFT metadát
            </ToolLink>
            , ktorý prijíma obrázkové URL typu <C>data:</C>.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako previesť obrázok na Base64?",
      answer:
        "Zvoľte súbor v časti Vybrať obrázok. Nástroj ho prečíta vo vašom prehliadači a zobrazí Base64 data URL pripravenú na kopírovanie spolu s náhľadom a pôvodnou aj zakódovanou veľkosťou.",
    },
    {
      question: "Nahráva sa môj obrázok na server?",
      answer:
        "Nie. Obrázok sa číta pomocou API FileReader v prehliadači a kóduje sa vo vašom zariadení. Nástroj neposiela žiadne sieťové požiadavky a súbor neukladá.",
    },
    {
      question: "Prečo je verzia v Base64 väčšia ako obrázok?",
      answer:
        "Base64 mení každé 3 bajty na 4 textové znaky, takže dáta narastú zhruba o tretinu, plus predpona data:image/...;base64,. Súbor s 30 000 bajtmi sa stane dátovou URL so 40 022 znakmi.",
    },
    {
      question: "Ako použiť obrázok v Base64 v HTML alebo CSS?",
      answer:
        "Celú dátovú URL použite všade, kde patrí URL: ako src značky img alebo vnútri url(\"...\") v CSS vlastnosti background-image. Obmedzte to na malé obrázky, pretože priamo vložené obrázky sa nedajú cachovať samostatne.",
    },
  ],
};
