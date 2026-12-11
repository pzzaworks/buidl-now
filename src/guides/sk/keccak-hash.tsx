import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every hash below is asserted in src/tools/__tests__/keccak-hash-guide.test.tsx by
// typing the input into the real KeccakHashTool component (and, for the storage
// slot example, the AbiEncoderTool). The SHA3-256 values come from Node's crypto.

export const guide: ToolGuide = {
  heading: "Kalkulačka hashu Keccak-256",
  features: [
    "Hash Keccak-256 tak, ako ho používa Ethereum a keccak256 v Solidity",
    "Režim Text hashuje bajty vstupu v UTF-8, aj keď vstup vyzerá ako hex",
    "Režim Hex hashuje surové bajty s predponou 0x aj bez nej a neplatný hex odmietne",
    "Hash sa aktualizuje počas písania; prepnutie režimu znova zahashuje ten istý vstup",
    "Kopírovanie 32-bajtového hashu jedným kliknutím",
  ],
  body: (
    <>
      <Section title="Hashovanie textu alebo hexu pomocou Keccak-256">
        <P>
          Hore vyberte <strong>Text</strong> alebo <strong>Hex</strong> a potom píšte alebo
          vkladajte do poľa <strong>Vstup</strong>. 32-bajtový hash sa počas písania zobrazuje v
          poli <strong>Keccak-256 haš</strong> ako hexadecimálny reťazec s predponou <C>0x</C> a
          tlačidlom na kopírovanie. <strong>Haš</strong> výpočet zopakuje,{" "}
          <strong>Obnoviť</strong> vymaže vstup aj výstup a prepnutie medzi Text a Hex znova
          zahashuje to, čo už v poli je, v novom režime.
        </P>
        <P>
          Hash sa počíta vo vašom prehliadači pomocou{" "}
          <Ext href="https://viem.sh/docs/utilities/keccak256">funkcie keccak256 z viem</Ext>,
          tej istej funkcie, ktorú používajú ethereové knižnice. Nič sa neodosiela cez sieť,
          takže môžete bezpečne hashovať aj dáta, ktoré by ste nevložili na web so serverovou
          časťou.
        </P>
      </Section>

      <Section title="Režim Text a režim Hex">
        <P>
          Hash sa počíta z bajtov, takže režim určuje, aké bajty váš vstup predstavuje. Režim
          Text použije kódovanie znakov v UTF-8; režim Hex číta vstup ako hexadecimálne číslice,
          dve na bajt. Tých istých osem znakov dá dva rôzne hashe:
        </P>
        <Table
          caption="Ukážkové vstupy a ich hash Keccak-256"
          head={["Režim", "Vstup", "Keccak-256"]}
          rows={[
            ["Text", <C key="i">Hello, World!</C>, <C key="h">0xacaf3289d7b601cbd114fb36c4d29c85bbfd5e133f14cb355c3fd8d99367964f</C>],
            ["Text", <C key="i">transfer(address,uint256)</C>, <C key="h">0xa9059cbb2ab09eb219583f4a59a5d0623ade346d962bcd4e46b11da047c9049b</C>],
            ["Text", <C key="i">deadbeef</C>, <C key="h">0x9f24c52e0fcd1ac696d00405c3bd5adc558c48936919ac5ab3718fcb7d70f93f</C>],
            ["Hex", <C key="i">0xdeadbeef</C>, <C key="h">0xd4fd4e189132273036449fc9e11198c739161b4c0116a9a2dccdfa1c492006f1</C>],
          ]}
        />
        <P>
          Druhý riadok ukazuje, odkiaľ pochádzajú selektory funkcií: prvé 4 bajty,{" "}
          <C>0xa9059cbb</C>, sú selektor funkcie <C>transfer(address,uint256)</C>.
        </P>
        <SubSection title="Podrobnosti parsera hexu">
          <List>
            <Item>
              Predpona <C>0x</C> je voliteľná: <C>deadbeef</C> a <C>0xdeadbeef</C> dajú ten istý
              hash a prijímajú sa aj veľké písmená.
            </Item>
            <Item>
              Medzery a zalomenia riadkov pred hexom a za ním sa ignorujú, ale vnútri nie.
            </Item>
            <Item>
              Neplatný hex sa odmietne s chybou a bez hashu. Napríklad <C>zz</C> alebo{" "}
              <C>0xde ad</C> (s medzerou) zobrazí{" "}
              <em>
                Neplatný hex. Používajte len číslice 0-9 a a-f, s voliteľnou predponou 0x a bez
                medzier. Ak to chcete hashovať ako reťazec, prepnite na Text.
              </em>
            </Item>
            <Item>
              Odmietne sa aj nepárny počet číslic, pretože netvorí celé bajty: <C>0xabc</C>{" "}
              zobrazí{" "}
              <em>
                Neplatný hex: vstup má nepárny počet číslic, takže netvorí celé bajty. Ak ste to
                tak mysleli, pridajte na začiatok 0.
              </em>{" "}
              Zadajte <C>0x0abc</C>, ak chcete zahashovať bajty <C>0a bc</C>.
            </Item>
          </List>
        </SubSection>
        <SubSection title="Text, ktorý vyzerá ako hex">
          <P>
            Režim Text vždy hashuje znaky, ktoré ste napísali. Text <C>0xdeadbeef</C> má 10
            znakov, takže dá{" "}
            <C>0x4f440a001006a49f24a7de53c04eca3f79aef851ac58e460c9630d044277c8b0</C>, nie hash
            4 bajtov <C>0xd4fd4e18...</C>, ktorý dá režim Hex. Dávajte na to pozor v kóde:{" "}
            <C>toBytes</C> z viem číta reťazec začínajúci na <C>0x</C> ako hex, takže pre text
            použite <C>stringToBytes</C>.
          </P>
        </SubSection>
        <SubSection title="Hashovanie prázdneho vstupu">
          <P>
            Prázdne pole nezobrazí žiadny hash. Ak chcete hash nula bajtov, zadajte <C>0x</C>,
            čo sa prečíta ako prázdne dáta:
          </P>
          <Pre label="keccak256 prázdneho vstupu">{`
0xc5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470
`}</Pre>
          <P>
            S touto hodnotou sa stretnete na blockchaine: je to hash kódu účtu, ktorý existuje,
            ale nemá žiadny kód, ako ho vracia <C>EXTCODEHASH</C>.
          </P>
        </SubSection>
      </Section>

      <Section title="Keccak-256 nie je SHA3-256">
        <P>
          Ethereum prevzalo Keccak skôr, ako NIST dokončil štandard SHA-3.{" "}
          <Ext href="https://csrc.nist.gov/pubs/fips/202/final">FIPS 202</Ext>, finálny SHA-3,
          ponechal{" "}
          <Ext href="https://keccak.team/keccak.html">permutáciu Keccak</Ext>, ale zmenil
          dopĺňanie (padding), takže SHA3-256 a Keccak-256 vracajú pre ten istý vstup rôzne
          hashe. Oba majú dĺžku 256 bitov, preto sa zámena ľahko prehliadne:
        </P>
        <Table
          caption="Porovnanie Keccak-256 a SHA3-256"
          head={["Vstup", "Keccak-256 (Ethereum)", "SHA3-256 (FIPS 202)"]}
          rows={[
            [<C key="i">abc</C>, <C key="k">0x4e03657aea45a94fc7d47ba826c8d667c0d1e6e33a64a036ec44f58fa12d6c45</C>, <C key="s">3a985da74fe225b2045c172d6bd390bd855f086e3e9d525b46bfe24511431532</C>],
            ["prázdny", <C key="k">0xc5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470</C>, <C key="s">a7ffc6f8bf1ed76651c14756a061d662f580ff4de43b49fa82d80a4b80f8434a</C>],
          ]}
        />
        <P>
          Funkcia{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/units-and-global-variables.html#mathematical-and-cryptographic-functions">
            keccak256
          </Ext>{" "}
          v Solidity a opkód <C>KECCAK256</C> v EVM (kedysi nazývaný <C>SHA3</C>) sú
          Keccak-256. Knižničná funkcia s názvom <C>sha3_256</C> alebo{" "}
          <C>crypto.createHash(&quot;sha3-256&quot;)</C> v Node je verzia FIPS a s Ethereom sa
          nezhodne.
        </P>
      </Section>

      <Section title="Kde Ethereum používa Keccak-256">
        <List>
          <Item>
            <strong>Selektory funkcií a chýb</strong>: prvé 4 bajty hashu signatúry.{" "}
            <ToolLink id="function-selector" locale="sk">
              Kalkulačka selektorov funkcií
            </ToolLink>{" "}
            ich odreže za vás.
          </Item>
          <Item>
            <strong>Topicy udalostí</strong>: topic0 logu je celý hash signatúry udalosti; pozrite{" "}
            <ToolLink id="event-topic" locale="sk">
              kalkulačku topicov udalostí
            </ToolLink>
            .
          </Item>
          <Item>
            <strong>Adresy</strong>: adresa účtu je posledných 20 bajtov hashu jeho verejného
            kľúča (
            <ToolLink id="private-key-to-address" locale="sk">
              súkromný kľúč na adresu
            </ToolLink>
            ) a kontrolný súčet EIP-55 mení písmená na veľké podľa hashu adresy napísanej malými
            písmenami (
            <ToolLink id="address-checksum" locale="sk">
              kontrolný súčet adresy
            </ToolLink>
            ).
          </Item>
          <Item>
            <strong>Storage sloty</strong>: hodnota mappingu je uložená na hashi kľúča a slotu
            mappingu (
            <ToolLink id="contract-storage-slot" locale="sk">
              kalkulačka storage slotov
            </ToolLink>
            ).
          </Item>
          <Item>
            <strong>Podpisy a nasadenia</strong>: typované dáta EIP-712 (
            <ToolLink id="eip712-hasher" locale="sk">
              hasher EIP-712
            </ToolLink>
            ) a adresy CREATE2 (
            <ToolLink id="create2-address-predictor" locale="sk">
              prediktor CREATE2
            </ToolLink>
            ) sa skladajú z vnorených hashov Keccak-256.
          </Item>
        </List>
      </Section>

      <Section title="Reprodukcia keccak256(abi.encode(...))">
        <P>
          Solidity hashuje bajty, takže ak sa chcete zhodovať s{" "}
          <C>keccak256(abi.encode(a, b))</C>, musíte zahashovať tie isté bajty ako kontrakt.
          Najprv hodnoty zakódujte a potom výsledok zahashujte v režime Hex. Napríklad storage
          slot <C>balances[0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045]</C> pre{" "}
          <C>mapping(address =&gt; uint256)</C> v slote 0:
        </P>
        <List ordered>
          <Item>
            V{" "}
            <ToolLink id="abi-encoder" locale="sk">
              ABI enkodéri
            </ToolLink>{" "}
            zakódujte typy <C>address,uint256</C> s hodnotami{" "}
            <C>[&quot;0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045&quot;, 0]</C>.
          </Item>
          <Item>Zakódované dáta vložte sem v režime Hex.</Item>
        </List>
        <Pre label="Zakódovaný kľúč a slot, potom hash">{`
0x000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045
  0000000000000000000000000000000000000000000000000000000000000000

keccak256 = 0xfca351f4d96129454cfc8ef7930b638ac71fea35eb69ee3b8d959496beb04a33
`}</Pre>
        <P>
          <C>abi.encodePacked</C> zreťazí hodnoty bez doplnenia, takže jeho bajty aj hash sa
          líšia od <C>abi.encode</C>. Zabalené bajty zostavte ručne (pre <C>string</C> dá režim
          Text tie isté bajty) a dávajte pozor na kolízie:{" "}
          <C>abi.encodePacked(&quot;ab&quot;, &quot;c&quot;)</C> a{" "}
          <C>abi.encodePacked(&quot;a&quot;, &quot;bc&quot;)</C> sú tie isté bajty a majú ten
          istý hash.
        </P>
      </Section>

      <Section title="Časté chyby">
        <List>
          <Item>
            <strong>Hashovanie hexu ako textu.</strong> <C>deadbeef</C> a <C>0xdeadbeef</C> v
            režime Text sú 8 a 10 znakov, nie 4 bajty. Pre dáta, ktoré už sú bajtmi, použite
            režim Hex.
          </Item>
          <Item>
            <strong>Neviditeľné znaky.</strong> Veľkosť písmen, medzery aj zalomenie riadku na
            konci menia hash: <C>hello</C> dá <C>0x1c8aff95...</C>, <C>Hello</C> dá{" "}
            <C>0x06b3dfae...</C>.
          </Item>
        </List>
      </Section>

      <Section title="Výpočet v kóde">
        <Pre label="TypeScript (viem)">{`
import { keccak256, stringToBytes, hexToBytes } from "viem";

keccak256(stringToBytes("Hello, World!")); // 0xacaf3289...7964f, always UTF-8
keccak256(hexToBytes("0xdeadbeef"));       // 0xd4fd4e18...006f1, raw bytes
`}</Pre>
        <P>
          V ethers v6 je <C>id(text)</C> to isté ako <C>keccak256(toUtf8Bytes(text))</C> a{" "}
          <C>keccak256(bytesLike)</C> hashuje bajty. V Solidity:
        </P>
        <Pre label="Solidity">{`
bytes32 h1 = keccak256(bytes("Hello, World!"));
bytes32 h2 = keccak256(abi.encode(account, uint256(0)));
`}</Pre>
        <P>
          Pre kontrolné súčty MD5, SHA-1 a SHA-256 použite{" "}
          <ToolLink id="hash-generator" locale="sk">
            generátor hashov
          </ToolLink>
          . Ďalšie nástroje na prácu s kontraktmi nájdete medzi{" "}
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
      question: "Je Keccak-256 to isté ako SHA-3?",
      answer:
        "Nie. Ethereum používa pôvodný Keccak-256, zatiaľ čo SHA3-256 z FIPS 202 používa iné dopĺňanie, takže pre ten istý vstup dávajú rôzne hashe. Napríklad hash prázdneho vstupu je 0xc5d24601...5d85a470 s Keccak-256 a a7ffc6f8...80f8434a s SHA3-256.",
    },
    {
      question: "Mám vstup hashovať ako text alebo ako hex?",
      answer:
        "Text použite pre reťazce, ako sú signatúry funkcií alebo správy, ktoré sa hashujú v UTF-8. Hex použite pre dáta, ktoré už sú bajtmi, napríklad ABI-zakódované hodnoty alebo adresu, pretože hexadecimálne číslice potom predstavujú bajty, a nie znaky.",
    },
    {
      question: "Aký je hash Keccak-256 prázdneho reťazca?",
      answer:
        "0xc5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470. V tomto nástroji prázdne pole nezobrazí nič, takže na zahashovanie nula bajtov zadajte 0x. Tá istá hodnota je hash kódu existujúceho účtu bez kódu.",
    },
    {
      question: "Ako sa tu zhodovať s keccak256(abi.encode(...)) zo Solidity?",
      answer:
        "Zakódujte hodnoty v ABI enkodéri s tými istými typmi, aké používa kontrakt, a zakódovaný hex vložte do tohto nástroja v režime Hex. Pre abi.encodePacked namiesto toho zostavte bajty bez doplnenia, pretože zabalené a štandardné kódovanie dávajú rôzne hashe.",
    },
  ],
};
