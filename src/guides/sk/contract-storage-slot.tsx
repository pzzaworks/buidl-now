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

// Every slot below is asserted in src/lib/__tests__/storage-slot-guide.test.ts, with
// the formulas of https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html.
// The WETH9 values were also checked against mainnet storage.

export const guide: ToolGuide = {
  heading: "Kalkulačka storage slotov v Solidity",
  features: [
    "Storage slot hodnoty v mappingu: keccak256(h(k) . p)",
    "Kľúče mappingu: address, uintN, intN, bytes1 až bytes32, bool, string a bytes",
    "Vnorené mappingy s ľubovoľným počtom kľúčov so slotom po každom kľúči",
    "Prvky dynamického poľa vrátane balenia pre prvky s veľkosťou 32 bajtov alebo menej",
    "Viacslotové prvky poľa (64 alebo 96 bajtov)",
    "Základný slot ako desiatkové číslo alebo 0x výsledok z predchádzajúceho výpočtu",
  ],
  body: (
    <>
      <Section title="Výpočet storage slotu mappingu">
        <P>
          V režime <strong>Mapping</strong> zadajte vlastné číslo slotu mappingu, vyberte typ
          kľúča, zadajte kľúč a stlačte <strong>Vypočítať</strong>. Výsledkom je 32-bajtový
          slot, v ktorom je uložená hodnota. Pri vnorených mappingoch stlačte{" "}
          <strong>Pridať vnorený kľúč</strong> raz pre každú ďalšiu úroveň; nástroj ukáže slot
          po každom kľúči a ako posledný finálny slot. V režime <strong>Dynamické pole</strong>{" "}
          zadajte slot poľa, index prvku a veľkosť prvku v bajtoch a dostanete slot prvku a jeho
          bajtový posun v rámci tohto slotu.
        </P>
        <P>
          Výpočet prebieha vo vašom prehliadači bez sieťového volania a nástroj váš vstup
          nikam neodosiela ani neukladá. Nečíta ani dáta z blockchainu: ak chcete vidieť hodnotu
          v slote, použite <C>eth_getStorageAt</C>, ako je ukázané nižšie.
        </P>
      </Section>

      <Section title="Ako Solidity rozkladá úložisko">
        <P>
          Úložisko kontraktu je mapa z 32-bajtových čísel slotov na 32-bajtové slová. Stavové
          premenné dostávajú sloty v poradí deklarácie od 0 (najprv zdedené kontrakty). Pravidlá
          z{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html">
            dokumentácie Solidity k rozloženiu úložiska
          </Ext>
          :
        </P>
        <List>
          <Item>Prvá položka v slote sa ukladá zarovnaná na nižšie rády (na pravý koniec).</Item>
          <Item>Hodnotové typy zaberajú iba toľko bajtov, koľko potrebujú.</Item>
          <Item>Ak sa hodnota nezmestí do zvyšku slotu, presunie sa do ďalšieho slotu.</Item>
          <Item>
            Štruktúry a dáta polí vždy začínajú nový slot a rovnako aj položka, ktorá nasleduje
            po nich.
          </Item>
          <Item>
            Mappingy a dynamické polia zaberajú jeden slot na svojej pozícii, ale ich obsah je
            uložený v hashovaných slotoch, ktoré sa z neho vypočítajú.
          </Item>
        </List>
        <SubSection title="Ako nájsť základný slot premennej">
          <P>
            Ak sa dá, nepočítajte ručne. S Foundry príkaz{" "}
            <C>forge inspect MyContract storageLayout</C> vypíše každú premennú s jej slotom,
            bajtovým posunom a typom. V solc si vyžiadajte <C>storageLayout</C> v štandardnom
            JSON v <C>outputSelection</C>. Oba čítajú ten istý výstup kompilátora, ktorý pokrýva
            aj zdedené premenné.
          </P>
        </SubSection>
        <SubSection title="Balenie malých hodnôt">
          <P>
            WETH9 deklaruje <C>string name</C>, <C>string symbol</C>, <C>uint8 decimals</C> a
            potom <C>mapping balanceOf</C> a <C>mapping allowance</C>. Každý string zaberá celý
            slot, takže <C>decimals</C> je v slote 2 sám (slovo končí na <C>0x12</C>, čo je 18) a{" "}
            <C>balanceOf</C> je slot 3. Dve premenné <C>uint128</C> deklarované hneď za sebou by
            zdieľali jeden slot, prvá v dolných 16 bajtoch.
          </P>
        </SubSection>
      </Section>

      <Section title="Vzorec pre slot mappingu">
        <P>
          Pre mapping v slote <C>p</C> dokumentácia uvádza umiestnenie hodnoty pre kľúč{" "}
          <C>k</C> takto:
        </P>
        <Pre label="Dokumentácia Solidity">{`keccak256(h(k) . p)`}</Pre>
        <P>
          Tu <C>.</C> znamená zreťazenie a <C>p</C> sa zapisuje ako 32 bajtov. Pri hodnotových
          typoch <C>h</C> doplní kľúč na 32 bajtov tak, ako je uložený v pamäti: adresy a
          celé čísla bez znamienka sa dopĺňajú nulami zľava, záporné celé čísla sa rozširujú so
          znamienkom, <C>bytesN</C> sa dopĺňa sprava a <C>bool</C> je 0 alebo 1. V Solidity je
          to <C>keccak256(abi.encode(key, slot))</C>. Pre hodnotové kľúče nepoužívajte{" "}
          <C>abi.encodePacked</C>: nedopĺňa, takže hashuje iné bajty.
        </P>
        <SubSection title="Kľúče typu address a uint">
          <P>
            Pre <C>mapping(address =&gt; uint256) balances</C> v slote 0 a kľúč{" "}
            <C>0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045</C> je slot{" "}
            <C>0xfca351f4d96129454cfc8ef7930b638ac71fea35eb69ee3b8d959496beb04a33</C>. Ten istý
            kľúč v <C>balanceOf</C> kontraktu WETH9 (slot 3) je na{" "}
            <C>0x3a988d762a24303c37d08f1543db6143453b579691d5c20fed39629ff1334cca</C>. Kľúč typu{" "}
            <C>uint</C> môžete zadať desiatkovo alebo hexadecimálne; <C>0x01</C> a <C>1</C> dajú
            ten istý slot.
          </P>
        </SubSection>
        <SubSection title="Kľúče typu string a bytes (bez doplnenia)">
          <P>
            Pri kľúčoch <C>string</C> a <C>bytes</C> je <C>h(k)</C> surové dáta bez doplnenia a
            bez dĺžky, takže vstupom hashu sú bajty kľúča, za ktorými nasleduje 32-bajtový slot.
            Pre <C>mapping(string =&gt; uint256)</C> v slote 1 je kľúč <C>alice</C> na{" "}
            <C>0x1281c7c53ff683b605f21e9cb43dbe317bea1fc3ff47f34d3ab5cfdc47c2424f</C>. Vyberte typ
            kľúča <C>string</C> a napíšte text tak, ako je; pre hexadecimálne dáta s 0x vyberte{" "}
            <C>bytes</C>.
          </P>
        </SubSection>
      </Section>

      <Section title="Vnorené mappingy">
        <P>
          Vnorený mapping použije vzorec raz pre každý kľúč, počnúc najvonkajším: slot nájdený
          pre prvý kľúč sa stane <C>p</C> pre druhý. Príklad v dokumentácii deklaruje{" "}
          <C>uint x</C> v slote 0 a{" "}
          <C>mapping(uint =&gt; mapping(uint =&gt; S)) data</C> v slote 1, kde{" "}
          <C>struct S {"{ uint16 a; uint16 b; uint256 c; }"}</C>. Nastavte slot na 1, prvý kľúč
          na <C>uint</C> 4, pridajte vnorený kľúč <C>uint</C> 9 a nástroj ukáže:
        </P>
        <Table
          head={["Krok", "Slot"]}
          rows={[
            [<>Po kľúči 1: <C>keccak256(4 . 1)</C></>, <C key="s">0xedc95719e9a3b28dd8e80877cb5880a9be7de1a13fc8b05e7999683b6b567643</C>],
            [<>Po kľúči 2: <C>data[4][9]</C></>, <C key="s">0x27a93c3e7d03e75f149a36691115f591e714097122c43aa51fa243e8f7faf082</C>],
            [<><C>data[4][9].c</C> (+1)</>, <C key="s">0x27a93c3e7d03e75f149a36691115f591e714097122c43aa51fa243e8f7faf083</C>],
          ]}
        />
        <P>
          Nástroj vráti prvý slot štruktúry. Členy štruktúry sa odtiaľ riadia pravidlami
          balenia: <C>a</C> a <C>b</C> zdieľajú prvý slot, takže <C>c</C> je o jeden slot ďalej.
          Posun slotu člena pripočítajte sami. Mapping <C>mapping(address =&gt;
          mapping(address =&gt; uint256)) allowance</C> funguje rovnako s dvoma kľúčmi typu
          address: najprv owner, potom spender.
        </P>
      </Section>

      <Section title="Dynamické polia, bytes a stringy">
        <P>
          Dynamické pole v slote <C>p</C> ukladá svoju dĺžku do <C>p</C>. Jeho dáta začínajú na{" "}
          <C>keccak256(p)</C> a sú rozložené ako statické pole: jeden prvok za druhým, pričom
          prvky s veľkosťou 16 bajtov alebo menej zdieľajú sloty. Pre <C>uint256[]</C> v slote 2
          dáta začínajú na{" "}
          <C>0x405787fa12a823e0f2b7631cc41b3ba8828b3321ca811111fa75cd3aa3bb5ace</C> a prvok 5 je
          na <C>...5ad3</C> (začiatok + 5).
        </P>
        <Table
          head={["Veľkosť prvku", "Na slot", "Príklad: index 40 v poli v slote 2"]}
          rows={[
            ["32 bajtov (uint256, bytes32)", "1", "začiatok + 40, posun 0"],
            ["20 bajtov (address)", "1", "začiatok + 40, posun 0"],
            ["16 bajtov (uint128)", "2", "začiatok + 20, posun 0"],
            ["1 bajt (uint8, bool)", "32", "začiatok + 1, posun 8"],
            ["64 bajtov (2-slotová štruktúra)", "1 prvok na 2 sloty", "začiatok + 80, posun 0"],
          ]}
        />
        <P>
          Posun sa počíta v bajtoch od pravého konca slotu (nižšie rády), takže <C>uint8</C> s
          posunom 8 je deviaty bajt sprava. Veľkosť prvku vyberte v nástroji; pre štruktúry,
          ktoré vyplnia dva alebo tri celé sloty, použite 64 alebo 96.
        </P>
        <P>
          Stavové premenné <C>bytes</C> a <C>string</C> sú tu vysvetlené, ale nástroj ich
          nepočíta. Do 31 bajtov sú dáta zarovnané doľava vo vlastnom slote premennej a najnižší
          bajt obsahuje <C>length * 2</C>. Slot 0 kontraktu WETH9 obsahuje{" "}
          <C>0x577261707065642045746865720000000000000000000000000000000000001a</C>: text{" "}
          <C>Wrapped Ether</C> a <C>0x1a</C> (13 * 2). Od 32 bajtov obsahuje slot{" "}
          <C>length * 2 + 1</C> a dáta začínajú na <C>keccak256(p)</C>, takže najnižší bit
          rozlišuje krátku a dlhú formu.
        </P>
      </Section>

      <Section title="Čítanie hodnoty pomocou eth_getStorageAt">
        <P>
          Keď máte slot, ktorýkoľvek uzol vráti surové 32-bajtové slovo. S viem (útržok kódu,
          ktorý nástroj generuje):
        </P>
        <Pre label="TypeScript (viem)">{`
const value = await client.getStorageAt({
  address: "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2", // WETH9
  slot: "0x3a988d762a24303c37d08f1543db6143453b579691d5c20fed39629ff1334cca",
});
`}</Pre>
        <Pre label="JSON-RPC">{`
{"jsonrpc": "2.0", "id": 1, "method": "eth_getStorageAt",
 "params": ["0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2",
            "0x3a988d762a24303c37d08f1543db6143453b579691d5c20fed39629ff1334cca",
            "latest"]}
`}</Pre>
        <P>
          Foundry ponúka tie isté kroky v príkazovom riadku: <C>cast index</C> vypočíta slot
          mappingu a <C>cast storage</C> ho prečíta. V testoch <C>vm.store(target, slot, value)</C>{" "}
          zapíše slot priamo, napríklad aby účet dostal zostatok tokenov; môžete si{" "}
          <ToolLink id="foundry-cheatcode-generator" locale="sk">
            vygenerovať cheatcody vm.store
          </ToolLink>
          .
        </P>
        <Pre label="Shell (Foundry)">{`
cast index address 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045 3
cast storage 0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2 <slot> --rpc-url <url>
`}</Pre>
        <P>
          Ak chcete krok hashovania overiť ručne, použite nástroj{" "}
          <ToolLink id="keccak-hash" locale="sk">
            Keccak-256 hash
          </ToolLink>{" "}
          na bajty kľúča, za ktorými nasleduje 32-bajtový slot.
        </P>
      </Section>

      <Section title="Upgradovateľné kontrakty: pevné sloty a sloty s menným priestorom">
        <P>
          Proxy a jeho implementácia zdieľajú jeden priestor úložiska, preto si proxy ukladajú
          vlastné dáta do hashovaných slotov ďaleko od slotu 0.{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-1967">EIP-1967</Ext> ukladá adresu
          implementácie na{" "}
          <C>0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc</C>, čo je{" "}
          <C>keccak256(&quot;eip1967.proxy.implementation&quot;) - 1</C>. Môžete{" "}
          <ToolLink id="proxy-implementation-checker" locale="sk">
            prečítať sloty proxy podľa EIP-1967
          </ToolLink>{" "}
          nasadeného proxy a pred upgradom{" "}
          <ToolLink id="delegatecall-analyzer" locale="sk">
            overiť kompatibilitu rozloženia úložiska
          </ToolLink>
          .
        </P>
        <P>
          Novšie vzory presúvajú celé skupiny premenných preč od slotu 0: úložisko s menným
          priestorom podľa ERC-7201 (jeho základný slot vypočíta{" "}
          <C>cast index-erc7201 &lt;id&gt;</C>) a špecifikátor <C>layout at</C> v Solidity,
          napríklad <C>contract C is A, B layout at 42</C>, ktorý posúva sloty stavových
          premenných kontraktu. Tento nástroj sloty ERC-7201 nepočíta; keď už základný slot máte,
          môžete ho sem zadať hexadecimálne a vypočítať z neho sloty mappingov a polí. Ďalšie
          nástroje nájdete medzi{" "}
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
      question: "Ako vypočítať storage slot mappingu v Solidity?",
      answer:
        "Vezmite vlastný slot mappingu p a kľúč k, doplňte kľúč na 32 bajtov (ak nejde o kľúč typu string alebo bytes) a zahashujte: keccak256(abi.encode(k, p)). Pre mapping(address => uint256) v slote 0 a kľúč 0xd8dA...6045 je to 0xfca351f4...4a33. Kalkulačka vyššie to robí pre každý typ kľúča.",
    },
    {
      question: "Ako sa ukladajú vnorené mappingy?",
      answer:
        "Každá úroveň použije vzorec mappingu na slot úrovne nad ňou, počnúc najvonkajším kľúčom: data[a][b] je na keccak256(b . keccak256(a . p)). V nástroji pridajte jeden vnorený kľúč na úroveň a ukáže slot po každom kľúči.",
    },
    {
      question: "Kde sú uložené prvky dynamického poľa?",
      answer:
        "Slot poľa p obsahuje jeho dĺžku a prvky začínajú na keccak256(p). Prvok i v uint256[] je na keccak256(p) + i; menšie prvky zdieľajú sloty, takže do jedného slotu sa zmestí 32 hodnôt uint8. Režim Dynamické pole vráti slot a bajtový posun.",
    },
    {
      question: "Ako zistiť, ktorý slot používa stavová premenná?",
      answer:
        "Opýtajte sa kompilátora: forge inspect MyContract storageLayout alebo výstup storageLayout zo štandardného JSON v solc vypíše každú premennú s jej slotom a posunom. Ručné počítanie funguje pri jednoduchých kontraktoch, ale pri dedičnosti a balení sa v ňom ľahko spraví chyba.",
    },
    {
      question: "Ako prečítať hodnotu mappingu pomocou eth_getStorageAt?",
      answer:
        "Vypočítajte slot a potom zavolajte eth_getStorageAt s adresou kontraktu, slotom a značkou bloku, prípadne použite getStorageAt z viem alebo cast storage. Výsledkom je surové 32-bajtové slovo, takže zabalené hodnoty treba vyrezať podľa posunu a veľkosti.",
    },
    {
      question: "Prečo je môj vypočítaný storage slot nesprávny?",
      answer:
        "Bežné príčiny sú nesprávny základný slot (dedičnosť alebo balenie), abi.encodePacked namiesto abi.encode pre hodnotový kľúč, nesprávny typ kľúča alebo čítanie z implementácie proxy namiesto zo samotného proxy. Skontrolujte tiež, či ste pripočítali posun člena štruktúry, ak je hodnota vnútri štruktúry.",
    },
  ],
};
