import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in src/tools/__tests__/cidr-calculator-guide.test.tsx.

const prefixRows = [
  ["/8", "255.0.0.0", "16,777,216", "16,777,214"],
  ["/16", "255.255.0.0", "65,536", "65,534"],
  ["/20", "255.255.240.0", "4,096", "4,094"],
  ["/22", "255.255.252.0", "1,024", "1,022"],
  ["/24", "255.255.255.0", "256", "254"],
  ["/26", "255.255.255.192", "64", "62"],
  ["/28", "255.255.255.240", "16", "14"],
  ["/29", "255.255.255.248", "8", "6"],
  ["/30", "255.255.255.252", "4", "2"],
  ["/31", "255.255.255.254", "2", "2 (spojenie point-to-point)"],
  ["/32", "255.255.255.255", "1", "1"],
].map(([prefix, mask, total, usable]) => [<C key="p">{prefix}</C>, <C key="m">{mask}</C>, total, usable]);

export const guide: ToolGuide = {
  heading: "Kalkulačka CIDR: rozsahy, bloky a delenie podsietí",
  features: [
    "Prevod CIDR bloku na prvú a poslednú adresu, masku podsiete a veľkosť",
    "Prevod počiatočnej a koncovej IPv4 adresy na najkratší zoznam CIDR blokov",
    "Rozdelenie CIDR bloku na rovnaké podsiete s dlhším prefixom, stránkované po 256",
    "Počet použiteľných hostiteľov pre každú podsieť vrátane ošetrenia /31 a /32",
    "Rýchla referencia bežných veľkostí prefixov",
  ],
  body: (
    <>
      <Section title="Tri prevody CIDR na jednom mieste">
        <P>Kalkulačka má tri nezávislé panely. Každý má vlastné tlačidlo:</P>
        <List>
          <Item>
            <strong>CIDR na rozsah IP</strong>: zadajte blok, napríklad <C>10.0.0.0/8</C>, a
            stlačte <strong>Konvertovať na rozsah</strong>, čím získate{" "}
            <strong>Počiatočná IP</strong>, <strong>Koncová IP</strong>,{" "}
            <strong>Maska podsiete</strong> a <strong>Celkový počet adries</strong>.
          </Item>
          <Item>
            <strong>Rozsah IP na CIDR</strong>: zadajte počiatočnú a koncovú adresu a stlačte{" "}
            <strong>Konvertovať na CIDR</strong>, čím získate zoznam blokov, ktorý pokrýva presne
            tento rozsah.
          </Item>
          <Item>
            <strong>Rozdeliť CIDR na menšie podsiete</strong>: zadajte blok a{" "}
            <strong>Nový prefix</strong> a stlačte <strong>Rozdeliť podsieť</strong>, čím
            vypíšete každú podsieť danej veľkosti vnútri bloku.
          </Item>
        </List>
        <P>
          Chyby z ktoréhokoľvek panela sa zobrazia v jednom pruhu v hornej časti nástroja a{" "}
          <strong>Obnoviť všetko</strong> vymaže všetky tri panely naraz. Všetko sa počíta vo
          vašom prehliadači pomocou 32-bitovej celočíselnej aritmetiky; žiadna adresa neopustí
          stránku.
        </P>
      </Section>

      <Section title="CIDR notácia v skratke">
        <P>
          CIDR blok je IPv4 adresa, za ktorou nasleduje dĺžka prefixu: <C>192.168.1.0/24</C>{" "}
          znamená, že prvých 24 bitov je pevných a posledných 8 môže mať akúkoľvek hodnotu, čo dáva
          2^8 = 256 adries. Formát definuje{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4632">RFC 4632</Ext>. Každé skrátenie
          prefixu o jeden bit blok zdvojnásobí a blok vždy začína na násobku svojej vlastnej
          veľkosti.
        </P>
        <Table
          caption="Bežné veľkosti prefixov IPv4"
          head={["Prefix", "Maska podsiete", "Adresy", "Použiteľní hostitelia"]}
          rows={prefixRows}
        />
        <P>
          Nástroj zobrazuje kratšiu verziu tejto tabuľky v časti <strong>Rýchla referencia</strong>.
          Použiteľní hostitelia sú celkový počet mínus adresa siete a broadcastová adresa, s
          výnimkou <C>/31</C>, kde{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3021">RFC 3021</Ext> umožňuje na spojeniach
          point-to-point použiť obe adresy, a <C>/32</C>, ktorý je jediný hostiteľ.
        </P>
      </Section>

      <Section title="CIDR na rozsah IP">
        <P>
          Adresná časť nemusí byť začiatkom bloku. Nástroj najprv zamaskuje bity hostiteľa, takže
          adresa hostiteľa ukáže blok, do ktorého patrí:
        </P>
        <Pre label="Konvertovať na rozsah">{`
192.168.1.77/26

Start IP         192.168.1.64
End IP           192.168.1.127
Subnet Mask      255.255.255.192
Total Addresses  64
`}</Pre>
        <P>
          Bez lomky a prefixu sa vstup odmietne so správou{" "}
          <C>Neplatná CIDR notácia. Použite formát: x.x.x.x/prefix</C>. Adresa potrebuje štyri
          oktety od 0 do 255 zapísané obyčajnými desiatkovými číslicami, takže aj{" "}
          <C>192.168.1.1abc/24</C> sa odmietne, a prefix musí byť medzi 0 a 32.
        </P>
      </Section>

      <Section title="Rozsah IP na CIDR bloky">
        <P>
          Pravidlá firewallu, cloudové bezpečnostné skupiny a zoznamy povolených adries často
          prijímajú iba CIDR bloky. Keď rozsah nesedí na hranicu mocniny dvoch, na jeho pokrytie
          treba viacero blokov. Nástroj postupuje od počiatočnej adresy a zakaždým vyberie
          najväčší zarovnaný blok, ktorý sa ešte zmestí pred koncovú adresu:
        </P>
        <Pre label="Konvertovať na CIDR: 10.0.0.5 až 10.0.0.20">{`
CIDR Blocks (5)
10.0.0.5/32 (1 address)
10.0.0.6/31 (2 addresses)
10.0.0.8/29 (8 addresses)
10.0.0.16/30 (4 addresses)
10.0.0.20/32 (1 address)
`}</Pre>
        <P>
          Päť blokov dáva spolu 16 adries od <C>.5</C> po <C>.20</C>, bez medzier a bez prekrytia.
          Zarovnaný rozsah sa zlúči do jediného bloku: <C>192.168.0.0</C> až{" "}
          <C>192.168.3.255</C> dá <C>192.168.0.0/22 (1 024 adries)</C>. Rozsahy môžu prekročiť
          akúkoľvek hranicu vrátane stredu adresného priestoru: <C>127.255.255.254</C> až{" "}
          <C>128.0.0.1</C> dá <C>127.255.255.254/31</C> a <C>128.0.0.0/31</C> a celý priestor od{" "}
          <C>0.0.0.0</C> po <C>255.255.255.255</C> je <C>0.0.0.0/0</C>. Počiatočná adresa vyššia
          než koncová vráti <C>Neplatný rozsah IP</C> a ak necháte niektoré z polí prázdne,
          dostanete <C>Zadajte počiatočnú aj koncovú IP adresu</C>.
        </P>
      </Section>

      <Section title="Rozdelenie bloku na podsiete">
        <P>
          Delením sa vytvára adresný plán: VPC na podsiete pre jednotlivé zóny, blok lokality na
          VLAN. Prechod z prefixu <C>/p</C> na <C>/n</C> vytvorí 2^(n - p) podsietí, každú s 2^(32
          - n) adresami. Každý riadok ukazuje podsieť, jej prvú a poslednú adresu a počet
          použiteľných hostiteľov:
        </P>
        <Pre label="Rozdeliť podsieť: 10.0.0.0/16 na /18">{`
Výsledné podsiete (4)
10.0.0.0/18    10.0.0.0 - 10.0.63.255 (16 382 použiteľných)
10.0.64.0/18   10.0.64.0 - 10.0.127.255 (16 382 použiteľných)
10.0.128.0/18  10.0.128.0 - 10.0.191.255 (16 382 použiteľných)
10.0.192.0/18  10.0.192.0 - 10.0.255.255 (16 382 použiteľných)
`}</Pre>
        <List>
          <Item>
            Nový prefix musí byť dlhší ako súčasný. Rozdelenie <C>/24</C> na <C>/24</C> vráti{" "}
            <C>Neplatný CIDR alebo prefix. Nový prefix musí byť väčší ako aktuálny prefix.</C>
          </Item>
          <Item>
            Prázdne pole <strong>Nový prefix</strong> vráti <C>Zadajte platnú dĺžku prefixu</C>.
          </Item>
          <Item>
            Adresa hostiteľa sa najprv zredukuje na svoju sieť: <C>10.0.0.77/24</C> rozdelené na{" "}
            <C>/25</C> dá <C>10.0.0.0/25</C> a <C>10.0.0.128/25</C>, každú so 126 použiteľnými
            adresami.
          </Item>
          <Item>
            Pri delení na <C>/31</C> sa podľa RFC 3021 počítajú 2 použiteľné adresy na podsieť.
          </Item>
          <Item>
            Veľké delenia sa zobrazujú po 256 podsieťach na stranu. Rozdelenie <C>10.0.0.0/8</C>{" "}
            na <C>/30</C> dá <C>Výsledné podsiete (4 194 304)</C> a začína textom{" "}
            <C>Zobrazené 1 až 256 z 4 194 304</C>; zoznamom sa posúvate pomocou{" "}
            <strong>Predchádzajúca</strong>, <strong>Ďalšia</strong> alebo poľa{" "}
            <strong>Strana</strong> (tu 1 až 16 384). Strana 16 384 končí na{" "}
            <C>10.255.255.252/30</C>.
          </Item>
        </List>
        <P>
          Poskytovatelia cloudu si v každej podsieti okrem adresy siete a broadcastovej adresy
          rezervujú ďalšie adresy. AWS napríklad{" "}
          <Ext href="https://docs.aws.amazon.com/vpc/latest/userguide/subnet-sizing.html">
            rezervuje päť adries na podsieť
          </Ext>
          , takže <C>/24</C> tam má 251 použiteľných adries, nie 254.
        </P>
      </Section>

      <Section title="Súvisiace nástroje">
        <P>
          Pre jednu adresu s jej wildcard maskou, triedou adresy, typom adresy a binárnym
          zobrazením použite{" "}
          <ToolLink id="ip-calculator" locale="sk">
            kalkulačku IP adries
          </ToolLink>
          . Ak chcete skontrolovať masku alebo oktet v binárnej či hexadecimálnej sústave, použite{" "}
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
      question: "Koľko IP adries je v CIDR bloku?",
      answer:
        "2 na (32 mínus dĺžka prefixu). /24 má 256 adries, /16 má 65 536 a /8 má 16 777 216. Použiteľných hostiteľov je o dvoch menej, s výnimkou /31 a /32.",
    },
    {
      question: "Ako previesť rozsah IP na CIDR?",
      answer:
        "Zadajte počiatočnú a koncovú adresu v paneli Rozsah IP na CIDR a stlačte Konvertovať na CIDR. Nástroj vráti najkratší zoznam zarovnaných blokov, ktorý rozsah presne pokrýva. Pre 10.0.0.5 až 10.0.0.20 je to 10.0.0.5/32, 10.0.0.6/31, 10.0.0.8/29, 10.0.0.16/30 a 10.0.0.20/32.",
    },
    {
      question: "Ako rozdeliť /24 na menšie podsiete?",
      answer:
        "Vyberte dlhší prefix: /25 dá 2 podsiete po 128 adries, /26 dá 4 po 64 a /27 dá 8 po 32. V nástroji zadajte 192.168.1.0/24 s hodnotou Nový prefix 26 a dostanete 192.168.1.0/26, .64/26, .128/26 a .192/26, každú so 62 použiteľnými hostiteľmi.",
    },
    {
      question: "Aká je prvá a posledná IP adresa 10.0.0.0/8?",
      answer:
        "Prvá adresa je 10.0.0.0 a posledná 10.255.255.255, s maskou podsiete 255.0.0.0 a celkovo 16 777 216 adresami.",
    },
  ],
};
