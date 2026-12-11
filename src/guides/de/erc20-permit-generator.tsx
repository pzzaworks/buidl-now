import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every hash and error message below comes from src/lib/web3/permit.ts and is asserted in
// src/tools/__tests__/erc20-permit-generator-guide.test.tsx. The USDC domain separator
// equals DOMAIN_SEPARATOR() of USDC on Ethereum mainnet.

export const guide: ToolGuide = {
  heading: "Generator für typisierte ERC-20-Permit-Daten (EIP-2612)",
  features: [
    "Typisierte EIP-2612-Permit-Daten als JSON für eth_signTypedData_v4 erstellen",
    "Domain-Separator, Permit-Struct-Hash und EIP-712-Digest berechnen",
    "Adressen (mit EIP-55-Checksumme), uint256-Werte und Chain ID pro Feld validieren",
    "Beispiel mit USDC auf Ethereum per Klick",
    "Deadline auf 24 Stunden ab jetzt setzen",
    "viem-Snippet, das in einer Wallet signiert und permit() aufruft",
    "Fragt nie nach einem Private Key",
  ],
  body: (
    <>
      <Section title="Ein Permit zum Signieren erstellen">
        <P>
          Füll die Domain des Tokens aus (<strong>Token-Name</strong>, <strong>Version</strong>,{" "}
          <strong>Chain ID</strong>, <strong>Token-Contract-Adresse (verifyingContract)</strong>)
          und die Freigabe (<strong>Owner-Adresse</strong>, <strong>Spender-Adresse</strong>,{" "}
          <strong>Wert (Raw-Einheiten)</strong>, <strong>Nonce</strong>,{" "}
          <strong>Deadline (Unix-Sekunden)</strong>) und klick dann auf{" "}
          <strong>Typisierte Daten und Digest erstellen</strong>.{" "}
          <strong>USDC-Beispiel laden</strong> trägt USDC auf Ethereum mit einer Freigabe an
          Permit2 von Uniswap ein und erstellt alles sofort.
        </P>
        <P>Das Tool liefert:</P>
        <List>
          <Item>
            <strong>EIP-712-Digest (was der Owner signiert)</strong>, den 32-Byte-Wert, den eine
            Wallet signiert;
          </Item>
          <Item>
            <strong>Domain-Separator</strong>, zum Vergleich mit <C>DOMAIN_SEPARATOR()</C> des
            Tokens;
          </Item>
          <Item>
            <strong>Permit-Struct-Hash</strong>, den Hash der Freigabe selbst;
          </Item>
          <Item>
            <strong>Typisierte Daten (JSON für eth_signTypedData_v4)</strong>, fertig für eine
            Wallet-Anfrage;
          </Item>
          <Item>
            ein viem-Snippet, das eine verbundene Wallet um die Signatur bittet und dann{" "}
            <C>permit()</C> aufruft.
          </Item>
        </List>
        <P>
          Das Tool signiert nichts und hat kein Feld für einen Private Key. Der Owner signiert die
          typisierten Daten in seiner eigenen Wallet, und das Snippet teilt die Signatur für den
          Contract-Aufruf in <C>v</C>, <C>r</C> und <C>s</C> auf.
        </P>
      </Section>

      <Section title="Wie EIP-2612-Permits funktionieren">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-2612">EIP-2612</Ext> ergänzt ERC-20 um{" "}
          <C>permit(owner, spender, value, deadline, v, r, s)</C>. Statt eine{" "}
          <C>approve</C>-Transaktion zu senden, signiert der Owner eine{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-712">EIP-712</Ext>-Nachricht, die jeder
          einreichen kann. Der Token baut den Digest nach, stellt den Signierenden wieder her,
          prüft, ob es der Owner ist, prüft die Deadline, verbraucht die Nonce und setzt die
          Allowance. Der Digest lautet:
        </P>
        <Pre label="EIP-2612-Digest">{`
digest = keccak256(0x1901 || DOMAIN_SEPARATOR || hashStruct(Permit))

Permit(address owner,address spender,uint256 value,uint256 nonce,uint256 deadline)
EIP712Domain(string name,string version,uint256 chainId,address verifyingContract)
`}</Pre>
        <P>
          Für <strong>USDC-Beispiel laden</strong> (Name <C>USD Coin</C>, Version <C>2</C>, Chain
          1, Owner <C>0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045</C>, Spender{" "}
          <C>0x000000000022D473030F116dDEE9F6B43aC78BA3</C>, Wert <C>1000000000</C> (1.000 USDC),
          Nonce 0, Deadline <C>1893456000</C>) gibt das Tool aus:
        </P>
        <Table
          caption="Hashes für das USDC-Beispiel"
          head={["Ausgabe", "Wert"]}
          rows={[
            ["Permit-Typ-Hash", <C key="v">0x6e71edae12b1b97f4d1f60370fef10105fa2faae0126114a169c64845d6126c9</C>],
            ["Domain-Separator", <C key="v">0x06c37168a7db5138defc7866392bb87a741f9b3d104deb5094588ce041cae335</C>],
            ["Permit-Struct-Hash", <C key="v">0x46764ace6c21974e5d7e3130aeeb83ec9985cc0754c64accc42a5a4707e9f73d</C>],
            ["EIP-712-Digest", <C key="v">0xd0a23d61376c7d0d7dce4b2ae9a7199ca61d79cd8493daaaea5c7e366e66f830</C>],
          ]}
        />
        <P>
          Der Domain-Separator ist der Wert, den <C>DOMAIN_SEPARATOR()</C> von USDC selbst auf dem
          Ethereum-Mainnet liefert. Um jeden EIP-712-Schritt für ein beliebiges Struct zu sehen,
          nutze den <ToolLink id="eip712-hasher" locale="de">EIP-712-Hasher</ToolLink>.
        </P>
      </Section>

      <Section title="Die Domain exakt richtig angeben">
        <P>
          Name und Version werden Byte für Byte gehasht, und das Tool kürzt sie nicht. Ein falsches
          Zeichen ergibt einen anderen Domain-Separator, die Signatur ergibt eine andere Adresse,
          und <C>permit()</C> revertiert. Mit dem USDC-Beispiel:
        </P>
        <Table
          caption="Domain-Separatoren für falsche USDC-Domain-Werte"
          head={["Änderung", "Domain-Separator"]}
          rows={[
            ["Korrekt (USD Coin, 2, Chain 1)", <C key="v">0x06c37168a7db5138defc7866392bb87a741f9b3d104deb5094588ce041cae335</C>],
            ["Version 1 statt 2", <C key="v">0x53af746ecdec49e555bd241cdef7a4e3f4012770364b774a3f9b60cc4ae63717</C>],
            ["Name USDC statt USD Coin", <C key="v">0xe6984e982685c9d14478427463a34399d82bb28b963be70b7da59d2d666963f5</C>],
            ["Chain ID 8453 statt 1", <C key="v">0x482341c5e8fa836a1bebe0ca8233192058cfaf2d09db7b338f9a268b29180a11</C>],
          ]}
        />
        <P>
          Lies die Werte aus dem Contract, nicht aus einer Token-Liste: <C>name()</C>,{" "}
          <C>version()</C>, falls der Token es hat, oder <C>eip712Domain()</C> aus{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-5267">EIP-5267</Ext>, das neuere
          OpenZeppelin-Tokens implementieren. Die meisten OpenZeppelin-Tokens mit{" "}
          <C>ERC20Permit</C> verwenden Version <C>1</C>; USDC verwendet <C>2</C>. Wenn der
          Domain-Separator des Tools mit <C>DOMAIN_SEPARATOR()</C> des Tokens übereinstimmt, ist
          die Domain richtig.
        </P>
      </Section>

      <Section title="Feldregeln und Fehlermeldungen">
        <List>
          <Item>
            <strong>Wert</strong> ist in der kleinsten Einheit des Tokens angegeben: 1 USDC (6
            Dezimalstellen) ist <C>1000000</C>. Menschenlesbare Beträge rechnest du mit dem{" "}
            <ToolLink id="token-decimals-converter" locale="de">
              Token-Dezimalstellen-Konverter
            </ToolLink>{" "}
            um. Das Maximum,{" "}
            <C>115792089237316195423570985008687907853269984665640564039457584007913129639935</C>{" "}
            (2^256 - 1), ist eine unbegrenzte Freigabe.
          </Item>
          <Item>
            <strong>Nonce</strong> muss genau dem aktuellen Wert von <C>nonces(owner)</C> auf dem
            Token entsprechen. Jedes erfolgreiche Permit erhöht ihn, eine Signatur mit einer alten
            Nonce funktioniert also nicht mehr.
          </Item>
          <Item>
            <strong>Deadline</strong> ist eine Unix-Zeit in Sekunden;{" "}
            <strong>Auf 24 Stunden ab jetzt setzen</strong> trägt eine ein. Ein Wert in
            Millisekunden wird akzeptiert, bedeutet aber ein Datum weit in der Zukunft. Prüf ihn
            mit dem <ToolLink id="epoch-converter" locale="de">Epoch-Konverter</ToolLink>.
          </Item>
          <Item>
            <strong>Adressen</strong> dürfen kleingeschrieben sein, dann setzt das Tool die
            Checksumme, oder in gemischter Schreibweise mit gültiger EIP-55-Checksumme. Eine
            fehlerhafte Checksumme wird abgelehnt.
          </Item>
        </List>
        <P>Jeder Fehler nennt das Feld, zum Beispiel:</P>
        <Pre label="Fehlermeldungen">{`
Spender Address: enter a valid address (0x followed by 40 hex digits, with a correct checksum if mixed case).
Value (raw units): enter a whole number from 0 to 2^256 - 1.
Chain ID: enter a positive whole number, such as 1 for Ethereum.
`}</Pre>
      </Section>

      <Section title="Tokens, die nicht EIP-2612 folgen">
        <P>
          Nicht jeder ERC-20 hat <C>permit</C>, und manche verwenden eine andere Nachricht. DAI auf
          dem Ethereum-Mainnet signiert <C>Permit(holder, spender, nonce, expiry, allowed)</C>, und
          die Domain von UNI hat kein Versionsfeld. Dieses Tool erstellt keines von beiden. Für
          Tokens ohne Permit braucht Permit2 von Uniswap ein einziges gewöhnliches approve an den
          Permit2-Contract und nutzt danach eigene signierte Nachrichten. Prüf den Quellcode des
          Tokens, bevor du dich auf ein Permit verlässt.
        </P>
      </Section>

      <Section title="Datenschutz und Sicherheit">
        <P>
          Alles wird in deinem Browser berechnet; das Tool stellt keine Netzwerkanfrage und liest
          nichts von der Chain. Das heißt auch, dass es Nonce und Domain nicht für dich prüfen kann,
          vergleich sie also selbst mit dem Contract.
        </P>
        <P>
          Eine Permit-Signatur ist so mächtig wie eine approve-Transaktion, und das Signieren kostet
          den Owner nichts, was sie zu einem beliebten Phishing-Ziel macht. Prüf vor dem Signieren
          Spender, Wert und Deadline in der Wallet-Abfrage. Um eine Signatur danach zu untersuchen,
          kannst du sie{" "}
          <ToolLink id="ecdsa-signature" locale="de">in r, s und v aufteilen</ToolLink> oder{" "}
          <ToolLink id="signature-verifier" locale="de">prüfen, wer sie signiert hat</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Was enthält eine EIP-2612-Permit-Signatur?",
      answer:
        "Der Owner signiert den EIP-712-Digest von Permit(owner, spender, value, nonce, deadline) in der Domain des Tokens: dessen Name, Version, Chain ID und Adresse. Die permit-Funktion des Tokens baut diesen Digest nach, stellt den Signierenden wieder her und setzt die Allowance, wenn der Signierende der Owner ist, die Nonce passt und die Deadline nicht abgelaufen ist.",
    },
    {
      question: "Warum revertiert permit() mit einer ungültigen Signatur?",
      answer:
        "Meist ist die Domain oder die Nonce falsch. Vergleich den Domain-Separator des Tools mit DOMAIN_SEPARATOR() des Tokens; weichen sie ab, stimmt Name, Version, Chain ID oder Token-Adresse nicht. Prüf dann, ob die Nonce gleich nonces(owner) ist und die Deadline noch in der Zukunft liegt.",
    },
    {
      question: "Welche Version verwendet USDC für permit?",
      answer:
        "USDC auf Ethereum verwendet den Namen USD Coin und Version 2. Mit Chain ID 1 und der USDC-Adresse ergibt das den Domain-Separator 0x06c37168a7db5138defc7866392bb87a741f9b3d104deb5094588ce041cae335, denselben Wert, den DOMAIN_SEPARATOR() von USDC liefert.",
    },
    {
      question: "Braucht dieses Tool meinen Private Key?",
      answer:
        "Nein. Es erstellt nur die typisierten Daten und den Digest. Der Owner signiert in seiner eigenen Wallet mit eth_signTypedData_v4, und das enthaltene viem-Snippet zeigt, wie man diese Signatur anfordert und permit() einreicht.",
    },
    {
      question: "Kann ich das für DAI-Permits verwenden?",
      answer:
        "Nicht für DAI auf dem Ethereum-Mainnet. DAI verwendet ein älteres Permit mit holder, spender, nonce, expiry und einem Boolean allowed, deshalb unterscheiden sich typisierte Daten und Digest von EIP-2612.",
    },
  ],
};
