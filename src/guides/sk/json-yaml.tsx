import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every output and error message below is asserted in
// src/tools/__tests__/json-yaml-guide.test.tsx (JSON parser messages as produced by V8).

export const guide: ToolGuide = {
  heading: "Prevodník JSON na YAML a YAML späť na JSON",
  features: [
    "Prevod JSON na YAML v blokovom štýle počas písania",
    "Prevod YAML späť na JSON s odsadením 2 medzery",
    "Obojsmerná úprava: píšte do ktoréhokoľvek poľa",
    "Dáva do úvodzoviek reťazce, ktoré by sa inak prečítali ako čísla, booleovské hodnoty, null alebo dátumy",
    "Úplné čítanie YAML 1.2: zoznamy mapovaní, flow štýl, komentáre, blokové reťazce, kotvy a merge kľúče",
    "Chybové hlásenia s riadkom a stĺpcom",
    "Tlačidlo Prehodiť na otočenie smeru a prevod",
  ],
  body: (
    <>
      <Section title="Prevod medzi JSON a YAML">
        <P>
          Stránka má dve polia, <strong>JSON</strong> hore a <strong>YAML</strong> pod ním.
          Napíšte alebo vložte text do ktoréhokoľvek z nich a druhé sa aktualizuje počas písania.
          Z JSON sa stane YAML s odsadením 2 medzery na úroveň; z YAML sa stane JSON pekne
          naformátovaný s 2 medzerami.
        </P>
        <Pre label="JSON">{`{"name":"Ada","born":1815,"active":false,"languages":["English","French"],"address":{"city":"London","zip":null}}`}</Pre>
        <Pre label="YAML">{`name: Ada
born: 1815
active: false
languages:
  - English
  - French
address:
  city: London
  zip: null`}</Pre>
        <P>
          Z objektov sa stanú odsadené bloky <C>key: value</C> a z polí zoznamy s položkami{" "}
          <C>- </C>. Objekt vnútri poľa začína na riadku s pomlčkou:
        </P>
        <Pre label="Pole objektov">{`{"users":[{"name":"Ada","born":1815},{"name":"Alan","born":1912}]}

users:
  - name: Ada
    born: 1815
  - name: Alan
    born: 1912`}</Pre>
        <P>
          Okrúhle tlačidlo medzi poľami, <strong>Prehodiť</strong>, otočí smer: pole YAML sa
          presunie hore a JSON pod ním sa z tohto YAML prevedie znova. Ďalším stlačením vrátite
          JSON hore. Obe polia zostávajú v oboch prípadoch upraviteľné.
        </P>
      </Section>

      <Section title="JSON a YAML v skratke">
        <P>
          <Ext href="https://www.rfc-editor.org/rfc/rfc8259">JSON</Ext> používa zložené a hranaté
          zátvorky a reťazce v úvodzovkách. <Ext href="https://yaml.org/spec/1.2.2/">YAML 1.2</Ext>{" "}
          opisuje tie isté dáta odsadením a bol navrhnutý ako nadmnožina JSON, takže väčšina
          parserov YAML prečíta aj JSON. YAML v blokovom štýle je to, čo ľudia zvyčajne píšu ručne
          v konfiguračných súboroch. Tabuľka ukazuje, ako si zodpovedajú hlavné časti:
        </P>
        <Table
          caption="JSON a YAML, ktorý tento nástroj zapíše"
          head={["JSON", "YAML zapísaný nástrojom"]}
          rows={[
            [<C key="j">{`{"city":"London"}`}</C>, <C key="y">city: London</C>],
            [<C key="j">true, false, null</C>, <C key="y">true, false, null</C>],
            [<C key="j">1815</C>, <C key="y">1815</C>],
            [<C key="j">{`"1.0"`}</C>, <C key="y">&apos;1.0&apos;</C>],
            [<C key="j">{`[]`}</C>, <C key="y">{`[]`}</C>],
          ]}
        />
      </Section>

      <Section title="Reťazce si zachovajú svoj typ">
        <P>
          Obyčajné reťazce sa zapisujú bez úvodzoviek. Reťazec, ktorý by parser YAML prečítal ako
          niečo iné alebo ktorý obsahuje syntax YAML, sa zapíše v jednoduchých úvodzovkách, aby
          pri spätnom čítaní YAML zostal reťazcom:
        </P>
        <Pre label="Reťazce, ktoré potrebujú úvodzovky">{`{"version":"1.0","note":"a: b","answer":"yes","date":"2024-01-01","empty":"","list":[],"obj":{}}

version: '1.0'
note: 'a: b'
answer: 'yes'
date: '2024-01-01'
empty: ''
list: []
obj: {}`}</Pre>
        <List>
          <Item>
            <C>&apos;1.0&apos;</C> by inak bolo číslo 1 a <C>&apos;yes&apos;</C> a{" "}
            <C>&apos;2024-01-01&apos;</C> sú v úvodzovkách, pretože parsery YAML 1.1, ktoré stále
            používa veľa nástrojov, ich čítajú ako booleovskú hodnotu a dátum.
          </Item>
          <Item>
            <C>&apos;a: b&apos;</C> je v úvodzovkách, pretože dvojbodka nasledovaná medzerou by
            začala nové mapovanie.
          </Item>
          <Item>
            Prázdne reťazce, polia a objekty sa zapíšu ako <C>&apos;&apos;</C>, <C>[]</C> a{" "}
            <C>{`{}`}</C>, aby sa nezmenili na <C>null</C>.
          </Item>
        </List>
        <P>Z reťazca so zalomeniami riadkov sa stane literálový blok:</P>
        <Pre label="Viacriadkový reťazec">{`{"script":"echo one\\necho two"}

script: |-
  echo one
  echo two`}</Pre>
        <P>
          Neplatný JSON zobrazí hlásenie parsera prehliadača, napríklad{" "}
          <C>Expected double-quoted property name in JSON at position 15 (line 1 column 16)</C>{" "}
          pre <C>{`{"name": "Ada",}`}</C> v prehliadačoch založených na Chromiu.
        </P>
      </Section>

      <Section title="Čítanie YAML">
        <P>
          Smer z YAML do JSON používa úplný parser YAML 1.2 (js-yaml so schémou core). Zoznamy
          mapovaní, flow kolekcie aj komentáre za hodnotou fungujú:
        </P>
        <Pre label="YAML">{`users:
  - name: Ada
    born: 1815
tags: [a, b]
port: "8080"
url: https://example.com # home`}</Pre>
        <Pre label="JSON">{`{
  "users": [
    {
      "name": "Ada",
      "born": 1815
    }
  ],
  "tags": [
    "a",
    "b"
  ],
  "port": "8080",
  "url": "https://example.com"
}`}</Pre>
        <SubSection title="Blokové reťazce, kotvy a merge kľúče">
          <P>
            <C>|</C> zachová zalomenia riadkov a <C>&gt;</C> spojí riadky do jedného, takže{" "}
            <C>folded: &gt;</C> nad riadkami <C>one</C> a <C>two</C> dá{" "}
            <C>&quot;one two\n&quot;</C>, zatiaľ čo <C>literal: |</C> dá{" "}
            <C>&quot;one\ntwo\n&quot;</C>. Kotvy, aliasy a merge kľúče <C>&lt;&lt;</C>, bežné v
            súboroch Docker Compose a CI, sa vyhodnotia:
          </P>
          <Pre label="Merge kľúč">{`base: &base
  image: node
  port: 80
web:
  <<: *base
  port: 8080`}</Pre>
          <Pre label="JSON">{`{
  "base": {
    "image": "node",
    "port": 80
  },
  "web": {
    "image": "node",
    "port": 8080
  }
}`}</Pre>
        </SubSection>
        <SubSection title="Ako sa určujú typy hodnôt">
          <List>
            <Item>
              Úvodzovky sa odstránia iba okolo celej hodnoty, takže{" "}
              <C>title: &quot;It&apos;s fine&quot;</C> dá <C>&quot;It&apos;s fine&quot;</C>.
            </Item>
            <Item>
              Čísla bez úvodzoviek sú čísla: <C>version: 1.10</C> dá <C>1.1</C>. Ak chcete
              zachovať text, dajte ho do úvodzoviek, <C>&quot;1.10&quot;</C>.
            </Item>
            <Item>
              Používa sa schéma core z YAML 1.2, takže <C>yes</C>, <C>no</C>, <C>on</C> a{" "}
              <C>off</C> zostanú reťazcami a dátumy ako <C>2024-01-01</C> zostanú reťazcami,
              namiesto toho, aby sa previedli na timestampy.
            </Item>
            <Item>
              <C>.inf</C> a <C>.nan</C> nemajú v JSON obdobu a zmenia sa na <C>null</C>.
            </Item>
          </List>
        </SubSection>
        <SubSection title="Chyby">
          <P>
            Syntaktické chyby uvádzajú riadok a stĺpec a pod nimi sa vypíšu problematické riadky.
            Kľúč zopakovaný v tom istom mapovaní je chyba, ako to vyžaduje špecifikácia YAML:{" "}
            <C>a: 1</C> nasledované <C>a: 2</C> dá{" "}
            <C>Riadok 2, stĺpec 1: duplicated mapping key</C>. Pole JSON obsahuje jednu hodnotu,
            takže súbor s viacerými dokumentmi oddelenými <C>---</C> dá{" "}
            <C>expected a single document in the stream, but found more</C>;{" "}
            <ToolLink id="yaml-validator" locale="sk">
              validátor YAML
            </ToolLink>{" "}
            číta takéto súbory ako pole.
          </P>
        </SubSection>
      </Section>

      <Section title="Súkromné už v základe">
        <P>
          Oba smery bežia vo vašom prehliadači. Nástroj s vaším vstupom nerobí žiadnu sieťovú
          požiadavku a neukladá ho, takže konfiguračné súbory s názvami hostiteľov alebo internými
          nastaveniami zostanú vo vašom zariadení. Napriek tomu odstráňte zo súboru tajomstvá,
          napríklad API kľúče, skôr než ho na zdieľanom počítači kamkoľvek vložíte.
        </P>
      </Section>

      <Section title="Súvisiace nástroje">
        <List>
          <Item>
            <ToolLink id="json-formatter" locale="sk">
              Formátovač JSON
            </ToolLink>{" "}
            overí a pekne naformátuje stranu JSON.
          </Item>
          <Item>
            <ToolLink id="yaml-validator" locale="sk">
              Validátor YAML
            </ToolLink>{" "}
            skontroluje súbor YAML vrátane súborov s viacerými dokumentmi.
          </Item>
          <Item>
            <ToolLink id="toml-json" locale="sk">
              TOML na JSON
            </ToolLink>{" "}
            pokrýva ďalší bežný konfiguračný formát.
          </Item>
          <Item>
            <ToolLink id="xml-json" locale="sk">
              XML na JSON
            </ToolLink>{" "}
            a{" "}
            <ToolLink id="csv-json" locale="sk">
              CSV na JSON
            </ToolLink>{" "}
            prevádzajú dáta z iných formátov.
          </Item>
          <Item>
            <ToolLink id="text-comparer" locale="sk">
              Porovnávač textu
            </ToolLink>{" "}
            ukáže, čo sa zmenilo medzi dvoma verziami konfigurácie.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako prevediem JSON na YAML?",
      answer:
        "Vložte JSON do poľa JSON. Pole YAML sa vypĺňa počas písania, s odsadením 2 medzery, objektmi ako bloky key: value a poliami ako zoznamy s pomlčkami. Reťazce, ktoré by zmenili typ, napríklad \"1.0\" alebo \"yes\", sa dajú do úvodzoviek.",
    },
    {
      question: "Môžem týmto nástrojom previesť YAML na JSON?",
      answer:
        "Áno. Napíšte alebo vložte YAML do poľa YAML, alebo stlačte Prehodiť, aby sa presunulo hore. Nástroj používa úplný parser YAML 1.2, takže zoznamy mapovaní, flow štýl ako [a, b], komentáre, blokové reťazce | a >, kotvy aj merge kľúče fungujú. Duplicitné kľúče a syntaktické chyby sa hlásia s riadkom a stĺpcom.",
    },
    {
      question: "Prečo je môj reťazec v YAML v úvodzovkách?",
      answer:
        "Bez úvodzoviek by ho parser YAML prečítal ako iný typ alebo ako syntax YAML: \"1.0\" ako číslo, \"yes\" ako booleovskú hodnotu v YAML 1.1, \"2024-01-01\" ako dátum, \"a: b\" ako vnorené mapovanie. Úvodzovky zabezpečia, že pri spätnom čítaní YAML zostane reťazcom.",
    },
    {
      question: "Je YAML nadmnožinou JSON?",
      answer:
        "YAML 1.2 bol navrhnutý tak, aby platný JSON bol zároveň platným YAML, takže väčšina parserov YAML dokáže JSON čítať priamo. Prevod na YAML v blokovom štýle je hlavne o čitateľnosti.",
    },
  ],
};
