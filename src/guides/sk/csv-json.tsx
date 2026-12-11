import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every output and error message below is asserted in
// src/tools/__tests__/csv-json-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Prevodník CSV na JSON a JSON späť na CSV",
  features: [
    "Prevod CSV na pole objektov JSON počas písania",
    "Prevod poľa objektov JSON späť na CSV",
    "Oddeľovač čiarka, bodkočiarka alebo tabulátor",
    "Prvý riadok ako hlavičky alebo vygenerované názvy column1, column2",
    "Polia v úvodzovkách s oddeľovačmi, zdvojenými úvodzovkami a zalomeniami riadkov",
    "Tlačidlo na prehodenie smeru prevodu",
  ],
  body: (
    <>
      <Section title="Prevod CSV na JSON">
        <P>
          Vložte CSV do poľa <strong>CSV</strong> a v poli <strong>JSON</strong> sa počas písania
          objaví pole JSON, jeden objekt na riadok, pekne naformátované s odsadením 2 medzery.
          Úprava poľa JSON prevádza opačným smerom. Nad poliami sú dve skupiny možností:
        </P>
        <List>
          <Item>
            <strong>Oddeľovač</strong>: <strong>Čiarka (,)</strong>,{" "}
            <strong>Bodkočiarka (;)</strong> alebo <strong>Tabulátor</strong>. Platí pre oba
            smery.
          </Item>
          <Item>
            <strong>Prvý riadok</strong>: <strong>Obsahuje hlavičky</strong> použije prvý riadok
            ako názvy vlastností; <strong>Bez hlavičiek</strong> ho považuje za dáta a stĺpce
            pomenuje <C>column1</C>, <C>column2</C> a tak ďalej.
          </Item>
        </List>
        <P>
          Zmena možnosti spustí nový prevod z poľa, ktoré ste upravili naposledy. Okrúhle
          tlačidlo <strong>Prehodiť</strong> obráti smer: pole, ktoré bolo dole, sa presunie hore
          ako zdroj a znova sa prevedie, takže spodné pole vždy zodpovedá hornému. Prehodenie{" "}
          <C>{`name,note`}</C> a <C>{`Ada," hi, there "`}</C> dá hore pole JSON a pod neho
          zapíše späť tie isté dva riadky CSV.
        </P>
        <Pre label="CSV">{`name,city,note
Ada,London,"says ""hi"""
"Turing, Alan",Wilmslow,`}</Pre>
        <Pre label="JSON">{`[
  {
    "name": "Ada",
    "city": "London",
    "note": "says \\"hi\\""
  },
  {
    "name": "Turing, Alan",
    "city": "Wilmslow",
    "note": ""
  }
]`}</Pre>
      </Section>

      <Section title="Pravidlá úvodzoviek v CSV">
        <P>
          CSV nemá striktný štandard, ale väčšina nástrojov sa riadi{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4180">RFC 4180</Ext>: pole, ktoré obsahuje
          oddeľovač alebo dvojité úvodzovky, sa obalí do dvojitých úvodzoviek a úvodzovka vnútri
          sa zapíše dvakrát. Prevodník číta aj zapisuje polia týmto spôsobom, ako ukazuje príklad
          vyššie: <C>&quot;Turing, Alan&quot;</C> zostane jednou hodnotou a z{" "}
          <C>&quot;says &quot;&quot;hi&quot;&quot;&quot;</C> sa stane{" "}
          <C>says &quot;hi&quot;</C>.
        </P>
        <P>
          Možnosť bodkočiarky je určená pre súbory z tabuľkových procesorov v jazykových
          nastaveniach, ktoré používajú čiarku ako desatinný oddeľovač. Keď je vybraná <strong>Bodkočiarka (;)</strong>, desatinné čiarky zostanú vo svojich
          hodnotách:
        </P>
        <Pre label="Bodkočiarka (;)">{`name;price
Tea;1,50
Cake;3,20

[
  {
    "name": "Tea",
    "price": "1,50"
  },
  {
    "name": "Cake",
    "price": "3,20"
  }
]`}</Pre>
      </Section>

      <Section title="Hraničné prípady">
        <Table
          caption="Ako prevodník spracúva nezvyčajné CSV"
          head={["Vstup", "Výsledok"]}
          rows={[
            ["Každá hodnota", <span key="s">Reťazec, aj čísla: <C>&quot;1815&quot;</C></span>],
            ["Medzery okolo hodnoty bez úvodzoviek", "Orezané"],
            ["Medzery vnútri hodnoty v úvodzovkách", <span key="q">Zachované: <C>&quot; Ada &quot;</C> zostane <C>&quot; Ada &quot;</C></span>],
            ["Riadok s menším počtom buniek ako hlavička", <span key="f">Chýbajúce bunky sa stanú <C>&quot;&quot;</C></span>],
            ["Riadok s väčším počtom buniek ako hlavička", <span key="m">Zachované pod <C>column3</C>, <C>column4</C> a tak ďalej podľa ich pozície</span>],
            ["Zalomenie riadku vnútri poľa v úvodzovkách", "Zachované vnútri hodnoty"],
            ["Prázdne riadky a konce riadkov Windows (CRLF)", "Prázdne riadky sa preskočia, CRLF funguje ako LF"],
            ["Úvodzovka, ktorá sa nikdy neuzavrie", <C key="u">Neuzavreté úvodzovky: pole v úvodzovkách, ktoré začína na riadku 2, nikdy nekončí</C>],
            ["Prázdny vstup alebo vstup iba s bielymi znakmi", <C key="e">Vstup CSV je prázdny</C>],
          ]}
        />
        <P>
          Zalomenia riadkov sú dôležité pri exportoch so stĺpcami s voľným textom, ako sú
          komentáre alebo adresy. Pole v úvodzovkách môže zaberať niekoľko riadkov a stále dá
          jednu hodnotu:
        </P>
        <Pre label="Zalomenie riadku v úvodzovkách">{`name,bio
Ada,"line one
line two"
Alan,computing

[
  {
    "name": "Ada",
    "bio": "line one\\nline two"
  },
  {
    "name": "Alan",
    "bio": "computing"
  }
]`}</Pre>
        <P>
          Bunky za hlavičkou sa nezahodia. Riadok <C>1,2,3</C> pod hlavičkou <C>a,b</C> dá{" "}
          <C>{`{"a": "1", "b": "2", "column3": "3"}`}</C>, takže riadok s oddeľovačom bez
          úvodzoviek vynikne namiesto toho, aby potichu stratil dáta. Ak úvodzovka otvorí pole a
          nikdy sa neuzavrie, prevodník sa zastaví a uvedie riadok, na ktorom úvodzovka začala,
          namiesto toho, aby zvyšok súboru prečítal ako jednu hodnotu.
        </P>
      </Section>

      <Section title="Prevod JSON na CSV">
        <P>
          Vložte pole objektov JSON do poľa JSON. Riadok hlavičky obsahuje každý kľúč nájdený v
          ktoromkoľvek objekte v poradí prvého výskytu a objekty bez daného kľúča dostanú prázdnu
          bunku. Hodnoty, ktoré obsahujú oddeľovač, dvojité úvodzovky, zalomenie riadku alebo
          medzery na začiatku či konci, sa dajú do úvodzoviek, takže spätné načítanie CSV dá tie
          isté reťazce.
        </P>
        <Pre label="JSON na CSV">{`[{"name":"Ada","born":1815,"tags":["math","poetry"]},{"name":"Alan","field":"computing","meta":{"x":1}}]

name,born,tags,field,meta
Ada,1815,"[""math"",""poetry""]",,
Alan,,,computing,"{""x"":1}"`}</Pre>
        <P>
          Vnorené polia a objekty sa zapíšu ako kompaktný text JSON v jednej bunke, takže sa
          nestratia žiadne dáta; spätné načítanie takého CSV dá text JSON ako reťazec. Položky
          poľa, ktoré nie sú objektmi, napríklad <C>[1,&quot;two&quot;,null]</C>, idú do stĺpca{" "}
          <C>value</C>, každá do vlastného riadku, a prázdna hodnota v jednostĺpcovom súbore sa
          zapíše ako <C>&quot;&quot;</C>, aby sa riadok nepovažoval za prázdny. Keď je vybraný{" "}
          <strong>Tabulátor</strong>, <C>{`[{"name":"Ada","born":1815}]`}</C> dá hlavičku{" "}
          <C>name</C>, <C>born</C> oddelenú tabulátorom a riadok <C>Ada</C>, <C>1815</C>, ktorý
          sa dá vložiť priamo do buniek tabuľky.
        </P>
        <P>
          Hodnota JSON, ktorá nie je pole, zobrazí <C>JSON musí byť pole objektov</C>, prázdne
          pole zobrazí <C>Pole JSON je prázdne</C> a neplatné JSON zobrazí správu parsera
          prehliadača.
        </P>
      </Section>

      <Section title="Súkromné v predvolenom nastavení">
        <P>
          Parsovanie aj prevod prebiehajú vo vašom prehliadači. Nástroj dáta nenahráva ani
          neukladá, takže sa hodí aj na exporty so záznamami zákazníkov alebo internými číslami
          na zariadení, ktorému dôverujete.
        </P>
      </Section>

      <Section title="Súvisiace nástroje">
        <List>
          <Item>
            <ToolLink id="json-to-table" locale="sk">
              JSON na CSV
            </ToolLink>{" "}
            je jednosmerný prevodník s tlačidlom na konverziu a výstupom oddeleným čiarkami.
          </Item>
          <Item>
            <ToolLink id="json-formatter" locale="sk">
              JSON formátovač
            </ToolLink>{" "}
            overí JSON pred prevodom a{" "}
            <ToolLink id="json-path" locale="sk">
              JSON path
            </ToolLink>{" "}
            vytiahne pole z väčšej odpovede.
          </Item>
          <Item>
            <ToolLink id="json-yaml" locale="sk">
              JSON na YAML
            </ToolLink>{" "}
            a{" "}
            <ToolLink id="json-toon" locale="sk">
              JSON na TOON
            </ToolLink>{" "}
            zapíšu tie isté záznamy v iných formátoch.
          </Item>
          <Item>
            <ToolLink id="remove-duplicates" locale="sk">
              Odstránenie duplikátov
            </ToolLink>{" "}
            a{" "}
            <ToolLink id="line-sorter" locale="sk">
              zoraďovač riadkov
            </ToolLink>{" "}
            upracú stĺpec hodnôt.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako previesť CSV na JSON?",
      answer:
        "Vložte CSV do poľa CSV. Keď je vybrané Obsahuje hlavičky, prvý riadok dá názvy vlastností a každý ďalší riadok sa stane jedným objektom v poli JSON. Ak váš súbor používa iný oddeľovač, vyberte Bodkočiarka (;) alebo Tabulátor.",
    },
    {
      question: "Prečo sú čísla vo výstupe JSON reťazce?",
      answer:
        "CSV nemá dátové typy, takže prevodník ponechá každú hodnotu ako reťazec, napríklad \"1815\". Polia, ktoré potrebujete ako čísla, preveďte vo vlastnom kóde.",
    },
    {
      question: "Čo ak moje CSV nemá riadok s hlavičkou?",
      answer:
        "Vyberte Bez hlavičiek. Prvý riadok sa potom považuje za dáta a vlastnosti sa pomenujú column1, column2 a tak ďalej až po najširší riadok.",
    },
    {
      question: "Zvláda prevodník čiarky a úvodzovky vnútri hodnôt?",
      answer:
        "Áno. Hodnota obalená v dvojitých úvodzovkách môže obsahovať oddeľovač a dve dvojité úvodzovky vnútri nej predstavujú jednu. Hodnota v úvodzovkách môže zaberať aj niekoľko riadkov a stále zostane jednou hodnotou.",
    },
    {
      question: "Môžem tu previesť aj JSON na CSV?",
      answer:
        "Áno. Vložte pole objektov JSON do poľa JSON. Hlavička obsahuje každý kľúč z ktoréhokoľvek objektu, chýbajúce hodnoty sú prázdne, vnorené polia a objekty sa zapíšu ako text JSON a použije sa vybraný oddeľovač. Prehodiť presunie pole JSON hore.",
    },
  ],
};
