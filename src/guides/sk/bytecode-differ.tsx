import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every score and message below is asserted in
// src/tools/__tests__/bytecode-differ-guide.test.tsx.

const metadataExample =
  "a2646970667358221220<32-byte IPFS hash>64736f6c6343<3-byte solc version>0033";

export const guide: ToolGuide = {
  heading: "Porovnanie EVM bytecode: porovnajte dva kontrakty",
  features: [
    "Porovnanie dvoch vložených bytecodov bajt po bajte",
    "Načítanie nasadeného kódu dvoch adries cez eth_getCode z ľubovoľného EVM RPC",
    "Skóre podobnosti a porovnanie vedľa seba so zhodnými a odlišnými úsekmi",
    "Metadáta Solidity každého bytecodu zobrazené oddelene od kódu",
  ],
  body: (
    <>
      <Section title="Porovnajte dva bytecody">
        <P>
          V režime <strong>Priamy bytecode</strong> vložte jeden bytecode do poľa{" "}
          <strong>Bytecode 1 (hex)</strong> a druhý do <strong>Bytecode 2 (hex)</strong> a
          stlačte <strong>Porovnať bytecode</strong>. V režime <strong>Načítať z RPC</strong>{" "}
          namiesto toho zadajte <strong>RPC URL</strong> a dve adresy kontraktov; nástroj oba
          prečíta cez <C>eth_getCode</C> v najnovšom bloku, výsledkom vyplní obe polia s
          bytecodom a porovná ich.
        </P>
        <P>Výsledok má tri časti:</P>
        <List>
          <Item>
            <strong>Skóre podobnosti</strong> s hlásením <strong>Bytecody sú identické</strong>{" "}
            pri 100 % alebo inak s počtom odlišných úsekov;
          </Item>
          <Item>
            <strong>Hash metadát</strong> každej strany, ak nástroj nájde na konci metadáta
            Solidity;
          </Item>
          <Item>
            <strong>Zobrazenie rozdielov</strong>, ktoré vypíše kód ako striedajúce sa úseky
            zhodných bajtov (zelené) a odlišných bajtov (červené), za ktorými nasledujú dva bloky
            metadát (žlté).
          </Item>
        </List>
        <P>
          Priamy režim beží celý vo vašom prehliadači a nič neodosiela. Režim načítania posiela z
          vášho prehliadača dve požiadavky <C>eth_getCode</C> na RPC URL, ktorú zadáte, takže
          poskytovateľ uvidí obe adresy. Pole nemá predvolenú hodnotu; vložte RPC URL siete, na
          ktorej sú kontrakty.
        </P>
      </Section>

      <Section title="Ako sa skóre počíta">
        <P>
          Oba vstupy sa prevedú na malé písmená a stratia <C>0x</C>. Ak vstup končí trailerom s
          metadátami Solidity, nástroj ho odreže (viac nižšie) a porovná iba kód pred ním. Potom
          prechádza oba kódy po jednom bajte podľa pozície: bajt sa počíta ako zhoda iba vtedy,
          keď druhý bytecode má rovnaký bajt na rovnakom posune. Skóre je počet zhodných bajtov
          vydelený dĺžkou dlhšieho kódu.
        </P>
        <Table
          caption="Skóre pre malé ukážkové bytecody"
          head={["Zmena medzi dvoma vstupmi", "Výsledok"]}
          rows={[
            ["Rovnaký kód, iný hash metadát", "100%, Bytecody sú identické"],
            ["Jeden zmenený bajt v 21 bajtoch kódu", "95.24%, Zistený 1 rozdiel"],
            ["Jeden vložený bajt blízko konca toho istého kódu", "72.73%, Zistený 1 rozdiel"],
            [<><C>0x</C> na oboch stranách (žiadny kód)</>, "0%, Zistených 0 rozdielov"],
          ]}
        />
        <P>
          Porovnanie je pozičné, nie zarovnávanie. Jeden vložený alebo odstránený bajt posunie
          všetko za ním a zvyšok kódu sa zobrazí ako odlišný, aj keď je rovnaký. Nízke skóre teda
          znamená „nie je identický“, nie „z veľkej časti prepísaný“. Počet rozdielov je počet
          červených úsekov, nie počet bajtov.
        </P>
      </Section>

      <Section title="Metadáta Solidity a prečo sa identický zdrojový kód môže líšiť">
        <P>
          Kompilátor Solidity pripojí k runtime kódu mapu zakódovanú v CBOR, za ktorou nasleduje
          jej dĺžka v dvoch bajtoch. Pri predvolených nastaveniach obsahuje IPFS hash súboru s
          metadátami kontraktu a verziu kompilátora a dĺžka je <C>0x0033</C> (51 bajtov).{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/metadata.html">
            Dokumentácia Solidity k metadátam
          </Ext>{" "}
          popisuje rozloženie a{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc8949">RFC 8949</Ext> definuje CBOR:
        </P>
        <Pre label="Predvolený trailer s metadátami Solidity">{metadataExample}</Pre>
        <P>
          Súbor s metadátami obsahuje hashe zdrojových súborov a nastavenia, takže zmenený
          komentár, cesta k súboru alebo nastavenie kompilátora zmení hash, zatiaľ čo spustiteľný
          kód zostane rovnaký. Preto nástroj dva buildy, ktoré sa líšia iba tam, vyhlási za
          identické a oba hashe zobrazí oddelene. Sourcify to nazýva{" "}
          <Ext href="https://docs.sourcify.dev/docs/full-vs-partial-match/">čiastočná zhoda</Ext>.
        </P>
        <P>Ďalšie dôvody, prečo majú dve nasadenia toho istého zdrojového kódu rôzny kód:</P>
        <List>
          <Item>
            <strong>Immutable premenné.</strong> Hodnoty priradené premenným <C>immutable</C> v
            konštruktore sa zapisujú do runtime kódu, takže dve nasadenia s rôznymi argumentmi
            konštruktora sa na týchto posunoch líšia.
          </Item>
          <Item>
            <strong>Verzia a nastavenia kompilátora.</strong> Iná verzia solc, nastavenie
            optimalizátora alebo <C>viaIR</C> vytvorí iný kód.
          </Item>
          <Item>
            <strong>Prilinkované knižnice.</strong> Adresy knižníc sú súčasťou kódu.
          </Item>
        </List>
        <P>
          Argumenty konštruktora nie sú súčasťou runtime kódu, ktorý vracia <C>eth_getCode</C>.
          Pripájajú sa ku kreačnému kódu v transakcii nasadenia.
        </P>
      </Section>

      <Section title="Ako sa metadáta hľadajú">
        <P>
          Nástroj prečíta posledné dva bajty každého vstupu ako dĺžku CBOR blobu pred nimi a
          odreže toľko bajtov plus dva bajty dĺžky. Urobí to iba vtedy, keď sa blob zmestí do
          vstupu a začína ako metadáta Solidity: hlavičkou CBOR mapy od <C>a1</C> po <C>a5</C>,
          za ktorou nasleduje textový kľúč ako <C>ipfs</C>, <C>bzzr0</C> alebo <C>solc</C>.
          Keďže pozícia rozdelenia vychádza z dĺžky, <C>a264</C>, ktoré sa náhodou objaví vnútri
          kódu, zostane kódom a zmena za ním sa započíta do skóre: v takom prípade nástroj pre
          24-bajtový ukážkový kód hlási <strong>95.83%</strong> a{" "}
          <strong>Zistený 1 rozdiel</strong>.
        </P>
        <List>
          <Item>
            Predvolený trailer Solidity sa zobrazí ako 102 hexadecimálnych znakov začínajúcich na{" "}
            <C>a2646970667358</C>.
          </Item>
          <Item>
            S <C>bytecodeHash: &quot;none&quot;</C> obsahuje trailer iba verziu kompilátora a
            končí na <C>000a</C>; aj ten sa rozpozná a zobrazí sa ako <C>a164736f6c6343</C> plus
            3-bajtová verzia.
          </Item>
          <Item>
            Keď posledné dva bajty neukazujú na takúto mapu, nič sa neodreže a celý vstup sa
            porovná ako kód. To pokrýva Vyper, kontrakty skompilované bez metadát a kreačný kód s
            pripojenými argumentmi konštruktora.
          </Item>
          <Item>
            Vstup sa neoveruje ako hex. Medzery alebo zalomenia riadkov vnútri sa porovnávajú,
            akoby to boli bajty.
          </Item>
        </List>
        <P>
          Ak potrebujete striktnú odpoveď, porovnajte celé hexadecimálne reťazce alebo ich hashe.
          S Foundry príkaz <C>cast code $ADDRESS --rpc-url $RPC_URL</C> vypíše nasadený kód
          adresy a{" "}
          <ToolLink id="keccak-hash" locale="sk">
            nástroj Keccak-256
          </ToolLink>{" "}
          v režime hex z každého vytvorí 32-bajtový hash, ktorý porovnáte okom.
        </P>
      </Section>

      <Section title="Typické použitie">
        <List>
          <Item>
            Pred upgradom proxy a po ňom nájdite obe implementácie pomocou nástroja{" "}
            <ToolLink id="proxy-implementation-checker" locale="sk">
              kontrola proxy implementácie
            </ToolLink>
            , potom ich tu načítajte a porovnajte.
          </Item>
          <Item>
            Overte, že na dvoch sieťach bol nasadený ten istý kontrakt (každú adresu načítajte cez
            RPC jej siete a výsledky vložte v priamom režime).
          </Item>
          <Item>
            Porovnajte lokálny build s nasadeným kódom, pričom použite <C>deployedBytecode</C> z
            artefaktu, nie kreačný kód.
          </Item>
        </List>
        <P>
          Ak chcete vidieť, ako blízko je build k limitu nasadenia 24 KB, použite{" "}
          <ToolLink id="contract-size-calculator" locale="sk">
            kalkulačku veľkosti kontraktu
          </ToolLink>
          . Odlišná 4-bajtová hodnota v dispatcheri je často selektor funkcie; vyhľadajte ho
          pomocou{" "}
          <ToolLink id="function-selector" locale="sk">
            nástroja na selektory funkcií
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Prečo ten istý zdrojový kód v Solidity vytvorí iný bytecode?",
      answer:
        "Kompilátor pripojí hash metadát, ktorý sa mení s komentármi, cestami k súborom a nastaveniami. Nasadený kód menia aj immutable hodnoty nastavené v konštruktore, adresy prilinkovaných knižníc, verzia kompilátora a nastavenia optimalizátora.",
    },
    {
      question: "Ignoruje porovnávač bytecode metadáta?",
      answer:
        "Áno, ak ich nájde. Nástroj prečíta dĺžku CBOR z posledných 2 bajtov, overí, že bajty pred ňou začínajú mapou metadát Solidity, a potom tento trailer zobrazí ako metadáta a vynechá ho zo skóre podobnosti. Bez rozpoznateľného traileru sa celý vstup porovnáva ako kód.",
    },
    {
      question: "Prečo je skóre podobnosti pri malej zmene také nízke?",
      answer:
        "Bajty sa porovnávajú podľa pozície. Jediný vložený alebo odstránený bajt posunie všetko za ním, takže zvyšok kódu už nesedí, aj keď je nezmenený.",
    },
    {
      question: "Posiela tento nástroj môj bytecode niekam?",
      answer:
        "Režim Priamy bytecode beží celý vo vašom prehliadači. Režim Načítať z RPC posiela z vášho prehliadača požiadavky eth_getCode pre dve adresy na RPC URL, ktorú zadáte.",
    },
  ],
};
