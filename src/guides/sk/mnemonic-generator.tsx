import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Mnemonics, seeds, valid-last-word counts and addresses on this page are asserted
// in src/lib/__tests__/bip39.test.ts against the BIP39 reference test vectors.
const allZeroPhrase =
  "abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about";

export const guide: ToolGuide = {
  heading: "Generátor a validátor mnemotechnických fráz BIP39",
  features: [
    "Generovanie mnemotechnických fráz BIP39 s 12, 15, 18, 21 alebo 24 slovami",
    "Entropia z crypto.getRandomValues",
    "Úplný anglický zoznam BIP39 s 2048 slovami",
    "Overenie počtu slov, neznámych slov a kontrolného súčtu SHA-256",
  ],
  body: (
    <>
      <Section title="Vygenerujte alebo overte mnemotechnickú frázu BIP39">
        <P>
          Nástroj má dva režimy. <strong>Vygenerovať</strong> vyberie novú náhodnú entropiu
          pomocou <C>crypto.getRandomValues</C> v prehliadači a zakóduje ju ako frázu s 12, 15,
          18, 21 alebo 24 slovami z oficiálneho anglického zoznamu 2048 slov.{" "}
          <strong>Overiť</strong> skontroluje vloženú frázu a presne vám povie, čo je s ňou zle:
        </P>
        <List>
          <Item>
            <strong>Počet slov</strong>: BIP39 definuje iba 12, 15, 18, 21 a 24 slov, takže fráza
            s 13 slovami sa odmietne skôr než čokoľvek iné.
          </Item>
          <Item>
            <strong>Neznáme slová</strong>: každé slovo musí byť v anglickom zozname. Preklep ako{" "}
            <C>yelow</C> sa nahlási menovite.
          </Item>
          <Item>
            <strong>Kontrolný súčet</strong>: keď všetky slová existujú, nástroj znova vypočíta
            kontrolný súčet SHA-256. Výmena posledných dvoch slov vo fráze{" "}
            <C>legal winner thank year wave sausage worth useful legal winner thank yellow</C>{" "}
            ponechá iba skutočné slová, ale touto kontrolou neprejde.
          </Item>
        </List>
        <P>
          Veľkosť písmen a nadbytočné medzery či zalomenia riadkov sa ignorujú. Fráza sa
          spracúva vo vašom prehliadači; nástroj ju nikam neodosiela ani neukladá. Napriek tomu
          považujte všetko, čo napíšete do webovej stránky, za odhalené: túto stránku používajte
          na testovacie peňaženky, vývojové fixtures a učenie, nikdy nie na seed frázu, ktorá
          drží skutočné prostriedky.
        </P>
      </Section>

      <Section title="Ako funguje BIP39">
        <P>
          <Ext href="https://github.com/bitcoin/bips/blob/master/bip-0039.mediawiki">BIP-39</Ext>{" "}
          premieňa náhodné bajty na slová, ktoré si človek dokáže zapísať:
        </P>
        <List ordered>
          <Item>Vygenerujte ENT bitov entropie, násobok 32 medzi 128 a 256.</Item>
          <Item>
            Zahashujte entropiu pomocou SHA-256 a ako kontrolný súčet vezmite prvých ENT / 32
            bitov (4 bity pre 128-bitovú entropiu, 8 bitov pre 256-bitovú).
          </Item>
          <Item>Pripojte kontrolný súčet k entropii a výsledok rozdeľte na 11-bitové skupiny.</Item>
          <Item>
            Každá skupina je číslo od 0 do 2047, index do zoznamu slov: 0 je <C>abandon</C>,
            2047 je <C>zoo</C>.
          </Item>
        </List>
        <Table
          head={["Slová", "Entropia (ENT)", "Kontrolný súčet (CS)", "Bitov spolu"]}
          rows={[
            ["12", "128 bitov", "4 bity", "132"],
            ["15", "160 bitov", "5 bitov", "165"],
            ["18", "192 bitov", "6 bitov", "198"],
            ["21", "224 bitov", "7 bitov", "231"],
            ["24", "256 bitov", "8 bitov", "264"],
          ]}
        />
        <P>
          Kontrolný súčet je v poslednom slove. Vo fráze s 12 slovami nesie toto slovo 7 bitov
          entropie a 4 bity kontrolného súčtu, takže keď je prvých 11 slov pevne daných, platnú
          frázu vytvorí iba 2<sup>7</sup> = 128 z 2048 slov. Vo fráze s 24 slovami má posledné
          slovo 3 bity entropie a 8 bitov kontrolného súčtu, čo ponecháva 8 platných možností.
          Preto je fráza z 12 ručne vybraných slov takmer vždy neplatná a preto nulový testovací
          vektor končí slovom <C>about</C>, a nie dvanástym <C>abandon</C>:
        </P>
        <Pre label="Testovací vektor BIP39">{`
entropy:  00000000000000000000000000000000
mnemonic: ${allZeroPhrase}
`}</Pre>
        <P>
          Peňaženka potom frázu natiahne na seed pomocou PBKDF2-HMAC-SHA512: heslom je
          mnemotechnická fráza, soľou je reťazec <C>mnemonic</C>, za ktorým nasleduje voliteľná
          passphrase, a funkcia prebehne 2048 iterácií, čím vznikne 512-bitový (64-bajtový) seed.
          Táto stránka končí pri mnemotechnickej fráze; seedy nepočíta ani neprijíma passphrase.
          Výsledky generátora sa zhodujú s 24 anglickými vektormi referenčnej implementácie (
          <Ext href="https://github.com/trezor/python-mnemonic/blob/master/vectors.json">
            vectors.json
          </Ext>
          ), ktoré testy nástroja kontrolujú jeden po druhom.
        </P>
      </Section>

      <Section title="Od mnemotechnickej frázy k adresám">
        <P>
          Z mnemotechnickej frázy sa adresy stávajú cez seed a derivačnú cestu. Pre Ethereum je
          bežná cesta <C>m/44&apos;/60&apos;/0&apos;/0/0</C>: účel 44 (BIP44), typ mince 60
          (Ether), účet 0, externý reťazec 0 a index adresy 0. Apostrof označuje hardened krok.
          Pre ďalšiu adresu tej istej peňaženky zvýšte posledné číslo.
        </P>
        <Table
          head={["Cesta", "Adresa pre nulovú testovaciu frázu"]}
          rows={[
            [<C key="p">m/44&apos;/60&apos;/0&apos;/0/0</C>, <C key="a">0x9858EfFD232B4033E47d90003D41EC34EcaEda94</C>],
            [<C key="p">m/44&apos;/60&apos;/0&apos;/0/1</C>, <C key="a">0x6Fac4D18c912343BF86fa7049364Dd4E424Ab9C0</C>],
          ]}
        />
        <P>
          Ak chcete{" "}
          <ToolLink id="multi-chain-address-deriver" locale="sk">
            odvodiť adresy z mnemotechnickej frázy
          </ToolLink>
          , použite multi-chain deriváciu adries: prijme frázu s 12 alebo 24 slovami a cestu a
          zobrazí EVM adresu, ktorá je rovnaká na Ethereum, BSC, Polygon, Arbitrum, Optimism,
          Avalanche aj Base. Kontrolný súčet neoveruje, preto frázu najprv overte tu; preklepnuté,
          ale existujúce slovo vám stále dá adresu, len pre inú peňaženku. Ak už máte surový
          súkromný kľúč, nástroj{" "}
          <ToolLink id="private-key-to-address" locale="sk">
            súkromný kľúč na adresu
          </ToolLink>{" "}
          krok s mnemotechnickou frázou preskočí.
        </P>
        <Pre label="JavaScript (viem)">{`
import { english, generateMnemonic, mnemonicToAccount } from "viem/accounts";

const phrase = generateMnemonic(english);           // 12 words, 128-bit entropy
const account = mnemonicToAccount(phrase, {
  path: "m/44'/60'/0'/0/0",
});
console.log(account.address);
`}</Pre>
      </Section>

      <Section title="Bezpečnostné pravidlá pre seed frázy">
        <List>
          <Item>
            Seed fráza je samotná peňaženka. Ktokoľvek ju uvidí, môže presunúť všetky aktíva na
            všetkých adresách, ktoré sa z nej odvodia, na všetkých sieťach.
          </Item>
          <Item>
            Na webové stránky vrátane tejto píšte iba testovacie frázy. Frázu skutočnej
            peňaženky vygenerujte na hardvérovej peňaženke alebo offline počítači a zapíšte ju na
            papier alebo kov, nie do aplikácie na poznámky či cloudového dokumentu.
          </Item>
          <Item>
            Nikdy nezdieľajte frázu s pracovníkmi podpory, airdropovými stránkami ani
            vyskakovacími oknami prehliadača. Žiadna legitímna služba o ňu nežiada.
          </Item>
          <Item>
            Nevymýšľajte si frázu tak, že slová vyberiete sami. Ľudské voľby majú málo entropie a
            posledné slovo by takmer nikdy neprešlo kontrolným súčtom.
          </Item>
          <Item>
            Frázu, ktorá bola vložená do webovej stránky, chatu alebo snímky obrazovky, považujte
            za vyzradenú: presuňte prostriedky do novej peňaženky.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako skontrolovať, či je seed fráza platná?",
      answer:
        "Prepnite nástroj na Overiť, vložte frázu a stlačte Overiť mnemotechnickú frázu. Skontroluje, či má 12, 15, 18, 21 alebo 24 slov, či je každé slovo v anglickom zozname BIP39 a či sedí kontrolný súčet SHA-256. Robte to iba s testovacími frázami, nikdy s frázou, ktorá drží skutočné prostriedky.",
    },
    {
      question: "Čo je kontrolný súčet BIP39?",
      answer:
        "Je to prvých ENT/32 bitov hashu SHA-256 z entropie, pripojených predtým, ako sa bity rozdelia na slová: 4 bity pre frázu s 12 slovami a 8 bitov pre frázu s 24 slovami. Peňaženka ho pri importe znova vypočíta, takže väčšina preklepov a prehodených slov sa zachytí skôr, ako obnovíte nesprávnu peňaženku.",
    },
    {
      question: "Prečo sú vo fráze s 12 slovami platné iba niektoré posledné slová?",
      answer:
        "Posledné slovo obsahuje 7 bitov entropie a 4 bity kontrolného súčtu a kontrolný súčet závisí od celej entropie pred ním. Pri pevne daných prvých 11 slovách dá zodpovedajúci kontrolný súčet iba 128 z 2048 slov. Vo fráze s 24 slovami nesie posledné slovo 8 bitov kontrolného súčtu, takže sa hodí iba 8 slov.",
    },
    {
      question: "Aký je rozdiel medzi 12 a 24 slovami?",
      answer:
        "Fráza s 12 slovami kóduje 128 bitov entropie plus 4-bitový kontrolný súčet a fráza s 24 slovami kóduje 256 bitov plus 8-bitový kontrolný súčet. Obe sú dnes ďaleko za hranicou útoku hrubou silou; 24 slov dáva väčšiu rezervu za cenu väčšieho počtu slov na zálohovanie. BIP39 definuje aj 15, 18 a 21 slov a tento nástroj generuje všetkých päť veľkostí.",
    },
    {
      question: "Ako previesť mnemotechnickú frázu na adresu Ethereum?",
      answer:
        "Fráza sa pomocou PBKDF2-HMAC-SHA512 zmení na 512-bitový seed a potom sa pozdĺž cesty odvodí kľúč BIP32, zvyčajne m/44'/60'/0'/0/0 pre prvú adresu Ethereum. Táto stránka tento krok nerobí; robí ho multi-chain derivácia adries na tomto webe pomocou mnemonicToAccount z viem.",
    },
    {
      question: "Je bezpečné zadať moju seed frázu online?",
      answer:
        "Nie. Tento nástroj spracúva frázu vo vašom prehliadači a nikam ju neodosiela ani neukladá, ale akákoľvek webová stránka, rozšírenie prehliadača alebo malvér vo vašom počítači by mohli to, čo píšete, aj tak prečítať. Online nástroje používajte iba s testovacími frázami a skutočné seed frázy uchovávajte na hardvérovej peňaženke alebo offline.",
    },
  ],
};
