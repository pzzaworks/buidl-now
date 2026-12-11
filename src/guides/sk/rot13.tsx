import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

// A-M pair with N-Z: each row reads both ways, because ROT13 is its own inverse.
const alphabetRows = Array.from(alphabet.slice(0, 13), (letter, index) => {
  const partner = alphabet[index + 13];
  return [letter, partner, partner, letter];
});

export const guide: ToolGuide = {
  heading: "Dekodér a kódovač ROT13",
  features: [
    "Dekódovanie textu v ROT13",
    "Kódovanie textu pomocou ROT13",
    "Zachováva veľké a malé písmená",
    "Číslice, interpunkciu, medzery a zalomenia riadkov nemení",
    "Kopírovanie výsledku jedným kliknutím",
  ],
  body: (
    <>
      <Section title="Dekódujte alebo zakódujte ROT13">
        <P>
          Vložte text a stlačte <strong>Previesť (ROT13)</strong>. To isté tlačidlo dekóduje aj
          kóduje, pretože dvojnásobné použitie ROT13 vráti pôvodný text: <C>Uryyb</C> sa zmení na{" "}
          <C>Hello</C> a <C>Hello</C> sa zmení na <C>Uryyb</C>.
        </P>
        <P>
          Posúva sa iba 26 latinských písmen A-Z a a-z. Každé sa posunie o 13 miest a zachová si
          veľkosť. Číslice, interpunkcia, medzery a zalomenia riadkov zostanú presne tam, kde sú, a
          rovnako aj písmená s diakritikou a iné písma: z <C>café</C> sa stane <C>pnsé</C>.
          Prevod prebieha vo vašom prehliadači; nástroj váš text nikam neodosiela ani neukladá.
        </P>
      </Section>

      <Section title="Ako funguje ROT13">
        <P>
          ROT13 znamená „rotácia o 13 miest“. Napíšte abecedu do kruhu a každé písmeno nahraďte
          tým, ktoré je o 13 krokov ďalej. Keďže abeceda má 26 písmen, 13 je presne polovica
          kruhu, takže A a N sa vymenia, B a O sa vymenia a tak ďalej:
        </P>
        <Table
          caption="Substitučná tabuľka ROT13"
          head={["Písmeno", "Zmení sa na", "Písmeno", "Zmení sa na"]}
          rows={alphabetRows}
        />
        <P>
          Malé písmená sa riadia tou istou tabuľkou. Konkrétny príklad: z <C>Hello, World!</C> sa
          stane <C>Uryyb, Jbeyq!</C>. H sa posunie na U, e na r, obe l na y, o na b a čiarka,
          medzera aj výkričník sa prenesú bez zmeny.
        </P>
      </Section>

      <Section title="Ako rozpoznať text v ROT13">
        <P>
          ROT13 zachováva dĺžky slov, medzery aj interpunkciu, takže anglický text stále vyzerá
          ako vety, len so zvláštnym pravopisom. Hľadajte tieto stopy:
        </P>
        <List>
          <Item>
            Krátke slová, ktoré sa opakujú: <C>gur</C> (the), <C>naq</C> (and), <C>vf</C> (is),{" "}
            <C>bs</C> (of), <C>gb</C> (to). Riadok ako <C>Gur dhvpx oebja sbk</C> sa dekóduje na{" "}
            <C>The quick brown fox</C>.
          </Item>
          <Item>Zakódovaný samotný názov: <C>EBG13</C> je ROT13.</Item>
          <Item>
            Čísla a symboly, ktoré dávajú zmysel, kým písmená nie, napríklad dátum, cena alebo
            štruktúra URL okolo nečitateľných slov.
          </Item>
          <Item>
            Zdvojené písmená na zvláštnych miestach: anglické „ll“ sa zmení na <C>yy</C> a „ee“
            na <C>rr</C>.
          </Item>
        </List>
        <P>
          Ak si nie ste istí, preveďte ho raz. Skutočný ROT13 sa okamžite zmení na čitateľný
          text; čokoľvek iné zostane pomiešané.
        </P>
      </Section>

      <Section title="ROT13 vs. Caesarova šifra vs. ROT47">
        <P>
          ROT13 je Caesarova šifra s pevným posunom 13. Všeobecná{" "}
          <Ext href="https://en.wikipedia.org/wiki/Caesar_cipher">Caesarova šifra</Ext> môže
          použiť ľubovoľný posun od 1 do 25 a dekódovanie potom potrebuje opačný posun. Iba 13 je
          sám sebe inverziou, a preto tu stačí jedno tlačidlo.
        </P>
        <P>
          ROT47 otáča 94 tlačiteľných znakov ASCII od <C>!</C> (33) po <C>~</C> (126) o 47 miest,
          takže sa menia aj číslice a interpunkcia. ROT5 otáča iba číslice 0-9 o 5 a ROT18
          kombinuje ROT13 pre písmená s ROT5 pre číslice. Tento nástroj robí iba ROT13: číslice a
          symboly nechá tak, ako sú.
        </P>
      </Section>

      <Section title="Je ROT13 šifrovanie?">
        <P>
          Nie. Nemá žiadny kľúč a ktokoľvek ho dokáže zvrátiť jedným krokom, takže ROT13
          neposkytuje vôbec žiadne utajenie. Skryje text pred letmým pohľadom, a na to sa aj
          používa: spoilery a pointy vtipov na Usenete, nápovedy k hádankám a geocachingu a
          rozcvičkové úlohy v súťažiach CTF.
        </P>
        <P>
          Na ochranu dát použite skutočné šifrovanie z overenej knižnice. Ak chcete dáta
          identifikovať alebo porovnať bez ich ukladania, použite hash, napríklad pomocou{" "}
          <ToolLink id="hash-generator" locale="sk">
            generátora hashov
          </ToolLink>
          . Pre ďalšie hravé kódovania vyskúšajte{" "}
          <ToolLink id="morse-code" locale="sk">
            prekladač Morseovej abecedy
          </ToolLink>{" "}
          alebo{" "}
          <ToolLink id="binary-text" locale="sk">
            binárny dekodér
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Príklady">
        <Table
          caption="Príklady ROT13"
          head={["Prípad", "Vstup", "Výstup"]}
          rows={[
            ["Jednoduchý text", <C key="i">Hello World</C>, <C key="o">Uryyb Jbeyq</C>],
            ["S číslami a symbolmi", <C key="i">Test123!</C>, <C key="o">Grfg123!</C>],
            ["Dvojitý prevod vráti originál", <C key="i">ABC</C>, <C key="o">NOP → ABC</C>],
          ]}
        />
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako dekódovať ROT13?",
      answer:
        "Vložte text v ROT13 a stlačte Previesť (ROT13). Dekódovanie a kódovanie sú tá istá operácia, takže výstupom je pôvodný text, napríklad z Uryyb, Jbeyq! sa stane Hello, World!.",
    },
    {
      question: "Prečo sa dve šifrovania ROT13 navzájom zrušia?",
      answer:
        "Abeceda má 26 písmen a ROT13 posúva o 13, takže dva posuny dajú spolu 26, celý kruh späť na počiatočné písmeno. Vďaka tomu je ROT13 sám sebe inverziou.",
    },
    {
      question: "Aký je rozdiel medzi ROT13 a Caesarovou šifrou?",
      answer:
        "ROT13 je Caesarova šifra s posunom pevne nastaveným na 13. Caesarova šifra môže použiť ľubovoľný posun a iba posun 13 sa dekóduje tým istým krokom, ktorým sa kódoval.",
    },
    {
      question: "Ako rozpoznať text v ROT13?",
      answer:
        "Hľadajte bežné dĺžky slov a interpunkciu so zvláštnym pravopisom a časté slová ako gur (the), naq (and) a vf (is). Jeden prevod to rozhodne: skutočný ROT13 sa zmení na čitateľný text.",
    },
    {
      question: "Je ROT13 bezpečný?",
      answer:
        "Nie. Nemá žiadny kľúč a ktokoľvek ho okamžite zvráti. Používajte ho na skrytie spoilerov alebo odpovedí k hádankám, nikdy na ochranu hesiel či súkromných dát.",
    },
    {
      question: "Čo je ROT47?",
      answer:
        "ROT47 otáča všetkých 94 tlačiteľných znakov ASCII od ! po ~ o 47 miest, takže sa okrem písmen menia aj číslice a symboly. Tento nástroj používa iba ROT13 a číslice so symbolmi nechá bez zmeny.",
    },
  ],
};
