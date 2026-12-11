import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every output below is asserted in src/tools/__tests__/xml-json-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Prevodník XML na JSON a JSON späť na XML",
  features: [
    "Prevod XML na JSON počas písania pomocou XML parsera prehliadača",
    "Atribúty sa mapujú do objektu @attributes, text vedľa atribútov alebo podradených elementov do #text",
    "Opakované podradené elementy sa zoskupia do polí",
    "Spätný prevod JSON na odsadené XML so správnym escapovaním",
    "Pri chybnom XML zobrazí hlásenie parsera",
    "Tlačidlo na prehodenie smeru prevodu",
  ],
  body: (
    <>
      <Section title="Preveďte XML na JSON">
        <P>
          Vložte XML do poľa <strong>XML</strong> a pole <strong>JSON</strong> nižšie sa počas
          písania vyplní, pekne naformátované s odsadením 2 medzery. Funguje to aj opačne: upravte
          JSON a XML sa znova zostaví. Okrúhle tlačidlo <strong>Prehodiť</strong> medzi poľami
          otočí smer: pole, ktoré bolo dole, sa presunie hore ako zdroj a znova sa prevedie, takže
          spodné pole vždy zodpovedá hornému.
        </P>
        <Pre label="XML">{`<book id="42" lang="en"><title>Dune</title><author>Frank Herbert</author><tag>scifi</tag><tag>classic</tag></book>`}</Pre>
        <Pre label="JSON">{`{
  "book": {
    "@attributes": {
      "id": "42",
      "lang": "en"
    },
    "title": "Dune",
    "author": "Frank Herbert",
    "tag": [
      "scifi",
      "classic"
    ]
  }
}`}</Pre>
      </Section>

      <Section title="Ako sa XML mapuje na JSON">
        <P>
          XML a JSON nemajú rovnaký dátový model: XML má atribúty, zmiešaný text a usporiadané
          elementy s opakujúcimi sa názvami, kým JSON má objekty, polia a typované hodnoty. Jediné
          štandardné mapovanie medzi nimi neexistuje. Tento nástroj používa tieto pravidlá:
        </P>
        <Table
          caption="Pravidlá mapovania XML na JSON"
          head={["XML", "JSON"]}
          rows={[
            ["Koreňový element", "Objekt s jedným kľúčom, názvom koreňa"],
            ["Element iba s textom", <span key="t">Reťazec: <C>{`"title": "Dune"`}</C></span>],
            ["Prázdny element", <span key="e">Prázdny reťazec: <C>{`<b/>`}</C> dá <C>{`"b": ""`}</C></span>],
            ["Atribúty", <span key="a">Objekt <C>@attributes</C> s reťazcami</span>],
            ["Text v elemente, ktorý má atribúty alebo podradené elementy", <span key="x">Kľúč <C>#text</C></span>],
            ["Podradený element, ktorý sa vyskytne raz", "Kľúč s jeho hodnotou"],
            ["Podradený element, ktorý sa opakuje", "Kľúč s poľom hodnôt"],
          ]}
        />
        <Pre label="Text vedľa atribútov">{`<price currency="EUR">9.99</price>

{
  "price": {
    "@attributes": {
      "currency": "EUR"
    },
    "#text": "9.99"
  }
}`}</Pre>
        <P>
          Každá hodnota je reťazec, aj čísla ako <C>&quot;9.99&quot;</C> a <C>&quot;42&quot;</C>,
          pretože XML nemá číselný typ. Ak potrebujete čísla, preveďte ich vo vlastnom kóde.
        </P>
      </Section>

      <Section title="Hraničné prípady, na ktoré si dajte pozor">
        <List>
          <Item>
            <strong>Jedna položka alebo viac.</strong> Podradený element, ktorý sa vyskytne raz, je
            hodnota, a ten istý element vyskytujúci sa dvakrát je pole. Kód, ktorý JSON číta, by
            mal prijať oboje, inak ho feed s jediným <C>&lt;tag&gt;</C> rozbije.
          </Item>
          <Item>
            <strong>Zmiešaný obsah.</strong> Text medzi podradenými elementmi ide pod{" "}
            <C>#text</C>, každá časť orezaná a spojená medzerou:{" "}
            <C>{`<p>Hello <b>world</b>!</p>`}</C> sa zmení na{" "}
            <C>{`{"p": {"#text": "Hello !", "b": "world"}}`}</C>. Pozícia textu voči podradeným
            elementom sa nezachová, takže toto mapovanie sa hodí skôr na dátové XML než na
            dokumenty ako XHTML.
          </Item>
          <Item>
            <strong>Komentáre a CDATA.</strong> Komentáre sa ignorujú. Obsah CDATA sa zachová ako
            obyčajný text: <C>{`<a><![CDATA[x < y]]></a>`}</C> dá <C>{`"a": "x < y"`}</C>.
          </Item>
          <Item>
            <strong>Biele znaky.</strong> Text sa oreže na oboch koncoch.
          </Item>
          <Item>
            <strong>Menné priestory.</strong> Názvy s predponou ako <C>soap:Body</C> sa zachovajú
            tak, ako sú napísané, a deklarácie <C>xmlns</C> sa zobrazia ako obyčajné atribúty.
          </Item>
          <Item>
            <strong>Chybné XML.</strong> Hlásenie začína na <C>Neplatné XML:</C> a za ním
            nasleduje vlastné hlásenie prehliadača, ktoré pomenuje problém, napríklad neuzavretý
            tag. Znenie sa v Chrome, Firefoxe a Safari líši.
          </Item>
        </List>
        <P>
          Parser je{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/DOMParser">DOMParser</Ext>{" "}
          prehliadača v režime XML, ktorý vyžaduje správnu štruktúru (well-formedness) podľa{" "}
          <Ext href="https://www.w3.org/TR/xml/">XML 1.0</Ext>. Ak chcete nájsť presný riadok
          syntaktickej chyby, preženite dokument cez{" "}
          <ToolLink id="xml-formatter" locale="sk">
            XML formátovač
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Preveďte JSON na XML">
        <P>
          Písanie do poľa JSON znova zostaví XML s odsadením 2 medzery podľa tých istých pravidiel
          v opačnom smere: z <C>@attributes</C> sa stanú atribúty, z <C>#text</C> text, z poľa
          opakované elementy a z <C>null</C> samouzatvárací tag. V texte sa <C>&amp;</C>,{" "}
          <C>&lt;</C> a <C>&gt;</C> zapíšu ako <C>&amp;amp;</C>, <C>&amp;lt;</C> a{" "}
          <C>&amp;gt;</C> a hodnoty atribútov navyše escapujú <C>&quot;</C> ako{" "}
          <C>&amp;quot;</C>, takže výsledok má vždy správnu štruktúru.
        </P>
        <Pre label="JSON na XML">{`{"book":{"@attributes":{"id":"42"},"title":"Dune","tag":["scifi","classic"],"price":{"@attributes":{"currency":"EUR"},"#text":"9.99"},"draft":null}}

<book id="42">
  <title>Dune</title>
  <tag>scifi</tag>
  <tag>classic</tag>
  <price currency="EUR">9.99</price>
  <draft />
</book>`}</Pre>
        <Pre label="Escapovaný text a atribúty">{`{"note":{"@attributes":{"title":"\\"Q&A\\""},"text":"x < y & z"}}

<note title="&quot;Q&amp;A&quot;">
  <text>x &lt; y &amp; z</text>
</note>`}</Pre>
        <List>
          <Item>
            XML má jediný koreňový element. Objekt JSON s jedným kľúčom na najvyššej úrovni použije
            tento kľúč ako koreň. Pri viacerých kľúčoch na najvyššej úrovni alebo pri jednom kľúči
            s poľom sa elementy zabalia do <C>&lt;root&gt;</C>: <C>{`{"a":1,"b":2}`}</C> dá{" "}
            <C>{`<root>`}</C> obsahujúci <C>{`<a>1</a>`}</C> a <C>{`<b>2</b>`}</C>. Pole na
            najvyššej úrovni sa zabalí rovnako, s jedným <C>&lt;item&gt;</C> pre každú položku.
          </Item>
          <Item>
            <C>#text</C> vedľa podradených elementov sa zapíše na samostatný riadok pred ne:{" "}
            <C>{`{"p":{"#text":"Hello !","b":"world"}}`}</C> dá <C>{`<p>`}</C> s riadkom{" "}
            <C>Hello !</C> a za ním <C>{`<b>world</b>`}</C>.
          </Item>
          <Item>
            Kľúče musia byť platné názvy XML; kľúč s medzerou vytvorí neplatný tag.
          </Item>
        </List>
      </Section>

      <Section title="Beží vo vašom prehliadači">
        <P>
          Oba smery bežia vo vašom prehliadači; XML parsuje vstavaný parser prehliadača a nič sa
          neodosiela na server ani neukladá.
        </P>
      </Section>

      <Section title="Súvisiace nástroje">
        <List>
          <Item>
            <ToolLink id="xml-formatter" locale="sk">
              XML formátovač
            </ToolLink>{" "}
            odsadí XML a skontroluje, či má správnu štruktúru.
          </Item>
          <Item>
            <ToolLink id="json-formatter" locale="sk">
              JSON formátovač
            </ToolLink>{" "}
            overí stranu JSON a{" "}
            <ToolLink id="json-path" locale="sk">
              Vyhľadávač JSON Path
            </ToolLink>{" "}
            vytiahne z výsledku jednotlivé hodnoty.
          </Item>
          <Item>
            <ToolLink id="json-yaml" locale="sk">
              JSON na YAML
            </ToolLink>{" "}
            a{" "}
            <ToolLink id="csv-json" locale="sk">
              CSV na JSON
            </ToolLink>{" "}
            pokrývajú ďalšie dátové formáty.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako previesť XML na JSON?",
      answer:
        "Vložte XML do poľa XML a JSON sa počas písania zobrazí nižšie. Atribúty idú do objektu @attributes, z opakovaných elementov sa stanú polia a z elementov iba s textom reťazce.",
    },
    {
      question: "Ako sú atribúty XML zobrazené v JSON?",
      answer:
        "Pod kľúčom @attributes v objekte elementu, ako reťazce. Ak má element aj text, text ide pod kľúč #text vedľa neho.",
    },
    {
      question: "Prečo sú čísla vo výstupe JSON reťazce?",
      answer:
        "XML nemá dátové typy pre obsah elementov ani atribúty, takže každá hodnota je text. Prevodník ich ponechá ako reťazce namiesto hádania, ktoré z nich sú čísla.",
    },
    {
      question: "Prečo je hodnota poľa niekedy pole a niekedy nie?",
      answer:
        "Podradený element, ktorý sa vyskytne raz, sa stane jednou hodnotou, a ten, ktorý sa vyskytne viackrát, sa stane poľom. Kód, ktorý JSON číta, by mal zvládnuť oba tvary.",
    },
    {
      question: "Môžem previesť JSON späť na XML?",
      answer:
        "Áno. Napíšte alebo vložte JSON do poľa JSON, alebo stlačte Prehodiť, aby bol JSON hore. Jeden kľúč na najvyššej úrovni sa stane koreňovým elementom, viacero kľúčov sa zabalí do elementu <root> a &, < a > v hodnotách sa escapujú, aby XML malo správnu štruktúru.",
    },
  ],
};
