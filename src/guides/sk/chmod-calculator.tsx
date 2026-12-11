import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted against the tool in
// src/tools/__tests__/chmod-calculator-guide.test.tsx.

const digitRows = [
  ["0", "---", "Žiadny prístup"],
  ["1", "--x", "Iba spustenie"],
  ["2", "-w-", "Iba zápis"],
  ["3", "-wx", "Zápis a spustenie"],
  ["4", "r--", "Iba čítanie"],
  ["5", "r-x", "Čítanie a spustenie"],
  ["6", "rw-", "Čítanie a zápis"],
  ["7", "rwx", "Čítanie, zápis a spustenie"],
].map(([digit, symbolic, meaning]) => [<C key="d">{digit}</C>, <C key="s">{symbolic}</C>, meaning]);

export const guide: ToolGuide = {
  heading: "Kalkulačka chmod: osmičkové a symbolické oprávnenia súborov",
  features: [
    "Nastavenie čítania, zápisu a spustenia pre vlastníka, skupinu a ostatných pomocou zaškrtávacích políčok",
    "Prevod 3- alebo 4-ciferného osmičkového režimu na zápis rwx a späť",
    "Bity setuid, setgid a sticky so znakmi s, S, t a T v symbolickom tvare",
    "Zrozumiteľné chyby pri vstupe, ktorý sa nedá prečítať",
    "Príkaz chmod pripravený na skopírovanie",
    "Predvoľby pre 755, 644, 777, 700, 600 a 444",
    "Tabuľka s rozpisom oprávnení pre každú rolu",
  ],
  body: (
    <>
      <Section title="Zistite hodnotu pre chmod">
        <P>
          Kalkulačka udržiava tri pohľady na rovnaké oprávnenia zosúladené. Zaškrtnite políčka{" "}
          <strong>Čítanie (r)</strong>, <strong>Zápis (w)</strong> a{" "}
          <strong>Spustenie (x)</strong> pre <strong>Vlastník (používateľ)</strong>,{" "}
          <strong>Skupina</strong> a <strong>Ostatní (všetci)</strong>, napíšte tri alebo štyri
          číslice do <strong>Číselné (osmičkové)</strong> alebo deväť znakov do{" "}
          <strong>Symbolické</strong>. Nech zmeníte ktorýkoľvek z nich, ďalšie dva sa prispôsobia.
        </P>
        <P>
          Pod vstupmi <strong>Príkaz chmod</strong> ukazuje príkaz na spustenie, napríklad{" "}
          <C>chmod 640 filename</C>; skopírujte ho a nahraďte <C>filename</C> svojou cestou.
          Tlačidlá <strong>Bežné predvoľby</strong> načítajú 755, 644, 777, 700, 600 a 444,{" "}
          <strong>Obnoviť na predvolené (755)</strong> sa vráti na <C>rwxr-xr-x</C> a tabuľka{" "}
          <strong>Rozpis oprávnení</strong> uvádza každú rolu s jej bitmi 4, 2 a 1, jej číslicou a
          trojicou rwx.
        </P>
      </Section>

      <Section title="Ako fungujú osmičkové oprávnenia">
        <P>
          Každá z troch rolí dostane jednu osmičkovú číslicu, ktorá vznikne sčítaním čítania (4),
          zápisu (2) a spustenia (1). Prvá číslica patrí vlastníkovi súboru, druhá jeho skupine a
          tretia všetkým ostatným. Zadanie <C>640</C> dá <C>rw-r-----</C>: vlastník môže čítať a
          zapisovať (4 + 2), skupina môže čítať (4) a ostatní nemajú nič (0). Zadanie{" "}
          <C>rwxr-x---</C> do poľa Symbolické dá <C>750</C>.
        </P>
        <Table caption="Osmičkové číslice oprávnení" head={["Číslica", "Symbolicky", "Význam"]} rows={digitRows} />
        <P>
          Formát definuje POSIX; úplnú syntax nájdete v{" "}
          <Ext href="https://pubs.opengroup.org/onlinepubs/9699919799/utilities/chmod.html">
            špecifikácii chmod
          </Ext>{" "}
          a v{" "}
          <Ext href="https://www.gnu.org/software/coreutils/manual/html_node/chmod-invocation.html">
            príručke GNU coreutils
          </Ext>
          .
        </P>
      </Section>

      <Section title="Bežné hodnoty oprávnení">
        <Table
          caption="Bežné hodnoty chmod a kde sa používajú"
          head={["Osmičkovo", "Symbolicky", "Typické použitie"]}
          rows={[
            [<C key="o">755</C>, <C key="s">rwxr-xr-x</C>, "Adresáre, skripty a binárky, ktoré môže spúšťať ktokoľvek"],
            [<C key="o">644</C>, <C key="s">rw-r--r--</C>, "Bežné súbory: webové stránky, konfigurácia, zdrojový kód"],
            [<C key="o">700</C>, <C key="s">rwx------</C>, "Súkromné adresáre, napríklad ~/.ssh"],
            [<C key="o">600</C>, <C key="s">rw-------</C>, "Tajomstvá: súkromné kľúče SSH, súbory .env, tokeny"],
            [<C key="o">444</C>, <C key="s">r--r--r--</C>, "Súbory, ktoré by nikto nemal meniť"],
            [<C key="o">777</C>, <C key="s">rwxrwxrwx</C>, "Ktokoľvek ho môže zmeniť alebo nahradiť; vyhnite sa mu"],
          ]}
        />
        <P>
          Siahnuť po 777 kvôli chybe „permission denied“ zvyčajne zakryje skutočný problém,
          ktorým je najčastejšie nesprávny vlastník alebo skupina. Skontrolujte ich pomocou{" "}
          <C>ls -l</C> a opravte pomocou <C>chown</C> skôr, než režim rozšírite. OpenSSH tiež
          odmietne použiť súkromný kľúč, ktorý môžu čítať iní používatelia, takže kľúče potrebujú
          600 (alebo 400).
        </P>
      </Section>

      <Section title="Súbory verzus adresáre">
        <P>Tie isté bity znamenajú pri adresári niečo iné:</P>
        <List>
          <Item>
            <strong>r</strong> vypíše názvy v adresári.
          </Item>
          <Item>
            <strong>w</strong> v ňom vytvára, premenúva a maže položky (spolu s x).
          </Item>
          <Item>
            <strong>x</strong> umožní vstúpiť do adresára a dostať sa k súborom v ňom. Bez x vám
            samotné čítanie dá názvy, ale nie súbory.
          </Item>
        </List>
        <P>
          Preto majú adresáre zvyčajne 755 alebo 700 a súbory 644 alebo 600. Rekurzívny{" "}
          <C>chmod -R 644</C> odoberie x každému adresáru a zamkne vás mimo nich. Použite veľké{" "}
          <C>X</C>, ktoré pridá spustenie iba adresárom a súborom, ktoré ho už majú:
        </P>
        <Pre label="Shell">{`
chmod 640 notes.txt            # same as: chmod u=rw,g=r,o= notes.txt
chmod -R u=rwX,go=rX site/     # directories 755, plain files 644
stat -c '%a %A' notes.txt      # Linux: 640 -rw-r-----
stat -f '%Lp %Sp' notes.txt    # macOS: 640 -rw-r-----
`}</Pre>
      </Section>

      <Section title="Setuid, setgid a sticky bit">
        <P>
          Štvrtá osmičková číslica pred ostatnými tromi obsahuje špeciálne bity: setuid (4),
          setgid (2) a sticky (1). Napíšte 4-ciferný režim do <strong>Číselné (osmičkové)</strong>{" "}
          alebo zaškrtnite políčka <strong>Setuid (4)</strong>, <strong>Setgid (2)</strong> a{" "}
          <strong>Sticky (1)</strong> v časti <strong>Špeciálne bity</strong>. Keď nie je
          nastavený žiadny špeciálny bit, režim sa zobrazí s tromi číslicami, takže <C>0755</C>{" "}
          dá <C>chmod 755 filename</C>.
        </P>
        <Table
          caption="Špeciálne bity oprávnení"
          head={["Osmičkovo", "Symbolicky", "Význam"]}
          rows={[
            [<C key="o">4755</C>, <C key="s">rwsr-xr-x</C>, "Setuid: program beží ako vlastník súboru (passwd, sudo)"],
            [<C key="o">2755</C>, <C key="s">rwxr-sr-x</C>, "Setgid: beží ako skupina súboru; v adresári nové súbory zdedia jeho skupinu"],
            [<C key="o">1777</C>, <C key="s">rwxrwxrwt</C>, "Sticky v zdieľanom adresári, napríklad /tmp: súbor môže zmazať iba jeho vlastník"],
            [<C key="o">4644</C>, <C key="s">rwSr--r--</C>, "Setuid bez spustenia, zobrazený ako veľké S (zvyčajne chyba)"],
          ]}
        />
        <P>
          V symbolickom tvare špeciálne bity nahrádzajú písmeno spustenia jednej roly: <C>s</C> na
          pozícii vlastníka pre setuid, <C>s</C> na pozícii skupiny pre setgid a <C>t</C> na
          poslednej pozícii pre sticky. Malé písmeno znamená, že je nastavené aj spustenie, veľké{" "}
          <C>S</C> alebo <C>T</C> znamená, že nie je, takže <C>rwxrwxrwT</C> je <C>1776</C>. GNU
          chmod pri 3-cifernom režime ponechá bity setuid a setgid adresára; vymažete ich
          explicitnou úvodnou nulou, napríklad <C>chmod 00755 dir</C>.
        </P>
      </Section>

      <Section title="Čo kalkulačka nepokrýva">
        <List>
          <Item>
            <strong>Relatívne symbolické režimy.</strong> <C>u+x</C>, <C>g-w</C> alebo{" "}
            <C>a=r</C> sú syntax chmod, ale pole Symbolické prijíma iba deväťznakový tvar{" "}
            <C>rwxr-xr-x</C>, malými písmenami okrem <C>S</C> a <C>T</C>.
          </Item>
          <Item>
            <strong>Znak typu súboru.</strong> <C>ls -l</C> vypíše desať znakov, napríklad{" "}
            <C>-rw-r--r--</C> alebo <C>drwxr-xr-x</C>. Vložte iba posledných deväť.
          </Item>
        </List>
        <P>
          Každá symbolická pozícia prijíma iba svoje vlastné písmeno alebo <C>-</C>, takže{" "}
          <C>wr-r--r--</C> sa odmietne, namiesto toho, aby sa prečítal ako niečo iné. Vstup, ktorý
          nesedí (číslica väčšia ako 7, menej ako tri číslice, písmená na nesprávnom mieste, veľké{" "}
          <C>RWX</C>), zobrazí pod poľom chybu, napríklad{" "}
          <C>Neplatný režim: zadajte 3 alebo 4 osmičkové číslice (0-7), napríklad 755 alebo 4755.</C>
          , a ostatné pohľady si ponechajú poslednú platnú hodnotu, kým sa vstup neopraví.
        </P>
        <P>
          Nové súbory dostanú režim podľa <C>umask</C> procesu: pri bežnej umask <C>022</C>{" "}
          začínajú súbory na 644 (666 s odmaskovaným 022) a adresáre na 755.
        </P>
      </Section>

      <Section title="Súkromie a súvisiace nástroje">
        <P>
          Všetko sa počíta vo vašom prehliadači; nič, čo napíšete, sa nikam neposiela. Na iné
          osmičkové, binárne alebo hexadecimálne prevody použite{" "}
          <ToolLink id="number-base" locale="sk">
            prevodník číselných sústav
          </ToolLink>
          . Keď nastavujete server,{" "}
          <ToolLink id="crontab-guru" locale="sk">
            Crontab Guru
          </ToolLink>{" "}
          vysvetlí plány cronu a{" "}
          <ToolLink id="cidr-calculator" locale="sk">
            kalkulačka CIDR
          </ToolLink>{" "}
          vypočíta rozsahy pre firewall.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Čo znamená chmod 755?",
      answer:
        "755 je rwxr-xr-x: vlastník môže čítať, zapisovať a spúšťať (7 = 4 + 2 + 1), zatiaľ čo skupina a všetci ostatní môžu čítať a spúšťať (5 = 4 + 1), ale nie zapisovať. Je to bežný režim pre adresáre a pre skripty či programy, ktoré môžu spúšťať aj iní.",
    },
    {
      question: "Aký je rozdiel medzi chmod 644 a 755?",
      answer:
        "Oba dovoľujú zapisovať iba vlastníkovi. 644 (rw-r--r--) nedáva nikomu oprávnenie na spustenie, čo sa hodí pre bežné súbory. 755 (rwxr-xr-x) pridáva spustenie pre všetkých, ktoré adresár potrebuje, aby sa doň dalo vstúpiť, a skript, aby sa dal spustiť.",
    },
    {
      question: "Ako prevediem oprávnenia rwx na čísla?",
      answer:
        "Rozdeľte deväť znakov na tri skupiny po troch a v každej skupine pripočítajte 4 za r, 2 za w a 1 za x. Z rw-r----- sa stane 6, 4 a 0, teda 640. Napíšte reťazec do poľa Symbolické a kalkulačka ukáže číslo aj príkaz chmod.",
    },
    {
      question: "Podporuje kalkulačka setuid, setgid a sticky bit?",
      answer:
        "Áno. Napíšte 4-ciferný režim, napríklad 4755, 2755 alebo 1777, zaškrtnite políčko Setuid (4), Setgid (2) alebo Sticky (1), alebo napíšte s, S, t či T na pozície spustenia v poli Symbolické. 4755 sa zobrazí ako rwsr-xr-x a 1777 ako rwxrwxrwt.",
    },
    {
      question: "Prečo je chmod 777 zlý nápad?",
      answer:
        "777 dovolí každému používateľovi v systéme zmeniť alebo nahradiť súbor a pri adresári zmazať v ňom akýkoľvek súbor. Zriedka odstráni skutočnú príčinu chyby oprávnení, ktorou je zvyčajne nesprávny vlastník alebo skupina. Opravte vlastníctvo pomocou chown a použite radšej 755 alebo 644.",
    },
  ],
};
