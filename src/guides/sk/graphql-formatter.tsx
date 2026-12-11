import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every input and output below is asserted in
// src/tools/__tests__/graphql-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "GraphQL formátovač: odsadenie dotazov a schém",
  features: [
    "Formátovanie GraphQL dotazov, mutácií, fragmentov a definícií schém pomocou Prettier",
    "Jedno pole na riadok s odsadením 2 medzery na úroveň",
    "Reťazce a komentáre # zostanú presne tak, ako sú napísané",
    "Syntaktické chyby hlásené s riadkom a stĺpcom",
    "Kopírovanie výsledku jedným kliknutím",
    "Beží vo vašom prehliadači",
  ],
  body: (
    <>
      <Section title="Naformátujte GraphQL dotaz">
        <P>
          Vložte dotaz, mutáciu, subscription, fragment alebo schému do poľa{" "}
          <strong>GraphQL dotaz / schéma</strong> a stlačte <strong>Formátovať GraphQL</strong>.
          Výsledok sa zobrazí ako <strong>Formátované GraphQL</strong> s tlačidlom na
          kopírovanie a <strong>Obnoviť</strong> vymaže obe polia. Najviac sa to hodí pri
          jednoriadkových dotazoch skopírovaných zo sieťového logu, príkazu cURL alebo tela
          požiadavky v JSON:
        </P>
        <Pre label="Vstup">{`query GetUser($id:ID!){user(id:$id){name,email,posts(first:5){title}}}`}</Pre>
        <Pre label="Formátovať GraphQL">{`
query GetUser($id: ID!) {
  user(id: $id) {
    name
    email
    posts(first: 5) {
      title
    }
  }
}
`}</Pre>
      </Section>

      <Section title="Čo formátovač mení">
        <P>
          Nástroj dokument sparsuje a znova ho vypíše pomocou GraphQL printera z{" "}
          <Ext href="https://prettier.io/docs/">Prettier</Ext>, takže rozloženie závisí od
          štruktúry dotazu, nie od toho, ako bol napísaný:
        </P>
        <List>
          <Item>
            každé pole výberovej množiny (selection set) ide na vlastný riadok bez ohľadu na to,
            či ich vstup oddeľoval medzerami, zalomeniami riadkov alebo{" "}
            <Ext href="https://spec.graphql.org/October2021/#sec-Insignificant-Commas">
              nevýznamnými čiarkami
            </Ext>
            ;
          </Item>
          <Item>každá úroveň zložených zátvoriek je odsadená o 2 medzery;</Item>
          <Item>
            argumenty a definície premenných zostanú na jednom riadku s <C>, </C> medzi nimi, kým
            sa zmestia do 80 znakov, a ak nie, dostane každý vlastný riadok;
          </Item>
          <Item>
            za dvojbodkami je jedna medzera a pred otváracou zloženou zátvorkou tiež jedna
            medzera.
          </Item>
        </List>
        <Pre label="Vstup">{`query Search($term: String!, $first: Int = 10, $after: String, $orderBy: SearchOrder) { search(term: $term, first: $first, after: $after, orderBy: $orderBy) { id } }`}</Pre>
        <Pre label="Formátovať GraphQL">{`
query Search(
  $term: String!
  $first: Int = 10
  $after: String
  $orderBy: SearchOrder
) {
  search(term: $term, first: $first, after: $after, orderBy: $orderBy) {
    id
  }
}
`}</Pre>
        <P>
          Reťazcové hodnoty a komentáre zostanú tak, ako sú napísané. Dvojbodka alebo čiarka
          vnútri reťazca je súčasťou hodnoty a komentár <C>#</C> zostane na vlastnom riadku
          alebo na konci riadku, na ktorom bol napísaný:
        </P>
        <Pre label="Vstup">{`
# get user
query { user { id } # the id
 name }
`}</Pre>
        <Pre label="Formátovať GraphQL">{`
# get user
query {
  user {
    id
  } # the id
  name
}
`}</Pre>
        <Pre label="Formátovať GraphQL">{`
mutation {
  visit(url: "https://example.com", note: "a: b, c") {
    id
  }
}
`}</Pre>
      </Section>

      <Section title="Syntaktické chyby">
        <P>
          Dokument, ktorý nemá platnú syntax GraphQL, sa nenaformátuje. Namiesto toho chyba
          pomenuje problém s riadkom a stĺpcom, napríklad{" "}
          <C>{"Syntax Error: Expected Name, found <EOF>. (1:15)"}</C> pre nedokončené{" "}
          <C>{"query { user {"}</C> alebo <C>{'Syntax Error: Unexpected "}". (1:32)'}</C> pre
          nadbytočnú uzatváraciu zloženú zátvorku. Samotný výber polí, napríklad{" "}
          <C>{"posts(first: 5) { title }"}</C>, tiež nie je dokument; najprv ho obaľte do{" "}
          <C>{"query { ... }"}</C>.
        </P>
        <P>
          Nástroj kontroluje iba syntax. Nepozná vašu schému, takže preklep v názve poľa alebo
          chýbajúci argument naformátuje bez upozornenia. Dotazy voči schéme kontroluje váš
          server alebo GraphQL IDE.
        </P>
      </Section>

      <Section title="GraphQL dokumenty v skratke">
        <P>
          <Ext href="https://spec.graphql.org/October2021/">Špecifikácia GraphQL</Ext> definuje
          dva druhy dokumentov, ktoré tento nástroj dokáže naformátovať. Spustiteľné dokumenty
          obsahujú operácie a fragmenty. Jazyk definície schémy (SDL) popisuje typy, ktoré
          server sprístupňuje.
        </P>
        <Table
          caption="Bežné kľúčové slová GraphQL"
          head={["Kľúčové slovo", "Druh", "Účel"]}
          rows={[
            [<C key="k">query</C>, "Operácia", "Čítanie dát; pri anonymnom dotaze možno kľúčové slovo vynechať"],
            [<C key="k">mutation</C>, "Operácia", "Zmena dát a vrátenie výsledku"],
            [<C key="k">subscription</C>, "Operácia", "Prijímanie prúdu výsledkov, ako nastávajú udalosti"],
            [<C key="k">fragment</C>, "Spustiteľný", "Opakovane použiteľná výberová množina, vkladaná pomocou ...Name"],
            [<C key="k">type</C>, "Schéma", "Objektový typ s poliami"],
            [<C key="k">input</C>, "Schéma", "Objektový typ používaný ako argument"],
            [<C key="k">enum</C>, "Schéma", "Pevná množina povolených hodnôt"],
            [<C key="k">interface</C>, "Schéma", "Polia, ktoré zdieľa viacero objektových typov"],
          ]}
        />
        <P>Definície schémy dostanú jedno pole na riadok, rovnako ako výberové množiny:</P>
        <Pre label="Formátovať GraphQL">{`
type User {
  id: ID!
  name: String!
  email: String
  posts: [Post!]!
}
`}</Pre>
      </Section>

      <Section title="Súkromné v predvolenom nastavení">
        <P>
          Formátovanie prebieha vo vašom prehliadači. Nástroj neposiela váš dotaz na žiadny
          GraphQL endpoint ani nikam inam a neukladá ho, takže dotazy obsahujúce ID, tokeny v
          argumentoch alebo interné názvy polí zostanú vo vašom zariadení.
        </P>
      </Section>

      <Section title="Súvisiace nástroje">
        <P>
          Odpovede GraphQL sú JSON: naformátujte ich pomocou{" "}
          <ToolLink id="json-formatter" locale="sk">
            JSON formátovača
          </ToolLink>{" "}
          a vnorené polia vytiahnite pomocou{" "}
          <ToolLink id="json-path" locale="sk">
            vyhľadávača JSON Path
          </ToolLink>
          . Pre databázové dotazy použite{" "}
          <ToolLink id="sql-formatter" locale="sk">
            SQL formátovač
          </ToolLink>{" "}
          a pre kód resolverov{" "}
          <ToolLink id="js-formatter" locale="sk">
            JavaScript formátovač
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako naformátovať GraphQL dotaz online?",
      answer:
        "Vložte dotaz do vstupu a stlačte Formátovať GraphQL. Nástroj ho sparsuje a vypíše jedno pole na riadok s odsadením dve medzery na úroveň; výsledok potom môžete skopírovať.",
    },
    {
      question: "Prečo sú moje argumenty na jednom riadku?",
      answer:
        "Argumenty a definície premenných zostanú na jednom riadku, kým sa riadok zmestí do 80 znakov. Dlhšie zoznamy sa rozdelia s jedným argumentom na riadok.",
    },
    {
      question: "Validuje GraphQL formátovač môj dotaz?",
      answer:
        "Kontroluje syntax: neplatné dokumenty namiesto výsledku zobrazia chybu s riadkom a stĺpcom. Polia ani argumenty voči schéme nekontroluje; na to použite svoj GraphQL server alebo IDE.",
    },
    {
      question: "Môže formátovač zmeniť môj dotaz?",
      answer:
        "Iba jeho rozloženie. Reťazce, komentáre, názvy aj hodnoty zostanú tak, ako sú napísané, takže naformátovaný dotaz znamená presne to isté ako pôvodný.",
    },
    {
      question: "Posiela sa môj GraphQL dotaz niekam?",
      answer:
        "Nie. Dotaz sa formátuje vo vašom prehliadači a neodosiela sa na GraphQL server ani sa neukladá.",
    },
  ],
};
