import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";
import { panicCodeHex, panicCodes } from "@/lib/web3/revert-reason";

// Meaning of each panic code as the tool shows it in Slovak
// (toolUI.revert-reason-decoder.panicDescriptions in src/i18n/messages/sk.json).
const panicMeanings: Record<number, string> = {
  0x00: "Všeobecný panic vložený kompilátorom",
  0x01: "assert zavolaný s nepravdivou podmienkou",
  0x11: "Aritmetické pretečenie alebo podtečenie mimo bloku unchecked",
  0x12: "Delenie alebo modulo nulou",
  0x21: "Konverzia príliš veľkej alebo zápornej hodnoty na typ enum",
  0x22: "Prístup k nesprávne zakódovanému bajtovému poľu v úložisku",
  0x31: ".pop() na prázdnom poli",
  0x32: "Index poľa, bytesN alebo výrezu poľa mimo rozsahu alebo záporný",
  0x41: "Alokovaných príliš veľa pamäte alebo príliš veľké pole",
  0x51: "Volanie premennej typu internej funkcie inicializovanej na nulu",
};

// Usual cause and fix for each panic code. The codes come from the tool's own
// list (panicCodes, copied from the Solidity docs), so the table and the decoder
// cannot drift apart; src/lib/__tests__/revert-reason-guide.test.ts checks that
// list against the docs.
const panicFixes: Record<number, string> = {
  0x00: "Zriedkavé. Kompilátor vložil kontrolu, ktorá nemá konkrétnejší kód; skontrolujte verziu kompilátora a jeho zoznam známych chýb.",
  0x01: "Invariant, ktorý ste overovali cez assert, je porušený. Nájdite daný assert a stav alebo vstup, ktorý ho porušuje; vstup používateľa namiesto toho validujte cez require alebo vlastnú chybu.",
  0x11: "Odčítanie kleslo pod nulu alebo súčet prekročil maximum typu, napríklad zostatok mínus väčšia suma alebo počítadlo uint8 nad 255. Skontrolujte sumy a ešte pred výpočtom vykonajte revert so zrozumiteľnou chybou.",
  0x12: "Deliteľ, napríklad celková zásoba (total supply), cena alebo počet podielov, je nula. Pred delením menovateľ ošetrite.",
  0x21: "Na enum sa previedlo celé číslo mimo jeho rozsahu. Pred konverziou hodnotu validujte.",
  0x22: "Do storage sa zapisovalo mimo bežného kódu Solidity, napríklad cez inline assembly alebo pri kolízii rozloženia storage.",
  0x31: "pop() sa zavolal na prázdne pole. Najprv skontrolujte dĺžku.",
  0x32: "Index je za koncom poľa, často kvôli hranici cyklu posunutej o jednu alebo indexu prevzatému zo vstupu. Skontrolujte i < array.length.",
  0x41: "Veľkosť poľa sa určila zo vstupu, napríklad new uint256[](n) s obrovským n. Veľkosť obmedzte.",
  0x51: "Ukazovateľ na internú funkciu sa zavolal skôr, než bol priradený. Pred volaním ho priraďte.",
};

const panicRows = panicCodes.map(({ code, description }) => [
  <C key="code">{panicCodeHex(code)}</C>,
  panicMeanings[code] ?? description,
  panicFixes[code] ?? "",
]);

export const guide: ToolGuide = {
  heading: "Dekodér dôvodov revertu",
  features: [
    "Dekódovanie revert správ Error(string) vrátane textu mimo ASCII",
    "Pomenovanie panic kódov Solidity Panic(uint256), napríklad 0x11 pre pretečenie",
    "Dekódovanie vlastných chýb a ich argumentov z vložených signatúr alebo JSON ABI",
    "Hlásenie prázdnych revert údajov",
    "Zopakovanie neúspešnej transakcie podľa hashu cez eth_call na vašej vlastnej RPC URL",
    "Zobrazenie selektora a surových revert údajov",
  ],
  body: (
    <>
      <Section title="Dekódujte revert údaje alebo neúspešnú transakciu">
        <P>Dekodér má dva režimy:</P>
        <List ordered>
          <Item>
            <strong>Revert údaje (Hex)</strong>: vložte hex, ktorý ste dostali z neúspešného{" "}
            <C>eth_call</C>, z chyby peňaženky alebo z behu testov, a stlačte{" "}
            <strong>Dekódovať revert údaje</strong>. Medzery a zalomenia riadkov sa ignorujú.
            Dekódovanie prebieha vo vašom prehliadači bez akejkoľvek sieťovej požiadavky.
          </Item>
          <Item>
            <strong>Haš transakcie</strong>: vložte hash neúspešnej transakcie a RPC URL jej siete
            a stlačte <strong>Načítať a dekódovať</strong>. Váš prehliadač zavolá{" "}
            <C>eth_getTransactionReceipt</C>, potom <C>eth_getTransactionByHash</C> a transakciu
            zopakuje cez <C>eth_call</C>, aby získal jej revert údaje. Tieto požiadavky idú z vášho
            prehliadača priamo na zadanú RPC URL, takže daný poskytovateľ hash uvidí.
          </Item>
        </List>
        <P>
          Výsledok uvedie chybu a jej selektor: správu z <C>Error(string)</C>, kód a význam{" "}
          <C>Panic(uint256)</C> alebo vlastnú chybu. Voliteľné pole{" "}
          <strong>Signatúry chýb alebo ABI (voliteľné)</strong> prijíma signatúry vlastných chýb,
          jednu na riadok (<C>error InsufficientBalance(uint256 available, uint256 required)</C>),
          alebo JSON ABI či build artefakt z Foundry/Hardhat a dekóduje vlastné chyby aj s ich
          argumentmi. Prázdne revert údaje sa hlásia ako revert bez dôvodu. Ďalšie nástroje pre
          kontrakty nájdete v kategórii{" "}
          <PageLink href="/?category=web3" locale="sk">
            Web3 nástroje
          </PageLink>
          .
        </P>
      </Section>

      <Section title="Ako sú revert údaje štruktúrované">
        <P>
          Revert údaje majú rovnaké rozloženie ako calldata: prvé 4 bajty sú selektor, teda prvé 4
          bajty hashu keccak256 zo signatúry chyby, a zvyšok tvoria jej argumenty zakódované podľa
          ABI. Toto je <C>revert(&quot;Not enough Ether provided.&quot;)</C>, príklad z{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/control-structures.html#panic-via-assert-and-error-via-require">
            dokumentácie Solidity
          </Ext>
          , rozdelený na časti:
        </P>
        <Pre label="Revert údaje Error(string)">{`
0x08c379a0                                                         selector of Error(string)
0000000000000000000000000000000000000000000000000000000000000020   offset of the string: 32 bytes
000000000000000000000000000000000000000000000000000000000000001a   length: 26 bytes
4e6f7420656e6f7567682045746865722070726f76696465642e000000000000   the UTF-8 bytes, padded to 32
`}</Pre>
        <P>
          Vložte ho do nástroja a správa sa vráti ako <C>Not enough Ether provided.</C>. Dekodér
          číta pole dĺžky, takže správy mimo ASCII prejdú neporušené.
        </P>
        <SubSection title={'0x08c379a0: Error(string) z require a revert("...")'}>
          <P>
            <C>0x08c379a0</C> je <C>bytes4(keccak256(&quot;Error(string)&quot;))</C>. Solidity ho
            vracia pre <C>require(condition, &quot;message&quot;)</C> a{" "}
            <C>revert(&quot;message&quot;)</C>. Ak vidíte tento selektor, dôvodom je obyčajný reťazec,
            ktorý napísal autor kontraktu.
          </P>
        </SubSection>
        <SubSection title="0x4e487b71: Panic(uint256) z assert a kontrolovanej aritmetiky">
          <P>
            <C>0x4e487b71</C> je <C>bytes4(keccak256(&quot;Panic(uint256)&quot;))</C>. Kompilátor
            ho vkladá pre neúspešné volania <C>assert</C> a pre kontroly za behu, ako sú pretečenie,
            delenie nulou a indexy mimo rozsahu. Jediným argumentom je kód. Pretečenie vyzerá takto a
            dekóduje sa na kód <C>0x11</C>:
          </P>
          <Pre label="Revert údaje Panic(uint256)">{`
0x4e487b710000000000000000000000000000000000000000000000000000000000000011
`}</Pre>
        </SubSection>
        <SubSection title="Akýkoľvek iný selektor: vlastná chyba">
          <P>
            Od Solidity 0.8.4 môžu kontrakty deklarovať chyby ako{" "}
            <C>error InsufficientBalance(uint256 available, uint256 required)</C> a{" "}
            <C>revert InsufficientBalance(100, 250)</C>. Údaje začínajú vlastným selektorom tejto
            chyby. Prázdne údaje (<C>0x</C>) znamenajú holý <C>revert()</C>,{" "}
            <C>require(condition)</C> bez správy alebo zlyhanie, ktoré nevracia vôbec žiadne údaje.
          </P>
        </SubSection>
      </Section>

      <Section title="Panic kódy Solidity">
        <P>
          Úplný zoznam z dokumentácie Solidity, ten istý, ktorý používa dekodér, s obvyklou
          príčinou a opravou:
        </P>
        <Table
          caption="Kódy Panic(uint256) v Solidity"
          head={["Kód", "Význam", "Obvyklá príčina a oprava"]}
          rows={panicRows}
        />
        <P>
          Od Solidity 0.8.0 je aritmetika predvolene kontrolovaná, takže <C>0x11</C> je panic, na
          ktorý narazíte najčastejšie. Pred verziou 0.8.0 neúspešný <C>assert</C> namiesto toho
          použil neplatný opcode, ktorý spáli všetok zostávajúci gas a nevráti žiadne údaje.
        </P>
      </Section>

      <Section title="Dekódovanie vlastných chýb">
        <P>
          Selektor vlastnej chyby tvoria prvé 4 bajty hashu keccak256 z jej kanonickej signatúry:
          názvu a typov parametrov, bez názvov parametrov a bez medzier. Pre{" "}
          <C>InsufficientBalance(uint256,uint256)</C> je to <C>0xcf479181</C> a revert pre{" "}
          <C>InsufficientBalance(100, 250)</C> vyzerá takto:
        </P>
        <Pre label="Revert údaje vlastnej chyby">{`
0xcf479181
0000000000000000000000000000000000000000000000000000000000000064   available = 100
00000000000000000000000000000000000000000000000000000000000000fa   required = 250
`}</Pre>
        <P>
          Bez signatúry dokáže nástroj ohlásiť iba „vlastná chyba“ a selektor <C>0xcf479181</C>;
          nedotazuje sa žiadnej databázy signatúr. Vložte do voliteľného poľa{" "}
          <C>error InsufficientBalance(uint256 available, uint256 required)</C> alebo ABI kontraktu
          a tie isté údaje sa dekódujú na <C>InsufficientBalance</C> s <C>available: 100</C> a{" "}
          <C>required: 250</C>.
        </P>
        <P>Ak ABI nemáte:</P>
        <List>
          <Item>
            Pozrite si overený zdrojový kód kontraktu v block exploreri a skopírujte deklarácie
            chýb.
          </Item>
          <Item>
            Odhadnite signatúru a{" "}
            <ToolLink id="function-selector" locale="sk">
              vypočítajte selektor vlastnej chyby
            </ToolLink>
            , aby ste overili, že sa zhoduje. Vzorec selektora je rovnaký ako pri funkciách.
          </Item>
          <Item>
            <ToolLink id="method-id-finder" locale="sk">
              Vyhľadajte 4-bajtový selektor
            </ToolLink>{" "}
            vo verejnej databáze signatúr. Zhoda nie je zaručená a 4 bajty môžu kolidovať, preto
            výsledok overte.
          </Item>
          <Item>
            Keď poznáte typy parametrov, môžete tiež{" "}
            <ToolLink id="abi-encoder" locale="sk">
              dekódovať argumenty chyby podľa ABI
            </ToolLink>
            : odstráňte prvé 4 bajty a dekódujte zvyšok.
          </Item>
        </List>
      </Section>

      <Section title="Získanie dôvodu revertu z hashu transakcie">
        <P>
          Vyťažená transakcia si revert údaje neuchováva: potvrdenka (receipt) zaznamenáva iba{" "}
          <C>status: 0x0</C>. Na získanie dôvodu nástroj transakciu znova spustí cez{" "}
          <C>eth_call</C> s jej <C>from</C>, <C>to</C>, vstupom, hodnotou a gasom, nad stavom
          bloku pred tým, v ktorom bola vyťažená, a dekóduje chybu, ktorú uzol vráti. Výsledok
          ukáže, stav ktorého bloku sa použil. Transakcia, ktorá uspela, sa ako taká aj ohlási.
        </P>
        <P>Zopakovanie je simulácia, takže sa môže líšiť od toho, čo sa naozaj stalo:</P>
        <List>
          <Item>
            Beží pred všetkými transakciami toho istého bloku. Ak zlyhanie spôsobila skoršia
            transakcia v tom bloku (pohla sa cena, nonce sa už použil, zostatok sa minul),
            zopakovanie môže uspieť. Nástroj potom oznámi, že zopakovanie neskončilo revertom.
          </Item>
          <Item>
            Niektorí poskytovatelia z <C>eth_call</C> nevracajú žiadne chybové údaje, iba
            „execution reverted“. Nástroj zobrazí správu poskytovateľa.
          </Item>
          <Item>
            Staré bloky vyžadujú archívny uzol. Mnohé RPC endpointy uchovávajú iba nedávny stav a
            volania na staršie čísla blokov odmietnu.
          </Item>
          <Item>
            Transakcia, ktorej došiel gas, zlyhá bez revert údajov, takže nie je čo dekódovať.
          </Item>
        </List>
        <P>
          Keď zopakovanie zlyhanie nereprodukuje, spoľahlivejší je trace skutočného vykonania:{" "}
          <ToolLink id="trace-visualizer" locale="sk">
            vytrasujte neúspešnú transakciu
          </ToolLink>{" "}
          pomocou <C>debug_traceTransaction</C> a uvidíte, ktoré interné volanie skončilo revertom.
          Ak máte surovú podpísanú transakciu, môžete tiež{" "}
          <ToolLink id="transaction-decoder" locale="sk">
            dekódovať surovú transakciu
          </ToolLink>{" "}
          a skontrolovať jej polia.
        </P>
      </Section>

      <Section title="Získanie revert údajov v kóde">
        <P>
          V <Ext href="https://viem.sh/docs/contract/simulateContract">viem</Ext> nasimulujte
          volanie a prejdite reťazec chýb až k <C>ContractFunctionRevertedError</C>. Vlastné chyby
          dajte do ABI a viem ich dekóduje; <C>Error(string)</C> a <C>Panic(uint256)</C> pozná aj
          bez toho, aby boli uvedené.
        </P>
        <Pre label="TypeScript (viem)">{`
import { BaseError, ContractFunctionRevertedError, decodeErrorResult, parseAbi } from 'viem';

const abi = parseAbi([
  'function withdraw(uint256 amount)',
  'error InsufficientBalance(uint256 available, uint256 required)',
]);

try {
  await client.simulateContract({ address, abi, functionName: 'withdraw', args: [250n], account });
} catch (err) {
  if (err instanceof BaseError) {
    const revert = err.walk((e) => e instanceof ContractFunctionRevertedError);
    if (revert instanceof ContractFunctionRevertedError) {
      console.log(revert.data?.errorName, revert.data?.args, revert.raw);
    }
  }
}

// Raw revert data you already have:
decodeErrorResult({
  abi,
  data: '0x4e487b710000000000000000000000000000000000000000000000000000000000000011',
});
// { errorName: 'Panic', args: [17n], ... }
`}</Pre>
        <P>
          V <Ext href="https://docs.ethers.org/v6/api/utils/errors/">ethers v6</Ext> neúspešné
          volanie vyhodí <C>CallExceptionError</C>: overte ho pomocou <C>isCallException(err)</C> a
          potom čítajte <C>err.data</C> (surové revert údaje), <C>err.reason</C> a{" "}
          <C>err.revert</C> (názov, signatúru a argumenty, ak ich ethers dokázal dekódovať). Pre
          vaše vlastné chyby vráti <C>contract.interface.parseError(err.data)</C> objekt{" "}
          <C>ErrorDescription</C>, alebo <C>null</C>, keď sa nezhoduje žiadna chyba z ABI.
        </P>
        <P>
          S <Ext href="https://getfoundry.sh/cast/overview">Foundry</Ext> dekóduje chybové údaje{" "}
          <C>cast decode-error</C>; signatúru odovzdajte cez <C>--sig</C>, inak skúsi lokálnu
          cache a verejnú databázu signatúr. <C>cast run</C> zopakuje vyťaženú transakciu lokálne
          a vypíše jej trace:
        </P>
        <Pre label="Shell (Foundry)">{`
cast decode-error --sig "InsufficientBalance(uint256,uint256)" \\
  0xcf479181000000000000000000000000000000000000000000000000000000000000006400000000000000000000000000000000000000000000000000000000000000fa

cast run $TX_HASH --rpc-url $RPC_URL
`}</Pre>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako dekódovať dôvod revertu z chybových údajov?",
      answer:
        "Pozrite sa na prvé 4 bajty. 0x08c379a0 je Error(string) a zvyšok je správa zakódovaná podľa ABI; 0x4e487b71 je Panic(uint256) s kódom; čokoľvek iné je vlastná chyba, ktorá potrebuje svoju signatúru alebo ABI. Vložte hex do dekodéra vyššie a dostanete správu, význam panic kódu alebo dekódovanú vlastnú chybu.",
    },
    {
      question: "Čo znamená 0x08c379a0?",
      answer:
        "Je to selektor Error(string), prvé 4 bajty z keccak256(\"Error(string)\"). Solidity ho vracia pre require(condition, \"message\") a revert(\"message\"), nasledovaný správou zakódovanou podľa ABI: offsetom, dĺžkou a bajtmi UTF-8.",
    },
    {
      question: "Čo je panic kód 0x11 v Solidity?",
      answer:
        "Panic(0x11) znamená, že aritmetická operácia mimo bloku unchecked pretiekla alebo podtiekla, napríklad pri odčítaní väčšej sumy od zostatku. Od Solidity 0.8.0 je aritmetika predvolene kontrolovaná, takže transakcia skončí revertom namiesto pretočenia hodnoty. Skontrolujte príslušné hodnoty a ešte pred výpočtom vykonajte revert so zrozumiteľnou chybou.",
    },
    {
      question: "Ako získať dôvod revertu neúspešnej transakcie?",
      answer:
        "Potvrdenky revert údaje neukladajú, takže transakciu treba zopakovať. Vložte hash a RPC URL do transakčného režimu dekodéra: zopakuje volanie cez eth_call nad stavom predchádzajúceho bloku a dekóduje výsledok. Ak zlyhanie záviselo od skorších transakcií v tom istom bloku, použite namiesto toho trace (debug_traceTransaction alebo cast run).",
    },
    {
      question: "Ako dekódovať vlastnú chybu v Solidity?",
      answer:
        "Potrebujete signatúru chyby. Vložte ju, napríklad error InsufficientBalance(uint256 available, uint256 required), alebo ABI kontraktu do voliteľného poľa a dekodér zobrazí názov chyby a jej argumenty. Bez nej dostanete iba 4-bajtový selektor, ktorý môžete vyhľadať v databáze signatúr alebo porovnať s overeným zdrojovým kódom.",
    },
    {
      question: "Prečo „execution reverted“ neukazuje žiadny dôvod?",
      answer:
        "Kontrakt mohol skončiť revertom bez údajov: revert(), require(condition) bez správy, zlyhanie pre nedostatok gasu alebo neplatný opcode pri starých kompilátoroch. Niektorí RPC poskytovatelia tiež z odpovedí eth_call chybové údaje vypúšťajú. Skúste iného poskytovateľa alebo transakciu vytrasujte, aby ste videli, ktoré volanie zlyhalo.",
    },
  ],
};
