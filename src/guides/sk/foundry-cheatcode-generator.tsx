import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every generated line and message below is asserted in
// src/tools/__tests__/foundry-cheatcode-generator-guide.test.tsx. Signatures are
// checked against forge-std's Vm.sol and StdCheats.sol.

const entryRows = [
  ["Pranking", "vm.prank, vm.startPrank, vm.stopPrank, vm.prank with origin", "Nastavia msg.sender (a tx.origin) pre nasledujúce volanie alebo až do stopPrank"],
  ["Zostatok", "vm.deal, hoax", "Nastavia zostatok v ETH; hoax navyše vykoná prank"],
  ["Čas", "vm.warp, skip, rewind", "Nastavia alebo posunú block.timestamp"],
  ["Blok", "vm.roll, vm.fee, vm.chainId, vm.coinbase", "Nastavia block.number, block.basefee, block.chainid, block.coinbase"],
  ["Mock", "vm.mockCall, vm.mockCall with value, vm.clearMockedCalls, vm.expectCall", "Podvrhnú návratové dáta volania alebo overia, že volanie nastane"],
].map(([category, entries, purpose]) => [category, <C key="e">{entries}</C>, purpose]);

export const guide: ToolGuide = {
  heading: "Generátor Foundry cheatcodov",
  features: [
    "Prehliadanie 17 Foundry cheatcodov a pomocných funkcií forge-std v piatich kategóriách",
    "Vyhľadávanie podľa názvu alebo popisu",
    "Syntax, typy parametrov a ukážkový úryvok pre každú položku",
    "Vygenerovanie jednoriadkového volania z vašich argumentov s povinnými poľami a kontrolou literálov",
    "Kopírovanie vygenerovaného riadku alebo príkladu jedným kliknutím",
  ],
  body: (
    <>
      <Section title="Vygenerovanie volania cheatcodu">
        <P>
          Zvoľte kategóriu (<strong>Všetky</strong>, <strong>Pranking</strong>,{" "}
          <strong>Zostatok</strong>, <strong>Čas</strong>, <strong>Blok</strong> alebo{" "}
          <strong>Mock</strong>) alebo píšte do poľa <strong>Hľadať cheatcody...</strong>, ktoré
          porovnáva názov aj popis, takže hľadanie <C>timestamp</C> nájde <C>vm.warp</C>,{" "}
          <C>skip</C> a <C>rewind</C>. Kliknutím na položku zobrazíte jej <strong>Syntax</strong>,
          jeden vstup pre každý parameter a blok <strong>Príklad použitia</strong>. Vyplňte
          parametre a stlačte <strong>Vygenerovať kód</strong>.
        </P>
        <P>
          Generátor zapíše volanú funkciu, vaše hodnoty v poradí a uzatváracie <C>);</C>. Hodnoty
          sa vložia tak, ako ste ich napísali, takže fungujú premenné Solidity, literály s
          jednotkami aj volania <C>abi.encode</C>. Každé pole je povinné; prázdne pole sa nahlási
          namiesto toho, aby sa doplnilo:
        </P>
        <Pre label="Vygenerovaný kód">{`
msgSender = alice                        ->  vm.prank(alice);
account = alice, newBalance = 100 ether  ->  vm.deal(alice, 100 ether);
(both fields empty)                      ->  Fill in every parameter: account, newBalance
(no parameters)                          ->  vm.stopPrank();
`}</Pre>
        <P>Dva druhy literálov sa prepíšu, aby sa riadok skompiloval:</P>
        <List>
          <Item>
            Hex adresa v poli typu <C>address</C> dostane kontrolný súčet EIP-55, pretože Solidity
            odmieta adresné literály bez neho: 40 hexadecimálnych číslic <C>ab</C> sa zmení na{" "}
            <C>0xABaBaBaBABabABabAbAbABAbABabababaBaBABaB</C>. Adresa so zmiešanými veľkými a
            malými písmenami, ktorej kontrolný súčet nesedí, sa odmietne ako pravdepodobný preklep
            a odmietne sa aj hodnota <C>0x</C>, ktorá nemá 40 hexadecimálnych číslic.
          </Item>
          <Item>
            Hex s <C>0x</C> v poli typu <C>bytes</C> sa zmení na hex reťazcový literál, pretože
            holé <C>0x70a08231</C> je v Solidity číslo: <C>0x70A08231</C> sa zapíše ako{" "}
            <C>hex&quot;70a08231&quot;</C>. Nepárny počet hexadecimálnych číslic je chyba.
          </Item>
        </List>
        <P>
          Nič iné sa nekontroluje, takže preklep v názve premennej zlyhá až pri spustení{" "}
          <C>forge build</C>. Majte blok Príklad použitia poruke pre kontext.
        </P>
      </Section>

      <Section title="Čo pokrýva 17 položiek">
        <P>
          Cheatcody sú funkcie na inštancii <C>vm</C>, ktorú sprístupňuje kontrakt <C>Test</C> z
          forge-std. Foundry zachytáva volania na adresu cheatcodov a namiesto spustenia kódu mení
          testovací EVM. Úplný zoznam nájdete v{" "}
          <Ext href="https://www.getfoundry.sh/reference/cheatcodes/overview">referencii Foundry cheatcodov</Ext>{" "}
          a v súbore{" "}
          <Ext href="https://github.com/foundry-rs/forge-std/blob/master/src/Vm.sol">Vm.sol</Ext>{" "}
          z forge-std.
        </P>
        <Table caption="Kategórie cheatcodov v generátore" head={["Kategória", "Položky", "Čo robia"]} rows={entryRows} />
        <P>
          <C>vm.prank</C> platí presne pre jedno externé volanie; <C>vm.startPrank</C> platí až do{" "}
          <C>vm.stopPrank</C>. <C>vm.expectCall</C> musí byť pred kódom, ktorý volanie vykoná, a{" "}
          <C>vm.mockCall</C> zostáva aktívne až do <C>vm.clearMockedCalls</C> alebo do konca
          testu.
        </P>
      </Section>

      <Section title="Cheatcody, preťaženia a pomocné funkcie forge-std">
        <P>
          Dve položky sú preťaženiami cheatcodu nad nimi a generujú jeho volanie:{" "}
          <strong>vm.prank with origin</strong> zapíše <C>vm.prank(alice, bob);</C> pomocou{" "}
          <C>prank(address msgSender, address txOrigin)</C> a{" "}
          <strong>vm.mockCall with value</strong> zapíše{" "}
          <C>vm.mockCall(address(vault), 1 ether, abi.encodeCall(vault.deposit, ()), abi.encode(true));</C>{" "}
          pomocou <C>mockCall(address callee, uint256 msgValue, bytes data, bytes returnData)</C>.
        </P>
        <P>
          <C>skip</C>, <C>rewind</C> a <C>hoax</C> nie sú cheatcody, ale pomocné funkcie zo súboru{" "}
          <Ext href="https://github.com/foundry-rs/forge-std/blob/master/src/StdCheats.sol">StdCheats</Ext>{" "}
          v forge-std, ktoré dedí <C>Test</C>, takže ich generátor volá bez predpony <C>vm.</C>:{" "}
          <C>skip(1 days);</C>, <C>rewind(3600);</C> a <C>hoax(alice, 10 ether);</C>. Nepridávajte{" "}
          <C>vm.</C> ručne: <C>vm.hoax</C> neexistuje a <C>vm.skip</C> je iný cheatcode,{" "}
          <C>vm.skip(bool)</C>, ktorý označí aktuálny test ako preskočený.
        </P>
      </Section>

      <Section title="Časté chyby v testoch">
        <List>
          <Item>
            <strong>Prank spotrebovaný predčasne.</strong> <C>vm.prank</C> platí pre nasledujúce
            externé volanie vrátane gettera, ktorý voláte pri zostavovaní argumentu. Najprv
            vypočítajte argumenty alebo použite <C>vm.startPrank</C>.
          </Item>
          <Item>
            <strong>Nesprávne jednotky.</strong> <C>vm.deal</C> a <C>vm.fee</C> prijímajú wei.
            Napísať do poľa <C>100 ether</C> alebo <C>20 gwei</C> je prehľadnejšie než počítať
            nuly.
          </Item>
          <Item>
            <strong>Warp namiesto skip.</strong> <C>vm.warp(86400)</C> nastaví timestamp na 86400,
            teda blízko roku 1970. Ak sa chcete posunúť dopredu od aktuálneho času, použite{" "}
            <C>skip(1 days)</C> alebo <C>vm.warp(block.timestamp + 1 days)</C>. Skutočný timestamp
            zistíte pomocou{" "}
            <ToolLink id="block-timestamp-converter" locale="sk">
              prevodníka čísla bloku na timestamp
            </ToolLink>
            .
          </Item>
          <Item>
            <strong>Mock dáta, ktoré nesedia.</strong> <C>vm.mockCall</C> porovnáva calldata,
            preto ich zostavte pomocou <C>abi.encodeWithSelector</C> alebo si selektor overte v{" "}
            <ToolLink id="function-selector" locale="sk">
              kalkulačke selektorov funkcií
            </ToolLink>
            . Surové argumenty vytvoríte pomocou{" "}
            <ToolLink id="abi-encoder" locale="sk">
              ABI kodéra
            </ToolLink>
            .
          </Item>
          <Item>
            <strong>deal na tokene.</strong> <C>vm.deal(address, uint256)</C> nastavuje iba ETH. Pre
            zostatky ERC-20 má forge-std samostatnú pomocnú funkciu <C>deal(token, to, amount)</C>.
          </Item>
        </List>
      </Section>

      <Section title="Súkromie">
        <P>
          Generátor je statický zoznam a skladač reťazcov, ktoré bežia vo vašom prehliadači. Vaše
          vstupy sa nikam neposielajú a nič nevolá uzol ani inštanciu Foundry.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Aký je rozdiel medzi vm.prank a vm.startPrank?",
      answer:
        "vm.prank nastaví msg.sender iba pre nasledujúce externé volanie. vm.startPrank ho nastaví pre každé volanie až do vm.stopPrank. Oba majú preťaženie s druhou adresou, ktoré nastaví aj tx.origin.",
    },
    {
      question: "Prečo sa vm.skip v mojom teste neskompiluje?",
      answer:
        "skip(uint256) je pomocná funkcia forge-std zdedená z Test a volá sa bez predpony vm. vm.skip je iný cheatcode, ktorý prijíma bool a označí test ako preskočený. To isté platí pre rewind a hoax, ktoré nemajú verzie s vm. Generátor zapisuje všetky tri bez vm.",
    },
    {
      question: "Ako vo Foundry nastaviť msg.sender aj tx.origin?",
      answer:
        "Pre jedno volanie zavolajte vm.prank(sender, origin), pre viacero vm.startPrank(sender, origin). Položka generátora „vm.prank with origin“ vygeneruje verziu pre jedno volanie.",
    },
    {
      question: "Ako namockovať volanie, ktoré posiela ETH?",
      answer:
        "Použite preťaženie so štyrmi argumentmi vm.mockCall(address callee, uint256 msgValue, bytes data, bytes returnData). Zachytí iba volania s presne touto hodnotou. Vygeneruje ho položka generátora „vm.mockCall with value“.",
    },
    {
      question: "Kontroluje generátor moje argumenty?",
      answer:
        "Čiastočne. Každé pole je povinné, hex adresy dostanú kontrolný súčet (a nesprávny kontrolný súčet so zmiešanými veľkými a malými písmenami sa odmietne) a hex s 0x pre parameter typu bytes sa zmení na literál hex\"...\". Ostatné hodnoty sa vložia tak, ako ste ich napísali, takže názvy premenných a výrazy ako prvý skontroluje až kompilátor.",
    },
  ],
};
