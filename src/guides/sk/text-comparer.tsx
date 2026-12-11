import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every diff shown below is asserted against computeWordDiff / computeCharDiff
// in src/tools/__tests__/text-comparer.test.tsx.

export const guide: ToolGuide = {
  heading: "Porovnanie textov: nájdite rozdiely medzi dvoma textami",
  features: [
    "Porovnanie po slovách pre bežný text, e-maily a zmluvy",
    "Porovnanie po znakoch pre identifikátory, hashe a preklepy v jednom písmene",
    "Pridaný text zvýraznený zelenou, odstránený červenou s prečiarknutím",
    "Počítadlá pridaní, odstránení a nezmenených častí",
    "Beží vo vašom prehliadači, bez potreby účtu",
  ],
  body: (
    <>
      <Section title="Porovnajte dva texty online">
        <P>
          Vložte pôvodný text do prvého poľa (<strong>Pôvodný text</strong>) a zmenenú verziu do
          druhého (<strong>Upravený text</strong>), zvoľte <strong>Úroveň slov</strong> alebo{" "}
          <strong>Úroveň znakov</strong> a stlačte <strong>Porovnať texty</strong>. Výsledok
          zobrazí obe verzie zlúčené do jednej: pridaný text zelenou, odstránený text červenou a
          prečiarknutý a zvyšok bez zmeny. Nad ním tri počítadlá uvádzajú počet pridaní, odstránení
          a nezmenených častí.
        </P>
        <P>
          Je zadarmo, nepotrebuje účet a porovnanie beží vo vašom prehliadači: nástroj texty, ktoré
          vložíte, nikam neposiela ani neukladá.
        </P>
      </Section>

      <Section title="Ako porovnať dva texty">
        <List ordered>
          <Item>Vložte pôvodný text do poľa <strong>Pôvodný text</strong>.</Item>
          <Item>Vložte zmenený text do poľa <strong>Upravený text</strong>.</Item>
          <Item>
            Zvoľte <strong>Úroveň slov</strong> (predvolené) alebo <strong>Úroveň znakov</strong>.
          </Item>
          <Item>
            Stlačte <strong>Porovnať texty</strong>. Ak potom prepnete režim, stlačte ho znova, aby
            sa výsledok prepočítal.
          </Item>
          <Item>
            Prečítajte si pole <strong>Rozdiely</strong> (zelenou pridané, červenou a prečiarknuté
            odstránené) a počítadlá <strong>Pridania:</strong>, <strong>Odstránenia:</strong> a{" "}
            <strong>Nezmenené:</strong>.
          </Item>
        </List>
      </Section>

      <Section title="Porovnanie po slovách, znakoch alebo riadkoch: ktoré použiť">
        <P>
          Režim určuje, čo sa počíta ako jedna jednotka zmeny. Zvoľte ten, ktorý zodpovedá
          štruktúre vášho textu:
        </P>
        <Table
          caption="Režimy porovnania a na čo sa najlepšie hodia"
          head={["Režim", "Najlepšie pre", "Príklad"]}
          rows={[
            ["Slová (tento nástroj)", "Bežný text, e-maily, zmluvy, poznámky k vydaniu", <C key="w">brown fox</C>],
            ["Znaky (tento nástroj)", "Identifikátory, hashe, preklepy v jednom písmene, pravopis", <C key="c">0042 vs 0043</C>],
            [
              <ToolLink key="l" id="diff-viewer" locale="sk">
                Riadky (Prehliadač rozdielov)
              </ToolLink>,
              "Zdrojový kód, konfiguračné súbory, CSV, naformátovaný JSON",
              <C key="l2">jeden zmenený riadok</C>,
            ],
          ]}
        />
        <SubSection title="Režim slov">
          <P>
            Režim slov rozdelí text na slová a úseky bielych znakov a porovnáva tieto tokeny.
            Zmenené slovo sa zobrazí ako odstránené staré slovo a pridané nové slovo, čo zodpovedá
            tomu, ako ľudia čítajú úpravy viet. Interpunkcia zostáva pripojená k slovu, takže{" "}
            <C>grey.</C> a <C>gray.</C> sú dve rôzne slová.
          </P>
        </SubSection>
        <SubSection title="Režim znakov">
          <P>
            Režim znakov porovnáva po jednom znaku. Použite ho, keď je zmena vnútri slova: preklep,
            číslica v čísle faktúry, písmeno v hashi alebo adrese. Na celých vetách môže byť
            neprehľadný, pretože páruje aj jednotlivé písmená, ktoré majú dve rôzne slová náhodou
            spoločné.
          </P>
        </SubSection>
        <SubSection title="Režim riadkov (Prehliadač rozdielov)">
          <P>
            Tento nástroj nemá režim riadkov. Pre kód a konfiguračné súbory použite{" "}
            <ToolLink id="diff-viewer" locale="sk">
              porovnanie po riadkoch s číslami riadkov
            </ToolLink>
            : každý riadok označí ako pridaný (+) alebo odstránený (-) a očísluje riadky oboch
            verzií, čo potrebujete, keď má súbor stovky riadkov a zmenilo sa len niekoľko z nich.
          </P>
        </SubSection>
      </Section>

      <Section title="Ako čítať výsledok">
        <P>
          Zelený text existuje iba v upravenej verzii (pridanie). Červený prečiarknutý text
          existuje iba v pôvodnej (odstránenie). Všetko ostatné je nezmenené a zobrazí sa raz. Keď
          sa slovo nahradí, najprv sa zobrazí odstránené slovo a potom pridané.
        </P>
        <P>
          Tu je podrobný príklad v režime slov. Nižšie <C>[-x-]</C> označuje červený prečiarknutý
          text a <C>{"{+x+}"}</C> zelený text:
        </P>
        <Pre label="Režim slov">{`
Original: The quick brown fox jumps over the lazy dog.
Modified: The quick red fox jumped over the lazy dog.

Result:   The quick [-brown-]{+red+} fox [-jumps-]{+jumped+} over the lazy dog.
Counters: Additions: 2  Deletions: 2  Unchanged: 15
`}</Pre>
        <P>
          Počítadlá počítajú časti, nie riadky ani znaky textu. V režime slov je časťou jedno slovo
          alebo jeden úsek bielych znakov, takže 15 nezmenených častí tvorí 7 slov a 8 medzier medzi
          nimi. V režime znakov je časťou každý znak. Rovnaká krátka dvojica ukazuje rozdiel medzi
          režimami:
        </P>
        <Pre label="Slová a znaky">{`
Original: The colour is grey.
Modified: The color is gray.

Word:      The [-colour-]{+color+} is [-grey.-]{+gray.+}
Character: The colo[-u-]r is gr[-e-]{+a+}y.
`}</Pre>
        <P>
          Režim slov hlási dve nahradené slová (2 pridania, 2 odstránenia). Režim znakov presne
          určí konkrétne písmená: jedno odstránené <C>u</C> a jedno <C>e</C> nahradené <C>a</C> (1
          pridanie, 2 odstránenia). Pri identifikátore ako <C>INV-2024-0042</C> oproti{" "}
          <C>INV-2024-0043</C> režim znakov zobrazí <C>INV-2024-004[-2-]{"{+3+}"}</C>.
        </P>
      </Section>

      <Section title="Porovnanie súborov, zoznamov, kódu a webových stránok">
        <SubSection title="Dva textové súbory">
          <P>
            Nástroj súbory neotvára. Otvorte každý súbor v editore, skopírujte jeho obsah a vložte
            ho do dvoch polí. Funguje to pre akýkoľvek čisto textový formát: .txt, .md, .csv, logy,
            titulky. Z dokumentov Word alebo PDF musíte najprv text skopírovať.
          </P>
        </SubSection>
        <SubSection title="Dva zoznamy (na poradí nezáleží)">
          <P>
            Porovnanie textu berie ohľad na poradie: tie isté položky v inom poradí sa zobrazia ako
            zmeny. Ak chcete zistiť, ktoré e-maily, SKU alebo adresy v jednom zozname chýbajú,
            použite radšej{" "}
            <ToolLink id="list-comparer" locale="sk">
              porovnanie dvoch zoznamov
            </ToolLink>
            . Vráti položky, ktoré sú iba v zozname 1, iba v zozname 2 a v oboch.
          </P>
        </SubSection>
        <SubSection title="Kód a konfiguračné súbory">
          <P>
            Kód je usporiadaný do riadkov, takže porovnanie po riadkoch sa kontroluje ľahšie.
            Použite{" "}
            <ToolLink id="diff-viewer" locale="sk">
              Prehliadač rozdielov
            </ToolLink>
            . Pre skompilované smart kontrakty{" "}
            <ToolLink id="bytecode-differ" locale="sk">
              Porovnávač bytecode
            </ToolLink>{" "}
            porovná bytecode EVM a oddelí metadáta kompilátora na konci, ktoré sa často líšia, aj
            keď je logika rovnaká.
          </P>
        </SubSection>
        <SubSection title="Dve webové stránky">
          <P>
            Nástroj nesťahuje URL. Skopírujte viditeľný text každej stránky (alebo jej zdrojový kód,
            ak vás zaujíma značkovanie) a vložte obe verzie. Skopírovanie zdrojového kódu dvoch
            nasadení je rýchly spôsob, ako odhaliť zmenený meta tag alebo skript.
          </P>
        </SubSection>
        <SubSection title="JSON a XML">
          <P>
            Dva dokumenty JSON alebo XML s rovnakými dátami sa môžu líšiť iba medzerami a
            zalomeniami riadkov. Najprv ich oba spracujte{" "}
            <ToolLink id="json-formatter" locale="sk">
              JSON formátovačom
            </ToolLink>{" "}
            alebo{" "}
            <ToolLink id="xml-formatter" locale="sk">
              XML formátovačom
            </ToolLink>
            , aby mali rovnaké rozloženie, a potom porovnajte naformátovaný výstup, ideálne po
            riadkoch v Prehliadači rozdielov.
          </P>
        </SubSection>
      </Section>

      <Section title="Súkromie už v návrhu: spracovanie vo vašom prehliadači">
        <P>
          Porovnanie je obyčajný JavaScript bežiaci na stránke. Nástroj s vaším textom neposiela
          žiadnu sieťovú požiadavku, neukladá ho a nevytvára odkazy na zdieľanie, takže koncepty,
          zmluvy ani zákaznícke dáta, ktoré vložíte, sa nikam neodošlú ani neuložia. Nie je tu
          žiadne prihlásenie a nič sa neinštaluje. Zatvorenie alebo obnovenie karty obe polia
          vyprázdni.
        </P>
      </Section>

      <Section title="Ako porovnanie funguje">
        <P>
          Nástroj vypočíta{" "}
          <Ext href="https://en.wikipedia.org/wiki/Longest_common_subsequence_problem">
            najdlhšiu spoločnú podpostupnosť
          </Ext>{" "}
          (LCS) dvoch zoznamov tokenov: slov a úsekov bielych znakov v režime slov, znakov v režime
          znakov. Tokeny v tejto spoločnej podpostupnosti sú nezmenené. Tokeny pôvodného textu,
          ktoré v nej nie sú, sú odstránenia, a tokeny upraveného textu, ktoré v nej nie sú, sú
          pridania. Je to rovnaký princíp ako v klasickom nástroji{" "}
          <Ext href="https://en.wikipedia.org/wiki/Diff">diff</Ext>, len uplatnený na slová alebo
          znaky namiesto riadkov. Zhoda musí byť presná, takže na veľkosti písmen aj medzerách
          záleží.
        </P>
      </Section>

      <Section title="Obmedzenia, o ktorých je dobré vedieť">
        <List>
          <Item>
            <strong>Veľkosť.</strong> LCS vypĺňa tabuľku s jednou bunkou pre každú dvojicu tokenov,
            takže práca rastie so súčinom oboch dĺžok. Dva texty s 5 000 znakmi v režime znakov
            znamenajú približne 25 miliónov buniek. Strany textu nie sú problém; veľmi veľké vstupy
            sa spomalia a môžu zamraziť kartu. Režim slov zvládne dlhšie texty než režim znakov.
          </Item>
          <Item>
            <strong>Žiadne voľby ignorovania.</strong> Neexistuje prepínač na ignorovanie veľkosti
            písmen ani bielych znakov: <C>Hello</C> a <C>hello</C> sa líšia a rovnako aj jedna a
            dve medzery. Oba texty najprv znormalizujte pomocou{" "}
            <ToolLink id="case-converter" locale="sk">
              prevodníka veľkosti písmen
            </ToolLink>{" "}
            alebo{" "}
            <ToolLink id="whitespace-remover" locale="sk">
              odstraňovača bielych znakov
            </ToolLink>
            .
          </Item>
          <Item>
            <strong>Žiadne zlučovanie ani ukladanie.</strong> Nástroj zobrazuje rozdiely; verzie
            nezlučuje, neuchováva históriu ani nevytvára odkazy na porovnanie.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako porovnať dva texty online?",
      answer:
        "Vložte pôvodný text do poľa Pôvodný text a zmenenú verziu do poľa Upravený text, zvoľte Úroveň slov alebo Úroveň znakov a stlačte Porovnať texty. Pridaný text sa zobrazí zelenou, odstránený červenou s prečiarknutím a počítadlá ukážu počet pridaní, odstránení a nezmenených častí.",
    },
    {
      question: "Nahrá sa alebo uloží môj text pri porovnaní?",
      answer:
        "Nie. Porovnanie beží ako JavaScript vo vašom prehliadači. Nástroj váš text neposiela na server, neukladá ho a nevytvára odkazy na zdieľanie.",
    },
    {
      question: "Aký je rozdiel medzi porovnaním po slovách a po znakoch?",
      answer:
        "Režim slov porovnáva celé slová, takže zmenené slovo sa zobrazí ako jedno odstránené a jedno pridané slovo. Režim znakov porovnáva jednotlivé znaky a presne určí zmenené písmeno alebo číslicu, čo sa hodí na identifikátory, hashe a preklepy, no pri bežnom texte je neprehľadnejší.",
    },
    {
      question: "Môžem online porovnať dva súbory?",
      answer:
        "Áno, vložením ich obsahu: otvorte každý súbor, skopírujte text a vložte ho do dvoch polí. Nástroj sám súbory nenahráva ani neotvára. Pre kód alebo konfiguračné súbory zobrazí Prehliadač rozdielov porovnanie po riadkoch s číslami riadkov.",
    },
    {
      question: "Ako porovnať dva zoznamy a nájsť chýbajúce položky?",
      answer:
        "Použite Porovnávač zoznamov, ktorý ignoruje poradie a vráti položky, ktoré sú iba v zozname 1, iba v zozname 2 a v oboch. Porovnanie textu je citlivé na poradie, takže preusporiadané položky hlási ako zmeny.",
    },
    {
      question: "Môžem porovnať dve webové stránky?",
      answer:
        "Nie podľa URL: nástroj stránky nesťahuje. Skopírujte viditeľný text alebo zdrojový kód každej stránky a vložte obe verzie, aby ste videli, čo sa zmenilo.",
    },
    {
      question: "Existuje limit veľkosti?",
      answer:
        "Pevný limit neexistuje, porovnanie však vo vašom prehliadači zostavuje tabuľku, ktorej veľkosť je súčinom dĺžok oboch vstupov. Strany textu sa porovnajú rýchlo; veľmi dlhé vstupy, najmä v režime znakov, sa spomalia a môžu zamraziť kartu.",
    },
    {
      question: "Ignoruje veľkosť písmen alebo nadbytočné medzery?",
      answer:
        "Nie. Zhoda musí byť presná, takže zmena veľkosti písmen alebo počtu medzier sa počíta ako rozdiel. Ak vám na týchto zmenách nezáleží, oba texty najprv znormalizujte prevodníkom veľkosti písmen alebo odstraňovačom bielych znakov.",
    },
  ],
};
