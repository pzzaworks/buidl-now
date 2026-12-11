import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { knownRoleIds } from "@/lib/web3/access-control";

// Role ids come from the tool's own constants. The analysis results quoted below
// are asserted in src/tools/__tests__/access-control-visualizer-guide.test.tsx.
const roleRows = Object.entries(knownRoleIds).map(([name, id]) => [
  <C key="n">{name}</C>,
  name === "DEFAULT_ADMIN_ROLE" ? "0x00 (nulový bytes32)" : <C key="d">{`keccak256("${name}")`}</C>,
  <C key="i">{id}</C>,
]);

export const guide: ToolGuide = {
  heading: "Vizualizátor riadenia prístupu v smart kontraktoch",
  features: [
    "Klasifikácia ABI ako AccessControl, Ownable alebo založeného na rolách podľa názvov funkcií",
    "Zoskupenie privilegovaných funkcií pod OWNER, DEFAULT_ADMIN_ROLE a konvenčné roly",
    "Upozornenia na jednokrokový prevod vlastníctva, renounceOwnership a nechránené funkcie",
    "Analýza nasadeného kontraktu bez ABI a bez API kľúča, so sledovaním proxy až k implementácii",
    "Načítanie vlastníka, čakajúceho vlastníka, predvoleného admina, stavu pozastavenia, adminov rolí a členov rolí priamo z reťazca",
  ],
  body: (
    <>
      <Section title="Zistite, kto ovláda kontrakt">
        <P>
          Nástroj má dva režimy vstupu. V režime <strong>Priame ABI</strong> vložte ABI kontraktu
          do poľa <strong>ABI kontraktu (JSON)</strong>. V režime{" "}
          <strong>Adresa kontraktu</strong> zadajte adresu a ponechajte alebo nahraďte{" "}
          <strong>RPC URL</strong>. Potom stlačte <strong>Analyzovať kontrolu prístupu</strong>.
        </P>
        <P>Výsledok zobrazí:</P>
        <List>
          <Item>
            <strong>Typ kontroly prístupu</strong>: <C>AccessControl</C>, keď funkcie zahŕňajú{" "}
            <C>hasRole</C> a <C>getRoleAdmin</C>, <C>Ownable</C> pri <C>owner</C> a{" "}
            <C>transferOwnership</C>, <C>Roles</C> iba pri <C>hasRole</C>, inak <C>Unknown</C>;
          </Item>
          <Item><strong>Bezpečnostné upozornenia</strong>, ak sa nejaké uplatňujú;</Item>
          <Item>
            <strong>Hierarchia rolí</strong>, pričom každá rola je odsadená pod svojou
            administrátorskou rolou;
          </Item>
          <Item>
            <strong>Roly a funkcie</strong>, teda funkcie zoskupené pod každou rolou;
          </Item>
          <Item>
            <strong>Funkcie meniace stav</strong>, ktorých názvy obsahujú <C>set</C>,{" "}
            <C>change</C>, <C>update</C>, <C>withdraw</C>, <C>transfer</C>, <C>grant</C> alebo{" "}
            <C>revoke</C>, ako kontrolný zoznam na ručné overenie.
          </Item>
        </List>
        <P>
          Režim ABI beží celý vo vašom prehliadači. Režim adresy posiela z vášho prehliadača
          požiadavky JSON-RPC iba na čítanie na RPC URL v poli, ktoré na začiatku obsahuje verejný
          endpoint pre Ethereum mainnet (<C>https://ethereum-rpc.publicnode.com</C>), takže tento
          poskytovateľ adresu uvidí. Pre iný EVM chain vložte RPC URL daného chainu.
        </P>
      </Section>

      <Section title="Čítanie ABI: príklad s Ownable">
        <P>
          Analýza ABI vychádza z názvov funkcií a ich mutability, nie z kódu. ABI s funkciami{" "}
          <C>owner</C>, <C>transferOwnership</C>, <C>renounceOwnership</C>, <C>mint</C>,{" "}
          <C>setFee</C> a <C>withdraw</C> dá:
        </P>
        <Pre label="Výsledok">{`
Access Control Type   Ownable
Security Warnings     Single-step ownership transfer detected - consider using two-step transfer
                      renounceOwnership() present - ensure it's intentional to allow abandoning the contract
Roles and Functions   OWNER: transferOwnership(), renounceOwnership()
                      MINTER_ROLE: mint()
State-Changing        transferOwnership() setFee() withdraw()
`}</Pre>
        <P>
          <C>MINTER_ROLE</C> je tu iba označenie, nie rola na reťazci: funkcie, ktorých názvy
          obsahujú <C>mint</C>, <C>pause</C>, <C>burn</C> alebo <C>upgrade</C>, sa zoskupia pod
          zodpovedajúci konvenčný názov roly. Iba v kontrakte <C>AccessControl</C> dostanú tieto
          roly ako predpokladaného admina <C>DEFAULT_ADMIN_ROLE</C>, čím sa v hierarchii ocitnú o
          úroveň pod ním. Funkcie, ktoré prijímajú argument, ktorého názov obsahuje <C>role</C>, sa
          navyše zhromaždia v skupine <C>ROLE_BASED_ACCESS</C>.
        </P>
        <P>
          Keďže sa režim ABI riadi názvami, nedokáže zistiť, či je <C>setFee</C> naozaj chránená
          modifikátorom <C>onlyOwner</C>, a v zozname funkcií meniacich stav sa objavia aj bežné
          funkcie, napríklad <C>transfer</C> z ERC-20. Každú z nich si overte v zdrojovom kóde. ABI
          musí byť pole JSON; celý artefakt zostavenia ako <C>{`{"abi": [...]}`}</C> sa odmietne,
          preto vložte iba jeho hodnotu <C>abi</C>.
        </P>
      </Section>

      <Section title="Analýza nasadeného kontraktu podľa adresy">
        <P>
          Režim adresy nepotrebuje ABI ani API kľúč prehliadača blokov. Najprv zistí, či je adresa
          proxy (klon ERC-1167, slot implementácie alebo beaconu podľa EIP-1967, slot EIP-1822,
          funkcia <C>implementation()</C> alebo starší slot OpenZeppelin{" "}
          <C>org.zeppelinos.proxy.implementation</C>), a potom načíta kód implementácie.
          Dispečer funkcií v Solidity porovnáva 4-bajtový selektor volania s konštantami vloženými
          na zásobník, takže nástroj prehľadá bytecode a hľadá selektory pevného zoznamu známych
          funkcií: funkcie Ownable a Ownable2Step, funkcie AccessControl s gettermi z rozšírenia
          enumerable, <C>defaultAdmin</C>, gettery <C>DEFAULT_ADMIN_ROLE</C>, <C>MINTER_ROLE</C>,{" "}
          <C>PAUSER_ROLE</C>, <C>BURNER_ROLE</C> a <C>UPGRADER_ROLE</C>, <C>paused</C>,{" "}
          <C>pause</C>, <C>unpause</C>, <C>mint</C>, <C>burn</C>, <C>burnFrom</C>,{" "}
          <C>upgradeTo</C> a <C>upgradeToAndCall</C>.
        </P>
        <P>
          Potom cez proxy zavolá nájdené funkcie na čítanie a zobrazí ich v časti{" "}
          <strong>On-chain stav</strong>: typ proxy a implementáciu, admina proxy, adresy{" "}
          <C>owner()</C>, <C>pendingOwner()</C> a <C>defaultAdmin()</C>, hodnotu{" "}
          <C>paused()</C> a pre každú známu rolu jej admina z <C>getRoleAdmin</C> a pri
          kontraktoch AccessControlEnumerable aj počet členov s najviac 10 členmi. Admin načítaný
          z reťazca v hierarchii nahradí predpokladaného.
        </P>
        <P>
          Funkcie s inými názvami alebo s inými typmi parametrov v zozname nie sú a nenahlásia sa
          a vlastné roly s inými názvami sa nenačítajú. Pre úplný obraz vložte overené ABI aj v
          režime Priame ABI.
        </P>
      </Section>

      <Section title="Identifikátory rolí">
        <P>
          V{" "}
          <Ext href="https://docs.openzeppelin.com/contracts/5.x/access-control">
            OpenZeppelin AccessControl
          </Ext>{" "}
          je rola hodnota <C>bytes32</C>, zvyčajne hash keccak256 jej názvu. Každá rola má
          administrátorskú rolu, ktorej držitelia ju môžu udeľovať a odoberať, a{" "}
          <C>DEFAULT_ADMIN_ROLE</C> je predvoleným adminom každej roly vrátane seba samej. Nástroj
          používa tieto identifikátory:
        </P>
        <Table
          caption="Identifikátory rolí, ktoré používa vizualizátor"
          head={["Rola", "Odvodenie", "Identifikátor"]}
          rows={roleRows}
        />
        <P>
          Ak chcete vypočítať identifikátor akéhokoľvek iného názvu roly, zahashujte ho{" "}
          <ToolLink id="keccak-hash" locale="sk">
            nástrojom Keccak-256
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Čo znamenajú upozornenia">
        <List>
          <Item>
            <strong>Zistený jednokrokový prevod vlastníctva</strong>: kontrakt má{" "}
            <C>transferOwnership</C>, ale nemá <C>acceptOwnership</C>. Preklep v adrese nového
            vlastníka odovzdá kontrakt adrese, ktorú nikto neovláda. Ownable2Step od OpenZeppelin
            vyžaduje, aby nový vlastník najprv prevod prijal.
          </Item>
          <Item>
            <strong>renounceOwnership() je prítomná</strong>: vlastník sa môže vlastníctva natrvalo
            vzdať, čím sa vyradí aj každá funkcia <C>onlyOwner</C>.
          </Item>
          <Item>
            <strong>Zistené privilegované funkcie, ale nenašla sa žiadna kontrola prístupu</strong>:
            existuje funkcia s <C>mint</C>, <C>burn</C>, <C>pause</C>, <C>upgrade</C> alebo{" "}
            <C>withdraw</C> v názve, nič ju však nechráni: žiadne <C>owner</C>, <C>hasRole</C>,{" "}
            <C>getRoleAdmin</C> ani <C>defaultAdmin</C>, žiadna funkcia s argumentom roly, žiadny
            pomocník <C>onlyX</C> a žiadna funkcia rolí z OpenZeppelin 2.x ako <C>isMinter</C>.
            Konvenčné skupiny rolí (MINTER_ROLE pre <C>mint</C> a podobne) sú iba zoskupenia podľa
            názvu a za kontrolu prístupu sa nepovažujú, takže ABI s osamotenou funkciou{" "}
            <C>mint</C> upozornenie dostane. Štandardné funkcie <C>burn(uint256)</C> a{" "}
            <C>burnFrom(address,uint256)</C> z ERC20Burnable sa za privilegované nepovažujú,
            pretože pália iba vlastné alebo schválené tokeny volajúceho.
          </Item>
          <Item>
            <strong>Funkcie meniace stav</strong>: viac ako päť funkcií so <C>set</C>,{" "}
            <C>change</C> alebo <C>update</C> v názve.
          </Item>
        </List>
        <P>
          Keď poznáte vlastníka alebo admina, overte si, čo to je. Bežný účet znamená, že kontrakt
          ovláda jeden kľúč; multisig alebo timelock pridáva podpisujúcich alebo oneskorenie. Pri
          proxy{" "}
          <ToolLink id="proxy-implementation-checker" locale="sk">
            kontrola proxy implementácie
          </ToolLink>{" "}
          zobrazí sloty implementácie a admina a{" "}
          <ToolLink id="timelock-transaction-builder" locale="sk">
            zostavovač timelock transakcií
          </ToolLink>{" "}
          pomôže pripraviť administrátorské volania, ktoré idú cez timelock.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako zistím, kto vlastní smart kontrakt?",
      answer:
        "Zavolajte jeho funkciu owner() alebo použite režim Adresa kontraktu v tomto nástroji: v bytecode rozpozná owner(), pendingOwner() a defaultAdmin(), zavolá ich cez zadané RPC URL a zobrazí adresy, pričom proxy najprv sleduje až k jej implementácii.",
    },
    {
      question: "Čo je DEFAULT_ADMIN_ROLE?",
      answer:
        "V OpenZeppelin AccessControl je to rola s identifikátorom 0x00. Je predvoleným adminom každej roly vrátane seba samej, takže jej držitelia môžu udeľovať a odoberať všetky roly, ktoré nemajú nastaveného iného admina.",
    },
    {
      question: "Potrebujem ABI na analýzu nasadeného kontraktu?",
      answer:
        "Nie. Režim adresy hľadá v nasadenom bytecode selektory známych funkcií kontroly prístupu a načíta stav z reťazca. Funkcie s inými názvami sa nenájdu, takže vloženie overeného ABI v režime Priame ABI dá úplnejší zoznam.",
    },
    {
      question: "Prečo nástroj zobrazuje roly, ktoré kontrakt nemá?",
      answer:
        "V režime ABI sa roly odvodzujú z názvov funkcií: funkcia obsahujúca mint sa zoskupí pod MINTER_ROLE aj v kontrakte Ownable, ktorý žiadne roly nemá. Názvy rolí berte ako skupiny privilegovaných funkcií a skutočné kontroly si overte v zdrojovom kóde.",
    },
    {
      question: "Posiela vizualizátor moje dáta niekam?",
      answer:
        "Režim Priame ABI beží iba vo vašom prehliadači. Režim Adresa kontraktu posiela z vášho prehliadača požiadavky JSON-RPC iba na čítanie na RPC URL vo formulári, predvolene na verejný endpoint pre Ethereum mainnet.",
    },
  ],
};
