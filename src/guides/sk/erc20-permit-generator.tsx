import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every hash and error message below comes from src/lib/web3/permit.ts and is asserted in
// src/tools/__tests__/erc20-permit-generator-guide.test.tsx. The USDC domain separator
// equals DOMAIN_SEPARATOR() of USDC on Ethereum mainnet.

export const guide: ToolGuide = {
  heading: "Generátor typovaných dát pre ERC-20 permit (EIP-2612)",
  features: [
    "Zostaví typované dáta EIP-2612 Permit v JSON pre eth_signTypedData_v4",
    "Vypočíta domain separator, struct hash Permit a digest EIP-712",
    "Overí adresy (s checksumom EIP-55), hodnoty uint256 a chain ID pre každé pole",
    "Príklad USDC na Ethereu jedným kliknutím",
    "Nastavenie termínu na 24 hodín od teraz",
    "Snippet vo viem, ktorý podpíše v peňaženke a zavolá permit()",
    "Nikdy nežiada súkromný kľúč",
  ],
  body: (
    <>
      <Section title="Zostavte permit na podpísanie">
        <P>
          Vyplňte doménu tokenu (<strong>Názov tokenu</strong>, <strong>Verzia</strong>,{" "}
          <strong>Chain ID</strong>, <strong>Adresa kontraktu tokenu (verifyingContract)</strong>) a
          schválenie (<strong>Adresa vlastníka</strong>, <strong>Adresa výdavkára</strong>,{" "}
          <strong>Hodnota (v surových jednotkách)</strong>, <strong>Nonce</strong>,{" "}
          <strong>Termín (Unix čas v sekundách)</strong>) a stlačte{" "}
          <strong>Zostaviť typované dáta a digest</strong>. <strong>Načítať príklad USDC</strong>{" "}
          vyplní USDC na Ethereu so schválením pre Permit2 od Uniswapu a hneď ho zostaví.
        </P>
        <P>Nástroj vráti:</P>
        <List>
          <Item>
            <strong>EIP-712 digest (to, čo podpisuje vlastník)</strong>, 32-bajtovú hodnotu, ktorú
            podpisuje peňaženka;
          </Item>
          <Item>
            <strong>Domain separator</strong> na porovnanie s <C>DOMAIN_SEPARATOR()</C> tokenu;
          </Item>
          <Item>
            <strong>Struct hash permitu</strong>, hash samotného schválenia;
          </Item>
          <Item>
            <strong>Typované dáta (JSON pre eth_signTypedData_v4)</strong>, pripravené na
            požiadavku do peňaženky;
          </Item>
          <Item>
            snippet vo viem, ktorý požiada pripojenú peňaženku o podpis a potom zavolá{" "}
            <C>permit()</C>.
          </Item>
        </List>
        <P>
          Nástroj nič nepodpisuje a nemá pole na súkromný kľúč. Vlastník podpíše typované dáta vo
          vlastnej peňaženke a snippet rozdelí podpis na <C>v</C>, <C>r</C> a <C>s</C> pre volanie
          kontraktu.
        </P>
      </Section>

      <Section title="Ako fungujú permity EIP-2612">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-2612">EIP-2612</Ext> pridáva do ERC-20
          funkciu <C>permit(owner, spender, value, deadline, v, r, s)</C>. Namiesto odoslania
          transakcie <C>approve</C> vlastník podpíše správu{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-712">EIP-712</Ext> a odoslať ju môže
          ktokoľvek. Token znova zostaví digest, obnoví podpisovateľa, skontroluje, že je to
          vlastník, skontroluje termín, spotrebuje nonce a nastaví allowance. Digest je:
        </P>
        <Pre label="Digest EIP-2612">{`
digest = keccak256(0x1901 || DOMAIN_SEPARATOR || hashStruct(Permit))

Permit(address owner,address spender,uint256 value,uint256 nonce,uint256 deadline)
EIP712Domain(string name,string version,uint256 chainId,address verifyingContract)
`}</Pre>
        <P>
          Pre <strong>Načítať príklad USDC</strong> (názov <C>USD Coin</C>, verzia <C>2</C>, chain
          1, vlastník <C>0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045</C>, výdavkár{" "}
          <C>0x000000000022D473030F116dDEE9F6B43aC78BA3</C>, hodnota <C>1000000000</C> (1 000
          USDC), nonce 0, termín <C>1893456000</C>) nástroj vypíše:
        </P>
        <Table
          caption="Hashe pre príklad USDC"
          head={["Výstup", "Hodnota"]}
          rows={[
            ["Typový hash Permit", <C key="v">0x6e71edae12b1b97f4d1f60370fef10105fa2faae0126114a169c64845d6126c9</C>],
            ["Domain separator", <C key="v">0x06c37168a7db5138defc7866392bb87a741f9b3d104deb5094588ce041cae335</C>],
            ["Struct hash permitu", <C key="v">0x46764ace6c21974e5d7e3130aeeb83ec9985cc0754c64accc42a5a4707e9f73d</C>],
            ["EIP-712 digest", <C key="v">0xd0a23d61376c7d0d7dce4b2ae9a7199ca61d79cd8493daaaea5c7e366e66f830</C>],
          ]}
        />
        <P>
          Domain separator je hodnota, ktorú na Ethereum mainnete vracia <C>DOMAIN_SEPARATOR()</C>{" "}
          samotného USDC. Ak chcete vidieť každý krok EIP-712 pre ľubovoľnú štruktúru, použite{" "}
          <ToolLink id="eip712-hasher" locale="sk">
            hasher EIP-712 správ
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Doménu zadajte presne">
        <P>
          Názov a verzia sa hashujú bajt po bajte a nástroj ich neorezáva. Jeden nesprávny znak
          dá iný domain separator, podpis sa obnoví na inú adresu a <C>permit()</C> skončí
          revertom. Na príklade USDC:
        </P>
        <Table
          caption="Domain separatory pre nesprávne hodnoty domény USDC"
          head={["Zmena", "Domain separator"]}
          rows={[
            ["Správne (USD Coin, 2, chain 1)", <C key="v">0x06c37168a7db5138defc7866392bb87a741f9b3d104deb5094588ce041cae335</C>],
            ["Verzia 1 namiesto 2", <C key="v">0x53af746ecdec49e555bd241cdef7a4e3f4012770364b774a3f9b60cc4ae63717</C>],
            ["Názov USDC namiesto USD Coin", <C key="v">0xe6984e982685c9d14478427463a34399d82bb28b963be70b7da59d2d666963f5</C>],
            ["Chain ID 8453 namiesto 1", <C key="v">0x482341c5e8fa836a1bebe0ca8233192058cfaf2d09db7b338f9a268b29180a11</C>],
          ]}
        />
        <P>
          Hodnoty čítajte z kontraktu, nie zo zoznamu tokenov: <C>name()</C>, <C>version()</C>, ak
          ho token má, alebo <C>eip712Domain()</C> z{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-5267">EIP-5267</Ext>, ktorý implementujú
          novšie tokeny od OpenZeppelin. Väčšina tokenov <C>ERC20Permit</C> od OpenZeppelin
          používa verziu <C>1</C>; USDC používa <C>2</C>. Ak sa Domain separator z nástroja zhoduje
          s <C>DOMAIN_SEPARATOR()</C> tokenu, doména je správna.
        </P>
      </Section>

      <Section title="Pravidlá polí a chybové hlásenia">
        <List>
          <Item>
            <strong>Hodnota</strong> je v najmenšej jednotke tokenu: 1 USDC (6 desatinných miest)
            je <C>1000000</C>. Ľudsky čitateľné sumy prevediete pomocou{" "}
            <ToolLink id="token-decimals-converter" locale="sk">
              prevodníka desatinných miest tokenov
            </ToolLink>
            . Maximum,{" "}
            <C>115792089237316195423570985008687907853269984665640564039457584007913129639935</C>{" "}
            (2^256 - 1), je neobmedzené schválenie.
          </Item>
          <Item>
            <strong>Nonce</strong> sa musí práve teraz rovnať <C>nonces(owner)</C> na tokene. Každý
            úspešný permit ho zvýši, takže podpis so starým nonce už nefunguje.
          </Item>
          <Item>
            <strong>Termín</strong> je Unix čas v sekundách; <strong>Nastaviť na 24 hodín od
            teraz</strong> ho vyplní. Hodnota v milisekundách sa prijme, ale znamená dátum ďaleko v
            budúcnosti. Skontrolujte ho v{" "}
            <ToolLink id="epoch-converter" locale="sk">
              prevodníku epoch timestampov
            </ToolLink>
            .
          </Item>
          <Item>
            <strong>Adresy</strong> môžu byť malými písmenami, vtedy im nástroj doplní checksum,
            alebo so zmiešanou veľkosťou písmen s platným checksumom EIP-55. Pokazený checksum sa
            odmietne.
          </Item>
        </List>
        <P>Každá chyba uvádza názov poľa, napríklad:</P>
        <Pre label="Chybové hlásenia">{`
Spender Address: enter a valid address (0x followed by 40 hex digits, with a correct checksum if mixed case).
Value (raw units): enter a whole number from 0 to 2^256 - 1.
Chain ID: enter a positive whole number, such as 1 for Ethereum.
`}</Pre>
      </Section>

      <Section title="Tokeny, ktoré nedodržiavajú EIP-2612">
        <P>
          Nie každý ERC-20 má <C>permit</C> a niektoré používajú inú správu. DAI na Ethereum
          mainnete podpisuje <C>Permit(holder, spender, nonce, expiry, allowed)</C> a doména UNI
          nemá pole verzie. Tento nástroj nezostaví ani jedno. Pri tokenoch bez permitu potrebuje
          Permit2 od Uniswapu jedno obyčajné approve pre kontrakt Permit2 a potom používa vlastné
          podpísané správy. Skôr než sa na permit spoľahnete, skontrolujte zdrojový kód tokenu.
        </P>
      </Section>

      <Section title="Súkromie a bezpečnosť">
        <P>
          Všetko sa počíta vo vašom prehliadači; nástroj neposiela žiadne sieťové požiadavky a nič
          nečíta z chainu. To však znamená, že za vás nemôže skontrolovať nonce ani doménu, preto
          ich porovnajte s kontraktom sami.
        </P>
        <P>
          Podpis permitu má rovnakú silu ako transakcia approve a vlastníka jeho podpísanie nič
          nestojí, preto je častým cieľom phishingu. Pred podpisom skontrolujte vo výzve
          peňaženky výdavkára, hodnotu a termín. Ak chcete podpis neskôr preskúmať,{" "}
          <ToolLink id="ecdsa-signature" locale="sk">
            rozdeľte ho na r, s a v
          </ToolLink>{" "}
          alebo{" "}
          <ToolLink id="signature-verifier" locale="sk">
            overte, kto ho podpísal
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Čo obsahuje podpis permitu EIP-2612?",
      answer:
        "Vlastník podpíše digest EIP-712 pre Permit(owner, spender, value, nonce, deadline) v doméne tokenu: jeho názov, verziu, chain ID a adresu. Funkcia permit tokenu tento digest znova zostaví, obnoví podpisovateľa a nastaví allowance, ak je podpisovateľ vlastník, nonce sa zhoduje a termín ešte neuplynul.",
    },
    {
      question: "Prečo permit() skončí revertom s neplatným podpisom?",
      answer:
        "Zvyčajne je nesprávna doména alebo nonce. Porovnajte Domain separator z nástroja s DOMAIN_SEPARATOR() tokenu; ak sa líšia, nesedí názov, verzia, chain ID alebo adresa tokenu. Potom skontrolujte, či sa nonce rovná nonces(owner) a či je termín stále v budúcnosti.",
    },
    {
      question: "Akú verziu používa USDC pre permit?",
      answer:
        "USDC na Ethereu používa názov USD Coin a verziu 2. S chain ID 1 a adresou USDC to dá domain separator 0x06c37168a7db5138defc7866392bb87a741f9b3d104deb5094588ce041cae335, rovnakú hodnotu, akú vracia DOMAIN_SEPARATOR() v USDC.",
    },
    {
      question: "Potrebuje tento nástroj môj súkromný kľúč?",
      answer:
        "Nie. Iba zostaví typované dáta a digest. Vlastník podpíše vo vlastnej peňaženke cez eth_signTypedData_v4 a priložený snippet vo viem ukazuje, ako o tento podpis požiadať a odoslať permit().",
    },
    {
      question: "Môžem ho použiť na permity DAI?",
      answer:
        "Pre DAI na Ethereum mainnete nie. Používa starší permit s holder, spender, nonce, expiry a booleovským allowed, takže typované dáta aj digest sa od EIP-2612 líšia.",
    },
  ],
};
