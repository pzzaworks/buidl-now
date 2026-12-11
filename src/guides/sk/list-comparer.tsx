import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every result shown below is asserted against compareLists in
// src/tools/__tests__/list-comparer.test.tsx.

export const guide: ToolGuide = {
  heading: "Porovnanie zoznamov: nájdite rozdiely medzi dvoma zoznamami",
  features: [
    "Položky iba v zozname 1, iba v zozname 2 a v oboch zoznamoch",
    "Jedna položka na riadok, medzery na okrajoch sa orežú a prázdne riadky sa ignorujú",
    "Duplicity sa v každom výsledku uvedú iba raz",
    "Počet položiek pri každom výsledku",
    "Kopírovanie každého výsledku jedným kliknutím",
    "Beží vo vašom prehliadači",
  ],
  body: (
    <>
      <Section title="Porovnajte dva zoznamy">
        <P>
          Vložte jeden zoznam do poľa <strong>Zoznam 1</strong> a druhý do poľa{" "}
          <strong>Zoznam 2</strong>, jednu položku na riadok, a stlačte{" "}
          <strong>Porovnať zoznamy</strong>. Dostanete tri výsledky, každý s počtom položiek a
          tlačidlom na kopírovanie: <strong>Iba v zozname 1</strong>,{" "}
          <strong>Iba v zozname 2</strong> a <strong>V oboch zoznamoch</strong>.
        </P>
        <P>Pravidlá sú jednoduché a presné:</P>
        <List>
          <Item>
            Každý riadok je jedna položka. Medzery a tabulátory na začiatku a na konci riadka sa
            orežú.
          </Item>
          <Item>Prázdne riadky sa ignorujú.</Item>
          <Item>
            Porovnáva sa presne a s rozlišovaním veľkých a malých písmen: <C>Bob@example.com</C> a{" "}
            <C>bob@example.com</C> sú rôzne položky.
          </Item>
          <Item>
            Duplicity sa z výsledkov odstránia. Každý výsledok uvedie položku iba raz, v poradí, v
            akom sa prvýkrát objaví vo svojom zozname (V oboch zoznamoch sa riadi poradím zoznamu
            1).
          </Item>
        </List>
        <P>Porovnanie prebieha vo vašom prehliadači; nástroj vaše zoznamy neposiela ani neukladá.</P>
      </Section>

      <Section title="Ako porovnať dva zoznamy v 3 krokoch">
        <List ordered>
          <Item>Vložte prvý zoznam do poľa Zoznam 1, jednu položku na riadok.</Item>
          <Item>Vložte druhý zoznam do poľa Zoznam 2.</Item>
          <Item>
            Stlačte <strong>Porovnať zoznamy</strong> a potom skopírujte potrebný výsledok ikonou
            kopírovania vedľa jeho nadpisu. <strong>Obnoviť</strong> vymaže oba zoznamy.
          </Item>
        </List>
      </Section>

      <Section title="Iba v zozname 1, iba v zozname 2, v oboch">
        <P>
          Tri výsledky sú základné množinové operácie. Ak A je zoznam 1 a B je zoznam 2,{" "}
          <strong>Iba v zozname 1</strong> je rozdiel A mínus B, <strong>Iba v zozname 2</strong>{" "}
          je B mínus A a <strong>V oboch zoznamoch</strong> je prienik A a B. Dva výsledky „iba“
          spolu tvoria symetrický rozdiel: každú položku, ktorá je presne v jednom zo zoznamov.
        </P>
        <Pre label="Príklad">{`
List 1: apple, banana, orange   (one per line)
List 2: banana, grape, orange

Only in List 1 (1): apple
Only in List 2 (1): grape
In Both Lists (2):  banana, orange
`}</Pre>
        <P>
          Vo Vennovom diagrame je <C>apple</C> iba v ľavom kruhu, <C>grape</C> iba v pravom kruhu
          a <C>banana</C> a <C>orange</C> v prekryve.
        </P>
      </Section>

      <Section title="Bežné použitie">
        <P>
          Typické úlohy: zistiť, ktorí odberatelia newslettera chýbajú v exporte z CRM, ktoré SKU
          sú v skladovom reporte, ale nie v e-shope, alebo ktoré používateľské mená sa medzi dvoma
          exportmi pridali do skupiny či z nej odišli. Tu je zoznam e-mailov s obvyklým
          neporiadkom, zatúlanou medzerou, opakovaním a rozdielnou veľkosťou písmen:
        </P>
        <Pre label="Zoznamy e-mailov">{`
List 1:
alice@example.com
Bob@example.com
  alice@example.com
carol@example.com

List 2:
bob@example.com
carol@example.com
dave@example.com

Only in List 1 (2): alice@example.com, Bob@example.com
Only in List 2 (2): bob@example.com, dave@example.com
In Both Lists (1):  carol@example.com
`}</Pre>
        <P>
          Odsadená duplicita <C>alice@example.com</C> sa oreže a uvedie sa iba raz, ale{" "}
          <C>Bob@example.com</C> a <C>bob@example.com</C> sa nezhodujú, pretože sa líši veľkosť
          písmen. Ako to napraviť, nájdete v tipoch nižšie.
        </P>
        <SubSection title="Porovnanie stĺpcov z Excelu alebo Google Sheets">
          <P>
            V tabuľkovom procesore označte jeden stĺpec, skopírujte ho a vložte do poľa Zoznam 1;
            to isté urobte s druhým stĺpcom pre Zoznam 2. Každá bunka príde na samostatný riadok a
            konce riadkov z Windows sa spracujú, pretože každý riadok sa oreže. Kopírujte vždy iba
            jeden stĺpec: ak skopírujete viac stĺpcov, každý riadok tabuľky sa vloží ako jeden
            riadok s tabulátormi medzi bunkami a celý riadok sa stane jedinou položkou.
          </P>
        </SubSection>
        <SubSection title="Porovnanie zoznamov adries peňaženiek">
          <P>
            Porovnanie allowlistu s držiteľmi tokenov alebo s tými, ktorí si nárokovali airdrop,
            funguje rovnako, s jedným háčikom. Adresy Etherea sa často zapisujú vo formáte{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-55">kontrolného súčtu EIP-55</Ext> so
            zmiešanými veľkými a malými písmenami, zatiaľ čo mnohé exporty používajú malé písmená.{" "}
            <C>0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed</C> a jej tvar s malými písmenami sú tá
            istá adresa, ale iný text, takže sa nezhodujú. Najprv oba zoznamy preveďte na malé
            písmená pomocou{" "}
            <ToolLink id="case-converter" locale="sk">
              prevodníka veľkosti písmen
            </ToolLink>
            . Ak chcete overiť alebo vytvoriť tvar s kontrolným súčtom pre jednu adresu, použite{" "}
            <ToolLink id="address-checksum" locale="sk">
              nástroj na kontrolný súčet adresy
            </ToolLink>
            .
          </P>
        </SubSection>
      </Section>

      <Section title="Tipy na čisté výsledky">
        <Table
          caption="Bežné problémy a ich riešenie"
          head={["Problém", "Riešenie"]}
          rows={[
            [
              "Rovnaká položka s rozdielnou veľkosťou písmen",
              <>
                Najprv{" "}
                <ToolLink id="case-converter" locale="sk">
                  zjednoťte veľkosť písmen
                </ToolLink>{" "}
                v oboch zoznamoch
              </>,
            ],
            [
              "Zoznam oddelený čiarkami na jednom riadku",
              "Najprv v editore nahraďte každú čiarku zalomením riadka; celý riadok sa počíta ako jedna položka",
            ],
            [
              "Výsledky sú potrebné v abecednom poradí",
              <>
                Vložte výsledok do{" "}
                <ToolLink id="line-sorter" locale="sk">
                  triediča riadkov
                </ToolLink>
              </>,
            ],
            [
              "Duplicity v rámci jedného zoznamu",
              <>
                Výsledky sú už bez duplicít; na vyčistenie jedného zoznamu použite{" "}
                <ToolLink id="remove-duplicates" locale="sk">
                  odstránenie duplicít
                </ToolLink>
              </>,
            ],
          ]}
        />
        <P>
          Orežú sa iba medzery na koncoch riadka. Medzery vnútri položky sa stále počítajú, takže{" "}
          <C>New  York</C> s dvoma medzerami sa nezhoduje s <C>New York</C>.
        </P>
      </Section>

      <Section title="Porovnanie zoznamov vs. porovnanie textov">
        <P>
          Porovnanie zoznamov ignoruje poradie a pozíciu: zisťuje iba to, či položka existuje v
          druhom zozname. To je presne to, čo chcete pri množinách vecí, ako sú e-maily, ID alebo
          adresy. Keď na poradí záleží, napríklad pri dvoch verziách dokumentu, zmluvy alebo
          konfiguračného súboru, použite{" "}
          <ToolLink id="text-comparer" locale="sk">
            nástroj na porovnanie textov, kde záleží na poradí
          </ToolLink>
          , ktorý priamo na mieste zvýrazní pridané a odstránené slová alebo znaky.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako porovnať dva zoznamy a nájsť rozdiely?",
      answer:
        "Vložte každý zoznam do jeho poľa, jednu položku na riadok, a stlačte Porovnať zoznamy. Iba v zozname 1 a Iba v zozname 2 ukazujú položky, ktoré v druhom zozname chýbajú, každý výsledok s počtom a tlačidlom na kopírovanie.",
    },
    {
      question: "Ako nájsť položky, ktoré sú v oboch zoznamoch?",
      answer:
        "Po stlačení Porovnať zoznamy ukáže výsledok V oboch zoznamoch každú položku, ktorá sa vyskytuje v oboch zoznamoch, každú raz, v poradí zoznamu 1. Ide o prienik oboch zoznamov.",
    },
    {
      question: "Rozlišuje porovnanie veľké a malé písmená?",
      answer:
        "Áno. Položky sa musia zhodovať presne, takže Apple a apple sú rôzne. Ak na veľkosti písmen nemá záležať, najprv oba zoznamy preveďte na rovnakú veľkosť pomocou prevodníka veľkosti písmen.",
    },
    {
      question: "Môžem porovnať zoznamy oddelené čiarkami?",
      answer:
        "Priamo nie: každý riadok je jedna položka, takže riadok s čiarkami sa berie ako jediná položka. Najprv nahraďte čiarky zalomeniami riadkov, napríklad funkciou nájsť a nahradiť vo vašom editore.",
    },
    {
      question: "Ako online porovnať dva stĺpce z Excelu?",
      answer:
        "Skopírujte jeden stĺpec z Excelu alebo Google Sheets a vložte ho do poľa Zoznam 1, potom vložte druhý stĺpec do poľa Zoznam 2 a stlačte Porovnať zoznamy. Každá bunka sa stane jedným riadkom; kopírujte vždy iba jeden stĺpec, pretože riadok s viacerými stĺpcami sa berie ako jediná položka.",
    },
    {
      question: "Odstraňujú sa duplicity?",
      answer:
        "Áno, vo výsledkoch. Ak sa položka v zozname vyskytuje viackrát, vo výsledku, do ktorého patrí, sa uvedie iba raz. Váš vstup sa nemení.",
    },
  ],
};
