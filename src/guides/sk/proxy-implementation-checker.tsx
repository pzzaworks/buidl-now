import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";
import { adminSlot, beaconSlot, implementationSlot, proxiableSlot } from "@/lib/web3/proxy-detection";

// Slot values come from the tool's own constants; the guide test
// (src/lib/__tests__/proxy-detection-guide.test.ts) checks them against EIP-1967 and EIP-1822.
const slotRows = [
  ["Implementácia", "bytes32(uint256(keccak256('eip1967.proxy.implementation')) - 1)", implementationSlot],
  ["Admin", "bytes32(uint256(keccak256('eip1967.proxy.admin')) - 1)", adminSlot],
  ["Beacon", "bytes32(uint256(keccak256('eip1967.proxy.beacon')) - 1)", beaconSlot],
  ["Logika EIP-1822 (PROXIABLE)", "keccak256('PROXIABLE')", proxiableSlot],
].map(([name, derivation, slot]) => [name, <C key="d">{derivation}</C>, <C key="s">{slot}</C>]);

export const guide: ToolGuide = {
  heading: "Kontrola adresy implementácie proxy",
  features: [
    "Čítanie implementačného, admin a beacon slotu EIP-1967 cez ľubovoľné EVM RPC",
    "Sledovanie beacon proxy až k jeho implementácii",
    "Rozpoznanie minimálnych proxy ERC-1167 podľa bytecodu",
    "Záložné čítanie staršieho slotu EIP-1822 PROXIABLE a funkcie implementation()",
    "Zobrazenie každého prečítaného storage slotu s jeho surovou hodnotou",
    "Odkazy na explorer pre Ethereum, Sepolia, OP Mainnet, Base, Arbitrum One, Polygon a BNB Smart Chain",
  ],
  body: (
    <>
      <Section title="Skontrolujte implementáciu proxy">
        <P>
          Vložte adresu proxy, ponechajte alebo nahraďte RPC URL a stlačte{" "}
          <strong>Skontrolovať proxy</strong>. Pole RPC začína hodnotou{" "}
          <C>https://eth.llamarpc.com</C>, čo je verejný endpoint pre Ethereum mainnet, ktorý
          nepotrebuje kľúč. Pre akýkoľvek iný EVM reťazec vložte RPC URL daného reťazca. Čítania
          idú z vášho prehliadača priamo na túto URL, takže poskytovateľ RPC vidí adresu, ktorú
          kontrolujete.
        </P>
        <P>Výsledok zobrazí:</P>
        <List>
          <Item>typ proxy, ktorý nástroj rozpoznal, a chain ID, ktoré nahlásilo RPC;</Item>
          <Item>adresu implementácie a k tomu admina a beacon, ak sú tieto sloty nastavené;</Item>
          <Item>každý storage slot, ktorý prečítal, so surovou 32-bajtovou hodnotou;</Item>
          <Item>
            odkazy na explorer pre Ethereum, Sepolia, OP Mainnet, Base, Arbitrum One, Polygon a BNB
            Smart Chain, vybrané podľa chain ID (ostatné reťazce odkazy nedostanú);
          </Item>
          <Item>útržok kódu pre viem, ktorý číta implementačný slot tohto proxy.</Item>
        </List>
        <P>
          Ďalšie nástroje pre kontrakty, napríklad{" "}
          <ToolLink id="contract-storage-slot" locale="sk">
            kalkulačku storage slotov
          </ToolLink>
          , nájdete v kategórii{" "}
          <PageLink href="/?category=web3" locale="sk">
            nástroje Web3
          </PageLink>
          .
        </P>
      </Section>

      <Section title="Storage sloty EIP-1967">
        <P>
          Proxy si drží vlastný stav a každé volanie posiela cez <C>delegatecall</C> do
          implementačného kontraktu. Adresa implementácie musí byť uložená vo vlastnom storage
          proxy, v slote, ktorý premenné implementácie nikdy nepoužijú.{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-1967">EIP-1967</Ext> tieto sloty pevne
          stanovuje, takže ich nájde akýkoľvek nástroj:
        </P>
        <Table
          caption="Storage sloty proxy podľa EIP-1967 a EIP-1822"
          head={["Slot", "Odvodenie", "Hodnota"]}
          rows={slotRows}
        />
        <P>
          <C>- 1</C> je tam preto, aby hash nemal žiadny známy vzor (preimage): pri obyčajnom{" "}
          <C>keccak256(&quot;eip1967.proxy.implementation&quot;)</C>, ktorý končí na <C>...bbd</C>{" "}
          namiesto <C>...bbc</C>, by teoreticky mohol na slot trafiť zámerne vytvorený kľúč
          mappingu. Každý slot obsahuje adresu zľava doplnenú na 32 bajtov, takže adresou je
          posledných 20 bajtov. Beacon slot sa má používať iba vtedy, keď je implementačný slot
          prázdny.
        </P>
        <P>
          EIP-1967 definuje aj udalosti, ktoré zaznamenávajú zmeny: <C>Upgraded(address indexed
          implementation)</C>, <C>BeaconUpgraded(address indexed beacon)</C> a{" "}
          <C>AdminChanged(address previousAdmin, address newAdmin)</C>. Nástroj číta iba aktuálny
          stav; históriu upgradov získate dotazom na logy <C>Upgraded</C> daného proxy (topic{" "}
          <C>0xbc7cd75a20ee27fd9adebab32041f755214dbc6bffa90cc0225b39da2e5c2d3b</C>) cez{" "}
          <C>eth_getLogs</C> alebo v block exploreri.
        </P>
      </Section>

      <Section title="Vzory proxy a ako sa každý z nich rozpoznáva">
        <P>Nástroj vykoná tieto kroky v uvedenom poradí a zastaví sa pri prvej zhode:</P>
        <List ordered>
          <Item>
            <C>eth_getCode</C>: žiadny kód znamená, že adresa na tomto reťazci nie je kontrakt. Ak
            je kód presne minimálne proxy ERC-1167, implementácia sa vráti priamo z bytecodu.
          </Item>
          <Item>Implementačný a admin slot EIP-1967.</Item>
          <Item>
            Beacon slot EIP-1967 a potom volanie <C>implementation()</C> na beacone.
          </Item>
          <Item>Slot <C>PROXIABLE</C> podľa EIP-1822.</Item>
          <Item>
            Volanie <C>implementation()</C> na samotnom kontrakte, pre vlastné proxy, ktoré túto
            funkciu sprístupňujú.
          </Item>
        </List>
        <P>Ak žiadny z krokov nenájde adresu, nástroj oznámi, že kontrakt nevyzerá ako proxy.</P>
        <SubSection title="Transparentné proxy">
          <P>
            <C>TransparentUpgradeableProxy</C> od OpenZeppelin ukladá implementáciu do slotu
            EIP-1967 a admina do admin slotu. Upgradovať môže iba admin a volania od admina sa do
            implementácie nepreposielajú. V OpenZeppelin Contracts 5.x si proxy nasadí vlastný
            kontrakt <C>ProxyAdmin</C>, takže admin slot obsahuje tento kontrakt a upgradovať môže
            ten, kto je jeho <C>owner()</C>.
          </P>
        </SubSection>
        <SubSection title="UUPS (slot ERC-1967, starší slot ERC-1822)">
          <P>
            Pri UUPS proxy je funkcia na upgrade v implementácii, nie v proxy.{" "}
            <C>UUPSUpgradeable</C> od OpenZeppelin ukladá adresu do implementačného slotu EIP-1967
            a <C>proxiableUUID()</C> z ERC-1822 používa iba ako kontrolu kompatibility pri
            upgradoch, takže ho nástroj nájde v kroku 2. Staršie proxy postavené na pôvodnom
            návrhu <Ext href="https://eips.ethereum.org/EIPS/eip-1822">EIP-1822</Ext> (stav:
            Stagnant) držia adresu na <C>keccak256(&quot;PROXIABLE&quot;)</C>, ktorý číta krok 4.
          </P>
          <P>
            Pri proxy EIP-1967 nástroj pridá nápovedu podľa admin slotu: nastavený zvyčajne
            znamená transparentné proxy, prázdny je typický pre UUPS. Ide o heuristiku, nie o
            dôkaz; ako sú upgrady autorizované, si overte v kóde implementácie.
          </P>
        </SubSection>
        <SubSection title="Beacon proxy">
          <P>
            <C>BeaconProxy</C> ukladá adresu beacon kontraktu a pri každom volaní sa ho pýta na
            implementáciu. Jeden upgrade beaconu presunie všetky proxy, ktoré naň ukazujú. Nástroj
            zobrazí adresu beaconu a implementáciu, ktorú vracia jeho funkcia{" "}
            <C>implementation()</C>.
          </P>
        </SubSection>
        <SubSection title="Minimálne proxy (klony ERC-1167): nie sú upgradovateľné, implementácia je v bytecode">
          <P>
            Klon <Ext href="https://eips.ethereum.org/EIPS/eip-1167">ERC-1167</Ext> má 45 bajtov
            kódu, do ktorého je zapísaná adresa implementácie:
          </P>
          <Pre label="Runtime kód ERC-1167">{`
363d3d373d3d3d363d73 bebebebebebebebebebebebebebebebebebebebe 5af43d82803e903d91602b57fd5bf3
`}</Pre>
          <P>
            Implementáciou je 20 bajtov v strede (v štandarde <C>bebebebe...</C>). Nič ich nemôže
            zmeniť, takže klon nie je upgradovateľný a nástroj preň nečíta žiadny storage.
            Rozpoznáva sa iba presne táto 45-bajtová podoba; kratší variant pre vanity adresy
            opísaný v ERC-1167 prejde na ostatné kontroly.
          </P>
        </SubSection>
        <SubSection title="Čo nástroj nerozpozná">
          <List>
            <Item>Diamondy (EIP-2535), ktoré smerujú každú funkciu do iného facetu.</Item>
            <Item>
              Safe proxy, ktoré držia adresu singletonu v storage slote 0. Prečítajte ju sami
              pomocou <C>cast storage $PROXY 0</C>.
            </Item>
            <Item>Staršie proxy od OpenZeppelin, ktoré predchádzajú EIP-1967 a používajú vlastné sloty.</Item>
            <Item>Históriu upgradov a overenie zdrojového kódu implementácie.</Item>
          </List>
        </SubSection>
      </Section>

      <Section title="Prečítajte slot sami">
        <P>
          Každý uzol odpovie na <C>eth_getStorageAt</C> s adresou proxy, slotom a block tagom.
          Najprv nastavte <C>PROXY</C> na adresu proxy:
        </P>
        <Pre label="Shell (JSON-RPC)">{`
curl -s https://eth.llamarpc.com \\
  -H 'Content-Type: application/json' \\
  -d '{"jsonrpc":"2.0","id":1,"method":"eth_getStorageAt",
       "params":["'"$PROXY"'","0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc","latest"]}'
`}</Pre>
        <P>
          Odpoveďou je 32-bajtové slovo. Výsledok{" "}
          <C>0x0000000000000000000000001234567890abcdef1234567890abcdef12345678</C> znamená, že
          implementácia je <C>0x1234567890AbcdEF1234567890aBcdef12345678</C>: zahoďte 12 nulových
          bajtov a zvyšok preveďte do checksum tvaru. Slovo zo samých núl znamená, že slot je
          prázdny. Vo viem:
        </P>
        <Pre label="TypeScript (viem)">{`
import { createPublicClient, getAddress, http } from 'viem';

const client = createPublicClient({ transport: http('https://eth.llamarpc.com') });

const word = await client.getStorageAt({
  address: proxy,
  slot: '0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc',
});
const implementation = word && BigInt(word) !== 0n ? getAddress('0x' + word.slice(-40)) : undefined;
`}</Pre>
        <P>
          <Ext href="https://getfoundry.sh/cast/overview">Foundry</Ext> má skratky:{" "}
          <C>cast implementation</C> číta implementačný slot EIP-1967 (<C>--beacon</C> namiesto
          neho číta beacon slot), <C>cast admin</C> číta admin slot a <C>cast storage</C> číta
          ľubovoľný slot:
        </P>
        <Pre label="Shell (Foundry)">{`
cast implementation $PROXY --rpc-url $RPC_URL
cast admin $PROXY --rpc-url $RPC_URL
cast storage $PROXY 0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc --rpc-url $RPC_URL
`}</Pre>
        <P>
          V projekte Hardhat s{" "}
          <Ext href="https://docs.openzeppelin.com/upgrades-plugins/api-hardhat-upgrades">
            pluginom OpenZeppelin Upgrades
          </Ext>{" "}
          robia to isté <C>upgrades.erc1967.getImplementationAddress(proxy)</C>,{" "}
          <C>getAdminAddress</C> a <C>getBeaconAddress</C> a{" "}
          <C>upgrades.beacon.getImplementationAddress(beacon)</C> sleduje beacon.
        </P>
      </Section>

      <Section title="Prečo na tom záleží: riziko upgradu">
        <P>
          Kto ovláda upgrade, môže vymeniť kód za adresou vrátane logiky, ktorá presúva vaše
          tokeny. Skôr než sa s proxy integrujete alebo mu udelíte approve, zistite, kto to je:
        </P>
        <List>
          <Item>
            <strong>Transparentné</strong>: admin slot. Ak obsahuje kontrakt <C>ProxyAdmin</C>,
            pokračujte k jeho <C>owner()</C>.
          </Item>
          <Item>
            <strong>UUPS</strong>: kontrola vo funkcii na upgrade v implementácii, často{" "}
            <C>owner()</C> alebo rola. Podľa rolí a funkcií vlastníka môžete{" "}
            <ToolLink id="access-control-visualizer" locale="sk">
              zistiť, kto môže upgradovať
            </ToolLink>
            .
          </Item>
          <Item>
            <strong>Beacon</strong>: ten, kto môže zmeniť beacon, zvyčajne jeho <C>owner()</C>.
          </Item>
        </List>
        <P>
          Potom sa pozrite, čo je táto adresa zač. Externe vlastnený účet (bez kódu) znamená, že
          upgradovať môže kedykoľvek jediný kľúč. Multisig potrebuje viacero podpisujúcich a
          timelock pridáva oneskorenie, aby používatelia stihli zareagovať, kým zmena nadobudne
          účinnosť. Ak upgradujete vy, môžete{" "}
          <ToolLink id="timelock-transaction-builder" locale="sk">
            zostaviť upgrade s timelockom
          </ToolLink>{" "}
          alebo pripraviť dávkové volanie pre multisig pomocou{" "}
          <ToolLink id="safe-batch-builder" locale="sk">
            zostavovača dávok pre Safe
          </ToolLink>
          .
        </P>
        <P>
          Skôr než proxy nasmerujete na nový kód,{" "}
          <ToolLink id="delegatecall-analyzer" locale="sk">
            skontrolujte rozloženie storage pred upgradom
          </ToolLink>
          : nová implementácia musí ponechať existujúce premenné v ich slotoch. Po upgrade
          prečítajte implementáciu znova týmto nástrojom a{" "}
          <ToolLink id="bytecode-differ" locale="sk">
            porovnajte bytecode implementácie
          </ToolLink>{" "}
          medzi starou a novou adresou.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako nájdem adresu implementácie proxy kontraktu?",
      answer:
        "Prečítajte implementačný slot EIP-1967 0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc pomocou eth_getStorageAt a vezmite posledných 20 bajtov. Nástroj vyššie to robí za vás a zvláda aj beacon proxy, klony ERC-1167, starší slot EIP-1822 a kontrakty s funkciou implementation().",
    },
    {
      question: "Čo je implementačný slot EIP-1967?",
      answer:
        "Je to storage slot bytes32(uint256(keccak256('eip1967.proxy.implementation')) - 1), teda 0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc. Štandardné proxy doň ukladajú adresu svojho logického kontraktu, zľava doplnenú na 32 bajtov.",
    },
    {
      question: "Aký je rozdiel medzi transparentným, UUPS a beacon proxy?",
      answer:
        "Transparentné proxy má funkciu na upgrade priamo v sebe a volať ju môže iba admin. UUPS proxy dáva funkciu na upgrade do implementácie. Beacon proxy sa na implementáciu pýta samostatného beacon kontraktu, takže jeden upgrade beaconu presunie naraz mnoho proxy.",
    },
    {
      question: "Ako zistím, kto môže upgradovať proxy?",
      answer:
        "Pri transparentnom proxy prečítajte admin slot; ak obsahuje kontrakt ProxyAdmin, skontrolujte jeho owner(). Pri UUPS skontrolujte riadenie prístupu vo funkcii na upgrade v implementácii, často owner() alebo rolu. Pri beacon proxy skontrolujte, kto vlastní beacon. Potom zistite, či je táto adresa jediný kľúč, multisig alebo timelock.",
    },
    {
      question: "Prečo nástroj tvrdí, že môj kontrakt nie je proxy?",
      answer:
        "Žiadna z jeho kontrol nenašla adresu: implementačný a beacon slot EIP-1967 aj slot EIP-1822 sú prázdne, kód nie je klon ERC-1167 a kontrakt nemá funkciu implementation(). Môže ísť o bežný kontrakt alebo o vzor, ktorý nástroj nečíta, napríklad Diamond, Safe proxy alebo staršie vlastné proxy. Overte si tiež, že RPC URL patrí reťazcu, na ktorom kontrakt je.",
    },
    {
      question: "Funguje to aj na iných reťazcoch ako Ethereum?",
      answer:
        "Áno, na akomkoľvek EVM reťazci: nahraďte predvolenú RPC URL pre Ethereum mainnet RPC URL daného reťazca. Sloty sú všade rovnaké. Odkazy na explorer sa zobrazia pre Ethereum, Sepolia, OP Mainnet, Base, Arbitrum One, Polygon a BNB Smart Chain; na iných reťazcoch dostanete adresy bez odkazov.",
    },
  ],
};
