import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every input, output and count below is asserted in
// src/tools/__tests__/remove-duplicates-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Odstránenie duplicitných riadkov zo zoznamu",
  features: [
    "Odstránenie opakovaných riadkov so zachovaním prvého výskytu",
    "Zachované pôvodné poradie riadkov",
    "Predvolene nerozlišuje veľkosť písmen, s možnosťou Rozlišovať veľkosť písmen",
    "Počty pôvodných riadkov, jedinečných riadkov a odstránených duplikátov",
    "Kopírovanie výsledku jedným kliknutím",
    "Beží vo vašom prehliadači",
  ],
  body: (
    <>
      <Section title="Odstráňte duplicitné riadky">
        <P>
          Vložte svoj zoznam do poľa <strong>Vstupný text (jeden riadok na položku)</strong> a
          stlačte <strong>Odstrániť duplikáty</strong>. Každý riadok je jedna položka. Nástroj
          prechádza riadky zhora nadol, riadok ponechá, keď ho vidí prvýkrát, a každú ďalšiu
          kópiu zahodí. Nič sa netriedi, takže výsledok zachová poradie vášho pôvodného zoznamu.
        </P>
        <P>
          Nad výsledkom dostanete tri počty: <strong>Pôvodné riadky</strong>,{" "}
          <strong>Jedinečné riadky</strong> a <strong>Odstránené duplikáty</strong>. Vyčistený
          zoznam sa zobrazí v poli <strong>Výstup (duplikáty odstránené)</strong> s tlačidlom na
          kopírovanie. <strong>Obnoviť</strong> vymaže obe polia.
        </P>
        <Pre label="Vstup">{`
apple
banana
Apple
cherry
banana
apple
`}</Pre>
        <Pre label="Výstup (predvolene, bez rozlišovania veľkosti písmen)">{`
apple
banana
cherry
`}</Pre>
        <P>
          Počty tu ukazujú 6 pôvodných riadkov, 3 jedinečné riadky a 3 odstránené duplikáty.
          Všimnite si, že <C>Apple</C> na riadku 3 sa zahodí, pretože <C>apple</C> prišlo skôr:
          keď sa dva riadky líšia iba veľkosťou písmen, vyhráva zápis toho prvého.
        </P>
      </Section>

      <Section title="S rozlišovaním veľkosti písmen alebo bez neho">
        <P>
          Predvolene porovnávanie ignoruje veľkosť písmen, takže <C>Apple</C>, <C>apple</C> a{" "}
          <C>APPLE</C> sa počítajú ako tá istá položka. Začiarknite{" "}
          <strong>Rozlišovať veľkosť písmen</strong>, ak ich chcete považovať za rôzne riadky.
          Zmena možnosti vymaže aktuálny výsledok, takže potom tlačidlo stlačte znova.
        </P>
        <Table
          caption="Ten istý vstup s možnosťou Rozlišovať veľkosť písmen a bez nej"
          head={["Režim", "Výstup", "Pôvodné", "Jedinečné", "Odstránené"]}
          rows={[
            ["Predvolený", <C key="o">apple, banana, cherry</C>, "6", "3", "3"],
            ["Rozlišovať veľkosť písmen", <C key="o">apple, banana, Apple, cherry</C>, "6", "4", "2"],
          ]}
        />
        <P>
          Ignorovanie veľkosti písmen používa pred porovnaním na každý riadok funkciu{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/toLowerCase">
            toLowerCase()
          </Ext>{" "}
          z JavaScriptu. Je to jednoduché mapovanie na malé písmená, nie úplný Unicode case
          folding, takže niekoľko dvojíc, ktoré ľudia čítajú ako rovnaké, zostane oddelených:{" "}
          <C>Straße</C> a <C>STRASSE</C> sú dva rôzne riadky a rovnako aj turecké{" "}
          <C>İstanbul</C> a <C>istanbul</C>.
        </P>
      </Section>

      <Section title="Čo sa považuje za duplikát">
        <P>
          Okrem možnosti veľkosti písmen sa musia dva riadky zhodovať znak po znaku. Najčastejším
          prekvapením sú biele znaky:
        </P>
        <List>
          <Item>
            <strong>Medzery na konci a na začiatku sa počítajú.</strong> <C>apple</C>,{" "}
            <C>{"apple "}</C> (s medzerou na konci) a <C>{" apple"}</C> (s medzerou na začiatku)
            sú tri rôzne riadky, takže sa nič neodstráni. Zoznam najprv vyčistite pomocou{" "}
            <ToolLink id="whitespace-remover" locale="sk">odstraňovača bielych znakov</ToolLink> a
            stlačte Orezať riadky, potom odstráňte duplikáty.
          </Item>
          <Item>
            <strong>Prázdne riadky sú tiež riadky.</strong> Prvý prázdny riadok sa ponechá a
            ďalšie prázdne riadky sa odstránia ako akékoľvek iné opakovanie. Vstup <C>a</C>,
            prázdny, <C>b</C>, prázdny, <C>c</C> dá <C>a</C>, prázdny, <C>b</C>, <C>c</C>: 5
            pôvodných riadkov, 4 jedinečné, 1 odstránený.
          </Item>
          <Item>
            <strong>Porovnávajú sa iba celé riadky.</strong> Čiarky, tabulátory a iné oddeľovače
            vnútri riadku sú súčasťou riadku. Ak chcete odstrániť duplikáty zo zoznamu oddeleného
            čiarkami, najprv dajte každú položku na samostatný riadok.
          </Item>
        </List>
      </Section>

      <Section title="To isté v kóde">
        <P>
          Keď je zoznam v súbore alebo skripte, tieto príkazy zachovajú prvý výskyt aj pôvodné
          poradie, rovnako ako tento nástroj:
        </P>
        <Pre label="JavaScript / TypeScript">{`
const unique = [...new Set(text.split("\\n"))].join("\\n");
`}</Pre>
        <Pre label="Shell (awk)">{`
awk '!seen[$0]++' list.txt            # case-sensitive
awk '!seen[tolower($0)]++' list.txt   # ignore case
`}</Pre>
        <P>
          <C>sort -u</C> tiež odstraňuje duplikáty, ale riadky zároveň aj zoradí a samotné{" "}
          <C>uniq</C> odstráni iba opakovania, ktoré sú hneď vedľa seba.
        </P>
      </Section>

      <Section title="Súkromné v predvolenom stave">
        <P>
          Riadky sa porovnávajú vo vašom prehliadači. Nástroj s vaším textom neodosiela žiadnu
          sieťovú požiadavku a neukladá ho, takže je vhodný aj pre zoznamy e-mailov, adries
          peňaženiek alebo riadky logov, ktoré by ste radšej nenahrávali.
        </P>
      </Section>

      <Section title="Súvisiace nástroje">
        <List>
          <Item>
            <ToolLink id="line-sorter" locale="sk">Zoraďte riadky</ToolLink> od A po Z alebo od Z
            po A, keď je zoznam jedinečný.
          </Item>
          <Item>
            <ToolLink id="list-comparer" locale="sk">Porovnajte dva zoznamy</ToolLink> a nájdite
            položky, ktoré sú v jednom zozname, ale nie v druhom.
          </Item>
          <Item>
            <ToolLink id="word-frequency" locale="sk">Spočítajte frekvenciu slov</ToolLink>, keď
            chcete vedieť, ako často sa každá položka opakuje, a nielen opakovania odstrániť.
          </Item>
          <Item>
            <ToolLink id="text-comparer" locale="sk">Porovnajte dva texty</ToolLink> riadok po
            riadku a uvidíte, čo sa zmenilo.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako odstrániť duplicitné riadky zo zoznamu?",
      answer:
        "Vložte zoznam s jednou položkou na riadok a stlačte Odstrániť duplikáty. Nástroj ponechá prvý výskyt každého riadku, odstráni neskoršie kópie a zachová pôvodné poradie.",
    },
    {
      question: "Rozlišuje porovnávanie veľkosť písmen?",
      answer:
        "Predvolene nie: Apple a apple sa počítajú ako ten istý riadok a ponechá sa prvý zápis. Začiarknite Rozlišovať veľkosť písmen, ak chcete riadky, ktoré sa líšia iba veľkosťou písmen, považovať za rôzne položky.",
    },
    {
      question: "Prečo sa niektoré duplikáty neodstránia?",
      answer:
        "Riadky sa musia zhodovať znak po znaku, takže medzera na konci alebo na začiatku urobí z dvoch riadkov rôzne riadky. Najprv riadky orežte pomocou odstraňovača bielych znakov a potom duplikáty odstráňte znova.",
    },
    {
      question: "Zmení odstránenie duplikátov poradie mojich riadkov?",
      answer:
        "Nie. Riadky zostanú v pôvodnom poradí a odstránia sa iba neskoršie opakovania. Ak potrebujete výsledok zoradený, zoraďte ho samostatne.",
    },
  ],
};
