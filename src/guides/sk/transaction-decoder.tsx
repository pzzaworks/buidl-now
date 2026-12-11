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

// Every decoded value, hash and sender below is asserted in
// src/tools/__tests__/transaction-decoder-guide.test.tsx. The legacy example is the
// signed transaction from EIP-155; the EIP-1559 one is signed with the demo private
// key 1, a trivially guessable key that must never hold funds.

const eip155Tx =
  "0xf86c098504a817c800825208943535353535353535353535353535353535353535880de0b6b3a76400008025a028ef61340bd939bc2195fe537567866003e1a15d3c71ff63e1590620aa636276a067cbe9d8997f761aecb703304b3800ccf555c9f3dc64214b297fb1966a3b6d83";

const eip1559Tx =
  "0x02f87201808459682f008506fc23ac008252089470997970c51812dc3a010c7d01b50e0d17dc79c8872386f26fc1000080c080a0ddcfb945dacf4064a94cea87eaaad560399f50c5eb534c9ee1d72f3142ae4f31a039348e33624cd313014bc7c0b719a920446f29fe0e4a7c540349400978165f41";

export const guide: ToolGuide = {
  heading: "Dekodér Ethereum transakcií",
  features: [
    "Dekóduje podpísané aj nepodpísané serializované Ethereum transakcie pomocou parseTransaction z knižnice viem",
    "Obálky legacy (s chain id podľa EIP-155 aj bez neho), EIP-2930, EIP-1559, EIP-4844 a EIP-7702",
    "Pri podpísaných transakciách obnoví odosielateľa (Adresa odosielateľa) a vypočíta hash transakcie",
    "Zobrazí typ, chain id, príjemcu s kontrolným súčtom EIP-55, hodnotu vo wei a ETH, calldata, nonce a gas limit",
    "Cenu gasu vo wei a gwei pri legacy a EIP-2930, max fee a priority fee v gwei pri EIP-1559 a novších, vrátane nulových poplatkov",
    "Ak vstup nie je platná transakcia, zobrazí chybu spracovania z viem",
  ],
  body: (
    <>
      <Section title="Dekódujte surovú transakciu">
        <P>
          Vložte serializovanú transakciu (hex reťazec s <C>0x</C>, ktorý posielate do{" "}
          <C>eth_sendRawTransaction</C>, alebo surovú transakciu exportovanú z block explorera či
          peňaženky) do poľa <strong>Surová transakcia (Hex)</strong> a stlačte{" "}
          <strong>Dekódovať transakciu</strong>. V časti{" "}
          <strong>Dekódované polia transakcie</strong> nástroj zobrazí hash transakcie, typ,
          chain ID, odosielateľa, príjemcu, hodnotu vo wei a v ETH, calldata, nonce, gas limit a
          polia poplatkov, ktoré patria k danému typu transakcie.
        </P>
        <P>
          Použite ho na kontrolu toho, čo sa peňaženka alebo skript chystá odvysielať, ešte
          predtým, ako to odošlete, alebo na prečítanie transakcie, ktorú máte iba ako hex.
          Dekódovanie prebieha vo vašom prehliadači pomocou{" "}
          <Ext href="https://viem.sh/docs/utilities/parseTransaction">parseTransaction z knižnice viem</Ext>
          ; nástroj neodosiela žiadnu sieťovú požiadavku, takže vám nevie povedať, či bola
          transakcia vyťažená ani či uspeje.
        </P>
        <P>
          Serializovaná transakcia nemá pole odosielateľa. Pri podpísanej transakcii nástroj
          obnoví odosielateľa z podpisu a zobrazí ho ako <strong>Adresa odosielateľa</strong> a
          zobrazí aj <strong>Haš transakcie</strong>, teda hash Keccak-256 podpísaných bajtov
          (pozri nižšie). Nepodpísaná transakcia nemá ani jedno, takže nástroj napíše{" "}
          <C>Nepodpísaná transakcia: bez podpisu nie je možné obnoviť odosielateľa a neexistuje
          ani hash transakcie.</C> Calldata sa zobrazujú ako surový hex, nie dekódované na
          volanie funkcie.
        </P>
      </Section>

      <Section title="Podrobný príklad: testovacia transakcia z EIP-155">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-155">Špecifikácia EIP-155</Ext> končí
          podpísaným príkladom: nonce 9, cena gasu 20 gwei, 21 000 gasu a 1 ETH na adresu{" "}
          <C>0x3535...3535</C> na chaine 1.
        </P>
        <Pre label="Vstup">{eip155Tx}</Pre>
        <Pre label="Dekódované">{`
Transaction Hash   0x33469b22e9f636356c4160a87eb19df52b7412e8eac32a4a55ffe88ea8350788
Type               legacy
Chain ID           1
From Address       0x9d8A62f656a8d1615C1294fd71e9CFb3E4855A4F
To Address         0x3535353535353535353535353535353535353535
Value (Wei)        1000000000000000000
Value (ETH)        1
Dáta               0x
Nonce              9
Gas Limit          21000
Gas Price (Wei)    20000000000
Gas Price (Gwei)   20
`}</Pre>
        <P>
          Prevod 0,01 ETH typu EIP-1559 podpísaný demo privátnym kľúčom{" "}
          <C>0x0000000000000000000000000000000000000000000000000000000000000001</C> (triviálne
          uhádnuteľný demo kľúč, na ktorom nikdy nesmú byť prostriedky) sa dekóduje s typom{" "}
          <C>eip1559</C>, hodnotou <C>10000000000000000</C> wei,{" "}
          <strong>Max. poplatok za gas</strong> <C>30 gwei</C> a <strong>Max. prioritný poplatok</strong>{" "}
          <C>1.5 gwei</C>. Odosielateľom je adresa demo kľúča a príjemca sa zobrazí s kontrolným
          súčtom EIP-55:
        </P>
        <Pre label="Vstup EIP-1559">{eip1559Tx}</Pre>
        <Pre label="Dekódované (výňatok)">{`
Transaction Hash   0xfb6310730614acb27f9395a142d9b1af6883b1ecb060691f40ecb5b0ab11ee76
From Address       0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf
To Address         0x70997970C51812dc3A010C7d01b50e0d17dc79C8
`}</Pre>
      </Section>

      <Section title="Typy transakcií a ich kódovanie">
        <P>
          Transakcia legacy je obyčajný{" "}
          <Ext href="https://ethereum.org/en/developers/docs/data-structures-and-encoding/rlp/">RLP</Ext>{" "}
          zoznam, takže jej prvý bajt je <C>0xc0</C> alebo vyšší (príklad začína bajtom{" "}
          <C>0xf8</C>). Od{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-2718">EIP-2718</Ext> sú novšie transakcie
          bajt typu, za ktorým nasleduje RLP payload daného typu. Nástroj uvádza typ pod názvom,
          ktorý používa viem:
        </P>
        <Table
          head={["Prvý bajt", "Zobrazený typ", "Zobrazené polia poplatkov", "Špecifikácia"]}
          rows={[
            ["0xc0 až 0xff", <C key="t">legacy</C>, "Cena gasu (Wei), Cena gasu (Gwei)", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-155">EIP-155</Ext>],
            ["0x01", <C key="t">eip2930</C>, "Cena gasu (Wei), Cena gasu (Gwei)", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-2930">EIP-2930</Ext>],
            ["0x02", <C key="t">eip1559</C>, "Max. poplatok za gas, Max. prioritný poplatok", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-1559">EIP-1559</Ext>],
            ["0x03", <C key="t">eip4844</C>, "Max. poplatok za gas, Max. prioritný poplatok", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-4844">EIP-4844</Ext>],
            ["0x04", <C key="t">eip7702</C>, "Max. poplatok za gas, Max. prioritný poplatok", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-7702">EIP-7702</Ext>],
          ]}
        />
        <P>
          Zobrazujú sa iba polia spoločné pre všetky typy. Access list (EIP-2930 a novšie), blob
          fee a blob hashe (EIP-4844), zoznam autorizácií (EIP-7702) a hodnoty podpisu{" "}
          <C>v</C>, <C>r</C> a <C>s</C> sa spracujú, ale nezobrazia; podpis sa použije na
          obnovenie odosielateľa.
        </P>
        <SubSection title="Chain ID a EIP-155">
          <P>
            Typované transakcie nesú chain id ako pole. Transakcia legacy ho kóduje v hodnote{" "}
            <C>v</C> podpisu: <C>v = chainId * 2 + 35</C> alebo <C>+ 36</C>. Príklad má{" "}
            <C>v = 0x25</C> (37), teda chain 1. Transakcia legacy podpísaná pred EIP-155, s{" "}
            <C>v</C> rovným 27 alebo 28, nemá chain id; je platná na každom chaine, ktorý ešte
            takéto transakcie prijíma, a pole <strong>Chain ID</strong> zostane prázdne.
          </P>
        </SubSection>
      </Section>

      <Section title="Hraničné prípady a chyby">
        <List>
          <Item>
            <strong>Nulové poplatky sa zobrazujú.</strong> viem nulový poplatok zo spracovanej
            transakcie vynechá, nástroj však aj tak zobrazí každé pole poplatku daného typu:
            priority fee 0 sa zobrazí ako <C>0 gwei</C> a cena gasu 0 pri legacy ako <C>0</C>.
          </Item>
          <Item>
            <strong>Vytvorenie kontraktu.</strong> Transakcia bez príjemcu nasadzuje kontrakt:{" "}
            <strong>Adresa príjemcu</strong> je prázdna a <strong>Dáta</strong> obsahujú init
            kód.
          </Item>
          <Item>
            <strong>Príjemca s kontrolným súčtom.</strong> Príjemca je zakódovaný malými
            písmenami a nástroj ho zobrazí v tvare s kontrolným súčtom EIP-55, rovnako ako{" "}
            <ToolLink id="address-checksum" locale="sk">nástroj na kontrolný súčet adresy</ToolLink>.
          </Item>
          <Item>
            <strong>Nie je to transakcia.</strong> Pri vstupe, ktorý sa nedá spracovať, sa za{" "}
            <C>Chyba:</C> zobrazí vlastná správa z viem. Pre <C>0x1234</C> je to{" "}
            <C>Serialized transaction type &quot;0x12&quot; is invalid.</C>, pretože <C>0x12</C>{" "}
            nie je známy bajt typu. Skrátená transakcia vypíše svoje chýbajúce atribúty.
          </Item>
          <Item>
            <strong>Hash transakcie nie je transakcia.</strong> 32-bajtový hash zobrazený v
            exploreroch sa nedá dekódovať; potrebujete celé serializované bajty.
          </Item>
          <Item>
            <strong>Blob transakcie so sidecarmi.</strong> Transakcia EIP-4844 vo svojej sieťovej
            podobe nesie za podpísaným payloadom bloby, commitmenty a dôkazy. Hash pokrýva iba
            podpísanú transakciu, takže ju nástroj hašuje bez sidecarov.
          </Item>
          <Item>
            <strong>Neplatný podpis.</strong> Ak sa z hodnôt podpisu nedá odosielateľ obnoviť,
            napríklad pri <C>r</C> mimo rádu krivky, hash sa stále zobrazí a{" "}
            <strong>Adresa odosielateľa</strong> zostane prázdna so správou{" "}
            <C>Odosielateľa sa nepodarilo obnoviť:</C>, za ktorou nasleduje dôvod.
          </Item>
        </List>
      </Section>

      <Section title="Ako sa odvodí odosielateľ a hash">
        <P>
          Hash transakcie je keccak256 serializovaných podpísaných bajtov. Nástroj{" "}
          <ToolLink id="keccak-hash" locale="sk">Keccak-256 hash</ToolLink> v režime Hex dá pre
          príklad z EIP-155 rovnakú hodnotu,{" "}
          <C>0x33469b22e9f636356c4160a87eb19df52b7412e8eac32a4a55ffe88ea8350788</C>. Odosielateľ
          sa obnoví z podpisu nad nepodpísaným payloadom, čo nástroj robí pomocou viem:
        </P>
        <Pre label="TypeScript (viem)">{`
import { keccak256, parseTransaction, recoverTransactionAddress } from "viem";

const tx = parseTransaction(raw);          // the fields the tool shows
const hash = keccak256(raw);               // the transaction hash
const from = await recoverTransactionAddress({ serializedTransaction: raw });
// EIP-155 example: 0x9d8A62f656a8d1615C1294fd71e9CFb3E4855A4F
// EIP-1559 example: 0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf (demo key 1)
`}</Pre>
        <P>
          V ethers v6 <C>Transaction.from(raw)</C> spracuje bajty a pri podpísaných transakciách
          sprístupní <C>from</C> a <C>hash</C>.
        </P>
      </Section>

      <Section title="Súvisiace nástroje">
        <P>
          Funkciu za prvými štyrmi bajtmi calldata vyhľadáte pomocou{" "}
          <ToolLink id="method-id-finder" locale="sk">vyhľadávača Method ID</ToolLink> a
          argumenty, ktoré nasledujú, dekódujete pomocou{" "}
          <ToolLink id="abi-encoder" locale="sk">ABI kodéra a dekodéra</ToolLink>. Sumy vo wei a
          gwei prevediete pomocou{" "}
          <ToolLink id="eth-unit-converter" locale="sk">prevodníka jednotiek ETH</ToolLink>. Ak
          transakcia na chaine zlyhala, prečo, vysvetlí{" "}
          <ToolLink id="revert-reason-decoder" locale="sk">dekodér dôvodu revertu</ToolLink>.
          Ďalšie nástroje nájdete medzi{" "}
          <PageLink href="/?category=web3" locale="sk">nástrojmi pre Web3 vývojárov</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako dekódovať surovú Ethereum transakciu?",
      answer:
        "Vložte hex reťazec s 0x do dekodéra a stlačte Dekódovať transakciu. Nástroj spracuje RLP alebo typovanú obálku pomocou parseTransaction z viem a zobrazí typ, chain id, príjemcu, hodnotu, calldata, nonce, gas limit a polia poplatkov a pri podpísanej transakcii aj odosielateľa a hash transakcie. V kóde robí to isté parseTransaction z viem alebo Transaction.from z ethers.",
    },
    {
      question: "Ako dekodér zistí adresu odosielateľa?",
      answer:
        "Serializovaná transakcia nemá pole from: odosielateľ sa obnoví z podpisu pomocou recoverTransactionAddress z viem, rovnako ako Transaction.from(raw).from v ethers. Nepodpísaná transakcia podpis nemá, takže dekodér pre ňu nezobrazí odosielateľa ani hash.",
    },
    {
      question: "Ako zistiť, akého typu je surová transakcia?",
      answer:
        "Pozrite sa na prvý bajt. 0x01 je EIP-2930, 0x02 EIP-1559, 0x03 EIP-4844 a 0x04 EIP-7702. Prvý bajt 0xc0 alebo vyšší znamená zoznam RLP typu legacy. Dekodér zobrazí typ ako legacy, eip2930, eip1559, eip4844 alebo eip7702.",
    },
    {
      question: "Ako získať hash transakcie zo surového hexu transakcie?",
      answer:
        "Hash je keccak256 celej serializovanej podpísanej transakcie. Dekodér ho pri každej podpísanej transakcii zobrazí ako Haš transakcie; v kóde zavolajte keccak256(raw) vo viem.",
    },
    {
      question: "Posiela dekodér transakcií moju transakciu niekam?",
      answer:
        "Nie. Spracovanie prebieha vo vašom prehliadači a nástroj neodosiela žiadnu sieťovú požiadavku. Transakciu takisto nedokáže odvysielať ani overiť, či bola vyťažená.",
    },
  ],
};
