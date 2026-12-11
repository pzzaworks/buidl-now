import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every output and error message below is asserted in
// src/tools/__tests__/json-toon-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Prevodník JSON na TOON pre prompty LLM",
  features: [
    "Prevod JSON na TOON počas písania podľa špecifikácie TOON",
    "Polia objektov s rovnakými kľúčmi zapísané ako jedna hlavička plus dátové riadky",
    "Prevod akéhokoľvek dokumentu TOON späť na JSON s kontrolou dĺžok a riadkov",
    "Zachováva poradie kľúčov a hodnoty v úvodzovkách ako \"007\" ponecháva ako reťazce",
    "Tlačidlo Prehodiť zmení výstup na vstup a prevedie opačným smerom",
  ],
  body: (
    <>
      <Section title="Prevod JSON na TOON">
        <P>
          Vložte JSON do poľa <strong>JSON</strong> a pole <strong>TOON</strong> pod ním sa
          vyplní počas písania. Funguje to aj opačne: napíšte TOON do dolného poľa a JSON sa
          zostaví znova, naformátovaný s odsadením 2 medzery. Okrúhle tlačidlo{" "}
          <strong>Prehodiť</strong> otočí smer: TOON sa presunie hore ako vstup a JSON pod ním sa z
          tohto TOON prevedie znova. Pod poľami <strong>O formáte TOON</strong> zhŕňa myšlienku,
          na ktorej formát stojí.
        </P>
        <P>
          Najväčšiu úsporu prinášajú polia objektov, ktoré majú všetky rovnaké kľúče. Namiesto
          opakovania každého kľúča v každom objekte sa kľúče deklarujú raz a nasleduje jeden riadok
          hodnôt pre každý objekt:
        </P>
        <Pre label="JSON">{`{"users":[{"id":1,"name":"Ada","role":"admin"},{"id":2,"name":"Bob","role":"user"}]}`}</Pre>
        <Pre label="TOON">{`users[2]{id,name,role}:
  1,Ada,admin
  2,Bob,user`}</Pre>
        <P>
          <C>[2]</C> je počet riadkov a <C>{`{id,name,role}`}</C> uvádza polia. JSON vyššie má aj
          po minifikácii 84 znakov; verzia v TOON má 50. Tokeny nie sú znaky, ale pre jazykový
          model stoja opakované kľúče, úvodzovky a zložené zátvorky JSON tokeny v každom riadku a
          práve tie TOON odstraňuje.
        </P>
      </Section>

      <Section title="Čo je TOON">
        <P>
          TOON, Token-Oriented Object Notation, je textové kódovanie dátového modelu JSON určené na
          odovzdávanie štruktúrovaných dát veľkým jazykovým modelom. Kombinuje odsadenie podobné
          YAML pre objekty s riadkami podobnými CSV pre uniformné polia. Formát opisuje{" "}
          <Ext href="https://github.com/toon-format/spec/blob/main/SPEC.md">špecifikácia TOON</Ext>
          {" "}a tento nástroj prevádza pomocou jej referenčnej implementácie{" "}
          <Ext href="https://github.com/toon-format/toon">toon-format/toon</Ext>, ktorá sa riadi
          verziou 4.4 špecifikácie.
        </P>
        <P>
          Úspora závisí od tvaru dát. Najviac sa zmenšia dlhé polia plochých záznamov s rovnakými
          kľúčmi. Hlboko vnorené objekty alebo polia, v ktorých má každá položka iné kľúče, získajú
          málo a pri nich môže byť obyčajný minifikovaný JSON rovnako kompaktný.
        </P>
      </Section>

      <Section title="Ako sa z JSON stáva TOON">
        <P>
          Podoba každej hodnoty vyplýva z jej tvaru, ako to vyžaduje špecifikácia. Kľúče si
          zachovajú poradie, ktoré majú v JSON, a stĺpce tabuľky nasledujú poradie kľúčov prvého
          objektu:
        </P>
        <Pre label="Pole na najvyššej úrovni">{`[{"sku":"A1","qty":2,"price":9.99},{"sku":"B2","qty":1,"price":14.5}]

[2]{sku,qty,price}:
  A1,2,9.99
  B2,1,14.5`}</Pre>
        <Table
          caption="Tvary JSON a TOON, ktorý z nich tento nástroj zapíše"
          head={["JSON", "TOON"]}
          rows={[
            [<C key="j">{`{"city":"London"}`}</C>, <C key="t">city: London</C>],
            [<C key="j">{`{"tags":["math","poetry"]}`}</C>, <C key="t">tags[2]: math,poetry</C>],
            [<C key="j">{`{"empty":[]}`}</C>, <C key="t">empty: []</C>],
            [<C key="j">{`{"obj":{}}`}</C>, <C key="t">obj:</C>],
            [<C key="j">{`[{"a":1},{"b":2}]`}</C>, <C key="t">{`[2]: ďalej - a: 1, potom - b: 2`}</C>],
          ]}
        />
        <P>
          Vnorené objekty sa odsadzujú o 2 medzery ako v YAML. Pole, ktorého objekty majú rôzne
          kľúče, sa stane zoznamom s jednou položkou <C>- </C> na každý prvok a prvé pole je na
          riadku s pomlčkou:
        </P>
        <Pre label="Objekty s rôznymi kľúčmi">{`[2]:
  - a: 1
  - b: 2`}</Pre>
        <P>
          Ďalšie dve formy tabuliek šetria miesto pri štruktúrovaných záznamoch. Keď stĺpec obsahuje
          objekty, ktoré majú všetky rovnaké kľúče, tieto kľúče idú do hlavičky a riadok zostane
          plochý. Objekt, ktorého hodnoty sú uniformné objekty, sa stane tabuľkou s kľúčmi,
          označenou dvojbodkou v <C>[2:]</C>, s kľúčom položky na začiatku každého riadku:
        </P>
        <Pre label="Vnorené polia a riadky s kľúčmi">{`{"orders":[{"id":1,"customer":{"name":"Ada","country":"DK"},"total":99},{"id":2,"customer":{"name":"Bob","country":"UK"},"total":149}]}

orders[2]{id,customer{name,country},total}:
  1,Ada,DK,99
  2,Bob,UK,149

{"users":{"alice":{"age":30,"city":"Berlin"},"bob":{"age":25,"city":"Oslo"}}}

users[2:]{age,city}:
  alice: 30,Berlin
  bob: 25,Oslo`}</Pre>
        <List>
          <Item>
            Reťazce sa dávajú do úvodzoviek iba vtedy, keby sa inak prečítali ako niečo iné:
            prázdne reťazce, reťazce, ktoré vyzerajú ako číslo, <C>true</C>, <C>false</C> alebo{" "}
            <C>null</C>, reťazce s čiarkou, dvojbodkou, úvodzovkou, hranatou alebo zloženou
            zátvorkou a reťazce, ktoré sa začínajú <C>-</C> alebo <C>#</C>. Takže{" "}
            <C>{`[{"id":"007","note":"a, b"},{"id":"008","note":""}]`}</C> dá riadky{" "}
            <C>&quot;007&quot;,&quot;a, b&quot;</C> a <C>&quot;008&quot;,&quot;&quot;</C> a{" "}
            <C>{`{"flag":"true"}`}</C> dá <C>flag: &quot;true&quot;</C>.
          </Item>
          <Item>
            Prázdny objekt JSON dá prázdny dokument TOON, ako to vyžaduje špecifikácia.
          </Item>
        </List>
      </Section>

      <Section title="Prevod TOON späť na JSON">
        <P>
          Pole TOON prečíta akýkoľvek dokument TOON: riadky kľúč-hodnota ako <C>name: Ada</C>,
          vnorené objekty, inline polia, zoznamy aj obe formy tabuliek. Čísla bez úvodzoviek,{" "}
          <C>true</C>, <C>false</C> a <C>null</C> sa stanú príslušnými typmi JSON; všetko ostatné
          zostane reťazcom.
        </P>
        <Pre label="TOON na JSON">{`users[2]{id,name,role}:
  1,Ada,admin
  2,Bob,user

{
  "users": [
    {
      "id": 1,
      "name": "Ada",
      "role": "admin"
    },
    {
      "id": 2,
      "name": "Bob",
      "role": "user"
    }
  ]
}`}</Pre>
        <List>
          <Item>
            Hodnoty v úvodzovkách zostanú reťazcami a rovnako aj čísla s úvodnou nulou: riadky{" "}
            <C>&quot;007&quot;,&quot;a, b&quot;</C> a <C>008,</C> dajú{" "}
            <C>{`{"id": "007", "note": "a, b"}`}</C> a <C>{`{"id": "008", "note": ""}`}</C>.
          </Item>
          <Item>
            Čítanie je prísne, ako to špecifikácia predvolene vyžaduje. Riadky sa spoliehajú na
            odsadenie 2 medzery a deklarované dĺžky aj šírky riadkov sa kontrolujú.
          </Item>
        </List>
        <Table
          caption="Vstup TOON, ktorý zlyhá, a hlásenie, ktoré vyvolá"
          head={["Vstup", "Hlásenie"]}
          rows={[
            [
              <C key="i">users[3]{"{id,name}"}: s 2 riadkami</C>,
              <C key="m">Nepodarilo sa spracovať TOON: Line 3: Expected 3 tabular rows, but got 2</C>,
            ],
            [
              <C key="i">1,Ada,x pod users[2]{"{id,name}"}:</C>,
              <C key="m">Nepodarilo sa spracovať TOON: Line 2: Expected 2 tabular row values, but got 3</C>,
            ],
            [
              <C key="i">name: Ada, potom name: Bob</C>,
              <C key="m">Nepodarilo sa spracovať TOON: Line 2: Duplicate sibling key &quot;name&quot;</C>,
            ],
          ]}
        />
      </Section>

      <Section title="Súkromné v predvolenom nastavení">
        <P>
          Prevod beží vo vašom prehliadači a nerobí žiadne sieťové požiadavky, takže dáta, ktoré
          pripravujete pre prompt, sa nikam neposielajú, kým ich sami nevložíte do modelu.
        </P>
      </Section>

      <Section title="Súvisiace nástroje">
        <List>
          <Item>
            <ToolLink id="json-formatter" locale="sk">
              JSON formátovač
            </ToolLink>{" "}
            overí a minifikuje JSON, teda základ, s ktorým TOON porovnávať.
          </Item>
          <Item>
            <ToolLink id="csv-json" locale="sk">
              CSV na JSON
            </ToolLink>{" "}
            zmení exporty z tabuľkových procesorov na polia objektov, ktoré TOON komprimuje
            najlepšie.
          </Item>
          <Item>
            <ToolLink id="json-yaml" locale="sk">
              JSON na YAML
            </ToolLink>{" "}
            je alternatíva založená na odsadení pre vnorené dáta.
          </Item>
          <Item>
            <ToolLink id="text-analyzer" locale="sk">
              Analyzátor textu
            </ToolLink>{" "}
            spočíta znaky a slová vo výsledku.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Čo je TOON?",
      answer:
        "TOON, Token-Oriented Object Notation, je kompaktné textové kódovanie dát JSON pre prompty jazykových modelov. Polia objektov s rovnakými kľúčmi zapisuje ako jednu hlavičku so zoznamom polí, napríklad users[2]{id,name,role}:, za ktorou nasleduje jeden riadok s hodnotami oddelenými čiarkami pre každý objekt.",
    },
    {
      question: "O koľko je TOON menší než JSON?",
      answer:
        "Závisí to od dát. Najviac sa zmenšia veľké polia plochých objektov s rovnakými kľúčmi, pretože kľúče sa zapíšu iba raz. V príklade na tejto stránke sa z 84 znakov minifikovaného JSON stane 50 znakov TOON. Vnorené alebo nepravidelné dáta ušetria oveľa menej.",
    },
    {
      question: "Môžem previesť TOON späť na JSON?",
      answer:
        "Áno. Napíšte alebo vložte TOON do poľa TOON a JSON sa zobrazí nad ním. Čítanie sa riadi špecifikáciou TOON v prísnom režime, takže nesprávny počet riadkov, riadok s príliš veľa bunkami alebo opakovaný kľúč zobrazí chybu s číslom riadku.",
    },
    {
      question: "Je výstup kompatibilný s inými parsermi TOON?",
      answer:
        "Áno. Nástroj používa referenčnú implementáciu špecifikácie TOON vo verzii 4.4, takže výstup používa štandardný tvar hlavičky, zachováva poradie kľúčov a polia jednoduchých hodnôt zapisuje inline, napríklad tags[2]: math,poetry.",
    },
  ],
};
