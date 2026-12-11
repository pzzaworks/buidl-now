import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every sorted output below is asserted in src/tools/__tests__/line-sorter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Zoraďovač riadkov: abecedné zoradenie riadkov a odstránenie duplikátov",
  features: [
    "Zoradenie riadkov vzostupne (od A po Z) alebo zostupne (od Z po A)",
    "Porovnávanie bez rozlišovania alebo s rozlišovaním veľkosti písmen",
    "Odstránenie duplicitných riadkov so zachovaním prvého výskytu",
    "Odstránenie prázdnych riadkov a riadkov len s bielymi znakmi",
    "Kopírovanie zoradeného výsledku jedným kliknutím",
    "Beží vo vašom prehliadači",
  ],
  body: (
    <>
      <Section title="Zoradenie zoznamu riadkov">
        <P>
          Vložte zoznam do poľa <strong>Vstupný text (jedna položka na riadok)</strong>, zvoľte{" "}
          <strong>Poradie zoradenia</strong>, nastavte tri možnosti a stlačte{" "}
          <strong>Zoradiť riadky</strong>. Výsledok sa zobrazí v poli{" "}
          <strong>Zoradený výstup</strong> s tlačidlom na kopírovanie. Kým tlačidlo nestlačíte,
          nič sa nestane, takže môžete meniť možnosti a zoraďovať znova, koľkokrát chcete.{" "}
          <strong>Obnoviť</strong> vymaže vstup aj výstup.
        </P>
        <List>
          <Item>
            <strong>Vzostupne (A → Z)</strong> alebo <strong>Zostupne (Z → A)</strong> určuje
            smer. Po otvorení stránky je zvolené vzostupné poradie.
          </Item>
          <Item>
            <strong>Rozlišovať veľkosť písmen</strong> (predvolene vypnuté) určuje, či sa{" "}
            <C>Apple</C> a <C>apple</C> považujú za rovnaký text, a to pri zoraďovaní aj pri
            odstraňovaní duplikátov.
          </Item>
          <Item>
            <strong>Odstrániť duplikáty</strong> (predvolene vypnuté) ponechá z každého riadku iba
            prvý výskyt.
          </Item>
          <Item>
            <strong>Odstrániť prázdne riadky</strong> (predvolene zapnuté) vynechá prázdne riadky
            a riadky, ktoré obsahujú iba medzery alebo tabulátory.
          </Item>
        </List>
        <P>
          Kroky prebiehajú vždy v rovnakom poradí: najprv sa odstránia prázdne riadky, potom
          duplikáty a až potom sa zostávajúce riadky zoradia.
        </P>
      </Section>

      <Section title="Ako možnosti menia výsledok">
        <P>Všetky štyri výsledky nižšie vychádzajú z tých istých šiestich riadkov, z ktorých jeden je prázdny:</P>
        <Pre label="Vstup">{`banana
Apple
cherry

apple
Banana`}</Pre>
        <Table
          caption="Zoradený výstup pre každú kombináciu možností"
          head={["Možnosti", "Zoradený výstup"]}
          rows={[
            ["Predvolené (vzostupne, bez rozlišovania veľkosti písmen)", <C key="o">Apple, apple, banana, Banana, cherry</C>],
            ["Odstrániť duplikáty", <C key="o">Apple, banana, cherry</C>],
            ["Odstrániť duplikáty + Rozlišovať veľkosť písmen", <C key="o">apple, Apple, banana, Banana, cherry</C>],
            ["Odstrániť duplikáty + Zostupne (Z → A)", <C key="o">cherry, banana, Apple</C>],
          ]}
        />
        <P>
          Výstup má jednu položku na riadok; tabuľka ich spája čiarkami len kvôli úspore miesta.
          Niekoľko podrobností, ktoré sa oplatí poznať:
        </P>
        <List>
          <Item>
            Pri vypnutej možnosti Rozlišovať veľkosť písmen sú riadky, ktoré sa líšia iba
            veľkosťou písmen, rovnaké, takže si zachovajú poradie zo vstupu: <C>Apple</C> bolo
            pred <C>apple</C> a <C>banana</C> pred <C>Banana</C>.
          </Item>
          <Item>
            Odstraňovanie duplikátov ponechá zápis, ktorý videlo ako prvý. <C>banana</C> je vo
            vstupe pred <C>Banana</C>, takže zostane verzia s malým písmenom.
          </Item>
          <Item>
            Pri zapnutej možnosti Rozlišovať veľkosť písmen ide riadok s malým písmenom pred
            riadok s veľkým písmenom, ak sú inak rovnaké. Ide o slovníkové poradie, nie o poradie
            ASCII bežného príkazu <C>sort</C>, v ktorom sú všetky veľké písmená pred všetkými
            malými.
          </Item>
        </List>
      </Section>

      <Section title="Poradie zoradenia a kolácia">
        <P>
          Riadky sa porovnávajú pomocou funkcie{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/localeCompare">
            String.prototype.localeCompare
          </Ext>{" "}
          z JavaScriptu, ktorá sa riadi pravidlami kolácie jazyka vášho prehliadača. Tieto
          pravidlá vychádzajú z{" "}
          <Ext href="https://www.unicode.org/reports/tr10/">Unicode Collation Algorithm</Ext>,
          takže písmená s diakritikou sa radia vedľa svojho základného písmena (<C>é</C> pri{" "}
          <C>e</C>), nie až za <C>z</C>. Niektoré jazyky majú vlastné pravidlá, napríklad
          švédčina radí <C>å</C> za <C>z</C>, takže presné poradie neanglického textu môže závisieť
          od nastavenia jazyka prehliadača.
        </P>
      </Section>

      <Section title="Časté prekvapenia">
        <List>
          <Item>
            <strong>Čísla sa radia ako text.</strong> Porovnáva sa znak po znaku, takže z{" "}
            <C>10</C>, <C>9</C>, <C>100</C>, <C>2</C> vznikne <C>10</C>, <C>100</C>, <C>2</C>,{" "}
            <C>9</C>. Ak potrebujete číselné poradie, doplňte čísla úvodnými nulami (<C>002</C>,{" "}
            <C>009</C>, <C>010</C>).
          </Item>
          <Item>
            <strong>Úvodné medzery sa počítajú.</strong> Riadky sa neorezávajú a medzera sa radí
            pred písmená, takže <C>{"  zebra"}</C> skončí nad <C>apple</C>. Ak odsadenie nemá
            význam, najprv ho odstráňte.
          </Item>
          <Item>
            <strong>Koncové medzery narúšajú odstraňovanie duplikátov.</strong> <C>apple</C> a{" "}
            <C>{"apple "}</C> (s medzerou na konci) sú rôzne riadky, takže sa ponechajú oba.
          </Item>
          <Item>
            <strong>Prázdne riadky idú navrch.</strong> Ak vypnete možnosť Odstrániť prázdne
            riadky, prázdny riadok sa pri vzostupnom poradí zaradí pred všetko ostatné: z <C>b</C>,
            prázdneho riadku a <C>a</C> vznikne prázdny prvý riadok, za ktorým nasleduje <C>a</C> a{" "}
            <C>b</C>.
          </Item>
          <Item>
            <strong>Prázdny vstup nedá nič.</strong> Zoradenie prázdneho poľa nezobrazí žiadny
            výstup a rovnako to platí pre vstup, ktorý po odstránení prázdnych riadkov zostane
            prázdny.
          </Item>
        </List>
      </Section>

      <Section title="Súvisiace textové nástroje">
        <List>
          <Item>
            Ak chcete zistiť, ktoré riadky sú v jednom zozname, ale nie v druhom, použite{" "}
            <ToolLink id="list-comparer" locale="sk">
              porovnávač zoznamov
            </ToolLink>
            .
          </Item>
          <Item>
            Ak chcete vidieť, čo sa zmenilo medzi dvoma verziami súboru, použite{" "}
            <ToolLink id="text-comparer" locale="sk">
              porovnávač textov
            </ToolLink>{" "}
            alebo{" "}
            <ToolLink id="diff-viewer" locale="sk">
              prehliadač rozdielov
            </ToolLink>
            . Ak obe strany najprv zoradíte, skryjú sa zmeny, ktoré sú len preusporiadaním.
          </Item>
          <Item>
            Ak chcete spočítať, koľkokrát sa každé slovo v texte vyskytuje, použite{" "}
            <ToolLink id="word-frequency" locale="sk">
              počítadlo frekvencie slov
            </ToolLink>
            .
          </Item>
          <Item>
            Ak chcete pred zoradením zjednotiť veľkosť písmen, spracujte riadky v{" "}
            <ToolLink id="case-converter" locale="sk">
              prevodníku veľkosti písmen
            </ToolLink>
            .
          </Item>
        </List>
      </Section>

      <Section title="Súkromné v predvolenom nastavení">
        <P>
          Zoraďovanie, deduplikácia aj odstraňovanie prázdnych riadkov prebiehajú vo vašom
          prehliadači. Nástroj váš zoznam nikam neposiela ani ho neukladá, takže je vhodný aj na
          zoznamy e-mailových adries, hostname alebo adries peňaženiek, pokiaľ dôverujete
          zariadeniu, na ktorom pracujete.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako zoradiť riadky podľa abecedy?",
      answer:
        "Vložte text s jednou položkou na riadok, ponechajte zvolené Vzostupne (A → Z) a stlačte Zoradiť riadky. Pre opačné poradie zvoľte Zostupne (Z → A). Výsledok sa zobrazí v poli Zoradený výstup s tlačidlom na kopírovanie.",
    },
    {
      question: "Ako odstrániť duplicitné riadky?",
      answer:
        "Pred stlačením Zoradiť riadky zaškrtnite Odstrániť duplikáty. Z každého riadku sa ponechá prvý výskyt. Pri vypnutej možnosti Rozlišovať veľkosť písmen sa riadky, ktoré sa líšia iba veľkými a malými písmenami, považujú za duplikáty.",
    },
    {
      question: "Prečo je 10 pred 2?",
      answer:
        "Zoraďovač porovnáva riadky ako text, znak po znaku, a znak 1 je pred 2. Ak chcete v tomto nástroji zoradiť čísla podľa hodnoty, doplňte ich úvodnými nulami, aby mali všetky rovnakú dĺžku.",
    },
    {
      question: "Prečo sa ponechali dva riadky, ktoré vyzerajú rovnako?",
      answer:
        "Riadky sa porovnávajú presne tak, ako sú napísané, takže koncová medzera, tabulátor alebo iný druh medzery ich robí rôznymi. Pri zapnutej možnosti Rozlišovať veľkosť písmen sa oba riadky ponechajú aj vtedy, keď sa líšia veľkosťou písmen.",
    },
  ],
};
