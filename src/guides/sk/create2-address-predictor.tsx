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

// Every address and hash below is asserted in src/lib/__tests__/create2-guide.test.ts
// (EIP-1014 test vectors, https://eips.ethereum.org/EIPS/eip-1014#examples).
const vectorRows = [
  [
    "0",
    "0x0000000000000000000000000000000000000000",
    "0x00...00 (32 zero bytes)",
    "0x00",
    "0x4D1A2e2bB4F88F0250f26Ffff098B0b30B26BF38",
  ],
  [
    "1",
    "0xdeadbeef00000000000000000000000000000000",
    "0x00...00 (32 zero bytes)",
    "0x00",
    "0xB928f69Bb1D91Cd65274e3c79d8986362984fDA3",
  ],
  [
    "2",
    "0xdeadbeef00000000000000000000000000000000",
    "0x000000000000000000000000feed000000000000000000000000000000000000",
    "0x00",
    "0xD04116cDd17beBE565EB2422F2497E06cC1C9833",
  ],
].map((row) => row.map((cell, index) => (index === 0 ? cell : <C key={index}>{cell}</C>)));

export const guide: ToolGuide = {
  heading: "Kalkulačka CREATE2 adries",
  features: [
    "Adresa kontraktu CREATE2 z nasadzovateľa, saltu a init kódu (EIP-1014)",
    "Init kód alebo vopred vypočítaný hash init kódu",
    "Salt ako 32-bajtový hex alebo desiatkové číslo doplnené na 32 bajtov",
    "Očíslované kroky výpočtu: hash init kódu, 85-bajtový zreťazený vstup, keccak256 a posledných 20 bajtov",
    "Výsledok s kontrolným súčtom EIP-55",
    "Hľadanie vanity prefixu cez salty 0 až 99 999",
  ],
  body: (
    <>
      <Section title="Výpočet adresy CREATE2">
        <P>
          Zadajte tri hodnoty a stlačte <strong>Vypočítať adresu</strong>.{" "}
          <strong>Nasadzovateľ</strong> je kontrakt, ktorý vykoná <C>CREATE2</C>, zvyčajne
          factory, nie peňaženka, ktorá posiela transakciu. <strong>Salt</strong> je 32 bajtov v
          hexe (<C>0x</C> plus 64 číslic) alebo desiatkové číslo, ktoré nástroj zľava doplní na 32
          bajtov, rovnako ako <C>bytes32(uint256(n))</C>. Tretím vstupom je{" "}
          <strong>init kód</strong> (bytecode na vytvorenie kontraktu), alebo, ak zaškrtnete{" "}
          <strong>Mám hash init kódu</strong>, jeho hash keccak256.
        </P>
        <P>
          Výsledkom je predpovedaná adresa vo formáte{" "}
          <ToolLink id="address-checksum" locale="sk">
            kontrolného súčtu adresy EIP-55
          </ToolLink>
          , za ktorou nasleduje očíslovaný zoznam všetkých medzivýsledkov: hash init kódu,
          nasadzovateľ, doplnený salt, 85-bajtový zreťazený vstup, jeho hash keccak256 a
          posledných 20 bajtov. Každý krok si môžete ručne overiť pomocou{" "}
          <ToolLink id="keccak-hash" locale="sk">
            kalkulačky hashu Keccak-256
          </ToolLink>
          . Výpočet beží vo vašom prehliadači bez sieťového volania; nástroj vaše vstupy
          neposiela ani neukladá.
        </P>
      </Section>

      <Section title="Ako sa vypočíta adresa CREATE2">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-1014">EIP-1014</Ext> definuje adresu
          takto:
        </P>
        <Pre label="EIP-1014">{`keccak256(0xff ++ address ++ salt ++ keccak256(init_code))[12:]`}</Pre>
        <SubSection title="Vzorec bajt po bajte">
          <Table
            head={["Časť", "Bajty", "Čo to je"]}
            rows={[
              [<C key="c">0xff</C>, "1", "Konštantná predpona"],
              ["address", "20", "Nasadzovateľ (kontrakt, ktorý spúšťa CREATE2)"],
              ["salt", "32", "Ľubovoľná 32-bajtová hodnota, ktorú zvolí nasadzovateľ"],
              [<C key="c">keccak256(init_code)</C>, "32", "Hash bytecodu na vytvorenie kontraktu"],
              ["Spolu hashované", "85", "keccak256 dá 32 bajtov; adresa je posledných 20"],
            ]}
          />
          <P>
            Príklad 4 z EIP s nasadzovateľom <C>0x00000000000000000000000000000000deadbeef</C>,
            saltom <C>3405691582</C> (zadaný desiatkovo sa zmení na <C>0x...cafebabe</C>) a init
            kódom <C>0xdeadbeef</C> ukazuje všetky kroky, ktoré nástroj vypíše:
          </P>
          <Pre label="Kroky výpočtu">{`
Init code hash  0xd4fd4e189132273036449fc9e11198c739161b4c0116a9a2dccdfa1c492006f1
Salt            0x00000000000000000000000000000000000000000000000000000000cafebabe
Packed (85 B)   0xff 00000000000000000000000000000000deadbeef
                   00000000000000000000000000000000000000000000000000000000cafebabe
                   d4fd4e189132273036449fc9e11198c739161b4c0116a9a2dccdfa1c492006f1
keccak256       0xe9d4e29feca240e42ed1d3d360f3f640a8508fc6a86d45df051962668e1e8ac7
Last 20 bytes   0x60f3f640a8508fC6a86d45DF051962668E1e8AC7
`}</Pre>
        </SubSection>
        <SubSection title="Init kód alebo hash init kódu">
          <P>
            Init kód je bytecode na vytvorenie kontraktu: logika konštruktora plus runtime kód,
            ktorý vracia, s ABI-zakódovanými argumentmi konštruktora pripojenými na koniec. Nie je
            to runtime bytecode, ktorý po nasadení vidíte v block exploreri. Ak vám skript alebo
            knižnica už dáva <C>keccak256(initCode)</C>, vložte namiesto toho tento hash; výsledok
            je rovnaký a ušetríte si vkladanie dlhého reťazca bytecodu.
          </P>
        </SubSection>
        <SubSection title="Prečo 0xff">
          <P>
            CREATE hashuje RLP kódovanie <C>[sender, nonce]</C>. EIP-1014 vysvetľuje, že{" "}
            <C>0xff</C> môže začínať iba RLP kódovanie dát dlhých mnoho petabajtov, takže vstup
            CREATE2 nikdy nemôže kolidovať so vstupom CREATE a tieto dve schémy nemôžu vytvoriť
            rovnakú adresu.
          </P>
        </SubSection>
      </Section>

      <Section title="Riešený príklad: overenie testovacích vektorov EIP-1014">
        <P>
          Vložte do nástroja ktorýkoľvek riadok a porovnajte. Ide o príklady 0, 1 a 2 z EIP a
          nástroj vráti presne tieto adresy:
        </P>
        <Table head={["#", "Nasadzovateľ", "Salt", "Init kód", "Adresa"]} rows={vectorRows} />
        <P>
          Každý vstup mení výsledok samostatne. Riadky 0 a 1 sa líšia iba nasadzovateľom, riadky 1
          a 2 iba saltom. Príklad 3 z EIP ponecháva nasadzovateľa a salt z riadku 0, ale používa
          init kód <C>0xdeadbeef</C> a adresa sa zmení na{" "}
          <C>0x70f2b2914A2a4b783FaEFb75f459A580616Fcb5e</C>.
        </P>
      </Section>

      <Section title="CREATE a CREATE2">
        <Table
          head={["", "CREATE", "CREATE2"]}
          rows={[
            [
              "Adresa sa odvodzuje z",
              <>
                <C>keccak256(rlp([sender, nonce]))</C>, posledných 20 bajtov
              </>,
              <>
                <C>0xff</C>, nasadzovateľa, saltu a <C>keccak256(init_code)</C>
              </>,
            ],
            ["Závisí od poradia nasadení", "Áno, cez nonce", "Nie"],
            ["Známa pred nasadením", "Iba ak poznáte budúci nonce", "Áno, len zo vstupov"],
            ["Rovnaké vstupy, rovnaká adresa", "Nie, nonce iba rastie", "Áno; nasadenie zlyhá, kým tam už existuje kód"],
          ]}
        />
        <P>Táto stránka počíta iba adresy CREATE2; adresy CREATE založené na nonce nepočíta.</P>
      </Section>

      <Section title="Časté chyby, ktoré vedú k nesprávnej adrese">
        <List>
          <Item>
            <strong>Vaša peňaženka ako nasadzovateľ.</strong> Keď nasadzuje factory, do hashu ide
            adresa factory, nie adresa, ktorá transakciu podpísala.
          </Item>
          <Item>
            <strong>Runtime bytecode namiesto kódu na vytvorenie.</strong> Použite výstup{" "}
            <C>bytecode</C> z kompilátora, nie <C>deployedBytecode</C> ani kód načítaný z chainu.
          </Item>
          <Item>
            <strong>Chýbajúce argumenty konštruktora.</strong> Sú súčasťou init kódu, preto{" "}
            <ToolLink id="abi-encoder" locale="sk">
              ABI-zakódujte argumenty konštruktora
            </ToolLink>{" "}
            a pripojte ich k bytecodu. Iné argumenty dajú inú adresu.
          </Item>
          <Item>
            <strong>Salt, ktorý nemá 32 bajtov.</strong> <C>0x1234</C> sa odmietne; buď číslo
            zadajte desiatkovo, alebo ho sami doplňte na 64 hex číslic. Pozor, <C>0x00...01</C>{" "}
            (doplnené zľava) a <C>0x01...00</C> sú rôzne salty.
          </Item>
          <Item>
            <strong>Predpoklad, že adresa je na každom chaine rovnaká.</strong> Rovnaká je iba
            tam, kde existuje tá istá factory na tej istej adrese a init kód je bajtovo identický
            (rovnaké nastavenia kompilátora, rovnaké argumenty konštruktora).
          </Item>
          <Item>
            <strong>Chainy s vlastným VM.</strong> Na ZKsync Era dostávajú kontrakty skompilované
            pre EraVM adresy podľa iného vzorca (hashuje aj predponu <C>zksyncCreate2</C> a vstup
            konštruktora), podľa{" "}
            <Ext href="https://docs.zksync.io/zksync-protocol/differences/evm-instructions">
              dokumentácie ZKsync
            </Ext>
            . Tento nástroj implementuje iba vzorec Etherea.
          </Item>
        </List>
        <P>
          Veľmi veľký init kód sa navyše nemusí dať nasadiť vôbec; môžete si{" "}
          <ToolLink id="contract-size-calculator" locale="sk">
            overiť veľkosť kontraktu voči limitu 24 KB
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Factory na deterministické nasadenie">
        <P>
          Keďže nasadzovateľ je súčasťou hashu, na získanie rovnakej adresy na mnohých chainoch
          potrebujete na každom z nich tú istú factory na tej istej adrese. Bežné sú dve
          factory:
        </P>
        <List>
          <Item>
            <Ext href="https://github.com/Arachnid/deterministic-deployment-proxy">
              Deterministic deployment proxy
            </Ext>{" "}
            na adrese <C>0x4e59b44847b379578588920cA78FbF26c0B4956C</C>. Jeho calldata tvorí
            32-bajtový salt, za ktorým nasleduje init kód. Je to predvolený{" "}
            <C>create2_deployer</C> vo Foundry: <C>forge script</C> pri broadcastingu cez neho
            smeruje <C>new Contract{"{salt: ...}"}()</C> a <C>cast create2</C> ho použije, keď
            nezadáte <C>--deployer</C>.
          </Item>
          <Item>
            Singleton factory podľa{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-2470">EIP-2470</Ext> na adrese{" "}
            <C>0xce0042B868300000d44A59004Da54A005ffdcf9f</C> s funkciou{" "}
            <C>deploy(bytes _initCode, bytes32 _salt)</C>. Stav tohto EIP je Stagnant.
          </Item>
        </List>
        <P>
          Skôr než sa na ktorúkoľvek z nich spoľahnete, overte, že na cieľovom chaine má na danej
          adrese kód. Tento nástroj chain nekontroluje a nič nenasadzuje.
        </P>
      </Section>

      <Section title="Hľadanie vanity adresy cez salt">
        <P>
          Prepnite na <strong>Vanity režim</strong>, zadajte nasadzovateľa, init kód (alebo jeho
          hash) a hex prefix a stlačte <strong>Nájsť vanity salt</strong>. Nástroj vo vašom
          prehliadači skúša salty 0, 1, 2 a tak ďalej až po 99 999 a zastaví sa pri prvej adrese,
          ktorá začína daným prefixom (veľkosť písmen sa ignoruje). Nájdený salt sa zobrazí a
          skopíruje do poľa pre salt, takže sa môžete prepnúť späť a pozrieť si celý výpočet. S
          deterministic deployment proxy ako nasadzovateľom, init kódom <C>0x00</C> a prefixom{" "}
          <C>cafe</C> nájde salt 22486 (<C>0x...57d6</C>) a{" "}
          <C>0xcAFee44C28E4a940bB43f9C707f0CA7AED013215</C>.
        </P>
        <P>
          Každý ďalší hex znak robí zhodu 16-krát vzácnejšou: 4-znakový prefix vyžaduje v priemere
          65 536 pokusov a 5-znakový 1 048 576. Pri 100 000 saltoch je 3-znakový prefix prakticky
          istý, 4-znakový sa nájde asi v 78% prípadov a 5-znakový asi v 9%. Porovnávajú sa iba
          prefixy. Na dlhšie vzory alebo sufixy použite špecializovaný viacvláknový alebo GPU
          miner saltov, napríklad <C>cast create2</C> nižšie.
        </P>
      </Section>

      <Section title="Výpočet v kóde">
        <P>V Solidity dokáže factory predpovedať svoje vlastné nasadenia (rovnaký kód, aký ukazuje nástroj):</P>
        <Pre label="Solidity">{`
function getAddress(bytes32 salt, bytes memory bytecode) external view returns (address) {
    bytes32 hash = keccak256(
        abi.encodePacked(bytes1(0xff), address(this), salt, keccak256(bytecode))
    );
    return address(uint160(uint256(hash)));
}
`}</Pre>
        <P>
          S knižnicou <Ext href="https://viem.sh/docs/utilities/getContractAddress">viem</Ext>{" "}
          odovzdajte buď <C>bytecode</C>, alebo <C>bytecodeHash</C>:
        </P>
        <Pre label="TypeScript (viem)">{`
import { getContractAddress } from "viem";

const address = getContractAddress({
  opcode: "CREATE2",
  from: "0x00000000000000000000000000000000deadbeef",
  salt: "0x00000000000000000000000000000000000000000000000000000000cafebabe",
  bytecode: "0xdeadbeef", // creation code with constructor arguments appended
});
// 0x60f3f640a8508fC6a86d45DF051962668E1e8AC7
`}</Pre>
        <P>
          Vo Foundry prijíma <C>cast compute-address</C> parameter <C>--salt</C> plus{" "}
          <C>--init-code</C> alebo <C>--init-code-hash</C> a <C>cast create2</C> hľadá salty s{" "}
          <C>--starts-with</C>, <C>--ends-with</C> alebo <C>--matching</C>:
        </P>
        <Pre label="Shell (Foundry)">{`
cast compute-address 0x00000000000000000000000000000000deadbeef \\
  --salt 0x00000000000000000000000000000000000000000000000000000000cafebabe \\
  --init-code 0xdeadbeef

cast create2 --starts-with cafe --init-code-hash <hash>
`}</Pre>
        <P>
          Ďalšie podobné kalkulačky nájdete medzi{" "}
          <PageLink href="/?category=web3" locale="sk">
            všetkými nástrojmi pre Web3 vývojárov
          </PageLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako vypočítať adresu kontraktu CREATE2?",
      answer:
        "Zahashujte pomocou keccak256 spolu 0xff, 20-bajtovú adresu nasadzovateľa, 32-bajtový salt a keccak256 init kódu (85 bajtov) a ponechajte posledných 20 bajtov. Kalkulačka vyššie to urobí z nasadzovateľa, saltu a init kódu (alebo jeho hashu) a vypíše všetky medzivýsledky.",
    },
    {
      question: "Aký je rozdiel medzi CREATE a CREATE2?",
      answer:
        "CREATE odvodzuje adresu od odosielateľa a jeho nonce, takže závisí od toho, koľko kontraktov bolo nasadených predtým. CREATE2 používa nasadzovateľa, salt a hash init kódu, takže adresa je známa pred nasadením a je rovnaká vždy, keď sa použijú rovnaké vstupy.",
    },
    {
      question: "Menia argumenty konštruktora adresu CREATE2?",
      answer:
        "Áno. ABI-zakódované argumenty konštruktora sa pripájajú k bytecodu na vytvorenie kontraktu a hashuje sa celý tento init kód. Zmeňte jeden argument a zmení sa hash init kódu a s ním aj adresa.",
    },
    {
      question: "Je adresa CREATE2 na každom chaine rovnaká?",
      answer:
        "Iba ak je tá istá factory nasadená na tej istej adrese na každom chaine a init kód je bajtovo identický. Chainy s vlastným VM, napríklad ZKsync Era pre kontrakty EraVM, používajú iné odvodenie, takže tam sa adresa líši.",
    },
    {
      question: "Čo je salt v CREATE2 a aký dlhý musí byť?",
      answer:
        "Salt je 32-bajtová hodnota, ktorú volí nasadzovateľ, takže jedna factory môže umiestniť rovnaký kód na mnoho rôznych adries. Musí mať presne 32 bajtov; tento nástroj prijme aj desiatkové číslo a zľava ho doplní, takže z 1 sa stane 0x00...01.",
    },
    {
      question: "Môžem s CREATE2 získať vanity adresu kontraktu?",
      answer:
        "Áno, skúšaním saltov, kým adresa nebude mať požadovaný vzor. Vanity režim nástroja skúša pre hex prefix salty 0 až 99 999, čo stačí na 3 znaky a často aj na 4. Každý ďalší znak vyžaduje 16-krát viac pokusov, takže dlhšie prefixy potrebujú špecializovaný miner saltov.",
    },
  ],
};
