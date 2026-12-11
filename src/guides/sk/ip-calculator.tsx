import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in src/tools/__tests__/ip-calculator-guide.test.tsx.

const prefixRows = [
  ["192.168.1.100/24", "255.255.255.0", "192.168.1.0", "192.168.1.255", "192.168.1.1 - 192.168.1.254", "256 / 254"],
  ["172.20.3.4/20", "255.255.240.0", "172.20.0.0", "172.20.15.255", "172.20.0.1 - 172.20.15.254", "4,096 / 4,094"],
  ["10.0.0.1/30", "255.255.255.252", "10.0.0.0", "10.0.0.3", "10.0.0.1 - 10.0.0.2", "4 / 2"],
  ["10.0.0.0/31", "255.255.255.254", "10.0.0.0", "10.0.0.1", "10.0.0.0 - 10.0.0.1", "2 / 2"],
  ["10.0.0.5/32", "255.255.255.255", "10.0.0.5", "10.0.0.5", "10.0.0.5 - 10.0.0.5", "1 / 1"],
].map(([input, mask, network, broadcast, hosts, counts]) => [
  <C key="i">{input}</C>,
  <C key="m">{mask}</C>,
  <C key="n">{network}</C>,
  <C key="b">{broadcast}</C>,
  hosts,
  counts,
]);

export const guide: ToolGuide = {
  heading: "Kalkulačka IP adries a podsietí",
  features: [
    "Maska podsiete, wildcard maska, adresa siete a broadcast adresa z IPv4 adresy a prefixu",
    "Prvý a posledný použiteľný hostiteľ, celkový počet adries a počet použiteľných hostiteľov",
    "Spracovanie /31 a /32 podľa RFC 3021",
    "Trieda adresy podľa triedneho delenia (A až E)",
    "Typ adresy podľa registra IANA pre adresy so špeciálnym určením: súkromná, CGNAT, dokumentácia, loopback, link-local, multicast, rezervovaná, broadcast alebo verejná",
    "Binárne zobrazenie adresy a masky podsiete",
  ],
  body: (
    <>
      <Section title="Výpočet podsiete z IP adresy">
        <P>
          Zadajte IPv4 adresu do poľa <strong>IP adresa</strong> a stlačte{" "}
          <strong>Vypočítať</strong>. Dĺžku prefixu môžete napísať priamo do adresy (
          <C>192.168.1.100/24</C>) alebo do poľa <strong>CIDR prefix (voliteľné)</strong>. Keď sú
          vyplnené obe, platí prefix napísaný za lomkou, a keď nie je vyplnené ani jedno, nástroj
          použije <C>/24</C>. Samotné <C>8.8.8.8</C> sa teda vypočíta ako <C>8.8.8.8/24</C>.
        </P>
        <P>Výsledok je rozdelený do štyroch polí:</P>
        <List>
          <Item>
            <strong>Informácie o sieti</strong>: adresa s prefixom, maska podsiete, wildcard
            maska, adresa siete, broadcast adresa a trieda IP podľa triedneho delenia.
          </Item>
          <Item>
            <strong>Rozsah hostiteľov</strong>: prvý a posledný hostiteľ, celkový počet adries v
            bloku a koľko z nich môžu použiť hostitelia.
          </Item>
          <Item>
            <strong>Typ adresy</strong>: či je zadaná adresa verejná, alebo patrí do bloku so
            špeciálnym určením, napríklad do súkromného, CGNAT, dokumentačného alebo loopback
            priestoru.
          </Item>
          <Item>
            <strong>Binárna reprezentácia</strong>: adresa a maska zapísané ako 32 bitov v štyroch
            oktetoch oddelených bodkami, aby ste videli, kde končí sieťová časť.
          </Item>
        </List>
        <P>
          Pre <C>192.168.1.100/24</C> binárne zobrazenie ukáže obe hodnoty vedľa seba. 24 jednotiek
          masky pokrýva prvé tri oktety, ktoré tvoria sieťovú časť; posledný oktet je časť
          hostiteľa:
        </P>
        <Pre label="Binárna reprezentácia">{`
IP Address   11000000.10101000.00000001.01100100
Subnet Mask  11111111.11111111.11111111.00000000
`}</Pre>
      </Section>

      <Section title="Ako sa čísla počítajú">
        <P>
          Dĺžka prefixu <C>/n</C> znamená, že prvých <C>n</C> z 32 bitov identifikuje sieť. Všetko
          ostatné z toho vyplýva, ako opisuje{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4632">RFC 4632</Ext> (CIDR):
        </P>
        <List>
          <Item>
            <strong>Maska podsiete</strong>: <C>n</C> jednotkových bitov, za ktorými nasledujú
            nuly. <C>/20</C> je <C>255.255.240.0</C>.
          </Item>
          <Item>
            <strong>Wildcard maska</strong>: maska so všetkými bitmi preklopenými, pre <C>/20</C>{" "}
            <C>0.0.15.255</C>. ACL v zariadeniach Cisco a príkazy network v OSPF používajú tento
            tvar namiesto masky.
          </Item>
          <Item>
            <strong>Adresa siete</strong>: adresa AND maska, takže všetky bity hostiteľa sú nulové.
          </Item>
          <Item>
            <strong>Broadcast adresa</strong>: adresa siete so všetkými bitmi hostiteľa
            nastavenými na jednotku.
          </Item>
          <Item>
            <strong>Celkový počet adries</strong>: <C>2^(32 - n)</C>.{" "}
            <strong>Použiteľní hostitelia</strong> je toto číslo mínus 2, pretože adresa siete a
            broadcast adresa sa hostiteľom nepriraďujú.
          </Item>
        </List>
        <Table
          caption="Príklady výpočtov podsiete"
          head={["Vstup", "Maska", "Sieť", "Broadcast", "Rozsah hostiteľov", "Celkovo / použiteľné"]}
          rows={prefixRows}
        />
        <P>
          Zadaná adresa nemusí byť adresou siete. <C>172.20.3.4/20</C> je hostiteľ v sieti{" "}
          <C>172.20.0.0/20</C> a nástroj vypíše tento blok.
        </P>
      </Section>

      <Section title="/31 a /32 sú špeciálne">
        <P>
          Odčítanie dvoch adries nedáva pri najmenších blokoch zmysel, preto s nimi nástroj
          zaobchádza tak ako smerovače. <C>/31</C> má dve adresy a obe sú použiteľné:{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3021">RFC 3021</Ext> to povoľuje na
          spojoch point-to-point, kde nie je potrebná broadcast adresa. <C>/32</C> je trasa k
          jedinému hostiteľovi, používaná pre loopback rozhrania a vo firewallových pravidlách. V
          oboch prípadoch je prvý hostiteľ adresa siete a posledný hostiteľ broadcast adresa.
        </P>
        <P>
          <C>/30</C> je klasický blok pre point-to-point: štyri adresy, z toho dve použiteľné. Ak
          namiesto neho použijete <C>/31</C>, ušetríte na každom spoji polovicu priestoru.
        </P>
      </Section>

      <Section title="Trieda adresy a typ adresy">
        <P>
          <strong>Trieda IP</strong> sa určuje z prvého oktetu podľa starého triedneho delenia: A
          pod 128, B od 128 do 191, C od 192 do 223, D (multicast) od 224 do 239 a E (rezervovaná)
          od 240 vyššie. CIDR triedy pri smerovaní nahradilo, takže trieda vám povie iba
          predvolenú masku, ktorú by predpokladal starý systém. Sieť <C>10.1.2.3/16</C> sa stále
          hlási ako trieda A.
        </P>
        <P>
          <strong>Typ adresy</strong> skúma zadanú adresu (nie zvyšok bloku) a porovnáva ju s{" "}
          <Ext href="https://www.iana.org/assignments/iana-ipv4-special-registry/iana-ipv4-special-registry.xhtml">
            registrom IANA pre IPv4 adresy so špeciálnym určením
          </Ext>{" "}
          a s rozsahom multicastu:
        </P>
        <Table
          caption="Typy adries, ktoré kalkulačka rozpoznáva"
          head={["Zobrazí sa ako", "Rozsah", "Definované v"]}
          rows={[
            ["Táto sieť", <C key="r">0.0.0.0/8</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc791">RFC 791</Ext>],
            [<>Súkromná (<C>10.0.0.0/8</C>)</>, <C key="r">10.0.0.0 - 10.255.255.255</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc1918">RFC 1918</Ext>],
            ["Zdieľaný adresný priestor (CGNAT)", <C key="r">100.64.0.0/10</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc6598">RFC 6598</Ext>],
            ["Loopback", <C key="r">127.0.0.0/8</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc1122">RFC 1122</Ext>],
            ["Link-local", <C key="r">169.254.0.0/16</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc3927">RFC 3927</Ext>],
            [<>Súkromná (<C>172.16.0.0/12</C>)</>, <C key="r">172.16.0.0 - 172.31.255.255</C>, "RFC 1918"],
            ["Priradenia protokolov IETF", <C key="r">192.0.0.0/24</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc6890">RFC 6890</Ext>],
            [<>Dokumentácia (<C>192.0.2.0/24</C>)</>, "TEST-NET-1", <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc5737">RFC 5737</Ext>],
            [<>Súkromná (<C>192.168.0.0/16</C>)</>, <C key="r">192.168.0.0 - 192.168.255.255</C>, "RFC 1918"],
            ["Testovanie výkonu", <C key="r">198.18.0.0/15</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc2544">RFC 2544</Ext>],
            [<>Dokumentácia (<C>198.51.100.0/24</C>)</>, "TEST-NET-2", "RFC 5737"],
            [<>Dokumentácia (<C>203.0.113.0/24</C>)</>, "TEST-NET-3", "RFC 5737"],
            ["Multicast", <C key="r">224.0.0.0 - 239.255.255.255</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc5771">RFC 5771</Ext>],
            ["Rezervovaná", <C key="r">240.0.0.0 - 255.255.255.254</C>, "RFC 1112"],
            ["Obmedzený broadcast", <C key="r">255.255.255.255</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc919">RFC 919</Ext>],
            ["Verejná", "všetko ostatné", ""],
          ]}
        />
        <P>
          Čokoľvek iné než Verejná nie je bežný internetový unicastový priestor. Napríklad{" "}
          <C>100.64.1.1</C> sa zobrazí ako <C>Zdieľaný adresný priestor (CGNAT)</C>, teda rozsah,
          ktorý operátori používajú za svojím NAT, <C>192.0.2.10</C> sa zobrazí ako{" "}
          <C>Dokumentácia (192.0.2.0/24)</C> a <C>0.0.0.0</C> ako <C>Táto sieť</C>. Niekoľko
          malých blokov, ktoré register uvádza ako globálne dosiahnuteľné, napríklad bloky AS112,
          sa hlási ako Verejná.
        </P>
      </Section>

      <Section title="Pravidlá vstupu a chyby">
        <List>
          <Item>
            Iba IPv4. Adresa IPv6 ako <C>2001:db8::1</C> vyvolá{" "}
            <C>Neplatný formát IP adresy. Použite formát: x.x.x.x</C>; s prefixom ako <C>/64</C>{" "}
            najprv dostanete <C>CIDR musí byť medzi 0 a 32</C>.
          </Item>
          <Item>
            Adresa potrebuje presne štyri oktety od 0 do 255 zapísané iba desiatkovými číslicami.{" "}
            <C>192.168.1/24</C>, <C>192.168.1.300</C> a <C>192.168.1.1abc</C> sa odmietnu s tou
            istou chybou formátu. Aj prefix musí tvoriť iba číslice: <C>10.1.2.3/24abc</C> vyvolá{" "}
            <C>CIDR musí byť medzi 0 a 32</C>.
          </Item>
          <Item>
            Úvodné nuly sa čítajú desiatkovo: <C>010.000.000.001/8</C> je <C>10.0.0.1</C>. Niektoré
            systémové funkcie ako <C>inet_aton</C> čítajú úvodnú nulu osmičkovo, preto sa v
            konfiguračných súboroch vyhnite dopĺňaniu nulami.
          </Item>
          <Item>
            Prázdne pole vyvolá <C>Zadajte IP adresu</C>. <strong>Obnoviť</strong> vymaže obe polia
            aj výsledok.
          </Item>
        </List>
        <P>
          Výpočet je obyčajná bitová aritmetika vo vašom prehliadači. Adresa sa nikam neposiela,
          takže môžete bezpečne vkladať aj interné rozsahy.
        </P>
      </Section>

      <Section title="Súvisiace nástroje">
        <P>
          Ak chcete vypísať bloky CIDR pre počiatočnú a koncovú adresu alebo rozdeliť blok na
          menšie podsiete, použite{" "}
          <ToolLink id="cidr-calculator" locale="sk">
            kalkulačku CIDR
          </ToolLink>
          . Na prevod jedného oktetu alebo masky medzi dvojkovou, desiatkovou a šestnástkovou
          sústavou použite{" "}
          <ToolLink id="number-base" locale="sk">
            prevodník číselných sústav
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako zistiť adresu siete pre IP adresu?",
      answer:
        "Aplikujte na adresu masku podsiete bitovou operáciou AND, ktorá nastaví všetky bity hostiteľa na nulu. Pre 172.20.3.4/20 je maska 255.255.240.0 a adresa siete 172.20.0.0. Ak zadáte adresu a prefix do kalkulačky, dostanete ju priamo.",
    },
    {
      question: "Koľko použiteľných hostiteľov má /24?",
      answer:
        "/24 má 256 adries. Adresa siete a broadcast adresa sú rezervované, takže zostáva 254 použiteľných hostiteľov, napríklad 192.168.1.1 až 192.168.1.254 v sieti 192.168.1.0/24.",
    },
    {
      question: "Prečo /31 zobrazuje 2 použiteľných hostiteľov?",
      answer:
        "RFC 3021 povoľuje siete /31 na spojoch point-to-point, kde nie je potrebná adresa siete ani broadcast adresa, takže sa dajú priradiť obe adresy. Kalkulačka sa týmto pravidlom pri /31 riadi a /32 považuje za jedného použiteľného hostiteľa.",
    },
    {
      question: "Čo je wildcard maska?",
      answer:
        "Je to maska podsiete so všetkými bitmi invertovanými: bity 0 označujú časť, ktorá sa musí zhodovať, a bity 1 časť, ktorá sa môže meniť. Pre /24 je maska 255.255.255.0 a wildcard maska 0.0.0.255. Používajú ju prístupové zoznamy Cisco a konfigurácia OSPF.",
    },
    {
      question: "Podporuje kalkulačka IPv6?",
      answer:
        "Nie. Pracuje s IPv4 adresami a prefixmi od /0 po /32. Adresa IPv6 sa odmietne s chybou neplatného formátu.",
    },
  ],
};
