import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every formatted output below is asserted against formatXml, and every broken
// example is checked against a real XML parser, in
// src/tools/__tests__/xml-formatter.test.tsx.

export const guide: ToolGuide = {
  heading: "XML formátovač: naformátujte a skontrolujte XML online",
  features: [
    "Odsadenie XML o 2 medzery na úroveň",
    "Kontrola správnej formy (well-formedness) parserom XML prehliadača",
    "Pri chybnom XML chybové hlásenie parsera namiesto výstupu",
    "Text, sekcie CDATA, komentáre a zmiešaný obsah zostávajú presne tak, ako sú napísané",
    "Kopírovanie výsledku jedným kliknutím",
    "Beží vo vašom prehliadači",
  ],
  body: (
    <>
      <Section title="Formátujte XML online">
        <P>
          Vložte XML do poľa <strong>Vstup XML</strong> a stlačte <strong>Formátovať XML</strong>.
          Ak má dokument správnu formu, pole <strong>Formátovaný XML</strong> ho zobrazí odsadený o
          2 medzery na úroveň, pripravený na skopírovanie. Ak ju nemá, namiesto výstupu dostanete
          chybové hlásenie parsera XML vášho prehliadača, takže pokazený dokument sa nikdy potichu
          „neopraví“.
        </P>
        <P>
          Formátovač mení iba biele znaky medzi tagmi. Každý prvok, ktorý obsahuje iba podriadené
          prvky, sa rozdelí na odsadené riadky. Prvok, ktorý obsahuje text, sekciu CDATA alebo
          nič, sa skopíruje presne tak, ako je napísaný, na jednom riadku, čím zostane nedotknutý
          aj zmiešaný obsah, napríklad <C>{"<p>Hello <b>world</b>, again.</p>"}</C>. Komentáre,
          inštrukcie na spracovanie, deklarácia XML a DOCTYPE sa kopírujú doslovne, atribúty si
          zachovajú poradie aj úvodzovky a entity ako <C>&amp;amp;</C> sa nedekódujú.
        </P>
      </Section>

      <Section title="Ako formátovať XML">
        <List ordered>
          <Item>Vložte svoje XML, minifikované alebo zle odsadené, do poľa Vstup XML.</Item>
          <Item>
            Stlačte <strong>Formátovať XML</strong>.
          </Item>
          <Item>
            Skopírujte výsledok z poľa Formátovaný XML, alebo si prečítajte chybu a opravte
            miesto, na ktoré ukazuje. <strong>Obnoviť</strong> vymaže obe polia.
          </Item>
        </List>
        <P>Jednoriadková požiadavka SOAP pred a po:</P>
        <Pre label="Vstup">{`
<?xml version="1.0" encoding="UTF-8"?><soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/"><soap:Body><m:GetPrice xmlns:m="https://example.com/prices"><m:Item>Apples</m:Item></m:GetPrice></soap:Body></soap:Envelope>
`}</Pre>
        <Pre label="Formátovaný XML">{`
<?xml version="1.0" encoding="UTF-8"?>
<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
  <soap:Body>
    <m:GetPrice xmlns:m="https://example.com/prices">
      <m:Item>Apples</m:Item>
    </m:GetPrice>
  </soap:Body>
</soap:Envelope>
`}</Pre>
      </Section>

      <Section title="XML so správnou formou vs. platné XML">
        <P>
          Tieto dva pojmy znamenajú v{" "}
          <Ext href="https://www.w3.org/TR/xml/">špecifikácii XML</Ext> rôzne veci a tento nástroj
          kontroluje iba prvý z nich.
        </P>
        <SubSection title="Čo znamená „správna forma“ (well-formed)">
          <P>
            Dokument so správnou formou dodržiava syntaktické pravidlá XML: práve jeden koreňový
            prvok, každý počiatočný tag uzavretý zodpovedajúcim koncovým tagom v správnom poradí
            (alebo zapísaný ako prázdny tag, napríklad <C>{"<item/>"}</C>), hodnoty atribútov v
            úvodzovkách, žiadny atribút zopakovaný v jednom tagu a <C>&amp;</C> a <C>&lt;</C> v
            texte escapované. Nástroj to pred formátovaním kontroluje vstavaným{" "}
            <C>DOMParser</C> prehliadača.
          </P>
        </SubSection>
        <SubSection title="Čo pridáva validácia voči schéme (XSD/DTD)">
          <P>
            Platný dokument má správnu formu a navyše zodpovedá schéme, XSD alebo DTD, ktorá
            určuje, ktoré prvky a atribúty sa môžu vyskytnúť, v akom poradí a s akými dátovými
            typmi. Tento nástroj nevaliduje voči XSD ani DTD: <C>{"<price>cheap</price>"}</C> so
            správnou formou prejde, aj keď vaša schéma vyžaduje desatinné číslo. Na tento krok
            použite validátor, ktorý pozná schémy, napríklad <C>xmllint --schema</C> alebo vaše
            IDE.
          </P>
        </SubSection>
      </Section>

      <Section title="Časté chyby v XML a ako ich opraviť">
        <P>
          Text chyby pochádza z parsera XML vášho prehliadača, takže sa jeho znenie medzi
          prehliadačmi líši. Nezhodný tag sa napríklad v niektorých prehliadačoch hlási ako
          „mismatched tag“ a v iných ako „opening and ending tag mismatch“, zatiaľ čo „not
          well-formed“ je všeobecné hlásenie pre znak, ktorý parser na danom mieste nemôže prijať,
          často neescapované <C>&amp;</C> alebo <C>&lt;</C>. Väčšina hlásení obsahuje riadok a
          stĺpec; pozrite sa tam a tesne pred toto miesto.
        </P>
        <Table
          caption="Časté chyby v XML, ich príčina a oprava"
          head={["Chyba", "Príklad", "Oprava"]}
          rows={[
            [
              "Nezhodný alebo neuzavretý tag",
              <C key="e">{"<a><b></a>"}</C>,
              "Vnútorné prvky uzavrite pred vonkajšími, v opačnom poradí, než ste ich otvorili",
            ],
            [
              "Neescapovaný ampersand",
              <C key="e">{"<a>x & y</a>"}</C>,
              <>
                Napíšte <C>&amp;amp;</C>
              </>,
            ],
            [
              "Neescapovaný znak menší než",
              <C key="e">{"<a>1 < 2</a>"}</C>,
              <>
                Napíšte <C>&amp;lt;</C> alebo text obaľte do sekcie CDATA
              </>,
            ],
            [
              "Entita HTML",
              <C key="e">{"<a>&nbsp;</a>"}</C>,
              <>
                XML preddefinuje iba 5 entít; použite číselný odkaz, napríklad <C>&amp;#160;</C>
              </>,
            ],
            [
              "Chýba jediný koreňový prvok",
              <C key="e">{"<a/><b/>"}</C>,
              "Všetko obaľte do jedného koreňového prvku",
            ],
            [
              "Atribút bez úvodzoviek",
              <C key="e">{"<a x=1/>"}</C>,
              <>
                Každú hodnotu dajte do úvodzoviek: <C>{'x="1"'}</C>
              </>,
            ],
            [
              "Duplicitný atribút",
              <C key="e">{'<a x="1" x="2"/>'}</C>,
              "Ponechajte iba jeden z nich",
            ],
            [
              "Text pred deklaráciou XML",
              <C key="e">{' <?xml version="1.0"?>'}</C>,
              "Deklarácia musí byť úplne na začiatku; odstráňte akúkoľvek medzeru alebo riadok pred ňou",
            ],
          ]}
        />
      </Section>

      <Section title="Príklady">
        <P>Každý vstup nižšie je jeden riadok; výstup je presne to, čo vráti Formátovať XML.</P>
        <Pre label="Jednoduchý dokument XML">{`
<root><item>Value</item></root>

<root>
  <item>Value</item>
</root>
`}</Pre>
        <Pre label="XML s atribútmi">{`
<person id="1" name="John"><age>30</age></person>

<person id="1" name="John">
  <age>30</age>
</person>
`}</Pre>
        <Pre label="Vnorená štruktúra">{`
<library><book><title>Example</title><author>John Doe</author></book></library>

<library>
  <book>
    <title>Example</title>
    <author>John Doe</author>
  </book>
</library>
`}</Pre>
        <P>Položka RSS. HTML vnútri sekcie CDATA zostane nedotknuté:</P>
        <Pre label="Položka RSS">{`
<item><title>Release 2.0</title><link>https://example.com/blog/release-2</link><description><![CDATA[<p>New <b>diff</b> modes</p>]]></description><pubDate>Thu, 10 Dec 2026 09:00:00 GMT</pubDate><guid isPermaLink="false">release-2</guid></item>

<item>
  <title>Release 2.0</title>
  <link>https://example.com/blog/release-2</link>
  <description><![CDATA[<p>New <b>diff</b> modes</p>]]></description>
  <pubDate>Thu, 10 Dec 2026 09:00:00 GMT</pubDate>
  <guid isPermaLink="false">release-2</guid>
</item>
`}</Pre>
        <P>Zostavovací súbor v štýle Maven. Komentár dostane vlastný odsadený riadok:</P>
        <Pre label="Maven pom.xml">{`
<project xmlns="http://maven.apache.org/POM/4.0.0"><modelVersion>4.0.0</modelVersion><groupId>com.example</groupId><artifactId>demo</artifactId><version>1.0.0</version><dependencies><!-- test only --><dependency><groupId>junit</groupId><artifactId>junit</artifactId><version>4.13.2</version><scope>test</scope></dependency></dependencies></project>

<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <groupId>com.example</groupId>
  <artifactId>demo</artifactId>
  <version>1.0.0</version>
  <dependencies>
    <!-- test only -->
    <dependency>
      <groupId>junit</groupId>
      <artifactId>junit</artifactId>
      <version>4.13.2</version>
      <scope>test</scope>
    </dependency>
  </dependencies>
</project>
`}</Pre>
      </Section>

      <Section title="Prevod XML na JSON alebo YAML">
        <P>
          Keď má XML správnu formu, môžete ho{" "}
          <ToolLink id="xml-json" locale="sk">
            previesť z XML na JSON
          </ToolLink>{" "}
          a potom tento JSON zmeniť na YAML pomocou nástroja{" "}
          <ToolLink id="json-yaml" locale="sk">
            JSON na YAML
          </ToolLink>
          . Ak pracujete priamo s JSON,{" "}
          <ToolLink id="json-formatter" locale="sk">
            JSON formátovač
          </ToolLink>{" "}
          ho naformátuje a zvaliduje rovnakým spôsobom. Ak chcete vidieť, čo sa zmenilo medzi
          dvoma verziami súboru, naformátujte obe a{" "}
          <ToolLink id="diff-viewer" locale="sk">
            porovnajte dva súbory XML riadok po riadku
          </ToolLink>
          : pri rovnakom odsadení na oboch stranách sa ukážu iba skutočné zmeny.
        </P>
      </Section>

      <Section title="Súkromie">
        <P>
          Parsovanie aj formátovanie bežia vo vašom prehliadači pomocou vstavaného{" "}
          <C>DOMParser</C> a obyčajného JavaScriptu. Nástroj s vaším XML neodosiela žiadnu
          sieťovú požiadavku a neukladá ho, takže je vhodný aj na konfigurácie, payloady SOAP
          alebo zostavovacie súbory s internými názvami hostiteľov, pokiaľ dôverujete zariadeniu,
          na ktorom pracujete.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako naformátovať XML online?",
      answer:
        "Vložte svoje XML do poľa Vstup XML a stlačte Formátovať XML. Ak má správnu formu, pole Formátovaný XML ho zobrazí s odsadením o 2 medzery a tlačidlom na kopírovanie; ak nie, uvidíte chybové hlásenie parsera.",
    },
    {
      question: "Validuje tento XML formátovač voči XSD?",
      answer:
        "Nie. Pomocou parsera XML prehliadača kontroluje, či má XML správnu formu, ale nevaliduje voči schéme XSD ani DTD. Na to použite validátor, ktorý pozná schémy, napríklad xmllint alebo vaše IDE.",
    },
    {
      question: "Aký je rozdiel medzi XML so správnou formou a platným XML?",
      answer:
        "XML so správnou formou dodržiava syntaktické pravidlá: jeden koreň, zodpovedajúce a správne vnorené tagy, atribúty v úvodzovkách a escapované špeciálne znaky. Platné XML má správnu formu a navyše zodpovedá schéme (XSD alebo DTD), ktorá určuje povolené prvky, atribúty a typy.",
    },
    {
      question: "Prečo dostávam chyby „mismatched tag“ alebo „not well-formed“?",
      answer:
        "Mismatched tag znamená, že koncový tag nezodpovedá naposledy otvorenému prvku, zvyčajne preto, že tagy sú uzavreté v nesprávnom poradí alebo jeden chýba. Not well-formed zvyčajne ukazuje na znak, ktorý parser na danom mieste nemôže prijať, najčastejšie neescapované & alebo < v texte; namiesto nich napíšte &amp; a &lt;.",
    },
    {
      question: "Nahráva sa moje XML niekam?",
      answer:
        "Nie. XML parsuje a formátuje váš prehliadač. Nástroj ho neodosiela na server ani ho neukladá.",
    },
    {
      question: "Ako previesť XML na JSON?",
      answer:
        "Najprv XML tu naformátujte a skontrolujte, potom ho vložte do prevodníka XML na JSON. Z JSON môžete pokračovať do YAML pomocou nástroja JSON na YAML.",
    },
  ],
};
