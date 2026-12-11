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

// Every output below is asserted in
// src/tools/__tests__/timelock-transaction-builder-guide.test.tsx, with the clock
// fixed at Unix time 1767225600. The Timelock rules are those of Compound's
// Timelock.sol and OpenZeppelin's TimelockController.sol.

export const guide: ToolGuide = {
  heading: "Zostavovač timelock transakcií",
  features: [
    "Compound Timelock (queueTransaction) a OpenZeppelin TimelockController (schedule)",
    "Zakóduje volanie cieľa podľa ABI zo signatúry funkcie a parametrov oddelených čiarkami",
    "Calldata pre queue/schedule a execute pripravené na odoslanie na timelock kontrakt",
    "ETA s nastaviteľnou bezpečnostnou rezervou ako Unix timestamp aj v miestnom čase",
    "Hodnota v ETH sa prevedie na wei; každý vstup sa overí so zrozumiteľným chybovým hlásením",
  ],
  body: (
    <>
      <Section title="Zostavte calldata na zaradenie do fronty a vykonanie">
        <P>
          Zvoľte <strong>Typ timelocku</strong>, potom vyplňte{" "}
          <strong>Adresa cieľového kontraktu</strong> (kontrakt, ktorý timelock zavolá),{" "}
          <strong>Signatúra funkcie</strong> (napríklad <C>transfer(address,uint256)</C>),{" "}
          <strong>Parametre (oddelené čiarkou)</strong>, <strong>Hodnota (ETH)</strong> a
          oneskorenie v poliach <strong>Oneskorenie (dni)</strong> a{" "}
          <strong>Oneskorenie (hodiny)</strong> a stlačte{" "}
          <strong>Vygenerovať Timelock údaje</strong>. Nástroj zobrazí:
        </P>
        <List>
          <Item>
            <strong>Calldata funkcie</strong>: selektor a parametre zakódované podľa ABI, teda
            volanie, ktoré timelock vykoná na cieľový kontrakt.
          </Item>
          <Item>
            Argumenty funkcií na zaradenie do fronty (alebo schedule) a na vykonanie ako JSON a
            tie isté volania zakódované podľa ABI ako <strong>Calldata pre queueTransaction</strong>{" "}
            a <strong>Calldata pre executeTransaction</strong> (alebo{" "}
            <strong>Calldata pre schedule</strong> a <strong>Calldata pre execute</strong>).
            Tieto pošlite na adresu timelocku, napríklad zo Safe alebo z návrhu v governore.
          </Item>
          <Item>
            Najskorší čas vykonania ako Unix timestamp a v jazykovom nastavení a časovom pásme
            vášho prehliadača.
          </Item>
        </List>
        <P>
          Všetko sa počíta vo vašom prehliadači pomocou knižnice viem a nástroj neposiela žiadne
          sieťové požiadavky. Nepripája peňaženku a nič neodosiela na chain. Pri neplatnom vstupe
          sa namiesto výstupu zobrazí hlásenie nad výsledkami.
        </P>
      </Section>

      <Section title="Syntax parametrov">
        <P>
          Signatúra môže obsahovať názvy parametrov a úvodné kľúčové slovo <C>function</C>;{" "}
          <C>function transfer(address to, uint256 amount)</C> sa pred výpočtom selektora
          normalizuje na <C>transfer(address,uint256)</C>. Parametre sa oddeľujú čiarkami v
          poradí podľa signatúry:
        </P>
        <Table
          head={["Typ", "Ako ho zapísať", "Príklad"]}
          rows={[
            [<C key="t">address</C>, "0x a 40 hex znakov; zmiešaná veľkosť písmen musí byť platný checksum", <C key="e">0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC</C>],
            [<C key="t">uint / int</C>, "Desiatkovo alebo hex s 0x, bez exponentu a oddeľovačov; uchová sa presne ako bigint", <C key="e">1000000</C>],
            [<C key="t">bool</C>, <><C>true</C> alebo <C>false</C></>, <C key="e">true</C>],
            [<C key="t">bytes / bytesN</C>, "Hex s 0x, párna dĺžka; bytesN musí mať presne N bajtov", <C key="e">0xa9059cbb</C>],
            [<C key="t">string</C>, "Obyčajný text, alebo v dvojitých úvodzovkách, ak obsahuje čiarku", <C key="e">&quot;a, b&quot;</C>],
            [<C key="t">T[]</C>, "Hranaté zátvorky", <C key="e">[1, 2, 3]</C>],
            [<C key="t">tuple</C>, "Okrúhle zátvorky", <C key="e">(255, true)</C>],
          ]}
        />
        <P>
          <strong>Hodnota (ETH)</strong> je jednoduché desatinné číslo, napríklad <C>0.5</C>, a
          prevedie sa na wei (<C>500000000000000000</C>); <C>1,5</C>, <C>1e3</C>, záporné čísla a
          viac ako 18 desatinných miest sa odmietnu. Polia oneskorenia prijímajú celé dni a
          hodiny.
        </P>
      </Section>

      <Section title="Ako funguje Timelock v štýle Compoundu">
        <P>
          <Ext href="https://github.com/compound-finance/compound-protocol/blob/master/contracts/Timelock.sol">Compound Timelock</Ext>{" "}
          (používajú ho aj mnohé forky Governor Alpha a Governor Bravo) dovoľuje iba svojmu{" "}
          <C>admin</C>, zvyčajne governor kontraktu, zaradiť volanie do fronty a neskôr ho
          spustiť:
        </P>
        <Pre label="Solidity (Compound Timelock)">{`
function queueTransaction(address target, uint value, string signature, bytes data, uint eta)
function executeTransaction(address target, uint value, string signature, bytes data, uint eta)
function cancelTransaction(address target, uint value, string signature, bytes data, uint eta)

txHash = keccak256(abi.encode(target, value, signature, data, eta))
`}</Pre>
        <Table
          head={["Pravidlo", "Hodnota v Timelocku od Compoundu"]}
          rows={[
            ["Zaradenie do fronty: eta musí byť aspoň", <C key="v">block.timestamp + delay</C>],
            ["Vykonanie: nie skôr ako", <C key="v">eta</C>],
            ["Vykonanie: nie neskôr ako", <><C>eta + GRACE_PERIOD</C> (14 dní), inak je volanie neaktuálne (stale)</>],
            ["Povolené oneskorenie", "MINIMUM_DELAY 2 dni až MAXIMUM_DELAY 30 dní"],
          ]}
        />
        <P>
          Vykonanie musí použiť presne tých päť argumentov, ktoré boli zaradené do fronty, pretože
          timelock ich vyhľadáva podľa <C>txHash</C>. Preto sú JSON na zaradenie a na vykonanie
          identické. Volanie execute musí tiež niesť <C>value</C> wei, keďže timelock ich posiela
          ďalej.
        </P>
        <SubSection title="Signatúra a data">
          <P>
            Pri neprázdnej signatúre timelock zostaví volanie ako{" "}
            <C>abi.encodePacked(bytes4(keccak256(bytes(signature))), data)</C>. Preto <C>data</C>{" "}
            musí obsahovať iba argumenty zakódované podľa ABI; selektor v <C>data</C> by sa
            objavil dvakrát. Nástroj vyplní <C>data</C> hodnotou{" "}
            <strong>Argument data (zakódované parametre)</strong> a <C>signature</C> kanonickou
            signatúrou.
          </P>
        </SubSection>
        <SubSection title="Bezpečnostná rezerva ETA">
          <P>
            ETA je aktuálny čas plus oneskorenie plus{" "}
            <strong>Bezpečnostná rezerva ETA (minúty)</strong>, predvolene 10 minút. Bez rezervy
            sa transakcia na zaradenie do fronty vyťaží niekoľko sekúnd po výpočte ETA a zlyhá
            (revert) s hlásením <C>Estimated execution block must satisfy delay.</C> Rezervu
            zvýšte, keď transakcia na zaradenie najprv potrebuje podpisy multisigu alebo hlasovanie
            v governance; nastavte ju na <C>0</C>, ak chcete presne teraz plus oneskorenie.
          </P>
        </SubSection>
      </Section>

      <Section title="Praktický príklad: zaradenie prevodu tokenov do fronty">
        <P>
          Typ timelocku <strong>Compound Timelock</strong>, cieľ USDC na mainnete (
          <C>0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48</C>), signatúra{" "}
          <C>transfer(address,uint256)</C>, parametre{" "}
          <C>0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC, 1000000</C> (1 USDC na verejnú testovaciu
          adresu), hodnota <C>0</C>, oneskorenie 2 dni a predvolená 10-minútová rezerva. Pri
          vygenerovaní v Unix čase <C>1767225600</C> je ETA <C>1767399000</C> (172 800 sekúnd plus
          600) a nástroj vráti:
        </P>
        <Pre label="Calldata funkcie">{`
0xa9059cbb0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240
`}</Pre>
        <Pre label="Údaje transakcie do fronty">{`
{
  "target": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
  "value": "0",
  "signature": "transfer(address,uint256)",
  "data": "0x0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240",
  "eta": "1767399000"
}
`}</Pre>
        <P>
          <C>data</C> sú calldata funkcie bez selektora <C>0xa9059cbb</C>. Nástroj zakóduje aj
          volanie timelocku, ktoré začína selektorom <C>queueTransaction</C>{" "}
          <C>0x3a66f901</C>:
        </P>
        <Pre label="Calldata pre queueTransaction">{`
0x3a66f901000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000a000000000000000000000000000000000000000000000000000000000000000e00000000000000000000000000000000000000000000000000000000069585e5800000000000000000000000000000000000000000000000000000000000000197472616e7366657228616464726573732c75696e74323536290000000000000000000000000000000000000000000000000000000000000000000000000000400000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240
`}</Pre>
      </Section>

      <Section title="OpenZeppelin TimelockController">
        <P>
          <Ext href="https://docs.openzeppelin.com/contracts/5.x/api/governance#TimelockController">TimelockController od OpenZeppelin</Ext>{" "}
          funguje inak: <C>schedule(target, value, data, predecessor, salt, delay)</C> prijíma
          úplné calldata (vrátane selektora) a relatívne <C>delay</C> v sekundách a kontrakt
          vypočíta čas pripravenosti z bloku transakcie schedule, takže bezpečnostná rezerva nie
          je potrebná. <C>execute(target, value, payload, predecessor, salt)</C> zopakuje tie isté
          hodnoty. <strong>Predecessor (bytes32)</strong> a <strong>Salt (bytes32)</strong> sú
          predvolene nulové. Ochranná lehota neexistuje: pripravená operácia zostáva vykonateľná,
          kým ju niekto nevykoná alebo nezruší.
        </P>
        <P>
          Ten istý prevod s typom <strong>OpenZeppelin TimelockController</strong> dá{" "}
          <strong>Časová pečiatka pripravenosti (Unix)</strong> s hodnotou <C>1767398400</C> a:
        </P>
        <Pre label="Údaje transakcie schedule">{`
{
  "target": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
  "value": "0",
  "data": "0xa9059cbb0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240",
  "predecessor": "0x0000000000000000000000000000000000000000000000000000000000000000",
  "salt": "0x0000000000000000000000000000000000000000000000000000000000000000",
  "delay": "172800"
}
`}</Pre>
        <P>
          <strong>Calldata pre schedule</strong> začínajú na <C>0x01d5062a</C> a{" "}
          <strong>Calldata pre execute</strong> na <C>0x134008d3</C>.
        </P>
      </Section>

      <Section title="Chybové hlásenia overovania">
        <Table
          head={["Hlásenie", "Príčina"]}
          rows={[
            ["Neplatná cieľová adresa", "Cieľ nie je platná adresa (alebo má nesprávny checksum)."],
            [<C key="m">Signatúra má 2 parametrov, zadaných je 1</C>, "Počet parametrov nezodpovedá signatúre."],
            [<C key="m">Parameter 2 (uint256) je neplatný: 1e6</C>, "Hodnota nezodpovedá svojmu typu; celé čísla píšte celé."],
            [<C key="m">Hodnota (ETH) musí byť nezáporné desatinné číslo s najviac 18 desatinnými miestami, napr. 0.5</C>, <>Napríklad <C>1,5</C> alebo <C>1e3</C>.</>],
            ["Dni a hodiny oneskorenia musia byť nezáporné celé čísla", <>Napríklad <C>1.5</C> dňa; ďalších 12 zadajte do poľa hodín.</>],
            ["Oneskorenie musí byť väčšie ako 0", "Obe polia oneskorenia sú prázdne alebo nulové."],
          ]}
        />
      </Section>

      <Section title="Časté chyby">
        <List>
          <Item>
            <strong>Nesprávny typ timelocku.</strong> <C>data</C> v Compounde nemá selektor a jeho{" "}
            <C>eta</C> je absolútne; <C>data</C> v TimelockControlleri sú úplné calldata a jeho{" "}
            <C>delay</C> je relatívne. Ak ich zameníte, volanie zlyhá alebo urobí niečo iné.
          </Item>
          <Item>
            <strong>Oneskorenie pod minimom kontraktu.</strong> Najprv si prečítajte{" "}
            <C>delay()</C> (Compound) alebo <C>getMinDelay()</C> (TimelockController); kratšie
            oneskorenie skončí revertom.
          </Item>
          <Item>
            <strong>Príliš malá rezerva.</strong> Ak transakcia na zaradenie do fronty čaká hodinu
            na podpisy multisigu, 10-minútová rezerva nestačí. ETA sa zafixuje vo chvíli, keď
            stlačíte <strong>Vygenerovať Timelock údaje</strong>.
          </Item>
          <Item>
            <strong>Čítanie miestneho času ako UTC.</strong> Čitateľný čas používa časové pásmo
            vášho prehliadača; na chain ide hodnota Unix timestampu.{" "}
            <ToolLink id="epoch-converter" locale="sk">
              Prevodník epoch timestampov
            </ToolLink>{" "}
            ho zobrazí v UTC.
          </Item>
          <Item>
            <strong>Príliš neskoré vykonanie (Compound).</strong> Po <C>eta</C> plus 14-dňovej
            ochrannej lehote sa volanie už nedá spustiť a treba ho znova zaradiť do fronty.
          </Item>
        </List>
        <P>
          Na kontrolu calldata ich dekódujte pomocou{" "}
          <ToolLink id="abi-encoder" locale="sk">
            ABI kodéra/dekodéra
          </ToolLink>{" "}
          alebo vyhľadajte selektor v nástroji{" "}
          <ToolLink id="function-selector" locale="sk">
            Selektor funkcií
          </ToolLink>
          . Ak je admin alebo proposer timelocku Safe multisig,{" "}
          <ToolLink id="safe-batch-builder" locale="sk">
            zostavovač Safe batch transakcií
          </ToolLink>{" "}
          premení calldata na zaradenie do fronty na súbor pre Transaction Builder. Ďalšie nástroje
          nájdete medzi{" "}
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
      question: "Ako sa počíta ETA timelocku?",
      answer:
        "Pri Timelocku v štýle Compoundu je ETA Unix timestamp: aktuálny čas plus oneskorenie timelocku plus bezpečnostná rezerva (v tomto nástroji predvolene 10 minút). Kontrakt odmietne volanie queue, ktorého eta je skôr ako block.timestamp plus delay, a volanie sa dá spustiť od eta až do eta plus 14-dňová ochranná lehota. TimelockController od OpenZeppelin namiesto toho prijíma relatívne oneskorenie, takže nemá argument ETA.",
    },
    {
      question: "Čo patrí do poľa data vo funkcii queueTransaction?",
      answer:
        "Pri nastavenej signatúre iba argumenty zakódované podľa ABI: Timelock sám pridá na začiatok bytes4(keccak256(signature)), takže selektor v data by sa objavil dvakrát. Nástroj to zobrazí ako Argument data (zakódované parametre) a použije to v calldata na zaradenie do fronty aj na vykonanie.",
    },
    {
      question: "Prečo queueTransaction zlyhá s hlásením 'Estimated execution block must satisfy delay'?",
      answer:
        "Eta je menšie ako aktuálny timestamp bloku plus oneskorenie timelocku, zvyčajne preto, že transakcia na zaradenie do fronty sa vyťažila neskôr, než sa plánovalo. Vygenerujte údaje znova s väčšou bezpečnostnou rezervou ETA.",
    },
    {
      question: "Funguje tento nástroj s OpenZeppelin TimelockController?",
      answer:
        "Áno. Zvoľte OpenZeppelin TimelockController: data budú úplné calldata, oneskorenie sa odovzdá v sekundách, predecessor a salt sú predvolene nulové a nástroj zakóduje volania schedule a execute.",
    },
  ],
};
