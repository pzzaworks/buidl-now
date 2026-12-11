import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every border-radius and Tailwind value below is asserted in
// src/tools/__tests__/border-radius-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Generátor CSS border-radius pre zaoblené rohy",
  features: [
    "Posuvník pre každý roh alebo všetky štyri prepojené",
    "Jednotky px, % a rem, prepočítané pri prepnutí",
    "12 predvolieb, od hranatých rohov po tvary blob a leaf",
    "Najkratší zápis skratky border-radius, od jednej po štyri hodnoty",
    "Vlastnosti jednotlivých rohov a trieda Tailwind",
    "Živý náhľad s nastaviteľnou farbou a veľkosťou",
  ],
  body: (
    <>
      <Section title="Zaoblenie rohov elementu">
        <P>
          V poli <strong>Jednotka</strong> zvoľte px, % alebo rem a posúvajte posuvníky{" "}
          <strong>Vľavo hore</strong>, <strong>Vpravo hore</strong>, <strong>Vľavo dole</strong> a{" "}
          <strong>Vpravo dole</strong>. Kým je zaškrtnuté <strong>Prepojiť všetky rohy</strong>,
          pohyb ktoréhokoľvek posuvníka nastaví na danú hodnotu všetky štyri rohy; po
          odškrtnutí môžete tvarovať každý roh zvlášť. Posuvníky idú pri px a % do 100 v celých
          číslach a pri rem do 10 v krokoch po 0.125rem, takže hodnoty ako <C>0.375rem</C> a{" "}
          <C>0.5rem</C> sú na posuvníku dostupné.
        </P>
        <P>
          <strong>Náhľad</strong> zobrazuje štvorec vo farbe z poľa <strong>Farba náhľadu</strong>,
          široký 50 až 250px podľa nastavenia <strong>Veľkosť náhľadu</strong>. Výsledok dostanete
          v troch podobách. S počiatočnou hodnotou 12px na každom rohu:
        </P>
        <Pre label="CSS kód / Vlastnosti jednotlivých rohov / Tailwind trieda">{`
border-radius: 12px;

border-top-left-radius: 12px;
border-top-right-radius: 12px;
border-bottom-left-radius: 12px;
border-bottom-right-radius: 12px;

rounded-[12px]
`}</Pre>
      </Section>

      <Section title="Ako sa zapisuje skratka">
        <P>
          <C>border-radius</C> prijíma jednu až štyri hodnoty, ako definuje{" "}
          <Ext href="https://www.w3.org/TR/css-backgrounds-3/#border-radius">
            CSS Backgrounds and Borders Module Level 3
          </Ext>
          . Chýbajúce hodnoty sa skopírujú z protiľahlého rohu a nástroj vždy zapíše najkratší
          tvar, ktorý dáva rovnaký tvar:
        </P>
        <Table
          caption="Tvary skratky border-radius"
          head={["Hodnoty", "Rohy", "Príklad z nástroja"]}
          rows={[
            ["1", "Všetky štyri", <C key="e">12px</C>],
            ["2", "Vľavo hore a vpravo dole, potom vpravo hore a vľavo dole", <C key="e">30px 70px</C>],
            ["3", "Vľavo hore, potom vpravo hore a vľavo dole, potom vpravo dole", <C key="e">20px 12px 4px</C>],
            ["4", "Vľavo hore, vpravo hore, vpravo dole, vľavo dole (v smere hodinových ručičiek)", <C key="e">20px 12px 4px 0px</C>],
          ]}
        />
        <P>
          Všimnite si poradie. Tvar so štyrmi hodnotami ide v smere hodinových ručičiek od ľavého
          horného rohu, ale posuvníky na obrazovke sú usporiadané do mriežky, kde je Vľavo dole
          pred Vpravo dole. Pri porovnávaní s CSS sa riaďte názvami rohov, nie polohou
          posuvníka.
        </P>
        <P>
          Keď sa rohy líšia, pole Tailwind uvádza jednu triedu na roh, napríklad{" "}
          <C>rounded-tl-[20px] rounded-tr-[12px] rounded-br-[4px] rounded-bl-[0px]</C>.
        </P>
      </Section>

      <Section title="Predvoľby">
        <Table
          caption="Predvoľby a CSS, ktoré dávajú"
          head={["Predvoľba", "border-radius"]}
          rows={[
            ["none, sm, md, lg, xl, 2xl", <C key="v">0px, 4px, 8px, 12px, 16px, 24px</C>],
            ["full", <C key="v">9999px</C>],
            ["pill", <C key="v">9999px</C>],
            ["blob-1", <C key="v">30% 70%</C>],
            ["blob-2", <C key="v">60% 40%</C>],
            ["ticket", <C key="v">8px 8px 0px 0px</C>],
            ["leaf", <C key="v">0% 50%</C>],
          ]}
        />
        <P>
          Každá predvoľba nastaví okrem hodnôt aj vlastnú jednotku, bez ohľadu na to, aká jednotka
          bola zvolená predtým, takže ticket vždy dá <C>8px 8px 0px 0px</C>. Tvary blob a leaf
          používajú %, aby si zachovali proporcie pri akejkoľvek veľkosti elementu; ostatné
          používajú px. Full a pill dávajú rovnaké CSS: full zodpovedá názvu <C>rounded-full</C> z
          Tailwindu, pill pomenúva tvar, ktorý vznikne na širokom elemente.
        </P>
        <P>
          Predvoľby so štyrmi rovnakými rohmi ponechajú <strong>Prepojiť všetky rohy</strong> tak,
          ako ste ho nastavili. Blob-1, blob-2, ticket a leaf majú nerovnaké rohy, preto ho
          odškrtnú: ďalší pohyb posuvníka potom zmení iba daný roh namiesto toho, aby tvar
          splošťoval na jednu hodnotu. Ak po predvoľbe ticket posuniete Vľavo hore na 16, dostanete{" "}
          <C>16px 8px 0px 0px</C>.
        </P>
      </Section>

      <Section title="Pilulka, kruh a percentá">
        <P>
          Percentuálny polomer sa meria voči vlastnej veľkosti elementu: vodorovne voči jeho šírke
          a zvisle voči jeho výške. Na štvorcovom náhľade <C>50%</C> vytvorí kruh, ale na širokom
          tlačidle vytvorí elipsu, nie pilulku. Pre skutočný tvar pilulky s rovnými bokmi a
          zaoblenými koncami používa predvoľba pill veľmi veľkú dĺžku, <C>9999px</C>. Keď by sa
          krivky susedných rohov prekrývali, prehliadače zmenšia všetky polomery, kým sa nezmestia,
          ako opisujú pravidlá{" "}
          <Ext href="https://www.w3.org/TR/css-backgrounds-3/#corner-overlap">corner overlap</Ext>{" "}
          v špecifikácii, takže každý koniec sa stane polkruhom.
        </P>
      </Section>

      <Section title="Prepínanie jednotiek">
        <P>
          Zmena jednotky prepočíta polomer tak, aby si roh zachoval veľkosť. px a rem sa
          prepočítavajú s predvolenou koreňovou veľkosťou písma 16px: počiatočných <C>12px</C> sa
          zmení na <C>0.75rem</C> a späť. Percento závisí od veľkosti elementu, ktorú nástroj
          nemôže poznať, takže % sa prepočítava voči štvorcu náhľadu: <C>12px</C> je <C>8%</C> z
          predvoleného 150px náhľadu a <C>6%</C>, keď je <strong>Veľkosť náhľadu</strong> 200px.
          Ak chcete presnú zhodu, pred prepnutím na % alebo z % nastavte Veľkosť náhľadu na
          veľkosť vášho elementu.
        </P>
        <P>
          Percentá sú obmedzené maximom posuvníka 100%, takže <C>9999px</C> z predvoľby pill sa
          zmení na <C>100%</C>, čo nakreslí kruh alebo elipsu, nie pilulku. Pilulky ponechajte v
          px alebo rem.
        </P>
      </Section>

      <Section title="Časté chyby">
        <List>
          <Item>
            <strong>rem a vlastná koreňová veľkosť.</strong> Prepočet medzi px a rem predpokladá
            koreňovú veľkosť písma 16px. Ak váš web nastavuje na <C>html</C> iný{" "}
            <C>font-size</C>, polomer v rem bude väčší alebo menší než hodnota v px, z ktorej
            vznikol.
          </Item>
          <Item>
            <strong>Eliptické rohy.</strong> Syntax s lomkou, napríklad <C>50% / 30%</C>, nastavuje
            rôzne vodorovné a zvislé polomery. Je to platné CSS, ale tento nástroj ho negeneruje.
          </Item>
          <Item>
            <strong>Obsah vytŕčajúci von.</strong> Zaoblené rohy neorezávajú potomkov, napríklad
            obrázky. Pridajte zaoblenému elementu <C>overflow: hidden</C> alebo zaoblite aj
            potomka.
          </Item>
        </List>
      </Section>

      <Section title="Súvisiace nástroje">
        <P>
          <C>box-shadow</C> sleduje zaoblené rohy, takže hĺbku pridáte ďalej pomocou{" "}
          <ToolLink id="box-shadow-generator" locale="sk">
            generátora box-shadow
          </ToolLink>
          . Tvar vyplňte pomocou{" "}
          <ToolLink id="gradient-generator" locale="sk">
            generátora prechodov
          </ToolLink>{" "}
          alebo vytvorte zaoblenú ikonu webu v{" "}
          <ToolLink id="favicon-generator" locale="sk">
            generátore favicon
          </ToolLink>
          , ktorý má vlastný posuvník polomeru rohov.
        </P>
      </Section>

      <Section title="Súkromné v predvolenom nastavení">
        <P>
          CSS sa zostavuje a zobrazuje v náhľade vo vašom prehliadači. Nástroj nerobí žiadne
          sieťové požiadavky a nič neukladá; opätovné načítanie stránky ho vráti na 12px.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako zaobliť iba niektoré rohy?",
      answer:
        "Odškrtnite Prepojiť všetky rohy a posuňte posuvník každého rohu, ktorý chcete zaobliť. Pole CSS kód potom zobrazí najkratšiu skratku border-radius, napríklad 8px 8px 0px 0px pre zaoblené iba horné rohy.",
    },
    {
      question: "V akom poradí sú štyri hodnoty border-radius?",
      answer:
        "V smere hodinových ručičiek od ľavého horného rohu: vľavo hore, vpravo hore, vpravo dole, vľavo dole. Pri dvoch hodnotách platí prvá pre ľavý horný a pravý dolný roh a druhá pre pravý horný a ľavý dolný roh.",
    },
    {
      question: "Ako pomocou border-radius vytvoriť tlačidlo v tvare pilulky?",
      answer:
        "Použite veľmi veľkú dĺžku, napríklad 9999px, ktorú dáva predvoľba pill. Prehliadače zmenšia polomery, ktoré by sa prekrývali, takže z koncov sa stanú polkruhy. 50% dá na širokom elemente elipsu, nie pilulku.",
    },
    {
      question: "Môžem border-radius skopírovať ako triedu Tailwind?",
      answer:
        "Áno. Pole Tailwind trieda zobrazí triedu s ľubovoľnou hodnotou, napríklad rounded-[12px], keď sú všetky rohy rovnaké, alebo po jednej triede rounded-tl, rounded-tr, rounded-br a rounded-bl na každý roh, keď sa líšia.",
    },
  ],
};
