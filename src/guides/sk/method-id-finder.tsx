import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// The accepted inputs, error messages, search URL, selectors and decoded values
// below are asserted in src/tools/__tests__/method-id-finder-guide.test.tsx against
// the real MethodIdFinderTool, FunctionSelectorTool and AbiEncoderTool components.

export const guide: ToolGuide = {
  heading: "Vyhľadanie Method ID: 4-bajtový selektor na signatúru funkcie",
  features: [
    "Vyhľadá 4-bajtové ID metódy na 4byte.directory na novej karte",
    "Prijme ID s predponou 0x alebo 0X aj bez nej, s ľubovoľnou veľkosťou písmen",
    "Pred vyhľadaním overí, že ID má presne 8 hex znakov",
    "Ukážkové vyhľadávania pre ERC-20 transfer, approve a transferFrom na jedno kliknutie",
  ],
  body: (
    <>
      <Section title="Vyhľadajte 4-bajtové ID metódy">
        <P>
          Vložte ID metódy do poľa <strong>ID metódy (4 bajty)</strong> a stlačte{" "}
          <strong>Vyhľadať na 4byte.directory</strong>. Na novej karte prehliadača sa otvorí
          vyhľadávanie tohto ID na{" "}
          <Ext href="https://www.4byte.directory/">4byte.directory</Ext>, ktoré vypíše signatúry
          funkcií, ktoré k nemu ľudia zaregistrovali. Nástroj samotné výsledky nenačítava ani
          nezobrazuje; nájdete ich na stránke, ktorá sa otvorí.
        </P>
        <P>
          ID môže byť zapísané s predponou <C>0x</C> alebo <C>0X</C> aj bez nej, veľkými alebo
          malými písmenami, a medzery okolo neho sa orežú. Nástroj vždy hľadá tvar malými
          písmenami, takže <C>0xa9059cbb</C>, <C>a9059cbb</C> aj <C>0XA9059CBB</C> otvoria{" "}
          <C>https://www.4byte.directory/signatures/?bytes4_signature=0xa9059cbb</C>. Tlačidlá
          pod <strong>Bežné príklady</strong> vyplnia pole ID funkcie ERC-20 <C>transfer</C>,{" "}
          <C>approve</C> alebo <C>transferFrom</C> a hneď spustia to isté vyhľadávanie.{" "}
          <strong>Obnoviť</strong> vymaže pole aj prípadnú chybu.
        </P>
        <SubSection title="Chyby vstupu">
          <Table
            caption="Vstupy, ktoré nástroj odmietne"
            head={["Vstup", "Správa"]}
            rows={[
              ["Prázdne pole", "Zadajte ID metódy"],
              [<C key="i">0xa9059cb</C>, "Neplatný formát ID metódy. Musí mať 4 bajty (8 hex znakov)"],
              ["Celé calldata (viac ako 8 hex znakov)", "Neplatný formát ID metódy. Musí mať 4 bajty (8 hex znakov)"],
              [<C key="i">0x0xa9059cbb</C>, "Rovnaká správa: odstráni sa iba jedna predpona"],
              [<C key="i">transfer(address,uint256)</C>, "Rovnaká správa: pre tento smer použite nástroj na selektor funkcie"],
            ]}
          />
          <P>
            Ak ste skopírovali celé vstupné dáta transakcie, ponechajte iba prvých 10 znakov
            (<C>0x</C> a 8 hex číslic).
          </P>
        </SubSection>
      </Section>

      <Section title="Čo sa odosiela a komu">
        <P>
          Kým píšete, nič neopúšťa stránku. Keď stlačíte vyhľadávanie alebo príklad, váš
          prehliadač otvorí 4byte.directory s ID metódy v adrese, takže táto stránka ID dostane a
          vidí vašu návštevu ako akékoľvek iné načítanie stránky. Nič iné zo stránky sa
          neprikladá.
        </P>
      </Section>

      <Section title="Odkiaľ ID metódy pochádza">
        <P>
          ID metódy, čiže selektor funkcie, sú prvé 4 bajty calldata volania kontraktu. Je to
          začiatok hashu Keccak-256 kanonickej signatúry funkcie, ako ho definuje{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/abi-spec.html#function-selector">
            špecifikácia Solidity ABI
          </Ext>
          . Hash sa nedá zvrátiť, takže nájsť signatúru k ID znamená vyhľadať ju v zbierke
          signatúr, ktoré už niekto zahašoval. Toto sú ID, ktoré uvidíte najčastejšie:
        </P>
        <Table
          caption="Bežné ID metód ERC-20"
          head={["ID metódy", "Signatúra"]}
          rows={[
            [<C key="i">0xa9059cbb</C>, <C key="s">transfer(address,uint256)</C>],
            [<C key="i">0x095ea7b3</C>, <C key="s">approve(address,uint256)</C>],
            [<C key="i">0x23b872dd</C>, <C key="s">transferFrom(address,address,uint256)</C>],
            [<C key="i">0x70a08231</C>, <C key="s">balanceOf(address)</C>],
          ]}
        />
        <P>
          Block explorery zobrazujú vstupné dáta transakcie; ak namiesto toho máte surovú
          podpísanú transakciu, jej dátové pole vytiahne{" "}
          <ToolLink id="transaction-decoder" locale="sk">dekodér transakcií</ToolLink>.
        </P>
      </Section>

      <Section title="Ako čítať výsledky: kolízie a falošné záznamy">
        <P>
          4byte.directory je verejná databáza, do ktorej prispievajú používatelia, a 4 bajty
          dovoľujú iba približne 4,3 miliardy hodnôt. Jedno ID preto môže mať niekoľko signatúr:{" "}
          <C>burn(uint256)</C> aj <C>collate_propagate_storage(bytes16)</C> dávajú hash{" "}
          <C>0x42966c68</C>. Signatúry sa dajú aj zámerne vyrobiť tak, aby zodpovedali známemu
          ID a volanie vyzeralo neškodne. Výsledok berte ako kandidáta a potom ho overte:
        </P>
        <List ordered>
          <Item>
            Prepočítajte ID z kandidáta pomocou{" "}
            <ToolLink id="function-selector" locale="sk">kalkulačky selektora funkcie</ToolLink>.
          </Item>
          <Item>
            Dekódujte argumenty s typmi parametrov kandidáta (ďalšia časť). Nesprávny kandidát
            sa zvyčajne nepodarí dekódovať alebo dá hodnoty, ktoré nedávajú zmysel, napríklad
            adresu s úvodnými nulovými bajtmi.
          </Item>
          <Item>
            Ak je kontrakt overený na block exploreri, smerodajný je jeho zdrojový kód alebo ABI,
            nie databáza.
          </Item>
        </List>
        <P>
          Žiadny výsledok neznamená, že volanie je neplatné, iba že tú signatúru nikto
          neodoslal. Overte si aj to, aký druh hashu máte: revert dáta začínajú 4-bajtovým
          selektorom chyby (vyskúšajte{" "}
          <ToolLink id="revert-reason-decoder" locale="sk">dekodér dôvodu revertu</ToolLink>) a
          32-bajtová téma logu je hash udalosti (pozrite{" "}
          <ToolLink id="event-topic" locale="sk">kalkulačku tém udalostí</ToolLink>).
        </P>
      </Section>

      <Section title="Keď poznáte signatúru, dekódujte argumenty">
        <P>
          Calldata sú ID metódy, za ktorým nasledujú argumenty zakódované v ABI. Vezmite toto
          volanie <C>transfer</C>:
        </P>
        <Pre label="Calldata">{`
0xa9059cbb
000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045
0000000000000000000000000000000000000000000000000de0b6b3a7640000
`}</Pre>
        <P>
          Odstráňte prvé 4 bajty, pred zvyšok dajte <C>0x</C> a dekódujte ho v{" "}
          <ToolLink id="abi-encoder" locale="sk">ABI dekodéri</ToolLink> s typmi{" "}
          <C>address,uint256</C>:
        </P>
        <Pre label="Dekódované hodnoty">{`
[
  "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045",
  "1000000000000000000"
]
`}</Pre>
        <P>
          Ak ID metódy necháte v dátach, dekodér číta každé slovo posunuté o 4 bajty a bez chyby
          vráti nezmysel, tu adresu <C>0x00000000d8DA6bF26964af9D7eED9e03e53415d3</C> a
          77-ciferné číslo.
        </P>
        <P>
          V kóde <C>decodeFunctionData</C> z viem v jednom kroku priradí ID a dekóduje
          argumenty, ak máte ABI:
        </P>
        <Pre label="TypeScript (viem)">{`
import { decodeFunctionData, parseAbi } from "viem";

const { functionName, args } = decodeFunctionData({
  abi: parseAbi(["function transfer(address to, uint256 amount)"]),
  data: calldata,
});
// "transfer", ["0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045", 1000000000000000000n]
`}</Pre>
        <P>
          Ďalšie nástroje na čítanie transakcií nájdete medzi{" "}
          <PageLink href="/?category=web3" locale="sk">nástrojmi pre Web3 vývojárov</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako nájsť funkciu za 4-bajtovým ID metódy?",
      answer:
        "Vložte ID, napríklad 0xa9059cbb, do nástroja a stlačte Vyhľadať na 4byte.directory. Na novej karte sa otvoria zhody z databázy pre toto ID, tu transfer(address,uint256). Ak existuje overený zdrojový kód kontraktu, potvrďte zhodu podľa neho.",
    },
    {
      question: "Prečo má jedno ID metódy niekoľko signatúr?",
      answer:
        "ID metódy sú iba 4 bajty hashu Keccak-256, takže rôzne signatúry môžu kolidovať a databáza prijme akúkoľvek signatúru, ktorej hash dá toto ID, vrátane tých vyrobených tak, aby napodobňovali známe funkcie. burn(uint256) aj collate_propagate_storage(bytes16) dávajú 0x42966c68.",
    },
    {
      question: "Posiela tento nástroj moje dáta niekam?",
      answer:
        "Iba keď stlačíte vyhľadávanie alebo príklad: prehliadač otvorí 4byte.directory s ID metódy v URL, takže táto stránka ID dostane. Validácia prebieha na stránke a počas písania sa nič neodosiela.",
    },
    {
      question: "Čo ak 4byte.directory nemá žiadnu zhodu?",
      answer:
        "Signatúru jednoducho nikto neodoslal. Vyhľadajte overený zdrojový kód alebo ABI kontraktu na block exploreri, overte, či tie 4 bajty nie sú namiesto funkcie selektor chyby z revert dát, alebo signatúru odhadnite a jej selektor porovnajte pomocou kalkulačky selektora funkcie.",
    },
  ],
};
