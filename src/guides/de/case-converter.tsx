import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/case-converter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Schreibweisen-Konverter: camelCase, snake_case, kebab-case und mehr",
  features: [
    "Acht Schreibweisen auf einmal: GROSSBUCHSTABEN, kleinbuchstaben, Jedes Wort Groß, camelCase, PascalCase, snake_case, kebab-case, CONSTANT_CASE",
    "Trennt Wörter an Leerzeichen, Unterstrichen, Bindestrichen, camelCase-Grenzen und Akronymen",
    "Wandelt mehrzeilige Eingaben Zeile für Zeile um",
    "Live-Umwandlung beim Tippen",
    "Jedes Ergebnis mit einem Klick kopieren",
    "Läuft in deinem Browser",
  ],
  body: (
    <>
      <Section title="Text in jede Schreibweise umwandeln">
        <P>
          Tippe oder füge Text in <strong>Eingabetext</strong> ein, und alle acht Ergebnisse
          unter <strong>Konvertierungen</strong> aktualisieren sich beim Tippen. Jedes hat einen
          eigenen Kopier-Button, sodass du dir das gewünschte holen kannst, ohne vorher einen
          Modus zu wählen.
        </P>
        <Table
          caption="Alle Umwandlungen von user profile data"
          head={["Schreibweise", "Ergebnis für user profile data", "Üblich bei"]}
          rows={[
            ["GROSSBUCHSTABEN", <C key="r">USER PROFILE DATA</C>, "Überschriften, Beschriftungen"],
            ["kleinbuchstaben", <C key="r">user profile data</C>, "Text vor dem Vergleichen normalisieren"],
            ["Jedes Wort Groß", <C key="r">User Profile Data</C>, "Titel, Menüeinträge"],
            ["camelCase", <C key="r">userProfileData</C>, "Variablen und Funktionen in JavaScript und Solidity"],
            ["PascalCase", <C key="r">UserProfileData</C>, "Klassen, Typen, React-Komponenten, Solidity-Contracts"],
            ["snake_case", <C key="r">user_profile_data</C>, "Python, Rust, SQL-Spalten"],
            ["kebab-case", <C key="r">user-profile-data</C>, "URLs, CSS-Klassen, Dateinamen, CLI-Flags"],
            ["CONSTANT_CASE", <C key="r">USER_PROFILE_DATA</C>, "Konstanten, Umgebungsvariablen"],
          ]}
        />
      </Section>

      <Section title="Zwei Arten der Umwandlung">
        <P>
          Die ersten drei Ergebnisse ändern nur die Groß- und Kleinschreibung und lassen deinen
          Text ansonsten unverändert:
        </P>
        <List>
          <Item>
            <strong>GROSSBUCHSTABEN</strong> und <strong>kleinbuchstaben</strong> ändern jeden
            Buchstaben und behalten Leerzeichen, Satzzeichen und Trennzeichen bei, sodass{" "}
            <C>user_id-v2 field</C> zu <C>USER_ID-V2 FIELD</C> wird.
          </Item>
          <Item>
            <strong>Jedes Wort Groß</strong> schreibt den Text klein und dann den ersten
            Buchstaben jedes durch Leerzeichen getrennten Wortes groß, wobei die Abstände
            erhalten bleiben. Es schreibt jedes Wort groß, auch kurze wie &quot;of&quot; und
            &quot;the&quot;, und trennt nicht an Unterstrichen oder Bindestrichen:{" "}
            <C>user_id-v2 field</C> wird zu <C>User_id-v2 Field</C>.
          </Item>
        </List>
        <P>
          Die anderen fünf sind Bezeichner-Schreibweisen. Sie zerlegen den Text zuerst in Wörter
          und verbinden die Wörter dann nach der Regel der jeweiligen Schreibweise. Wortgrenzen
          liegen an Leerzeichen, Unterstrichen (<C>_</C>), Bindestrichen (<C>-</C>), überall dort,
          wo auf einen Kleinbuchstaben oder eine Ziffer ein Großbuchstabe folgt, und am Ende einer
          Folge von Großbuchstaben, auf die ein großgeschriebenes Wort folgt. So wird{" "}
          <C>user_id-v2 field</C> zu <C>userIdV2Field</C>, <C>user_id_v2_field</C> und{" "}
          <C>user-id-v2-field</C>, und <C>HELLO_WORLD</C> wird zu <C>helloWorld</C>. Das macht
          das Tool praktisch zum Umbenennen zwischen Sprachen, zum Beispiel von einem
          Solidity-<C>balanceOf</C> zu einem <C>balance_of</C> im Python-Stil.
        </P>
      </Section>

      <Section title="Akronyme, Zahlen und Satzzeichen">
        <P>
          Akronyme und Zahlen werden so getrennt, wie es die meisten Naming-Bibliotheken tun. Ein
          Akronym wird zu einem Wort und daher in camelCase und PascalCase mit nur einem
          Großbuchstaben geschrieben:
        </P>
        <Table
          caption="Wie Akronyme, Zahlen und Satzzeichen getrennt werden"
          head={["Eingabe", "camelCase", "snake_case", "Warum"]}
          rows={[
            [<C key="i">getUserID</C>, <C key="c">getUserId</C>, <C key="s">get_user_id</C>, "Ein Akronym am Ende wird zu einem Wort"],
            [<C key="i">tokenURI</C>, <C key="c">tokenUri</C>, <C key="s">token_uri</C>, "Ebenso: Das Akronym wird nach seinem ersten Buchstaben kleingeschrieben"],
            [<C key="i">XMLHttpRequest</C>, <C key="c">xmlHttpRequest</C>, <C key="s">xml_http_request</C>, "Eine Folge von Großbuchstaben endet vor dem nächsten großgeschriebenen Wort"],
            [<C key="i">parseHTMLString</C>, <C key="c">parseHtmlString</C>, <C key="s">parse_html_string</C>, "Ebenso, mit dem Akronym in der Mitte"],
            [<C key="i">ERC20Token</C>, <C key="c">erc20Token</C>, <C key="s">erc20_token</C>, "Eine Ziffer mit folgendem Großbuchstaben beginnt ein neues Wort"],
            [<C key="i">tokenId2</C>, <C key="c">tokenId2</C>, <C key="s">token_id2</C>, "Eine Ziffer nach einem Buchstaben bleibt im selben Wort"],
            [<C key="i">first.last name</C>, <C key="c">first.lastName</C>, <C key="s">first.last_name</C>, "Punkte sind keine Trennzeichen"],
            [<C key="i">don&apos;t stop</C>, <C key="c">don&apos;tStop</C>, <C key="s">don&apos;t_stop</C>, "Apostrophe bleiben erhalten"],
          ]}
        />
        <P>
          Punkte und Apostrophe sind keine Trennzeichen. Ersetze sie zuerst durch ein
          Leerzeichen, wenn sie Wörter trennen sollen. Jedes Wort Groß schreibt den Rest jedes
          Wortes klein, sodass <C>getUserID</C> zu <C>Getuserid</C> und <C>iPhone 15 pro</C> zu{" "}
          <C>Iphone 15 Pro</C> wird.
        </P>
        <P>
          Buchstaben mit Akzent funktionieren, weil das Tool die Unicode-fähigen
          Schreibweisen-Funktionen von JavaScript nutzt: <C>café au lait</C> wird zu{" "}
          <C>caféAuLait</C> und <C>CAFÉ_AU_LAIT</C>. Grenzen zwischen Groß- und Kleinschreibung
          funktionieren mit Buchstaben aus jeder Schrift, sodass <C>étatCivil</C> zu{" "}
          <C>état_civil</C> wird.
        </P>
        <P>
          Mehrzeilige Eingaben werden Zeile für Zeile umgewandelt, und die Ergebnisse behalten
          die Zeilenumbrüche, sodass du eine Liste von Namen einfügen und alle auf einmal
          umwandeln kannst. Leere Zeilen bleiben leer. Die drei Zeilen <C>user id</C>,{" "}
          <C>XMLHttpRequest</C> und <C>balanceOf</C> werden in snake_case zu <C>user_id</C>,{" "}
          <C>xml_http_request</C> und <C>balance_of</C>, weiterhin eine pro Zeile.
        </P>
      </Section>

      <Section title="Namenskonventionen nach Sprache">
        <P>
          Die meisten Styleguides legen die Schreibweise pro Art von Name fest, nicht pro
          Projekt. Zwei, die man kennen sollte: Der{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/style-guide.html#naming-conventions">
            Solidity-Styleguide
          </Ext>{" "}
          nutzt CapWords (PascalCase) für Contracts, Events und Structs, mixedCase (camelCase)
          für Funktionen und Variablen und UPPER_CASE_WITH_UNDERSCORES für Konstanten.{" "}
          <Ext href="https://peps.python.org/pep-0008/#naming-conventions">PEP 8</Ext> nutzt
          snake_case für Python-Funktionen und -Variablen und CapWords für Klassen.
        </P>
      </Section>

      <Section title="Standardmäßig privat">
        <P>
          Alle Umwandlungen sind String-Operationen in deinem Browser. Das Tool stellt mit
          deinem Text keine Netzwerkanfrage und speichert ihn nicht.
        </P>
      </Section>

      <Section title="Verwandte Tools">
        <List>
          <Item>
            Erstelle mit dem <ToolLink id="slug-generator" locale="de">Slug-Generator</ToolLink>{" "}
            einen URL-sicheren Slug aus einem Titel.
          </Item>
          <Item>
            Zähle Wörter und Zeichen mit dem{" "}
            <ToolLink id="text-analyzer" locale="de">Textanalysator</ToolLink>.
          </Item>
          <Item>
            Ermittle den Selektor einer umbenannten Solidity-Funktion mit dem Tool{" "}
            <ToolLink id="function-selector" locale="de">Funktionsselektor</ToolLink>. Eine
            geänderte Schreibweise des Funktionsnamens ändert auch seinen Selektor.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie wandle ich camelCase in snake_case um?",
      answer:
        "Füge den Namen in Eingabetext ein und kopiere das Ergebnis snake_case. Das Tool trennt Wörter dort, wo auf einen Kleinbuchstaben ein Großbuchstabe folgt, sodass balanceOf zu balance_of wird.",
    },
    {
      question: "Was ist der Unterschied zwischen camelCase und PascalCase?",
      answer:
        "Beide verbinden Wörter ohne Trennzeichen und schreiben jedes Wort groß. camelCase lässt das erste Wort klein (userProfileData), PascalCase schreibt auch dieses groß (UserProfileData).",
    },
    {
      question: "Wie werden Akronyme wie XMLHttpRequest getrennt?",
      answer:
        "Eine Folge von Großbuchstaben ist ein Wort und endet vor dem letzten Großbuchstaben, wenn dieser ein kleingeschriebenes Wort beginnt. XMLHttpRequest wird in snake_case zu xml_http_request und in camelCase zu xmlHttpRequest, und getUserID wird zu get_user_id.",
    },
    {
      question: "Folgt Jedes Wort Groß den Regeln von AP oder Chicago?",
      answer:
        "Nein. Es schreibt den ersten Buchstaben jedes durch Leerzeichen getrennten Wortes groß, auch bei kurzen Wörtern, und den Rest jedes Wortes klein.",
    },
  ],
};
