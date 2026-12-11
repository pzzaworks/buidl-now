import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The statistics, node labels and messages below are asserted in
// src/tools/__tests__/trace-visualizer-guide.test.tsx, using the same sample trace.

export const guide: ToolGuide = {
  heading: "Vizualizátor trace transakcií",
  features: [
    "Vloženie JSON z callTracer alebo načítanie trace podľa hashu transakcie",
    "Zbaliteľný strom volaní s rámcami CALL, DELEGATECALL, STATICCALL, CREATE a CREATE2",
    "Selektor funkcie, spotrebovaný gas a gas limit, hodnota a chyba pre každý rámec",
    "Zlyhané rámce označené ako ZLYHALO",
    "Hodnota v ETH, celkový počet volaní, maximálna hĺbka volaní a gas spotrebovaný pri vykonaní transakcie",
    "Kopírovanie adries, vstupných a výstupných dát",
  ],
  body: (
    <>
      <Section title="Vizualizujte trace volaní">
        <P>
          V časti <strong>Spôsob vstupu</strong> zvoľte <strong>Trace JSON</strong>, ak chcete
          vložiť trace, ktorý už máte, alebo <strong>Haš transakcie</strong>, ak ho chcete
          načítať. V režime JSON vložte výsledok trace z <C>callTracer</C> a stlačte{" "}
          <strong>Spracovať a vizualizovať</strong>. V režime hashu zadajte hash a RPC URL, ktorého
          uzol odpovedá na <C>debug_traceTransaction</C>, a stlačte{" "}
          <strong>Načítať a vizualizovať</strong>. Nástroj odošle túto požiadavku:
        </P>
        <Pre label="Požiadavka JSON-RPC">{`
{"jsonrpc":"2.0","method":"debug_traceTransaction","params":["<tx hash>",{"tracer":"callTracer"}],"id":1}
`}</Pre>
        <P>
          Výsledkom je strom s jedným políčkom pre každý rámec volania, na začiatku všetky
          rozbalené. Kliknutím na rámec, ktorý má potomkov, ho zbalíte alebo rozbalíte;{" "}
          <strong>Obnoviť</strong> nad stromom znova rozbalí každý rámec, v oboch režimoch
          vstupu. Každé políčko zobrazuje typ volania, prvé štyri bajty vstupu ako selektor
          funkcie, skrátené adresy <strong>Od:</strong> a <strong>Komu:</strong> s tlačidlami na
          kopírovanie, <strong>Gas:</strong> ako spotrebovaný gas / gas limit v desiatkovej
          sústave, hodnotu v ETH, keď nie je nulová (po prejdení myšou uvidíte surový hex vo
          wei), a vstupné a výstupné dáta. Rámec s poľom <C>error</C> sa zafarbí na červeno,
          dostane štítok <strong>ZLYHALO</strong> a zobrazí text chyby.
        </P>
      </Section>

      <Section title="Formát callTracer">
        <P>
          Vstavaný{" "}
          <Ext href="https://geth.ethereum.org/docs/developers/evm-tracing/built-in-tracers">callTracer</Ext>{" "}
          v Geth vracia jeden objekt pre každý rámec volania, s vnorenými rámcami v <C>calls</C>.
          Čísla sú hex reťazce. Ostatní klienti a poskytovatelia, ktorí implementujú{" "}
          <C>callTracer</C>, vracajú rovnaký tvar. Skrátený príklad s tromi vnorenými rámcami:
        </P>
        <Pre label="Výstup callTracer (skrátený)">{`
{
  "type": "CALL",
  "from": "0x1111111111111111111111111111111111111111",
  "to": "0x2222222222222222222222222222222222222222",
  "value": "0xde0b6b3a7640000",
  "gas": "0x30d40",
  "gasUsed": "0xc350",
  "input": "0xa9059cbb0000...3333",
  "calls": [
    { "type": "STATICCALL", "gasUsed": "0xa28", "input": "0x70a08231...", ... },
    { "type": "DELEGATECALL", "gasUsed": "0x2710", "input": "0x12345678",
      "calls": [{ "type": "CALL", "gasUsed": "0x1388", "error": "execution reverted", ... }] }
  ]
}
`}</Pre>
        <Table
          caption="Typy volaní v strome"
          head={["Typ", "Význam"]}
          rows={[
            [<C key="t">CALL</C>, "Bežné volanie; spustí kód cieľa nad úložiskom cieľa a môže poslať ETH"],
            [<C key="t">STATICCALL</C>, "Volanie iba na čítanie; akákoľvek zmena stavu v ňom sa revertne"],
            [<C key="t">DELEGATECALL</C>, "Spustí kód cieľa nad úložiskom volajúceho, s msg.sender a msg.value volajúceho"],
            [<C key="t">CREATE / CREATE2</C>, "Nasadenie kontraktu; adresa to je nový kontrakt"],
          ]}
        />
        <P>
          Pre túto ukážku koreňové políčko zobrazí <C>0xa9059cbb</C>, <C>Gas: 50000 / 200000</C>{" "}
          a <C>Hodnota: 1 ETH</C>. Suma v hex wei <C>0xde0b6b3a7640000</C> sa prevedie presne, bez
          zaokrúhľovania, takže aj veľmi veľké alebo veľmi malé sumy si zachovajú každú číslicu;
          pre iné jednotky použite{" "}
          <ToolLink id="eth-unit-converter" locale="sk">prevodník jednotiek ETH</ToolLink>. Ak
          chcete selektor pomenovať, vyhľadajte ho vo{" "}
          <ToolLink id="method-id-finder" locale="sk">vyhľadávači Method ID</ToolLink>; ak chcete
          prečítať argumenty, dekódujte vstup za prvými štyrmi bajtmi v{" "}
          <ToolLink id="abi-encoder" locale="sk">ABI dekodéri</ToolLink>.
        </P>
      </Section>

      <Section title="Ako správne čítať štatistiky">
        <P>Nad stromom sú tri čísla. Pre ukážkový trace sú to:</P>
        <Table
          caption="Štatistiky pre ukážkový trace"
          head={["Štatistika", "Hodnota", "Ako sa počíta"]}
          rows={[
            ["Celkový počet volaní", "4", "Každý rámec vrátane koreňa"],
            ["Maximálna hĺbka", "2", "Úroveň vnorenia najhlbšieho rámca; koreň má hĺbku 0"],
            ["Celkový gas", "50,000", "gasUsed koreňového rámca"],
          ]}
        />
        <P>
          Celkový gas je <C>gasUsed</C> koreňového rámca, teda gas spotrebovaný celou
          transakciou. <C>gasUsed</C> rámca už zahŕňa gas volaní, ktoré uskutočnil, takže nástroj
          vnorené rámce znova nepripočítava: ich súčet by tu dal 50000 + 2600 + 10000 + 5000 a
          vnorený gas by sa započítal dvakrát. V Geth je hodnota koreňa rovná <C>gasUsed</C> z
          potvrdenky (receipt). Ak chcete vidieť, koľko stálo jedno vnorené volanie, prečítajte
          riadok <strong>Gas:</strong> v jeho políčku.
        </P>
      </Section>

      <Section title="Časté problémy">
        <List>
          <Item>
            <strong>Metóda neexistuje.</strong> Mnohé verejné RPC endpointy menný priestor{" "}
            <C>debug</C> vypínajú. Správa uzla sa zobrazí za <C>Chyba RPC:</C>. Použite
            poskytovateľa, ktorý trasovanie ponúka, alebo lokálny uzol či fork v Anvil. Trasovanie
            starých transakcií vyžaduje archívny uzol alebo uzol, ktorý ich dokáže znova vykonať.
          </Item>
          <Item>
            <strong>Načítanie zlyhá so sieťovou chybou.</strong> Požiadavka ide z vášho
            prehliadača, takže RPC musí povoľovať cross-origin požiadavky. Lokálne uzly často
            potrebujú zapnuté CORS.
          </Item>
          <Item>
            <strong>Nesprávny tracer.</strong> Vkladajte iba výstup z <C>callTracer</C>.
            Predvolený struct logger (opcode po opcode) a <C>prestateTracer</C> majú iný tvar a
            dajú prázdny alebo pokazený strom.
          </Item>
          <Item>
            <strong>Neplatný JSON.</strong> Správa parsera prehliadača sa zobrazí za{" "}
            <C>Chyba:</C>. Vložte objekt <C>result</C>, nie celú odpoveď JSON-RPC.
          </Item>
          <Item>
            <strong>Žiadny dekódovaný dôvod revertu.</strong> Zlyhaný rámec zobrazí text{" "}
            <C>error</C> z tracera, napríklad <C>execution reverted</C>. Jeho{" "}
            <strong>Výstup:</strong> skopírujte do{" "}
            <ToolLink id="revert-reason-decoder" locale="sk">dekodéra dôvodu revertu</ToolLink> a
            prečítate správu alebo vlastnú chybu.
          </Item>
        </List>
      </Section>

      <Section title="Súkromie">
        <P>
          V režime Trace JSON všetko beží vo vašom prehliadači a nič sa neodosiela. V režime Haš
          transakcie váš prehliadač pošle <C>debug_traceTransaction</C> s hashom priamo na RPC
          URL, ktoré zadáte, takže tento poskytovateľ vidí, ktorú transakciu ste trasovali. Žiadny
          server Buidl Now! sa na tom nepodieľa. Pri <C>DELEGATECALL</C>, ktorý v trace nájdete,
          vám s kontrolou rozloženia úložiska pomôže{" "}
          <ToolLink id="delegatecall-analyzer" locale="sk">analyzátor delegatecall</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako získať trace transakcie?",
      answer:
        "Zavolajte debug_traceTransaction s hashom transakcie a {\"tracer\":\"callTracer\"} na uzle, ktorý sprístupňuje menný priestor debug, napríklad pomocou cast rpc alebo curl. Objekt result vložte do nástroja alebo nechajte nástroj poslať požiadavku v režime Haš transakcie.",
    },
    {
      question: "Prečo môj RPC hlási, že debug_traceTransaction nie je dostupný?",
      answer:
        "Trasovanie je náročné, preto ho mnohé verejné endpointy vypínajú v mennom priestore debug. Použite plán poskytovateľa, ktorý trasovanie zahŕňa, spustite vlastný uzol so zapnutým debug alebo trasujte na lokálnom forku. Staré transakcie navyše potrebujú archívny uzol alebo uzol, ktorý dokáže znova vykonať historické bloky.",
    },
    {
      question: "Je Celkový gas gas, ktorý moja transakcia spotrebovala?",
      answer:
        "Áno. Celkový gas je gasUsed koreňového rámca, ktorý už zahŕňa gas každého vnoreného volania, takže vnorený gas sa nepočíta dvakrát. V Geth sa rovná gasUsed z potvrdenky. Riadok Gas v každom políčku ukazuje, koľko spotrebovalo dané volanie a jeho potomkovia.",
    },
    {
      question: "Čo znamená červený rámec ZLYHALO?",
      answer:
        "callTracer označil tento rámec chybou, napríklad execution reverted alebo out of gas. Zlyhané vnútorné volanie nemusí vždy znamenať zlyhanie transakcie: volajúci ho môže zachytiť a pokračovať. Overte, či je ako ZLYHALO označený aj koreňový rámec.",
    },
  ],
};
