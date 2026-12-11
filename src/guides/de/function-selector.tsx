import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every selector and calldata value below is asserted in
// src/tools/__tests__/function-selector-guide.test.tsx, by typing the input into
// the real FunctionSelectorTool component.

export const guide: ToolGuide = {
  heading: "Rechner für Solidity-Function-Selectors",
  features: [
    "4-Byte-Function-Selector aus einer Signatur oder einer vollständigen Solidity-Deklaration",
    "Zeigt die kanonische Signatur, die gehasht wurde",
    "Aktualisiert sich beim Tippen, mit einem Konvertieren-Button zum Neuberechnen",
    "Klare Fehlermeldungen bei nicht parsebarer Eingabe und Struct-Namen",
    "Funktioniert für Signaturen von Custom Errors, die dieselbe Formel verwenden",
    "Tupel- (Struct-) und Array-Parametertypen",
    "Selector mit einem Klick kopieren",
  ],
  body: (
    <>
      <Section title="Einen Function-Selector berechnen">
        <P>
          Tippe eine Funktionssignatur wie <C>transfer(address,uint256)</C> oder füge eine
          vollständige Deklaration wie{" "}
          <C>function transfer(address to, uint256 amount) external returns (bool)</C> in das Feld{" "}
          <strong>Funktion</strong> ein. Beim Tippen zeigt das Feld{" "}
          <strong>Kanonische Signatur</strong> den exakten String, der gehasht wird, hier{" "}
          <C>transfer(address,uint256)</C>, und das Feld{" "}
          <strong>Function Selector (4-Byte-Kodierung)</strong> zeigt den Selector,{" "}
          <C>0xa9059cbb</C>. Beide haben einen Kopier-Button. <strong>Konvertieren</strong>{" "}
          berechnet die aktuelle Eingabe neu, und <strong>Zurücksetzen</strong> leert alles.
        </P>
        <P>
          Eine Eingabe, die sich nicht parsen lässt, zeigt statt eines Selectors einen Fehler. Ein
          bloßer Name wie <C>transfer</C> ergibt{" "}
          <em>
            Keine gültige Funktionssignatur. Verwende eine Form wie transfer(address,uint256) oder
            function transfer(address to, uint256 amount).
          </em>{" "}
          Die Signatur wird mit{" "}
          <Ext href="https://viem.sh/docs/abi/parseAbiItem">parseAbiItem von viem</Ext> geparst und
          mit <Ext href="https://viem.sh/docs/utilities/keccak256">keccak256</Ext> in deinem
          Browser gehasht; nichts wird über das Netzwerk gesendet.
        </P>
      </Section>

      <Section title="Wie ein Selector berechnet wird">
        <P>
          Die{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/abi-spec.html#function-selector">
            ABI-Spezifikation von Solidity
          </Ext>{" "}
          definiert den Selector als die ersten 4 Bytes des Keccak-256-Hashs der kanonischen
          Signatur der Funktion: ihr Name und die geklammerte Liste der Parametertypen, getrennt
          durch Kommas, ohne Leerzeichen. Der Rückgabetyp gehört nicht dazu.
        </P>
        <Pre label="Selector">{`
selector = bytes4(keccak256("transfer(address,uint256)"))
         = 0xa9059cbb
`}</Pre>
        <P>Selectors gängiger ERC-20- und ERC-721-Funktionen, so wie das Tool sie berechnet:</P>
        <Table
          caption="Gängige Function-Selectors"
          head={["Signatur", "Selector"]}
          rows={[
            [<C key="s">transfer(address,uint256)</C>, <C key="v">0xa9059cbb</C>],
            [<C key="s">approve(address,uint256)</C>, <C key="v">0x095ea7b3</C>],
            [<C key="s">transferFrom(address,address,uint256)</C>, <C key="v">0x23b872dd</C>],
            [<C key="s">balanceOf(address)</C>, <C key="v">0x70a08231</C>],
            [<C key="s">totalSupply()</C>, <C key="v">0x18160ddd</C>],
            [<C key="s">ownerOf(uint256)</C>, <C key="v">0x6352211e</C>],
          ]}
        />
        <P>
          Dieselbe Formel liefert die Selectors von Custom Errors:{" "}
          <C>InsufficientBalance(uint256,uint256)</C> ist <C>0xcf479181</C>, und das eingebaute{" "}
          <C>Error(string)</C>, das <C>require(cond, &quot;message&quot;)</C> verwendet, ist{" "}
          <C>0x08c379a0</C>. Bei Events ist es anders: Ihr Topic ist der vollständige
          32-Byte-Hash, den dir der{" "}
          <ToolLink id="event-topic" locale="de">Event-Topic-Rechner</ToolLink> liefert.
        </P>
      </Section>

      <Section title="Deklarationen werden in die kanonische Signatur umgewandelt">
        <P>
          Eine Deklaration als rohen Text zu hashen, ergibt einen plausibel aussehenden, aber
          falschen Selector: Der Text <C>function ownerOf(uint256 tokenId)</C>, der Platzhalter des
          Feldes selbst, hasht zu <C>0xa761a7bb</C>, nicht zum ERC-721-Wert <C>0x6352211e</C>.
          Deshalb parst das Tool, was du tippst, und baut die kanonische Signatur nach, bevor es
          sie hasht. Jede der folgenden Eingaben ergibt den richtigen Selector:
        </P>
        <Table
          caption="Eingaben, kanonische Signatur und der Selector, den das Tool liefert"
          head={["Eingabe", "Kanonische Signatur", "Selector"]}
          rows={[
            [<C key="i">function ownerOf(uint256 tokenId)</C>, <C key="c">ownerOf(uint256)</C>, <C key="o">0x6352211e</C>],
            [<C key="i">ownerOf(uint256 tokenId)</C>, <C key="c">ownerOf(uint256)</C>, <C key="o">0x6352211e</C>],
            [<C key="i">transfer(address, uint256)</C>, <C key="c">transfer(address,uint256)</C>, <C key="o">0xa9059cbb</C>],
            [<C key="i">transfer(address,uint)</C>, <C key="c">transfer(address,uint256)</C>, <C key="o">0xa9059cbb</C>],
            [<C key="i">function balanceOf(address owner) external view returns (uint256)</C>, <C key="c">balanceOf(address)</C>, <C key="o">0x70a08231</C>],
            [<C key="i">error InsufficientBalance(uint256 available, uint256 required);</C>, <C key="c">InsufficientBalance(uint256,uint256)</C>, <C key="o">0xcf479181</C>],
          ]}
        />
        <SubSection title="Was der Parser tut und was nicht">
          <List>
            <Item>
              Er entfernt das Schlüsselwort <C>function</C> oder <C>error</C>, Parameternamen,{" "}
              <C>memory</C>/<C>calldata</C>, <C>payable</C>, Sichtbarkeit, Mutability,{" "}
              <C>returns (...)</C>, Leerzeichen und ein abschließendes Semikolon. Ohne
              Schlüsselwort wird die Eingabe als Funktion gelesen.
            </Item>
            <Item>
              Er erweitert <C>uint</C> zu <C>uint256</C> und <C>int</C> zu <C>int256</C>.
            </Item>
            <Item>
              Inline-Tupel funktionieren: <C>
                function batch((address target, address token, uint256 amount, bytes data)[] calldata calls)
              </C>{" "}
              wird zu <C>batch((address,address,uint256,bytes)[])</C>, Selector <C>0xc16ae7a4</C>.
            </Item>
            <Item>
              Er sieht deine Typdefinitionen nicht. Ein über seinen Namen geschriebenes Struct wie
              in <C>function deposit(Order order)</C> ergibt{" "}
              <em>
                Unbekannter Typ &quot;Order&quot;. Schreibe ein Struct als Tupel seiner Feldtypen,
                etwa (address,uint256), und ein Enum als uint8.
              </em>{" "}
              Schreib ebenso Contract- und Interface-Typen als <C>address</C> und
              benutzerdefinierte Werttypen als ihren zugrunde liegenden Typ.
            </Item>
            <Item>
              Events werden abgelehnt, weil ihr Topic der vollständige 32-Byte-Hash ist;
              Konstruktoren, <C>fallback</C> und <C>receive</C> werden abgelehnt, weil sie keinen
              Selector haben.
            </Item>
            <Item>
              Beim Namen zählt weiterhin Groß- und Kleinschreibung:{" "}
              <C>Transfer(address,uint256)</C> ist <C>0x69ca02dd</C>, nicht <C>0xa9059cbb</C>.
            </Item>
          </List>
        </SubSection>
      </Section>

      <Section title="Selectors in Calldata">
        <P>
          Die Calldata eines Contract-Aufrufs besteht aus dem Selector, gefolgt von den
          ABI-kodierten Argumenten. Für{" "}
          <C>transfer(0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045, 1000000000000000000)</C> werden
          die mit dem <ToolLink id="abi-encoder" locale="de">ABI-Encoder</ToolLink> kodierten
          Argumente (Typen <C>address,uint256</C>) an <C>0xa9059cbb</C> angehängt:
        </P>
        <Pre label="transfer-Calldata">{`
0xa9059cbb                                                         selector
000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045   to
0000000000000000000000000000000000000000000000000de0b6b3a7640000   amount = 10^18
`}</Pre>
        <P>
          Der umgekehrte Weg, von den ersten 4 Bytes unbekannter Calldata zu einer Signatur,
          braucht eine Datenbank bekannter Signaturen, denn ein Hash lässt sich nicht umkehren.
          Der <ToolLink id="method-id-finder" locale="de">Method-ID-Finder</ToolLink> öffnet diese
          Suche auf 4byte.directory.
        </P>
        <SubSection title="Kollisionen">
          <P>
            Vier Bytes lassen etwa 4,3 Milliarden mögliche Werte zu, unterschiedliche Signaturen
            können sich also einen Selector teilen. <C>burn(uint256)</C> und{" "}
            <C>collate_propagate_storage(bytes16)</C> ergeben beide <C>0x42966c68</C>. Der Compiler
            lehnt zwei Funktionen mit demselben Selector in einem Contract ab, aber ein Proxy und
            seine Implementierung werden getrennt kompiliert: Teilt eine Proxy-Funktion einen
            Selector mit einer Funktion der Implementierung, landen Aufrufe, die für die
            Implementierung gedacht sind, beim Proxy. Vergleich die Selectors beider Seiten, wenn
            du einen Proxy schreibst oder auditierst.
          </P>
        </SubSection>
      </Section>

      <Section title="Einen Selector im Code berechnen">
        <P>
          <C>toFunctionSelector</C> von viem parst seine Eingabe ebenfalls zuerst, akzeptiert also
          wie dieses Tool eine vollständige Funktionsdeklaration und normalisiert sie:
        </P>
        <Pre label="TypeScript (viem)">{`
import { toFunctionSelector } from "viem";

toFunctionSelector("transfer(address,uint256)");          // 0xa9059cbb
toFunctionSelector("function ownerOf(uint256 tokenId)");  // 0x6352211e
`}</Pre>
        <P>
          In ethers v6 hasht <C>id(signature).slice(0, 10)</C> den Text unverändert und braucht
          deshalb die kanonische Form; kopiere sie aus dem Feld{" "}
          <strong>Kanonische Signatur</strong>. In Solidity nutzt du das Member{" "}
          <C>.selector</C> einer Funktion oder hashst den Signatur-String:
        </P>
        <Pre label="Solidity">{`
bytes4 a = IERC20.transfer.selector;                   // 0xa9059cbb
bytes4 b = bytes4(keccak256("transfer(address,uint256)"));
bytes memory data = abi.encodeWithSelector(a, to, amount);
`}</Pre>
        <P>
          Um andere Strings oder rohe Bytes zu hashen, nutze das Tool{" "}
          <ToolLink id="keccak-hash" locale="de">Keccak-256-Hash</ToolLink>. Um den Selector am
          Anfang eines Reverts zu benennen, nutze den{" "}
          <ToolLink id="revert-reason-decoder" locale="de">Revert-Reason-Decoder</ToolLink>.
          Weitere Contract-Tools findest du bei den{" "}
          <PageLink href="/?category=web3" locale="de">Web3-Entwickler-Tools</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie wird ein Solidity-Function-Selector berechnet?",
      answer:
        "Nimm die kanonische Signatur, also den Funktionsnamen und seine Parametertypen ohne Leerzeichen oder Namen, zum Beispiel transfer(address,uint256). Hashe sie mit Keccak-256 und behalte die ersten 4 Bytes. Für transfer(address,uint256) ergibt das 0xa9059cbb.",
    },
    {
      question: "Warum passt mein Selector nicht zu dem in der Transaktion?",
      answer:
        "Die gehashte Signatur ist fast immer nicht kanonisch. Parameternamen, das Schlüsselwort function, Leerzeichen oder uint statt uint256 ändern alle den Hash, wenn der Text unverändert gehasht wird. Dieses Tool parst die Deklaration und zeigt die kanonische Signatur, die es gehasht hat, vergleich sie also mit dem, was dein Code hasht. Ein Struct muss als Tupel seiner Feldtypen geschrieben werden, weil das Tool seine Definition nicht sieht.",
    },
    {
      question: "Gehört der Rückgabetyp zum Function-Selector?",
      answer:
        "Nein. Der Selector umfasst nur den Funktionsnamen und die Parametertypen. Sichtbarkeit, State-Mutability und die returns-Klausel gehören nicht dazu, eine Änderung des Rückgabetyps ändert den Selector also nicht.",
    },
    {
      question: "Können zwei Funktionen denselben Selector haben?",
      answer:
        "Ja, 4 Bytes können kollidieren: burn(uint256) und collate_propagate_storage(bytes16) haben beide den Selector 0x42966c68. Solidity lehnt eine Kollision innerhalb eines Contracts ab, aber ein Proxy und seine Implementierung können kollidieren, deshalb prüfen Proxy-Patterns darauf.",
    },
    {
      question: "Verwenden Custom Errors dieselbe Selector-Formel?",
      answer:
        "Ja. Der Selector eines Custom Errors sind die ersten 4 Bytes von keccak256 seiner kanonischen Signatur, InsufficientBalance(uint256,uint256) ist also 0xcf479181. Revert-Daten beginnen mit diesem Selector, so wie Calldata mit dem der Funktion beginnt.",
    },
  ],
};
