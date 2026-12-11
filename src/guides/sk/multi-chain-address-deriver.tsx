import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every phrase, path, address and message below is asserted in
// src/tools/__tests__/multi-chain-address-deriver-guide.test.tsx against the tool
// and viem. The phrase is the public Hardhat/Anvil test mnemonic.
const testPhrase = "test test test test test test test test test test test junk";

const pathRows = [
  ["m/44'/60'/0'/0/0", "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266", "Predvolená; prvá adresa (účet Hardhat #0)"],
  ["m/44'/60'/0'/0/1", "0x70997970C51812dc3A010C7d01b50e0d17dc79C8", "Druhá adresa (účet #1)"],
  ["m/44'/60'/0'/0/2", "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC", "Tretia adresa (účet #2)"],
  ["m/44'/60'/1'/0/0", "0x8C8d35429F74ec245F8Ef2f4Fd1e551cFF97d650", "Druhý účet, prvá adresa"],
  ["m/44'/60'/0'/0", "0x1e59ce931B4CFea3fe4B875411e280e173cB7A9C", "Staršie štvorúrovňové usporiadanie"],
].map(([path, address, note]) => [<C key="p">{path}</C>, <C key="a">{address}</C>, note]);

export const guide: ToolGuide = {
  heading: "Odvodzovač EVM adries pre viacero chainov",
  features: [
    "Odvodí EVM adresu z mnemotechnickej frázy s 12, 15, 18, 21 alebo 24 slovami alebo zo súkromného kľúča",
    "Pred odvodením overí frázu voči anglickému zoznamu slov BIP-39 a kontrolnému súčtu",
    "Ignoruje veľkosť písmen a nadbytočné medzery či zalomenia riadkov vo fráze",
    "Vlastná odvodzovacia cesta BIP-32, predvolene m/44'/60'/0'/0/0",
    "Bežné cesty pre Ethereum na jedno kliknutie",
    "Zobrazí adresu pre Ethereum, BSC, Polygon, Arbitrum, Optimism, Avalanche a Base s odkazmi do prehliadača blokov",
    "Maskované pole pre súkromný kľúč",
    "Beží v prehliadači bez sieťovej požiadavky",
  ],
  body: (
    <>
      <Section title="Odvodenie EVM adresy zo seed frázy alebo kľúča">
        <P>
          Zvoľte <strong>Typ vstupu</strong>: <strong>Mnemotechnická fráza</strong> (predvolené)
          alebo <strong>Súkromný kľúč</strong>. Pri fráze zadajte slová a podľa potreby zmeňte{" "}
          <strong>Odvodzovacia cesta</strong>; pri kľúči vložte do maskovaného poľa 64
          hexadecimálnych znakov s predponou <C>0x</C> alebo bez nej. Stlačte{" "}
          <strong>Odvodiť adresy</strong>.
        </P>
        <P>
          V časti <strong>Adresy naprieč sieťami</strong> nástroj uvedie Ethereum (chain ID 1), BSC
          (56), Polygon (137), Arbitrum (42161), Optimism (10), Avalanche C-Chain (43114) a Base
          (8453). Každá karta má tlačidlo na kopírovanie a odkaz{" "}
          <strong>Zobraziť v prieskumníkovi blokov</strong>. Pod nimi časť{" "}
          <strong>Bežné odvodzovacie cesty</strong> ponúka štyri cesty s tlačidlom{" "}
          <strong>Použiť</strong>; to iba vyplní pole cesty, takže novú adresu uvidíte, až keď
          znova stlačíte <strong>Odvodiť adresy</strong>.{" "}
          <strong>Obnoviť a vymazať údaje</strong> vymaže vstupy aj výsledky.
        </P>
        <P>
          Všetkých sedem kariet vždy zobrazuje tú istú adresu. Nástroj odvodí jednu adresu v štýle
          Ethereum a uvedie chainy, ktoré ju používajú; nevytvára adresy pre Bitcoin, Solanu,
          Cosmos ani iné siete mimo EVM. Účet je na každom chaine ten istý, zostatky, nonce a stav
          kontraktov sú však oddelené.
        </P>
      </Section>

      <Section title="Príklad s verejnou testovacou frázou">
        <P>
          Fráza nižšie je predvolená v Hardhate a Anvile. Je zverejnená všade a čokoľvek pošlete na
          jej adresy vo verejnej sieti, zmizne v priebehu niekoľkých sekúnd, preto ju používajte
          iba na učenie a testovanie.
        </P>
        <Pre label="Verejná testovacia mnemotechnická fráza">{testPhrase}</Pre>
        <Table head={["Cesta", "Adresa", "Poznámka"]} rows={pathRows} />
        <P>
          Fráza prejde kontrolou zoznamu slov aj kontrolného súčtu. Ak prepnete na{" "}
          <strong>Súkromný kľúč</strong> a vložíte súkromný kľúč účtu #0, teda prvý kľúč, ktorý
          Hardhat a Anvil vypíšu pri spustení, dostanete tú istú adresu{" "}
          <C>0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266</C> ako pri predvolenej ceste, pretože
          práve touto cestou bol kľúč z frázy odvodený.
        </P>
      </Section>

      <Section title="Ako sa z frázy stane adresa">
        <List ordered>
          <Item>
            <Ext href="https://github.com/bitcoin/bips/blob/master/bip-0039.mediawiki">BIP-39</Ext>{" "}
            roztiahne frázu na 64-bajtový seed pomocou PBKDF2-HMAC-SHA512 s 2048 kolami a soľou{" "}
            <C>mnemonic</C> plus voliteľná prístupová fráza (passphrase).
          </Item>
          <Item>
            <Ext href="https://github.com/bitcoin/bips/blob/master/bip-0032.mediawiki">BIP-32</Ext>{" "}
            zo seedu vytvorí hlavný kľúč a prechádza cestu po jednotlivých úrovniach. Apostrof
            označuje zosilnenú (hardened) úroveň.
          </Item>
          <Item>
            Z kľúča na konci cesty vznikne adresa: verejný kľúč secp256k1, Keccak-256, posledných
            20 bajtov.
          </Item>
        </List>
        <P>
          <Ext href="https://github.com/bitcoin/bips/blob/master/bip-0044.mediawiki">BIP-44</Ext>{" "}
          určuje význam každej úrovne:{" "}
          <C>m / purpose&apos; / coin_type&apos; / account&apos; / change / address_index</C>.
          Purpose je 44 a coin type 60 je Ether v registri{" "}
          <Ext href="https://github.com/satoshilabs/slips/blob/master/slip-0044.md">SLIP-44</Ext>.
          Siete EVM ako BSC a Polygon opätovne používajú coin type 60, a preto jedna fráza dáva na
          všetkých rovnakú adresu.
        </P>
        <SubSection title="Akú cestu používa moja peňaženka?">
          <P>
            Väčšina peňaženiek vrátane MetaMasku a testovacích účtov Hardhatu a Anvilu počíta
            adresy na poslednej úrovni: <C>m/44&apos;/60&apos;/0&apos;/0/i</C>. Ledger Live naopak
            počíta účty na tretej úrovni: <C>m/44&apos;/60&apos;/i&apos;/0/0</C>. Staršie
            nastavenia Ledgeru a MyEtherWallet používali štyri úrovne,{" "}
            <C>m/44&apos;/60&apos;/0&apos;/i</C>. Ak obnovená peňaženka ukazuje prázdny účet,
            vyskúšajte tieto usporiadania skôr, než usúdite, že fráza je nesprávna.
          </P>
          <P>
            Pole prijme akúkoľvek cestu BIP-32 vrátane iných coin type. S{" "}
            <C>m/44&apos;/0&apos;/0&apos;/0/0</C> (coin type Bitcoinu) nástroj stále vypíše
            adresu Ethereum, pre testovaciu frázu{" "}
            <C>0xE2Bd0016af6738548F37234744532CA93d0aDEa1</C>, nie adresu Bitcoinu.
          </P>
        </SubSection>
      </Section>

      <Section title="Pravidlá vstupu a chybové hlásenia">
        <List>
          <Item>
            <strong>12, 15, 18, 21 alebo 24 slov.</strong> Akýkoľvek iný počet vyvolá napríklad{" "}
            <C>Mnemonická fráza musí mať 12, 15, 18, 21 alebo 24 slov (zadaných: 3)</C>.
          </Item>
          <Item>
            <strong>Na veľkosti písmen a medzerách nezáleží.</strong> Fráza sa normalizuje
            Unicode NFKD a prevedie na malé písmená a akýkoľvek úsek medzier, tabulátorov či
            zalomení riadkov sa počíta ako jeden oddeľovač. <C>Test test test ... junk</C> s veľkým
            T, fráza veľkými písmenami, jedno slovo na riadok aj koncová medzera, to všetko odvodí
            účet #0, <C>0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266</C>. Klávesnice telefónov, ktoré
            prvé slovo začnú veľkým písmenom, teda neprekážajú.
          </Item>
          <Item>
            <strong>Každé slovo musí byť v anglickom zozname slov BIP-39.</strong> Neznáme slová sa
            uvedú v chybe, takže <C>junky</C> namiesto <C>junk</C> vyvolá{" "}
            <C>Nie sú v anglickom zozname slov BIP-39: junky</C>.
          </Item>
          <Item>
            <strong>Kontrolný súčet musí sedieť.</strong> Posledné slovo nesie niekoľko bitov
            kontrolného súčtu SHA-256 z ostatných slov, čo odhalí väčšinu prehodených alebo
            nesprávnych slov. Dvanásťkrát <C>test</C> obsahuje iba platné slová, kontrolou však
            neprejde:{" "}
            <C>Neplatný kontrolný súčet BIP-39: všetky slová sú v zozname, ale fráza nesedí. Hľadajte preklep, prehodené alebo chýbajúce slovo.</C>{" "}
            Preklep, ktorý kontrolným súčtom aj tak prejde (pri 12 slovách približne 1 zo 16),
            odvodí inú peňaženku, preto výsledok porovnajte s adresou, ktorú očakávate.
          </Item>
          <Item>
            <strong>Žiadna prístupová fráza.</strong> Peňaženka chránená prístupovou frázou BIP-39
            („25. slovo“) odvodzuje iné adresy, ktoré tento nástroj nedokáže zopakovať.
          </Item>
          <Item>
            <strong>Chyby cesty.</strong> Cesta, ktorá nezačína na <C>m</C>, vyvolá{" "}
            <C>Path must start with &quot;m&quot; or &quot;M&quot;</C>. V režime súkromného kľúča
            sa cesta ignoruje.
          </Item>
          <Item>
            <strong>Chyby súkromného kľúča.</strong> Prázdne pole vyvolá{" "}
            <C>Súkromný kľúč je povinný</C>, nesprávna dĺžka vyvolá{" "}
            <C>Neplatná dĺžka súkromného kľúča (má mať 64 hex znakov)</C> a nehexadecimálne znaky
            vyvolajú hlásenie knižnice{" "}
            <C>invalid private key, expected hex or 32 bytes, got string</C>.
          </Item>
        </List>
      </Section>

      <Section title="Bezpečnosť a súkromie">
        <P>
          Nástroj všetko odvodzuje vo vašom prehliadači pomocou funkcií{" "}
          <C>mnemonicToAccount</C> a <C>privateKeyToAccount</C> z viem. Neposiela žiadnu sieťovú
          požiadavku a nič neukladá. Odkaz <strong>Zobraziť v prieskumníkovi blokov</strong>{" "}
          otvorí prehliadač blokov na novej karte iba vtedy, keď naň kliknete, a pošle mu adresu,
          nikdy nie frázu ani kľúč.
        </P>
        <P>
          Seed fráza ovláda každú adresu na každej ceste a každom chaine. Nikdy nezadávajte frázu so
          skutočnými prostriedkami na webovú stránku, ktorú ste neauditovali, vrátane tejto:
          rozšírenia a malvér môžu stránku čítať. Tu používajte testovacie frázy a skutočné adresy
          odvodzujte na hardvérovej peňaženke alebo offline pomocou knižnice. Frázu, ktorá bola
          vložená do webovej stránky, považujte za prezradenú.
        </P>
        <P>
          Súvisiace nástroje:{" "}
          <ToolLink id="private-key-to-address" locale="sk">
            súkromný kľúč na adresu
          </ToolLink>{" "}
          pre jeden kľúč a prevodník{" "}
          <ToolLink id="address-checksum" locale="sk">
            kontrolného súčtu adresy
          </ToolLink>{" "}
          na kontrolu skopírovanej adresy.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Je moja adresa rovnaká na každom EVM chaine?",
      answer:
        "Áno. Ethereum, BSC, Polygon, Arbitrum, Optimism, Avalanche C-Chain a Base odvodzujú adresu z toho istého kľúča rovnakým spôsobom, takže jeden kľúč alebo fráza dáva na všetkých jednu adresu. Zostatky, nonce a stav kontraktov sú však pre každý chain oddelené.",
    },
    {
      question: "Akú odvodzovaciu cestu používa MetaMask?",
      answer:
        "MetaMask používa m/44'/60'/0'/0/i, kde i je 0 pre prvú adresu, 1 pre druhú a tak ďalej. Je to aj predvolená cesta nástroja. Ledger Live naopak používa m/44'/60'/i'/0/0.",
    },
    {
      question: "Prečo moja seed fráza dáva inú adresu než moja peňaženka?",
      answer:
        "Peňaženka zvyčajne používa inú odvodzovaciu cestu alebo má prístupovú frázu BIP-39. Nástroj odmietne neznáme slová a frázy, ktoré neprejdú kontrolným súčtom BIP-39, preklep, ktorý kontrolným súčtom náhodou prejde, však stále odvodí inú, platne vyzerajúcu peňaženku. Veľkosť písmen a medzery nehrajú rolu.",
    },
    {
      question: "Dokáže tento nástroj odvodiť adresy pre Bitcoin alebo Solanu?",
      answer:
        "Nie. Odvodí jednu EVM adresu a uvedie ju pre sedem EVM chainov. Zmena coin type v ceste stále vytvorí adresu v štýle Ethereum.",
    },
    {
      question: "Je bezpečné zadať sem moju mnemotechnickú frázu?",
      answer:
        "Nástroj beží vo vašom prehliadači a neposiela žiadnu sieťovú požiadavku, frázu so skutočnými prostriedkami by ste však nikdy nemali zadávať na webovú stránku. Tu používajte testovacie frázy a skutočné adresy odvodzujte na hardvérovej peňaženke alebo offline.",
    },
  ],
};
