import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every encoding, decoded value and error message below is asserted in
// src/tools/__tests__/abi-encoder-guide.test.tsx, by running the inputs through the
// real AbiEncoderTool component.

export const guide: ToolGuide = {
  heading: "ABI kodér a dekodér",
  features: [
    "Kódovanie hodnôt do ABI hex, rovnaké bajty ako abi.encode v Solidity",
    "Dekódovanie ABI hex späť na hodnoty zobrazené ako JSON",
    "Statické aj dynamické typy: address, bool, intN, uintN, bytesN, bytes, string",
    "Polia, polia pevnej veľkosti a tuple, vnorené v ľubovoľnej kombinácii",
    "Hodnoty ako jedno pole JSON, celé čísla ľubovoľnej veľkosti sa čítajú presne",
    "Voliteľné názvy parametrov v zozname typov",
    "Vstup na dekódovanie sa oreže a chýbajúca predpona 0x sa doplní",
    "Chybové hlásenia pre neplatné adresy, čísla mimo rozsahu a nesprávne dĺžky",
  ],
  body: (
    <>
      <Section title="Kódujte a dekódujte parametre ABI">
        <P>Stránka má dva nezávislé panely:</P>
        <List>
          <Item>
            <strong>Zakódovať parametre ABI</strong>: zadajte typy Solidity do poľa{" "}
            <strong>Typy (oddelené čiarkou)</strong> a hodnoty do poľa{" "}
            <strong>Hodnoty (formát JSON poľa)</strong> a stlačte <strong>Zakódovať</strong>.
            Výsledok sa zobrazí pod <strong>Zakódované dáta</strong> s tlačidlom na kopírovanie.
          </Item>
          <Item>
            <strong>Dekódovať parametre ABI</strong>: zadajte typy, vložte hex do poľa{" "}
            <strong>Zakódované dáta (hex)</strong> a stlačte <strong>Dekódovať</strong>. Hodnoty
            sa zobrazia pod <strong>Dekódované hodnoty</strong> ako JSON.
          </Item>
        </List>
        <P>
          Každý panel má vlastné tlačidlo <strong>Obnoviť</strong>. Kódovanie aj dekódovanie
          prebieha vo vašom prehliadači pomocou funkcií{" "}
          <Ext href="https://viem.sh/docs/abi/encodeAbiParameters">encodeAbiParameters</Ext> a{" "}
          <Ext href="https://viem.sh/docs/abi/decodeAbiParameters">decodeAbiParameters</Ext> z
          knižnice viem; neodosiela sa žiadna sieťová požiadavka. Výstupom je štandardné kódovanie
          samotných parametrov, teda to, čo vracia <C>abi.encode</C> v Solidity. Na začiatku
          nemá selektor funkcie a nie je to ani zhustené (packed) kódovanie z{" "}
          <C>abi.encodePacked</C>.
        </P>
      </Section>

      <Section title="Ako zapisovať typy a hodnoty">
        <P>
          Typy sa píšu rovnako ako v Solidity a oddeľujú sa čiarkami. Medzery aj názvy parametrov
          sú povolené (<C>address to, uint256 amount</C> sa zakóduje rovnako ako{" "}
          <C>address,uint256</C>). Tuple sa píšu do zátvoriek, napríklad <C>(address,uint256)</C>,
          a polia používajú hranaté zátvorky: <C>uint256[]</C>, <C>bytes32[3]</C>,{" "}
          <C>(address,uint256)[]</C>.
        </P>
        <P>
          Hodnoty tvoria jedno pole JSON s jednou položkou pre každý typ, v rovnakom poradí ako
          typy:{" "}
          <C>[&quot;0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045&quot;, 1000000000000000000]</C>{" "}
          pre <C>address,uint256</C>. Bez vonkajších hranatých zátvoriek nástroj zobrazí{" "}
          <C>Hodnoty musia byť pole JSON s jednou položkou pre každý typ, napríklad [&quot;0x...&quot;, 1].</C>{" "}
          Reťazce potrebujú dvojité úvodzovky; jednoduché úvodzovky nie sú platný JSON. Hodnota
          poľa alebo tuple je sama osebe pole JSON vnútri toho vonkajšieho, takže jediné{" "}
          <C>uint256[]</C> sa zapíše ako <C>[[1, 2, 3]]</C>.
        </P>
        <Table
          caption="Ako zapísať jednotlivé hodnoty"
          head={["Typ", "Hodnota", "Poznámky"]}
          rows={[
            [<C key="t">address</C>, <C key="v">&quot;0xd8dA...6045&quot;</C>, "S kontrolným súčtom alebo celá malými písmenami. Adresa so zmiešanými veľkými a malými písmenami a nesprávnym kontrolným súčtom sa odmietne."],
            [<C key="t">uint256, int256, uint8...</C>, <C key="v">42, 1e18, &quot;1000000000000000000&quot;, &quot;0x10&quot;</C>, "Číslo JSON, presné pri akejkoľvek veľkosti, alebo desiatkový či 0x hex reťazec. Zlomky ako 1.5 sa odmietnu."],
            [<C key="t">bool</C>, <C key="v">true</C>, "true alebo false, bez úvodzoviek"],
            [<C key="t">string</C>, <C key="v">&quot;Hello&quot;</C>, "Kóduje sa ako UTF-8"],
            [<C key="t">bytes</C>, <C key="v">&quot;0x1234&quot;</C>, "Hex reťazec ľubovoľnej dĺžky"],
            [<C key="t">bytes32 (bytesN)</C>, <C key="v">&quot;0x00...01&quot;</C>, "Hex reťazec s presne N bajtmi"],
            [<C key="t">T[] and T[k]</C>, <C key="v">[1, 2, 3]</C>, "Pole JSON; polia pevnej veľkosti potrebujú presne k položiek"],
            [<C key="t">(T1,T2)</C>, <C key="v">[&quot;0x...&quot;, 5]</C>, "Pole JSON zložiek v danom poradí"],
          ]}
        />
        <SubSection title="Veľké celé čísla sa čítajú presne">
          <P>
            Obyčajný <C>JSON.parse</C> zmení každé číslo na double v JavaScripte, ktorý je presný
            iba do 2^53, takže z <C>123456789012345678901</C> by sa potichu stalo{" "}
            <C>123456789012345683968</C>. Nástroj číselné literály číta sám a zachová každú
            číslicu: <C>[123456789012345678901]</C> pre <C>uint256</C> zakóduje presne túto
            hodnotu, rovnako ako reťazec v úvodzovkách <C>[&quot;123456789012345678901&quot;]</C>.
            Fungujú aj celé čísla v exponenciálnom tvare (<C>1e18</C> je 10^18). Číslo s
            desatinnou časťou sa namiesto zaokrúhlenia odmietne: <C>[1.5]</C> zobrazí{" "}
            <C>1.5 nie je celé číslo, ktoré sa zmestí do celočíselného typu ABI.</C> Pre sumy vo wei a v
            tokenoch vám celé číslo na vloženie dá{" "}
            <ToolLink id="eth-unit-converter" locale="sk">prevodník jednotiek ETH</ToolLink>.
          </P>
        </SubSection>
      </Section>

      <Section title="Ako je kódovanie usporiadané">
        <P>
          <Ext href="https://docs.soliditylang.org/en/latest/abi-spec.html#formal-specification-of-the-encoding">
            Špecifikácia Solidity ABI
          </Ext>{" "}
          kóduje každú hodnotu do 32-bajtových slov. Statické typy (<C>address</C>, <C>uintN</C>,{" "}
          <C>bool</C>, <C>bytesN</C> a tuple alebo polia pevnej veľkosti z nich) ležia na svojom
          mieste: čísla a adresy sú doplnené zľava, <C>bytesN</C> sprava. Typy{" "}
          <C>address,uint256</C> s hodnotami{" "}
          <C>[&quot;0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045&quot;, &quot;1000000000000000000&quot;]</C>:
        </P>
        <Pre label="Zakódované dáta, rozdelené na slová">{`
000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045   address
0000000000000000000000000000000000000000000000000de0b6b3a7640000   uint256 10^18
`}</Pre>
        <P>
          Dynamické typy (<C>string</C>, <C>bytes</C>, <C>T[]</C>) vložia do hlavičky (head)
          offset, ktorý ukazuje na koniec (tail), kde je uložená dĺžka a obsah. Typy{" "}
          <C>string,uint256</C> s hodnotami <C>[&quot;Hello&quot;, 42]</C>:
        </P>
        <Pre label="Zakódované dáta, rozdelené na slová">{`
0000000000000000000000000000000000000000000000000000000000000040   offset of the string: 64 bytes
000000000000000000000000000000000000000000000000000000000000002a   uint256 42
0000000000000000000000000000000000000000000000000000000000000005   string length: 5 bytes
48656c6c6f000000000000000000000000000000000000000000000000000000   "Hello", padded on the right
`}</Pre>
        <P>
          Celé čísla so znamienkom používajú dvojkový doplnok, takže <C>int256</C> <C>-1</C> je
          32 bajtov <C>ff</C>. Záporná hodnota pre typ <C>uint</C> je chyba.
        </P>
      </Section>

      <Section title="Zostavte calldata pre volanie funkcie">
        <P>
          Calldata je 4-bajtový selektor funkcie, za ktorým nasledujú zakódované argumenty, teda
          to, čo vracajú <C>abi.encodeWithSelector</C> a <C>abi.encodeWithSignature</C>. Selektor
          získate z{" "}
          <ToolLink id="function-selector" locale="sk">kalkulačky selektora funkcie</ToolLink>{" "}
          (<C>0xa9059cbb</C> pre <C>transfer(address,uint256)</C>) a pripojíte k nemu Zakódované
          dáta z príkladu vyššie bez ich <C>0x</C>:
        </P>
        <Pre label="calldata pre transfer">{`
0xa9059cbb000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa960450000000000000000000000000000000000000000000000000de0b6b3a7640000
`}</Pre>
      </Section>

      <Section title="Dekódovanie: čo vložiť">
        <P>
          Hodnoty uint a int sa vrátia ako desiatkové reťazce, adresy s kontrolným súčtom EIP-55 a
          tuple a polia ako vnorené polia JSON. Dekódovaním prvého príkladu dostanete{" "}
          <C>[&quot;0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045&quot;, &quot;1000000000000000000&quot;]</C>.
        </P>
        <List>
          <Item>
            <strong>Odstráňte selektor.</strong> Ak vložíte calldata aj s prvými 4 bajtmi, každé
            slovo sa dekóduje posunuté o 4 bajty a bez chyby: adresa vyššie sa vráti ako{" "}
            <C>0x00000000d8DA6bF26964af9D7eED9e03e53415d3</C>. Najprv zahoďte 8 hex číslic za{" "}
            <C>0x</C>. To isté platí pre revert dáta: po odstránení <C>0x08c379a0</C> sa payload{" "}
            <C>Error(string)</C> s typom <C>string</C> dekóduje na správu.
          </Item>
          <Item>
            <strong>Vložte hex tak, ako ho máte.</strong> Medzery a zalomenia riadkov okolo neho
            sa odstránia a chýbajúce <C>0x</C> sa doplní, takže <C>000000...0000</C> sa dekóduje
            rovnako ako <C>0x000000...0000</C>.
          </Item>
          <Item>
            <strong>Zadajte dostatok dát.</strong> Príliš málo bajtov pre dané typy skončí, pre{" "}
            <C>uint256</C> a <C>0x1234</C>, chybou{" "}
            <C>Data size of 2 bytes is too small for given parameters.</C>
          </Item>
          <Item>
            <strong>Dekódovanie typy nedokazuje.</strong> Akýchkoľvek 64 bajtov sa dekóduje ako{" "}
            <C>address,uint256</C>. Overte, či hodnoty dávajú zmysel, alebo potvrďte signatúru
            pomocou{" "}
            <ToolLink id="method-id-finder" locale="sk">vyhľadávača Method ID</ToolLink>.
          </Item>
        </List>
      </Section>

      <Section title="Chyby pri kódovaní">
        <Table
          caption="Bežné chyby pri kódovaní a ich príčiny"
          head={["Typy", "Hodnoty", "Správa (prvý riadok)"]}
          rows={[
            [<C key="t">address,uint256</C>, <C key="v">[&quot;0xd8dA...6045&quot;]</C>, <C key="m">ABI encoding params/values length mismatch.</C>],
            [<C key="t">address,uint256</C>, <C key="v">[&quot;0x123&quot;, 1]</C>, <C key="m">Address &quot;0x123&quot; is invalid.</C>],
            [<C key="t">uint8</C>, <C key="v">[256]</C>, <C key="m">Number &quot;256&quot; is not in safe 8-bit unsigned integer range (0 to 255)</C>],
            [<C key="t">bytes32</C>, <C key="v">[&quot;0x1234&quot;]</C>, <C key="m">Size of bytes &quot;0x1234&quot; (bytes2) does not match expected size (bytes32).</C>],
          ]}
        />
        <P>
          Prvý riadok je počet hodnôt, ktorý sa líši od počtu typov, zvyčajne chýbajúca hodnota.
          Neplatný JSON, napríklad jednoduché úvodzovky alebo <C>0x10</C> bez úvodzoviek, uvedie
          znak, na ktorom sa spracovanie zastavilo: <C>[0x10]</C> dá{" "}
          <C>Hodnoty nie sú platný JSON (problém na znaku 3). Reťazce a adresy potrebujú dvojité
          úvodzovky.</C> Chyba kontrolného súčtu pri adrese, ktorej dôverujete, zvyčajne znamená, že
          bola prepisovaná ručne; správny tvar vám dá{" "}
          <ToolLink id="address-checksum" locale="sk">nástroj na kontrolný súčet adresy</ToolLink>.
        </P>
      </Section>

      <Section title="To isté v kóde">
        <Pre label="TypeScript (viem)">{`
import { decodeAbiParameters, encodeAbiParameters, parseAbiParameters } from "viem";

const params = parseAbiParameters("address to, uint256 amount");
const data = encodeAbiParameters(params, ["0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045", 10n ** 18n]);
const [to, amount] = decodeAbiParameters(params, data); // amount is a bigint
`}</Pre>
        <P>
          V ethers v6 robia to isté <C>AbiCoder.defaultAbiCoder().encode(types, values)</C> a{" "}
          <C>.decode(types, data)</C> s poľom reťazcov typov. V Solidity sú to{" "}
          <C>abi.encode(to, amount)</C> a <C>abi.decode(data, (address, uint256))</C>. Ak chcete
          zakódované bajty zahašovať, ako v <C>keccak256(abi.encode(...))</C>, vložte ich do{" "}
          <ToolLink id="keccak-hash" locale="sk">nástroja Keccak-256</ToolLink> v režime Hex. Ďalšie
          nástroje nájdete medzi{" "}
          <PageLink href="/?category=web3" locale="sk">nástrojmi pre Web3 vývojárov</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako zadať hodnoty do ABI kodéra?",
      answer:
        "Napíšte jedno pole JSON s hodnotou pre každý typ, v poradí typov: pre address,uint256 zadajte [\"0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045\", 1000000000000000000]. Reťazce a adresy potrebujú dvojité úvodzovky a hodnoty polí a tuple sú vnorené polia JSON. Celé čísla môžu byť bez úvodzoviek pri akejkoľvek veľkosti.",
    },
    {
      question: "Je to abi.encode alebo abi.encodePacked?",
      answer:
        "abi.encode. Každá hodnota zaberá aspoň jedno 32-bajtové slovo a dynamické typy nesú offsety a dĺžky. abi.encodePacked spája hodnoty bez dopĺňania a tento nástroj ho nepodporuje.",
    },
    {
      question: "Prečo dekódovanie calldata dáva zvláštne hodnoty?",
      answer:
        "Calldata stále začínajú 4-bajtovým selektorom funkcie. Dekodér potom číta každé slovo posunuté o 4 bajty, čo dá hodnoty ako adresu s úvodnými nulovými bajtmi, a nenahlási pritom žiadnu chybu. Odstráňte prvých 8 hex číslic za 0x a dekódujte znova.",
    },
    {
      question: "Kódujú sa veľké celé čísla presne?",
      answer:
        "Áno. Nástroj číta číselné literály sám namiesto JSON.parse, takže 123456789012345678901 bez úvodzoviek zostane presné a nezmení sa na double 123456789012345683968. Fungujú aj desiatkové alebo 0x hex reťazce v úvodzovkách. Čísla s desatinnou časťou sa namiesto zaokrúhlenia odmietnu.",
    },
    {
      question: "Ako zostaviť calldata pre volanie kontraktu?",
      answer:
        "Tu zakódujte argumenty a pred zakódovaný hex dajte 4-bajtový selektor funkcie. Pre transfer(address,uint256) je selektor 0xa9059cbb, ktorý vypočítate pomocou kalkulačky selektora funkcie.",
    },
  ],
};
