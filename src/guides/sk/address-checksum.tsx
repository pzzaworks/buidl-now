import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every address, hash and message below is asserted in
// src/tools/__tests__/address-checksum-guide.test.tsx against the tool itself and
// viem. The test vectors come from EIP-55, https://eips.ethereum.org/EIPS/eip-55
const vectors = [
  ["Všetky veľké", "0x52908400098527886E0F7030069857D2E4169EE7"],
  ["Všetky veľké", "0x8617E340B3D01FA5F11F306F4090FD50E238070D"],
  ["Všetky malé", "0xde709f2102306220921060314715629080e2fb77"],
  ["Všetky malé", "0x27b1fdb04752bbc536007a920d24acb045561c26"],
  ["Zmiešané", "0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed"],
  ["Zmiešané", "0xfB6916095ca1df60bB79Ce92cE3Ea74c37c5d359"],
  ["Zmiešané", "0xdbF03B407c01E7cD3CBea99509d93f8DDDC8C6FB"],
  ["Zmiešané", "0xD1220A0cf47c7B9Be7A2E6BA89F429762e7b9aDb"],
].map(([kind, address]) => [kind, <C key="a">{address}</C>]);

export const guide: ToolGuide = {
  heading: "Prevodník adries na kontrolný súčet EIP-55",
  features: [
    "Prevedie akúkoľvek platnú Ethereum adresu na jej tvar s kontrolným súčtom EIP-55 so zmiešanými veľkými a malými písmenami",
    "Povie vám, či vložená adresa už mala správny kontrolný súčet",
    "Označí adresu so zmiešanými písmenami, ktorej kontrolný súčet je nesprávny, čo naznačuje preklep",
    "Prijíma vstup malými, veľkými aj zmiešanými písmenami a oreže medzery okolo neho",
    "Odmietne vstup, ktorý nie je 0x a 40 hex znakov",
    "Tlačidlo na kopírovanie pri výsledku s kontrolným súčtom",
    "Beží v prehliadači pomocou getAddress z viem, bez sieťovej požiadavky",
  ],
  body: (
    <>
      <Section title="Pridajte Ethereum adrese kontrolný súčet">
        <P>
          Vložte adresu do poľa <strong>Ethereum adresa</strong> a stlačte{" "}
          <strong>Konvertovať na kontrolný súčet</strong>. Nástroj odpovie jednou zo štyroch
          správ:
        </P>
        <List>
          <Item>
            <strong>Už je v správnom formáte kontrolného súčtu (EIP-55)</strong>: to, čo ste
            vložili, je presne tvar s kontrolným súčtom, znak po znaku.
          </Item>
          <Item>
            <strong>Konvertované na formát kontrolného súčtu (EIP-55)</strong>: vložili ste
            adresu celú malými alebo celú veľkými písmenami, ktorá kontrolný súčet nenesie. Tvar
            s kontrolným súčtom sa zobrazí v poli{" "}
            <strong>Adresa s kontrolným súčtom (EIP-55)</strong> s tlačidlom na kopírovanie.
          </Item>
          <Item>
            <strong>
              Neplatný kontrolný súčet: veľké a malé písmená nezodpovedajú EIP-55
            </strong>
            : vložili ste adresu so zmiešanými písmenami, ale ich veľkosť nezodpovedá tvaru
            EIP-55. Nástroj aj tak zobrazí tvar EIP-55 zadaných znakov s upozornením, aby ste si
            adresu pred použitím overili.
          </Item>
          <Item>
            <strong>Neplatná Ethereum adresa</strong>: vstup nie je <C>0x</C>, za ktorým
            nasleduje presne 40 hex znakov.
          </Item>
        </List>
        <P>
          Medzery a zalomenia riadkov okolo adresy sa orežú. Okrem toho musí byť vstup malé{" "}
          <C>0x</C>, za ktorým nasleduje 40 hex znakov: chýbajúca predpona, veľké <C>0X</C>,
          skrátená adresa alebo ENS meno ako <C>vitalik.eth</C> dajú{" "}
          <strong>Neplatná Ethereum adresa</strong>. Úprava poľa vymaže predchádzajúci výsledok a{" "}
          <strong>Obnoviť</strong> vyprázdni všetko.
        </P>
      </Section>

      <Section title="Ako čítať výsledok: bez kontrolného súčtu verzus nesprávny kontrolný súčet">
        <P>
          Všetky tri vstupy nižšie sú tých istých 20 bajtov a každý zobrazí ako tvar EIP-55{" "}
          <C>0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed</C>. Rozlíši ich až správa:
        </P>
        <Table
          head={["Vstup", "Správa"]}
          rows={[
            [<C key="i">0x5aaeb6053f3e94c9b9a09f33669435e7ef1beaed</C>, "Konvertované na formát kontrolného súčtu (EIP-55)"],
            [<C key="i">0x5AAEB6053F3E94C9B9A09F33669435E7EF1BEAED</C>, "Konvertované na formát kontrolného súčtu (EIP-55)"],
            [<C key="i">0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAeD</C>, "Neplatný kontrolný súčet: veľké a malé písmená nezodpovedajú EIP-55"],
          ]}
        />
        <P>
          Prvé dve nenesú vôbec žiadny kontrolný súčet, takže ich prevod je bežný prípad. Podľa
          EIP-55 sú platné, len nechránené. Tretia má zmiešané písmená a posledné písmeno
          prehodené, čo je presne to, čo má kontrolný súčet zachytiť: adresa môže mať preklep
          alebo bola upravená ručne. Neposielajte na ňu prostriedky, kým ju neoveríte z pôvodného
          zdroja, a tvar EIP-55 zobrazený pod upozornením nekopírujte ako opravu, pretože iba
          znovu nastaví veľkosť zadaných znakov.
        </P>
      </Section>

      <Section title="Ako funguje EIP-55">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-55">EIP-55</Ext> skrýva kontrolný súčet
          vo veľkosti písmen hex adresy, takže adresa si zachová dĺžku aj kompatibilitu so
          softvérom, ktorý veľkosť písmen ignoruje:
        </P>
        <List ordered>
          <Item>Napíšte 40 hex znakov malými písmenami, bez <C>0x</C>.</Item>
          <Item>Tento text (znaky ASCII, nie 20 bajtov) zahašujte pomocou Keccak-256.</Item>
          <Item>
            Pre každú pozíciu platí: ak je znak adresy písmeno <C>a</C> až <C>f</C> a nibble
            hashu na rovnakej pozícii je 8 alebo viac, napíšte písmeno veľké. Číslice sa nikdy
            nemenia.
          </Item>
        </List>
        <P>
          Pre testovací vektor z EIP <C>0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed</C>:
        </P>
        <Pre label="Prvých 10 znakov">{`
lowercase   5 a a e b 6 0 5 3 f ...
hash nibble d 3 8 5 6 5 0 c e 8 ...   keccak256 = 0xd385650ce8fd...
result      5 a A e b 6 0 5 3 F ...
`}</Pre>
        <P>
          Adresa má v priemere 15 písmen, teda 15 kontrolných bitov. EIP uvádza
          pravdepodobnosť, že preklepnutá adresa aj tak prejde, na 0,0247 %. Keďže kontrolu
          nesú iba písmená, adresa, ktorej hash náhodou dá samé malé alebo samé veľké písmená,
          má stále správny kontrolný súčet; vlastné vektory EIP takéto prípady obsahujú a nástroj
          ich všetky hlási ako adresy, ktoré už kontrolný súčet majú:
        </P>
        <Table head={["Druh", "Testovací vektor EIP-55"]} rows={vectors} />
      </Section>

      <Section title="Časté chyby">
        <List>
          <Item>
            <strong>Považovanie malých písmen za chybu.</strong> Adresa celá malými písmenami je
            platná; len nemá kontrolný súčet, ktorý by ju chránil. Prevod jej túto ochranu pridá
            pre každého, kto ju skopíruje ďalej.
          </Item>
          <Item>
            <strong>Predpoklad, že veľkosť písmen je súčasťou adresy.</strong> Kontrolný súčet na
            chaine nič nemení. <C>0x5aaeb6...</C> a <C>0x5aAeb6...</C> sú ten istý účet.
          </Item>
          <Item>
            <strong>Vloženie natvrdo zapísanej adresy do Solidity.</strong> Kompilátor odmietne
            literál adresy, ktorý nie je v tvare s kontrolným súčtom, takže ho najprv preveďte
            tu.
          </Item>
          <Item>
            <strong>Použitie nesprávnej funkcie knižnice na validáciu.</strong> Vo viem je{" "}
            <C>isAddress</C> v predvolenom stave prísna a pre pokazený kontrolný súčet so
            zmiešanými písmenami vráti false, kým <C>getAddress</C> potichu vráti opravený tvar.
            Tento nástroj porovná váš vstup s <C>getAddress</C> a namiesto toho nesúlad označí.{" "}
            <C>getAddress</C> v ethers v6 pri vstupe so zmiešanými písmenami a nesprávnym
            kontrolným súčtom vyhodí výnimku.
          </Item>
          <Item>
            <strong>Kontrolné súčty závislé od chainu.</strong> Niekoľko sietí používa{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-1191">EIP-1191</Ext>, ktorý do hashu
            primiešava chain id. Tento nástroj počíta iba čistý EIP-55.
          </Item>
        </List>
        <Pre label="TypeScript (viem)">{`
import { getAddress, isAddress } from "viem";

isAddress("0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAeD"); // false: bad checksum
getAddress("0x5aaeb6053f3e94c9b9a09f33669435e7ef1beaed");
// "0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed"
`}</Pre>
      </Section>

      <Section title="Súkromie a súvisiace nástroje">
        <P>
          Prevod prebieha vo vašom prehliadači pomocou <C>getAddress</C> z viem. Nástroj
          neodosiela žiadnu sieťovú požiadavku a neukladá to, čo vložíte, takže nikdy nekontroluje,
          či adresa existuje alebo či sú na nej prostriedky.
        </P>
        <P>
          Ak si chcete hash Keccak-256 vypočítať sami, použite nástroj{" "}
          <ToolLink id="keccak-hash" locale="sk">Keccak-256 hash</ToolLink>. Adresu, ktorá patrí
          ku kľúču, získate pomocou{" "}
          <ToolLink id="private-key-to-address" locale="sk">privátneho kľúča na adresu</ToolLink>
          ; ENS meno na adresu prevediete pomocou{" "}
          <ToolLink id="ens-resolver" locale="sk">ENS resolvera</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Čo je adresa s kontrolným súčtom EIP-55?",
      answer:
        "Je to Ethereum adresa zapísaná zmiešanými veľkými a malými písmenami, kde veľkosť každého písmena kóduje kontrolný súčet. Písmeno je veľké, keď zodpovedajúci nibble hashu Keccak-256 adresy zapísanej malými písmenami je 8 alebo viac. Peňaženky ho používajú na zachytenie preklepov pred prevodom.",
    },
    {
      question: "Ako overiť, či má Ethereum adresa platný kontrolný súčet?",
      answer:
        "Vložte ju do nástroja a stlačte Konvertovať na kontrolný súčet. Už je v správnom formáte kontrolného súčtu znamená, že veľkosť písmen je správna. Neplatný kontrolný súčet znamená, že adresa so zmiešanými písmenami má nesprávnu veľkosť písmen, preto ju overte z jej zdroja. Konvertované na formát kontrolného súčtu znamená, že vstup bol celý malými alebo celý veľkými písmenami a nemal žiadny kontrolný súčet na overenie.",
    },
    {
      question: "Je Ethereum adresa malými písmenami platná?",
      answer:
        "Áno. Tvar malými písmenami aj tvar s kontrolným súčtom ukazujú na ten istý účet. Tvar malými písmenami jednoducho nenesie kontrolný súčet, takže preklep v ňom nemožno odhaliť. Nástroj ho prevedie na tvar s kontrolným súčtom.",
    },
    {
      question: "Prečo sa moja adresa zobrazuje ako neplatná?",
      answer:
        "Nástroj potrebuje malú predponu 0x, za ktorou nasleduje presne 40 hex znakov. Medzery okolo adresy sa orežú, ale chýbajúca alebo veľká predpona 0X, skrátená adresa alebo ENS meno sa odmietnu.",
    },
  ],
};
