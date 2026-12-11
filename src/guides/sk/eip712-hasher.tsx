import type { ToolGuide } from "@/guides/types";
import {
  C,
  Ext,
  Item,
  List,
  P,
  PageLink,
  Pre,
  Section,
  SubSection,
  Table,
  ToolLink,
} from "@/guides/blocks";

// Every hash below is asserted in src/lib/__tests__/eip712-guide.test.ts: the Mail
// values against the EIP-712 reference implementation (assets/eip-712/Example.js),
// the USDC domain separator against DOMAIN_SEPARATOR() read from mainnet.

export const guide: ToolGuide = {
  heading: "Kalkulačka hashu typovaných dát EIP-712",
  features: [
    "Oddeľovač domény EIP-712, hash štruktúry a finálny digest s prefixom 0x1901",
    "Zobrazuje reťazec typu domény, reťazec primárneho typu a jeho hash typu",
    "Odvodí EIP712Domain z polí domény, keď ho typy neobsahujú",
    "Vnorené štruktúry, polia, string, bytes, bytesN, celé čísla, address a bool",
    "Chybové hlásenia, ktoré pomenujú chýbajúce alebo nesprávne typované pole",
    "Príklad Mail zo špecifikácie EIP-712 jedným kliknutím",
  ],
  body: (
    <>
      <Section title="Hashujte typované dáta EIP-712">
        <P>
          Vložte štyri časti payloadu <C>signTypedData</C>: JSON <strong>domény</strong>, JSON{" "}
          <strong>typov</strong>, JSON <strong>správy</strong> a <strong>primárny typ</strong>{" "}
          (podpisovanú štruktúru, napríklad <C>Permit</C> alebo <C>Mail</C>). Stlačte{" "}
          <strong>Vypočítať hash</strong> a dostanete oddeľovač domény (krok 1), hash štruktúry
          správy (krok 2) a finálny digest, ktorý podpisuje peňaženka (krok 3), a k tomu reťazec
          typu domény, reťazec primárneho typu a jeho hash typu. Každú hodnotu porovnajte s tým,
          čo počíta váš kontrakt, a zistíte, kde sa podpis pokazí.
        </P>
        <P>
          <C>EIP712Domain</C> môžete v typoch vynechať; nástroj ho potom zostaví z polí domény,
          ktoré ste vyplnili. Celé čísla môžu byť čísla JSON, desiatkové reťazce alebo hex
          reťazce s 0x (nad 2^53 používajte reťazce). Hashovanie prebieha vo vašom prehliadači
          pomocou <Ext href="https://viem.sh/docs/utilities/hashTypedData">viem</Ext>, bez
          sieťového volania; nástroj vaše dáta neodosiela ani neukladá. Iba hashuje: nepodpisuje
          a neobnovuje podpisovateľa.
        </P>
      </Section>

      <Section title="Ako sa skladá digest EIP-712">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-712">Špecifikácia EIP-712</Ext> definuje
          tri vnorené kroky:
        </P>
        <Pre label="EIP-712">{`
digest          = keccak256("\\x19\\x01" ‖ domainSeparator ‖ hashStruct(message))
domainSeparator = hashStruct(eip712Domain)
hashStruct(s)   = keccak256(typeHash ‖ encodeData(s))
typeHash        = keccak256(encodeType(typeOf(s)))
`}</Pre>
        <SubSection title="Krok 1: oddeľovač domény">
          <P>
            Doména je sama osebe štruktúra, <C>EIP712Domain</C>, hashovaná pomocou{" "}
            <C>hashStruct</C>. Viaže podpis na jednu aplikáciu, verziu, sieť a kontrakt, takže
            podpis pre testnet alebo pre iný kontrakt sa nedá zopakovať (replay).
          </P>
        </SubSection>
        <SubSection title="Krok 2: typeHash a encodeData">
          <P>
            Hash typu je keccak256 reťazca typu, napríklad{" "}
            <C>Permit(address owner,address spender,uint256 value,uint256 nonce,uint256 deadline)</C>.
            encodeData potom zapíše každé pole ako jedno 32-bajtové slovo v poradí, v akom ich typ
            uvádza, a keccak256 z hashu typu a týchto slov je hash štruktúry.
          </P>
        </SubSection>
        <SubSection title="Krok 3: prefix 0x1901 a finálny digest">
          <P>
            EIP-712 je jednou z verzií štandardu podpísaných dát{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-191">ERC-191</Ext>: <C>0x19</C>{" "}
            označuje podpísané dáta, ktoré nemôžu byť platnou RLP transakciou, a bajt verzie{" "}
            <C>0x01</C> hovorí, že nasledujúcich 32 bajtov je oddeľovač domény. Digest je
            keccak256 týchto 66 bajtov a 32-bajtového hashu štruktúry.
          </P>
        </SubSection>
      </Section>

      <Section title="Polia EIP712Domain (a ktoré môžete vynechať)">
        <Table
          head={["Pole", "Typ", "Význam"]}
          rows={[
            [<C key="c">name</C>, "string", "Názov aplikácie alebo protokolu"],
            [<C key="c">version</C>, "string", "Aktuálna hlavná verzia podpisovej domény"],
            [<C key="c">chainId</C>, "uint256", "Chain id podľa EIP-155"],
            [<C key="c">verifyingContract</C>, "address", "Kontrakt, ktorý overuje podpis"],
            [<C key="c">salt</C>, "bytes32", "Rozlišovacia soľ, ako posledná možnosť"],
          ]}
        />
        <P>
          Všetkých päť je voliteľných: špecifikácia hovorí, že dizajnéri protokolu musia uviesť
          iba polia, ktoré majú pre ich doménu zmysel. Typ domény musí obsahovať presne tie polia,
          ktoré hashuje kontrakt, pretože{" "}
          <C>EIP712Domain(string name,string version,uint256 chainId)</C> a štvorpoľová verzia
          dávajú pre rovnaké hodnoty rôzne oddeľovače. Keď nástroj odvodzuje typ domény, použije
          polia prítomné vo vašom JSON domény v poradí uvedenom vyššie; ak váš kontrakt používa
          iné poradie, uveďte v JSON typov explicitný <C>EIP712Domain</C>. Nástroj zobrazí typ
          domény, ktorý použil, aby ste ho mohli porovnať.
        </P>
        <P>
          Ak chcete zistiť, čo používa kontrakt, zavolajte jeho view funkciu{" "}
          <C>DOMAIN_SEPARATOR()</C> a porovnajte výsledok s krokom 1, alebo, ak implementuje{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-5267">ERC-5267</Ext>, prečítajte polia z{" "}
          <C>eip712Domain()</C>. Nie každý kontrakt ju má: USDC na mainnete pri{" "}
          <C>eip712Domain()</C> revertuje, ale sprístupňuje <C>DOMAIN_SEPARATOR()</C>.
        </P>
      </Section>

      <Section title="Pravidlá kódovania, ktoré rozbíjajú podpisy">
        <SubSection title="Vnorené štruktúry a reťazec typu">
          <P>
            Štruktúra, ktorá odkazuje na iné štruktúry, pripája ich definície k svojmu reťazcu
            typu, zoradené podľa názvu. Kliknite na <strong>Načítať príklad EIP-712</strong> a
            načíta sa príklad Mail zo špecifikácie, v ktorom má <C>Mail</C> dve polia typu{" "}
            <C>Person</C>. Nástroj zobrazí:
          </P>
          <Pre label="Príklad Mail (EIP-712)">{`
Type string       Mail(Person from,Person to,string contents)Person(string name,address wallet)
Type hash         0xa0cedeb2dc280ba39b857546d74f5549c3a1d7bdc2dd96bf881f76108e23dac2
Domain separator  0xf2cee375fa42b42143804025fc449deafd50cc031ca257e0b194a650a912090f
Struct hash       0xc52c0ee5d84264471806290a3f2c4cecfc5490626bf912d01f240d7a274b371e
Digest            0xbe609aee343fb3c4b28e1df9e632fca64fcfaede20f02e86244efddf30957bd2
`}</Pre>
          <P>
            Tieto hodnoty sa zhodujú s referenčnou implementáciou, ktorá je súčasťou EIP. Hodnota
            vnorenej štruktúry sa kóduje ako jej vlastný <C>hashStruct</C>, takže jedno chybné
            pole hlboko vnútri zmení každý hash nad ním.
          </P>
        </SubSection>
        <SubSection title="string, bytes a polia">
          <P>
            Hodnoty <C>string</C> a <C>bytes</C> sa kódujú ako keccak256 ich obsahu, nie ako
            ABI-kódované dáta. Pole sa kóduje ako keccak256 zreťazených výsledkov encodeData jeho
            prvkov, čo pri poli štruktúr znamená ich hashe štruktúr. Polia pevnej dĺžky, napríklad{" "}
            <C>uint256[3]</C>, musia mať presne toľko položiek.
          </P>
        </SubSection>
        <SubSection title="Celé čísla, adresy a booleovské hodnoty">
          <P>
            Celé čísla sa znamienkovo rozširujú na 256 bitov, adresy sa kódujú ako <C>uint160</C>{" "}
            a booleovské hodnoty ako 0 alebo 1, každá v jednom 32-bajtovom slove. Pole, ktoré má v
            JSON typ <C>uint256</C>, zatiaľ čo štruktúra v Solidity hovorí <C>uint64</C>, zmení
            reťazec typu a tým aj hash typu, aj keď je hodnota rovnaká.
          </P>
        </SubSection>
      </Section>

      <Section title="Riešený príklad: permit podľa ERC-2612">
        <P>
          Doména nižšie je USDC na mainnete (<C>0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48</C>)
          tak, ako sa číta z kontraktu: <C>name()</C> vracia <C>USD Coin</C> a{" "}
          <C>version()</C> vracia <C>2</C>. Owner, spender, value, nonce a deadline sú
          ilustračné: 1 USDC (6 desatinných miest), nonce 0 a deadline 2027-01-01 00:00 UTC.
        </P>
        <Pre label="Vstupy">{`
Domain   {"name": "USD Coin", "version": "2", "chainId": 1,
          "verifyingContract": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48"}
Types    {"Permit": [{"name": "owner", "type": "address"},
                     {"name": "spender", "type": "address"},
                     {"name": "value", "type": "uint256"},
                     {"name": "nonce", "type": "uint256"},
                     {"name": "deadline", "type": "uint256"}]}
Message  {"owner": "0x1111111111111111111111111111111111111111",
          "spender": "0x2222222222222222222222222222222222222222",
          "value": "1000000", "nonce": 0, "deadline": 1798761600}
Primary type  Permit
`}</Pre>
        <Pre label="Výstup">{`
Domain separator  0x06c37168a7db5138defc7866392bb87a741f9b3d104deb5094588ce041cae335
Type hash         0x6e71edae12b1b97f4d1f60370fef10105fa2faae0126114a169c64845d6126c9
Struct hash       0x20e1c7850a9e91d327ad5dc58748f4f67480e873f3e4f227d024a2c3ac8b884a
Digest            0xa63a97a7ede854c8fe9a0ab478abcb2f60c3ed8517b2991ee3712f3864d39b62
`}</Pre>
        <P>
          Oddeľovač domény sa rovná tomu, čo kontrakt vracia z <C>DOMAIN_SEPARATOR()</C>, a hash
          typu sa rovná jeho <C>PERMIT_TYPEHASH()</C>, takže doména je správna. Ak nastavíte{" "}
          <C>version</C> na <C>1</C> alebo <C>chainId</C> na testnet, hash štruktúry zostane
          rovnaký, ale oddeľovač domény aj digest sa zmenia a token podpis odmietne. Pri
          skutočnom permite prečítajte aktuálny nonce ownera z <C>nonces(owner)</C>. Polia Permit
          si pripravíte v{" "}
          <ToolLink id="erc20-permit-generator" locale="sk">
            generátore ERC-20 permit (EIP-2612)
          </ToolLink>
          , potom sem vložte doménu a správu a skontrolujte hashe.
        </P>
      </Section>

      <Section title="Ladenie podpisu, ktorý sa neoverí">
        <P>
          Prechádzajte hashe zvonka dovnútra: ak sa líši oddeľovač domény, problém je v doméne;
          ak sa líši iba hash štruktúry, je v typoch alebo v správe.
        </P>
        <List>
          <Item>
            <strong>Nesprávne chainId.</strong> Podpis vytvorený na testnete sa na mainnete
            neoverí a peňaženka pripojená k nesprávnej sieti podpíše nesprávnu doménu.
          </Item>
          <Item>
            <strong>Nesprávny verifyingContract.</strong> Za proxy použite adresu proxy (tú,
            ktorú volajú používatelia), nie implementáciu.
          </Item>
          <Item>
            <strong>Nezhoda verzie alebo názvu.</strong> Použite presne tie reťazce, ktoré
            hashuje kontrakt; USDC na mainnete má <C>USD Coin</C> a <C>2</C>, nie <C>USDC</C> a{" "}
            <C>1</C>.
          </Item>
          <Item>
            <strong>Chýbajúce alebo nadbytočné polia domény.</strong> Doména so <C>salt</C>{" "}
            alebo bez <C>verifyingContract</C> má iný reťazec typu domény.
          </Item>
          <Item>
            <strong>Poradie polí alebo typy sa líšia od štruktúry v Solidity.</strong> Reťazec
            typu sa musí zhodovať s hashom typu v kontrakte znak po znaku.
          </Item>
          <Item>
            <strong>Nonce už bol použitý alebo deadline uplynul.</strong> Hashe môžu byť správne
            a volanie aj tak revertuje.
          </Item>
        </List>
        <P>
          Keď sa digest zhoduje, problém je v samotnom podpise. Môžete{" "}
          <ToolLink id="ecdsa-signature" locale="sk">
            rozdeliť podpis na r, s, v
          </ToolLink>{" "}
          a skontrolovať jeho časti, alebo samostatne vypočítať hash typu nástrojom{" "}
          <ToolLink id="keccak-hash" locale="sk">
            hash Keccak-256
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Výpočet v kóde">
        <P>viem preberá tie isté štyri časti ako nástroj:</P>
        <Pre label="TypeScript (viem)">{`
import { hashTypedData } from "viem";

const digest = hashTypedData({ domain, types, primaryType: "Permit", message });
`}</Pre>
        <P>
          V ethers v6 vracia digest <C>TypedDataEncoder.hash(domain, types, value)</C>. Typy
          odovzdajte bez <C>EIP712Domain</C>: ethers zostaví typ domény z objektu domény a
          primárny typ si určí sám.
        </P>
        <Pre label="TypeScript (ethers v6)">{`
import { TypedDataEncoder } from "ethers";

const digest = TypedDataEncoder.hash(domain, { Permit: types.Permit }, message);
`}</Pre>
        <P>
          On-chain zostaví kontrakt <C>EIP712</C> od OpenZeppelin doménu z <C>name</C>,{" "}
          <C>version</C>, aktuálneho chain id a <C>address(this)</C> a{" "}
          <C>_hashTypedDataV4(structHash)</C> vráti digest:
        </P>
        <Pre label="Solidity (OpenZeppelin)">{`
bytes32 digest = _hashTypedDataV4(keccak256(abi.encode(
    keccak256("Mail(address to,string contents)"),
    mailTo,
    keccak256(bytes(mailContents))
)));
address signer = ECDSA.recover(digest, signature);
`}</Pre>
        <P>
          Ďalšie nástroje na podpisovanie a prácu s kontraktmi nájdete medzi{" "}
          <PageLink href="/?category=web3" locale="sk">
            nástrojmi pre Web3 vývojárov
          </PageLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako vypočítať digest EIP-712 pre signTypedData?",
      answer:
        "Vložte doménu, typy, správu a primárny typ z payloadu signTypedData do kalkulačky vyššie a stlačte Vypočítať hash. Digest je keccak256 z 0x1901, oddeľovača domény a hashu štruktúry správy; v kóde vrátia rovnakú hodnotu hashTypedData z viem alebo TypedDataEncoder.hash z ethers.",
    },
    {
      question: "Čo je oddeľovač domény EIP-712?",
      answer:
        "Je to hashStruct štruktúry EIP712Domain: názvu aplikácie, verzie, chain id, overujúceho kontraktu a voliteľnej soli. Viaže podpis na jeden kontrakt v jednej sieti, takže ho nemožno zopakovať inde. Kontrakty ho zvyčajne sprístupňujú ako DOMAIN_SEPARATOR().",
    },
    {
      question: "Prečo sa môj podpis EIP-712 on-chain neoverí?",
      answer:
        "Zvyčajne sa doména líši od domény kontraktu: nesprávne chainId, adresa implementácie namiesto proxy, iný reťazec názvu alebo verzie, prípadne nadbytočné či chýbajúce pole domény. Ak sa oddeľovač domény zhoduje, porovnajte reťazec typu a hash štruktúry, potom skontrolujte nonce a deadline.",
    },
    {
      question: "Čo znamená prefix 0x1901?",
      answer:
        "0x19 je prefix ERC-191, ktorý zabraňuje tomu, aby podpísané dáta boli platnou transakciou Etherea, a 0x01 je bajt verzie pre štruktúrované dáta, čo znamená, že nasledujúcich 32 bajtov je oddeľovač domény. Za ním nasleduje hash štruktúry správy.",
    },
    {
      question: "Ktoré polia EIP712Domain sú povinné?",
      answer:
        "Žiadne jednotlivo: špecifikácia dovoľuje každému protokolu zahrnúť iba polia, ktoré pre neho majú zmysel, z name, version, chainId, verifyingContract a salt. Dôležité je, aby podpisovateľ aj kontrakt používali presne tú istú množinu v rovnakom poradí.",
    },
    {
      question: "Ako sa v EIP-712 hashujú vnorené štruktúry a polia?",
      answer:
        "Pole s vnorenou štruktúrou sa kóduje ako hashStruct tejto štruktúry a jej definícia sa pripojí k reťazcu typu rodiča, zoradená podľa názvu. Pole (array) sa kóduje ako keccak256 zreťazených kódovaní jeho prvkov a hodnoty string a bytes ako keccak256 ich obsahu.",
    },
  ],
};
