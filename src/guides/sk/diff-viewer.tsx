import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every diff, row and counter below is asserted against the tool in
// src/tools/__tests__/diff-viewer-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Prehliadač rozdielov: porovnajte dva texty riadok po riadku",
  features: [
    "Porovnanie riadok po riadku s číslami riadkov pre obe verzie",
    "Porovnanie slovo po slove so zvýraznením priamo v texte",
    "Počítadlá pridaní, odstránení a nezmenených položiek",
    "Prehodenie pôvodného a upraveného textu jedným kliknutím",
    "Beží vo vašom prehliadači",
  ],
  body: (
    <>
      <Section title="Porovnajte dve verzie textu">
        <P>
          Vložte starú verziu do poľa <strong>Pôvodný text</strong> a novú do poľa{" "}
          <strong>Upravený text</strong>. V časti <strong>Režim rozdielov</strong> ponechajte{" "}
          <strong>Riadok po riadku</strong> (predvolené) alebo zvoľte{" "}
          <strong>Slovo po slove</strong> a stlačte <strong>Porovnať</strong>.{" "}
          <strong>Prehodiť</strong> vymení oba vstupy a <strong>Obnoviť</strong> všetko vymaže.
          Keď je výsledok na obrazovke, <strong>Prehodiť</strong> aj tlačidlá režimov ho okamžite
          prepočítajú, takže vždy zodpovedá vstupom a zvolenému režimu.
        </P>
        <P>
          Výsledok má dve časti. <strong>Štatistiky</strong> počítajú pridania, odstránenia a
          nezmenené položky (riadky v režime riadkov, slová v režime slov).{" "}
          <strong>Rozdiely</strong> zobrazujú zlúčený pohľad: pridaný obsah zelenou, odstránený
          červenou a zvyšok bez zmeny.
        </P>
        <P>
          V režime riadkov má každý riadok štyri stĺpce: číslo riadku v pôvodnom texte, číslo
          riadku v upravenom texte, značku <C>+</C> alebo <C>-</C> a samotný riadok. Tu je malý
          konfiguračný súbor, v ktorom sa zmenila jedna hodnota a jeden riadok pribudol na konci:
        </P>
        <Table
          caption="Porovnanie dvoch konfiguračných súborov po riadkoch"
          head={["Pôvodný", "Upravený", "", "Riadok"]}
          rows={[
            ["1", "1", "", <C key="l">host=localhost</C>],
            ["2", "", "-", <C key="l">port=8080</C>],
            ["", "2", "+", <C key="l">port=9090</C>],
            ["3", "3", "", <C key="l">debug=true</C>],
            ["", "4", "+", <C key="l">log=info</C>],
          ]}
        />
        <P>
          Štatistiky pre túto dvojicu ukazujú <strong>Pridania: 2</strong>,{" "}
          <strong>Odstránenia: 1</strong>, <strong>Nezmenené: 2</strong>.
        </P>
      </Section>

      <Section title="Ako sa rozdiely počítajú">
        <P>
          Nástroj nájde{" "}
          <Ext href="https://en.wikipedia.org/wiki/Longest_common_subsequence">
            najdlhšiu spoločnú podpostupnosť
          </Ext>{" "}
          (LCS) oboch vstupov: najväčšiu množinu riadkov (alebo tokenov), ktoré sa objavujú v oboch
          v rovnakom poradí. Všetko v pôvodnom texte, čo do nej nepatrí, je odstránenie, a všetko v
          upravenom texte, čo do nej nepatrí, je pridanie. Rovnaký princíp používa aj klasický
          unixový{" "}
          <Ext href="https://www.gnu.org/software/diffutils/manual/diffutils.html">diff</Ext>.
        </P>
        <P>Niekoľko dôsledkov, o ktorých je dobré vedieť pri čítaní výstupu:</P>
        <List>
          <Item>
            Neexistuje typ „zmenený riadok“. Riadok, ktorý sa zmenil, sa zobrazí ako odstránený
            riadok, za ktorým nasleduje pridaný riadok, ako pri <C>port=8080</C> a{" "}
            <C>port=9090</C> vyššie.
          </Item>
          <Item>
            Riadky sa porovnávajú ako presné reťazce. Záleží na veľkosti písmen, odsadení aj
            koncových medzerách, takže <C>x</C> a <C>x</C> nasledované dvoma medzerami dajú jedno
            odstránenie a jedno pridanie.
          </Item>
          <Item>
            Tabuľka LCS má jednu bunku pre každú dvojicu riadkov, takže práca rastie so súčinom
            počtov riadkov oboch textov. Súbory s niekoľkými tisíckami riadkov nie sú problém;
            veľmi veľké súbory stránku spomalia.
          </Item>
        </List>
      </Section>

      <Section title="Riadok po riadku verzus slovo po slove">
        <P>
          <strong>Riadok po riadku</strong> sa hodí na kód, konfiguračné súbory, CSV a všetko
          ostatné, kde je jednotkou zmeny riadok. Dostanete čísla riadkov pre obe strany, takže
          zmenu ľahko nájdete vo svojom editore.
        </P>
        <P>
          <strong>Slovo po slove</strong> rozdelí oba texty podľa úsekov bielych znakov a porovná
          výsledné tokeny, takže sa hodí na bežný text, commit správy a jednotlivé dlhé riadky.
          Výsledkom je jeden blok textu: odstránené slová červenou s prečiarknutím, pridané slová
          zelenou. Porovnanie <C>the quick brown fox</C> s <C>the quick red fox</C> označí{" "}
          <C>brown</C> ako odstránené a <C>red</C> ako pridané.
        </P>
        <P>
          Štatistiky počítajú iba slová. Tento príklad ukáže <strong>Pridania: 1</strong>,{" "}
          <strong>Odstránenia: 1</strong> a <strong>Nezmenené: 3</strong>: <C>the</C>,{" "}
          <C>quick</C> a <C>fox</C>. Biele znaky medzi slovami sa aj tak porovnávajú a vo výstupe
          sa zachovajú, takže samotná zmena medzier sa zvýrazní, ale do počítadiel nič nepridá:{" "}
          <C>a</C> a <C>b</C> oddelené jednou medzerou oproti tým istým slovám oddeleným dvoma
          medzerami ukážu 0 pridaní, 0 odstránení a 2 nezmenené. Režim slov nezobrazuje čísla
          riadkov. Na rozdiely na úrovni znakov, napríklad jedno nesprávne písmeno v hashi alebo
          identifikátore, použite{" "}
          <ToolLink id="text-comparer" locale="sk">
            Porovnávač textov
          </ToolLink>{" "}
          v režime znakov.
        </P>
      </Section>

      <Section title="Okrajové prípady a prekvapenia">
        <List>
          <Item>
            <strong>Koncový nový riadok.</strong> Vstup sa delí podľa nových riadkov, takže text,
            ktorý končí novým riadkom, má navyše jeden prázdny posledný riadok. Porovnanie{" "}
            <C>a</C>, <C>b</C> s koncovým novým riadkom oproti tým istým dvom riadkom bez neho
            ukáže jedno odstránenie: prázdny riadok 3.
          </Item>
          <Item>
            <strong>Jedna strana prázdna.</strong> Prázdne pole nemá žiadne riadky. S prázdnym
            pôvodným textom a <C>hello</C> ako upraveným textom dostanete jediné pridanie a nič
            iné.
          </Item>
          <Item>
            <strong>Konce riadkov.</strong> Prehliadače normalizujú zalomenia riadkov v textovom
            poli na LF, takže súbor s windowsovými koncami CRLF a ten istý súbor s unixovými
            koncami LF sa porovnajú ako zhodné. Konce riadkov skontrolujete príkazom{" "}
            <C>git diff</C> alebo <C>file</C> v príkazovom riadku.
          </Item>
          <Item>
            <strong>Úpravy po porovnaní.</strong> Písanie v ktoromkoľvek poli výsledok
            neaktualizuje; stlačte znova <strong>Porovnať</strong>. <strong>Prehodiť</strong> a
            tlačidlá režimov ho aktualizujú: prehodenie <C>a</C> oproti <C>a</C>, <C>b</C> zmení
            jedno pridanie na jedno odstránenie.
          </Item>
          <Item>
            <strong>Šum z formátovania.</strong> Preformátovaný JSON alebo preusporiadané riadky sa
            zobrazia ako veľké zmeny. Najprv naformátujte obe strany rovnako pomocou{" "}
            <ToolLink id="json-formatter" locale="sk">
              JSON formátovača
            </ToolLink>
            , odstráňte zatúlané medzery{" "}
            <ToolLink id="whitespace-remover" locale="sk">
              Odstraňovačom bielych znakov
            </ToolLink>{" "}
            alebo, ak na poradí nezáleží, zoraďte oba zoznamy{" "}
            <ToolLink id="line-sorter" locale="sk">
              Zoraďovačom riadkov
            </ToolLink>
            .
          </Item>
        </List>
      </Section>

      <Section title="Ten istý rozdiel v príkazovom riadku">
        <P>
          Pohľad po riadkoch nesie rovnakú informáciu ako{" "}
          <Ext href="https://www.gnu.org/software/diffutils/manual/html_node/Unified-Format.html">
            unified diff
          </Ext>
          . Pre konfiguračný príklad vyššie vypíše <C>diff -u a.conf b.conf</C> po dvoch riadkoch
          hlavičky súborov tento úsek (hunk):
        </P>
        <Pre label="diff -u">{`
@@ -1,3 +1,4 @@
 host=localhost
-port=8080
+port=9090
 debug=true
+log=info
`}</Pre>
        <P>
          Git dokáže pomocou <C>--no-index</C> porovnať akékoľvek dva súbory, sledované aj
          nesledované, a{" "}
          <Ext href="https://git-scm.com/docs/git-diff">--word-diff</Ext> dá pohľad po slovách v
          termináli:
        </P>
        <Pre label="git diff --no-index --word-diff a.conf b.conf">{`
host=localhost
[-port=8080-]{+port=9090+}
debug=true
{+log=info+}
`}</Pre>
      </Section>

      <Section title="Súkromie a súvisiace nástroje">
        <P>
          Porovnanie beží celé vo vašom prehliadači. Texty, ktoré vložíte, sa nenahrávajú ani
          neukladajú, takže môžete porovnávať súkromné konfiguračné súbory alebo nezverejnené
          koncepty.
        </P>
        <P>
          Ak chcete porovnať dva zoznamy ako množiny (položky iba v A, iba v B alebo v oboch),
          použite{" "}
          <ToolLink id="list-comparer" locale="sk">
            Porovnávač zoznamov
          </ToolLink>
          . Pre nasadené smart kontrakty porovná skompilovaný kód{" "}
          <ToolLink id="bytecode-differ" locale="sk">
            Porovnávač bytecode
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako porovnať dva texty a zistiť, čo sa zmenilo?",
      answer:
        "Vložte starú verziu do poľa Pôvodný text a novú do poľa Upravený text, zvoľte Riadok po riadku alebo Slovo po slove a stlačte Porovnať. Odstránené riadky alebo slová sa zobrazia červenou, pridané zelenou a pole Štatistiky počíta pridania, odstránenia a nezmenené položky.",
    },
    {
      question: "Prečo sa zmenený riadok zobrazí ako jedno odstránenie a jedno pridanie?",
      answer:
        "Rozdiely sa zostavujú z najdlhšej spoločnej podpostupnosti oboch textov a dva riadky sa buď zhodujú presne, alebo vôbec. Riadok, ktorý sa zmenil, nie je v oboch textoch, takže sa uvedie ako odstránený z pôvodného textu a pridaný v upravenom.",
    },
    {
      question: "Mám použiť režim riadkov alebo režim slov?",
      answer:
        "Riadok po riadku použite pre kód, konfiguračné súbory a dáta, kde chcete čísla riadkov pre obe verzie. Slovo po slove použite pre bežný text alebo dlhé jednotlivé riadky, kde by inak zmena jedného slova označila celý riadok ako odlišný.",
    },
    {
      question: "Prečo porovnanie ukazuje prázdny riadok ako odstránený?",
      answer:
        "Text sa delí podľa nových riadkov, takže text, ktorý končí novým riadkom, má prázdny posledný riadok, ktorý druhá verzia mať nemusí. Odstráňte koncový nový riadok na jednej strane alebo tento riadok ignorujte.",
    },
    {
      question: "Posiela sa môj text na server?",
      answer:
        "Nie. Rozdiely sa počítajú vo vašom prehliadači a texty sa nenahrávajú ani neukladajú.",
    },
  ],
};
