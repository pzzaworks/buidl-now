import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion and error message below is asserted in
// src/tools/__tests__/toml-json-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Prevodník TOML na JSON a JSON späť na TOML",
  features: [
    "TOML na JSON počas písania, s odsadením 2 medzery",
    "JSON na TOML počas písania, s tabuľkami a poliami tabuliek",
    "Parsovanie TOML 1.0 vrátane polí so zmiešanými typmi, miestnych časov a 64-bitových celých čísel",
    "Chyby parsera citujú problémový riadok so stieškou pod miestom chyby",
    "Tlačidlo na prehodenie obsahu dvoch polí",
    "Beží vo vašom prehliadači",
  ],
  body: (
    <>
      <Section title="Prevod TOML a JSON oboma smermi">
        <P>
          Vložte TOML do poľa <strong>TOML</strong> a pole <strong>JSON</strong> pod ním sa
          vypĺňa počas písania s odsadením 2 medzery. Funguje to aj opačne: upravte JSON a TOML
          sa prepíše. Okrúhle tlačidlo <strong>Prehodiť</strong> vymení oba texty bez ich
          prevodu. Keď sa text, ktorý píšete, nedá sparsovať, chyba sa zobrazí medzi poliami a
          druhá strana si ponechá posledný platný výsledok.
        </P>
        <Pre label="TOML (Cargo.toml)">{`
[package]
name = "my-app"
version = "0.1.0"
edition = "2021"

[dependencies]
serde = { version = "1.0", features = ["derive"] }
`}</Pre>
        <Pre label="JSON">{`
{
  "package": {
    "name": "my-app",
    "version": "0.1.0",
    "edition": "2021"
  },
  "dependencies": {
    "serde": {
      "version": "1.0",
      "features": [
        "derive"
      ]
    }
  }
}
`}</Pre>
        <P>
          Každá hlavička <C>[table]</C> sa stane vnoreným objektom JSON a objektmi sa stanú aj
          inline tabuľky ako <C>{"{ version = \"1.0\" }"}</C>. Pole tabuliek, zapísané ako
          opakované hlavičky <C>[[servers]]</C>, sa stane poľom objektov JSON.
        </P>
      </Section>

      <Section title="JSON na TOML">
        <P>
          Najprv idú jednoduché hodnoty, potom jedna sekcia <C>[section]</C> pre každý vnorený
          objekt a polia objektov sa stanú blokmi <C>[[array]]</C>:
        </P>
        <Pre label="JSON">{`
{"name":"app","port":8080,"debug":false,"tags":["web","api"],"database":{"host":"localhost","pool":5}}
`}</Pre>
        <Pre label="TOML">{`
name = "app"
port = 8080
debug = false
tags = [ "web", "api" ]

[database]
host = "localhost"
pool = 5
`}</Pre>
        <P>
          Čísla sa zapisujú ako obyčajné číslice, takže <C>8080</C> zostane <C>8080</C>. TOML
          nemá null, takže <C>null</C> kdekoľvek v JSON zastaví prevod so správou, ktorá ho
          pomenuje, napríklad{" "}
          <C>TOML nemá hodnotu null. Odstráňte servers[0].ip alebo mu priraďte hodnotu.</C>{" "}
          Kľúč odstráňte alebo mu dajte hodnotu, napríklad prázdny reťazec.
        </P>
      </Section>

      <Section title="Ako sa typy TOML mapujú na JSON">
        <P>
          TOML má viac typov ako JSON, takže niektoré hodnoty pri prevode zmenia formu. Parserom
          je <Ext href="https://github.com/squirrelchat/smol-toml">smol-toml</Ext>, ktorý
          implementuje <Ext href="https://toml.io/en/v1.0.0">TOML 1.0</Ext> vrátane polí so
          zmiešanými typmi, ako je <C>{`a = [1, "x"]`}</C>.
        </P>
        <Table
          caption="Hodnoty TOML a JSON, ktorý z nich vytvorí tento nástroj"
          head={["TOML", "JSON"]}
          rows={[
            [<C key="t">released = 1979-05-27T07:32:00Z</C>, <C key="j">{`"released": "1979-05-27T07:32:00.000Z"`}</C>],
            [<C key="t">off = 1979-05-27T00:32:00-07:00</C>, <C key="j">{`"off": "1979-05-27T00:32:00.000-07:00"`}</C>],
            [<C key="t">local = 1979-05-27T07:32:00</C>, <C key="j">{`"local": "1979-05-27T07:32:00.000"`}</C>],
            [<C key="t">day = 1979-05-27</C>, <C key="j">{`"day": "1979-05-27"`}</C>],
            [<C key="t">start = 07:32:00</C>, <C key="j">{`"start": "07:32:00.000"`}</C>],
            [<C key="t">hex = 0xff</C>, <C key="j">{`"hex": 255`}</C>],
            [<C key="t">under = 1_000_000</C>, <C key="j">{`"under": 1000000`}</C>],
            [<C key="t">big = 9007199254740993</C>, <C key="j">{`"big": 9007199254740993`}</C>],
            [<C key="t">inf = inf</C>, <C key="j">{`"inf": null`}</C>],
          ]}
        />
        <P>
          Dátumy a časy sa stanú reťazcami, ktoré si zachovajú pôvodnú formu: dátum a čas s
          posunom si ponechá posun a miestne dátumy a časy, dátumy aj časy zostanú miestne s
          doplnenými milisekundami. <C>inf</C> a <C>nan</C> nemajú v JSON žiadnu formu a vyjdú
          ako <C>null</C>.
        </P>
        <P>
          Celé čísla v TOML sú 64-bitové, takže hodnoty ako <C>-9223372036854775808</C> sa do
          JSON zapíšu so všetkými číslicami. Mnohé čítačky JSON vrátane <C>JSON.parse</C> v
          JavaScripte zaokrúhľujú celé čísla nad 2^53, preto takéto hodnoty čítajte parserom,
          ktorý zachováva veľké celé čísla, alebo s nimi zaobchádzajte ako s textom.
        </P>
      </Section>

      <Section title="Chyby a hraničné prípady">
        <P>
          Chyby TOML najprv uvedú problém, potom citujú riadky okolo neho s číslami riadkov a
          stieškou pod stĺpcom:
        </P>
        <Pre label="Chyba TOML">{`Invalid TOML document: unfinished string

1:  name = "unterminated
           ^`}</Pre>
        <P>
          Dvojité definovanie toho istého kľúča, ako <C>a = 1</C> a potom <C>a = 2</C>, dá{" "}
          <C>Invalid TOML document: trying to redefine an already defined table or value</C>.
        </P>
        <List>
          <Item>
            <strong>Najvyššia úroveň.</strong> Dokument TOML je vždy tabuľka, takže JSON musí byť
            objekt. <C>[1,2]</C> dá{" "}
            <C>Dokument TOML je tabuľka, preto musí byť JSON objekt.</C>
          </Item>
          <Item>
            <strong>Desatinné čísla, ktoré vyzerajú ako celé.</strong> <C>{`{"n":1.0}`}</C> sa
            zmení na <C>n = 1</C>, celé číslo, pretože JSON nezachováva rozdiel medzi 1.0 a 1.
          </Item>
          <Item>
            <strong>Bodkované kľúče.</strong> <C>a.b.c = 1</C> sa rozvinie na vnorené objekty:{" "}
            <C>{`{"a": {"b": {"c": 1}}}`}</C>.
          </Item>
        </List>
        <P>
          Neplatný JSON zobrazí vlastnú správu parsera prehliadača, napríklad{" "}
          <C>{`Unexpected token '}', "{"bad":}" is not valid JSON`}</C>.{" "}
          <ToolLink id="json-formatter" locale="sk">
            JSON formátovač
          </ToolLink>{" "}
          pomôže nájsť miesto chyby.
        </P>
      </Section>

      <Section title="Kde sa TOML používa">
        <P>
          <C>Cargo.toml</C> v Ruste, <C>pyproject.toml</C> v Pythone, <C>foundry.toml</C> vo
          Foundry aj konfigurácie Hugo a Netlify sú v TOML. Prevod na JSON je rýchly spôsob, ako
          uvidieť ich skutočnú štruktúru, overiť, na čo sa rozvinie bodkovaný kľúč ako{" "}
          <C>a.b.c = 1</C>, alebo odovzdať hodnoty skriptu, ktorý číta iba JSON. Pre konfigurácie
          v YAML použite{" "}
          <ToolLink id="json-yaml" locale="sk">
            JSON na YAML
          </ToolLink>{" "}
          alebo skontrolujte syntax pomocou{" "}
          <ToolLink id="yaml-validator" locale="sk">
            YAML validátora
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Súkromie">
        <P>
          Parsovanie aj prevod prebiehajú vo vašom prehliadači. Nástroj nič neposiela cez sieť a
          nič si neponecháva, takže konfiguračné súbory s názvami hostiteľov alebo kľúčmi zostanú
          vo vašom zariadení. Skôr než konfiguráciu vložíte kamkoľvek, čo nemáte pod kontrolou,
          odstráňte z nej skutočné tajomstvá.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako previesť TOML na JSON?",
      answer:
        "Vložte TOML do poľa TOML. JSON sa počas písania zobrazí nižšie, tabuľky ako vnorené objekty a polia tabuliek ako polia objektov.",
    },
    {
      question: "Ktorú verziu TOML prevodník podporuje?",
      answer:
        "TOML 1.0. Načítajú sa polia so zmiešanými typmi ako [1, \"x\"], miestne časy ako 07:32:00 aj 64-bitové celé čísla a celé čísla nad 2^53 si v JSON zachovajú všetky číslice.",
    },
    {
      question: "Čo sa stane s hodnotami null pri prevode JSON na TOML?",
      answer:
        "TOML nemá null, takže prevod sa zastaví so správou, ktorá pomenuje prvý null, napríklad servers[0].ip. Odstráňte tento kľúč alebo mu dajte hodnotu a TOML sa zobrazí.",
    },
    {
      question: "Ako sa dátumy TOML prevádzajú na JSON?",
      answer:
        "Stanú sa reťazcami, ktoré si zachovajú pôvodnú formu. Dátum a čas s posunom ako 1979-05-27T00:32:00-07:00 dá 1979-05-27T00:32:00.000-07:00 a samotný dátum zostane ako 1979-05-27.",
    },
    {
      question: "Odosiela sa môj konfiguračný súbor na server?",
      answer: "Nie. Prevod prebieha vo vašom prehliadači a nástroj váš vstup nenahráva ani neukladá.",
    },
  ],
};
