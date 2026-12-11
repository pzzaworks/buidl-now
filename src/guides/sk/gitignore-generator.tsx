import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The outputs and counts below are asserted in
// src/tools/__tests__/gitignore-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Generátor .gitignore",
  features: [
    "16 šablón pre jazyky, frameworky, operačné systémy, editory a nástroje",
    "Kombinácia ľubovoľného počtu šablón do jedného súboru .gitignore",
    "Pravidlá opakujúce sa vo viacerých šablónach sa odstránia",
    "Skratky Vybrať všetko a Zrušiť všetko",
    "Každá šablóna si ponechá hlavičku s komentárom, ktorý uvádza jej zdroj",
    "Kopírovanie výsledku jedným kliknutím",
    "Beží vo vašom prehliadači",
  ],
  body: (
    <>
      <Section title="Vygenerujte súbor .gitignore">
        <P>
          V časti <strong>Vyberte šablóny</strong> zaškrtnite šablóny, ktoré zodpovedajú vášmu
          projektu, a stlačte <strong>Vygenerovať .gitignore</strong>. Výsledok sa zobrazí v poli{" "}
          <strong>Vygenerovaný .gitignore</strong> s tlačidlom na kopírovanie; uložte ho ako súbor
          s názvom <C>.gitignore</C> v koreni repozitára. Pri otvorení stránky sú zaškrtnuté
          Node.js, macOS a VS Code, čo pokrýva typický JavaScriptový projekt na Macu.
        </P>
        <P>
          Každá šablóna začína komentárom, napríklad <C># Node.js</C>, a šablóny sú oddelené
          prázdnym riadkom, takže stále vidíte, odkiaľ ktoré pravidlo pochádza. Zobrazia sa v
          poradí, v akom ste ich zaškrtli, nie v poradí na obrazovke. Zrušiť všetko, potom VS Code
          a potom Linux dá:
        </P>
        <Pre label="Vygenerovaný .gitignore">{`
# VS Code
.vscode/*
!.vscode/settings.json
!.vscode/tasks.json
!.vscode/launch.json
!.vscode/extensions.json
*.code-workspace
.history/

# Linux
*~
.fuse_hidden*
.directory
.Trash-*
.nfs*
`}</Pre>
        <P>
          Výstup nesleduje zaškrtávacie políčka priebežne. Po zmene výberu stlačte znova
          Vygenerovať .gitignore. Ak nie je nič zaškrtnuté, výstup sa vymaže.
        </P>
      </Section>

      <Section title="Dostupné šablóny">
        <Table
          caption="Šablóny podľa kategórie"
          head={["Kategória", "Šablóny"]}
          rows={[
            ["Jazyky", "Node.js, Python, Java, Go, Rust"],
            ["Frameworky", "React, Vue, Next.js"],
            ["Operačné systémy", "macOS, Windows, Linux"],
            ["IDE", "VS Code, JetBrains, Vim"],
            ["Nástroje", "Docker, Terraform"],
          ]}
        />
        <P>
          Šablóny sú krátke, starostlivo vybrané zoznamy v duchu kolekcie{" "}
          <Ext href="https://github.com/github/gitignore">github/gitignore</Ext> od GitHubu, nie jej
          kópie, a riadia sa jej rozhodnutiami o tom, čo zostáva sledované: Rust neignoruje{" "}
          <C>Cargo.lock</C> a Go neignoruje <C>vendor/</C>. Dobrou kombináciou je jeden jazyk,
          prípadne framework, operačné systémy, ktoré váš tím používa, a ich editory. Súbory
          operačných systémov a editorov sa hodia aj do globálneho ignore súboru (pozri nižšie),
          takže nemusia byť v každom repozitári.
        </P>
      </Section>

      <Section title="Pred commitom výsledok skontrolujte">
        <P>
          Vygenerovaný súbor je východiskový bod. Raz si ho prečítajte, pretože niektoré pravidlá
          nemusia sedieť na váš projekt:
        </P>
        <List>
          <Item>
            <strong>Rust ignoruje iba výstup buildu.</strong> <C>/target/</C> a <C>/debug/</C> sú
            ukotvené ku koreňu repozitára, tak ako ich zapisuje <C>cargo new</C>, takže priečinok
            modulu <C>src/debug</C> sa nezachytí. <C>Cargo.lock</C> zostáva sledovaný:{" "}
            <Ext href="https://doc.rust-lang.org/cargo/faq.html#why-have-cargolock-in-version-control">
              Cargo FAQ
            </Ext>{" "}
            odporúča ho predvolene commitovať, pre knižnice aj aplikácie. Crate mimo workspace s
            vlastným priečinkom <C>target</C> potrebuje vlastné pravidlo.
          </Item>
          <Item>
            <strong>Docker ignoruje iba lokálne prepisy Compose</strong>:{" "}
            <C>compose.override.yaml</C>, <C>docker-compose.override.yml</C> a ich dvojčatá s{" "}
            <C>.yml</C>/<C>.yaml</C>. Compose súbor s prepisom automaticky zlúči do{" "}
            <C>compose.yaml</C>, a preto je to obvyklé miesto pre porty a mounty jednotlivých
            vývojárov. Váš <C>compose.yaml</C> alebo <C>docker-compose.yml</C> zostáva sledovaný.
            Ak váš tím commituje spoločný prepis, tieto riadky odstráňte.
          </Item>
          <Item>
            <strong>
              Python ignoruje <C>lib/</C>, <C>build/</C> a <C>dist/</C>.
            </strong>{" "}
            Ak je váš zdrojový kód v priečinku s názvom <C>lib</C>, tieto súbory potichu zostanú
            mimo Gitu.
          </Item>
          <Item>
            <strong>Java ignoruje archívy</strong> ako <C>*.jar</C>, <C>*.zip</C> a{" "}
            <C>*.tar.gz</C>, ale znova zahŕňa <C>gradle-wrapper.jar</C>, ktorý Gradle wrapper
            potrebuje.
          </Item>
          <Item>
            <strong>Prekrývajúce sa šablóny sa deduplikujú.</strong> Pravidlo, ktoré už pridala
            skoršia šablóna, sa vynechá, rovnako ako blok komentára, ktorého pravidlá sa všetky
            zopakovali; každá šablóna si ponechá svoju hlavičku <C># Name</C>. Pri Vybrať všetko sa{" "}
            <C>.idea/</C>, <C>/build</C>, <C>.DS_Store</C> aj <C>*~</C> objavia každé iba raz.
            Keďže Git uplatní posledné zodpovedajúce pravidlo, opakovanie sa ponechá, keď by
            pravidlo <C>!</C> medzi oboma kópiami mohlo zodpovedať tým istým súborom: pri Vue a
            potom VS Code sa <C>.vscode/*</C> aj <C>!.vscode/extensions.json</C> objavia dvakrát a
            výsledok je rovnaký, ako keby sa ponechal každý riadok.
          </Item>
        </List>
        <P>
          Šablóny Node.js a Python ignorujú súbory <C>.env</C> a Node.js ignoruje aj{" "}
          <C>.env.local</C> a varianty <C>.local</C> pre jednotlivé prostredia. Tieto riadky si
          ponechajte: zabraňujú tomu, aby sa prihlasovacie údaje dostali do histórie. Ak zdieľate
          vzor ako <C>.env.example</C>, tieto vzory ho nezachytia a commitne sa.
        </P>
      </Section>

      <Section title="Ako fungujú vzory v .gitignore">
        <P>
          Pravidlá definuje{" "}
          <Ext href="https://git-scm.com/docs/gitignore">dokumentácia gitignore</Ext>. Tie, na
          ktoré vo vygenerovanom súbore narazíte:
        </P>
        <Table
          caption="Syntax vzorov gitignore"
          head={["Vzor", "Význam", "Príklad zo šablón"]}
          rows={[
            [<C key="p">*</C>, "Ľubovoľné znaky okrem /", <C key="e">*.log</C>],
            [<C key="p">**</C>, "Ľubovoľný počet adresárov", <C key="e">**/.terraform/*</C>],
            [<C key="p">?</C>, "Presne jeden znak okrem /", "Žiadny; užitočné pre názvy ako log?.txt"],
            [<C key="p">[abc]</C>, "Jeden znak z množiny alebo rozsahu", <C key="e">*.py[cod]</C>],
            ["/ na konci", "Zodpovedá iba adresárom", <C key="e">node_modules/</C>],
            ["/ na začiatku", "Ukotvené k priečinku súboru .gitignore", <C key="e">/build</C>],
            [<C key="p">!</C>, "Znova zahrnie súbor, ktorý vylúčilo skoršie pravidlo", <C key="e">!.vscode/settings.json</C>],
            [<C key="p">#</C>, "Riadok s komentárom", <C key="e"># Node.js</C>],
          ]}
        />
        <P>
          Pravidlo <C>!</C> nedokáže vrátiť súbor, ktorého nadradený adresár je ignorovaný,
          pretože Git sa do vylúčeného adresára nikdy nepozerá. Preto šablóna VS Code ignoruje{" "}
          <C>.vscode/*</C> (obsah), a nie <C>.vscode/</C> (priečinok): zdieľané súbory s
          nastaveniami sa potom dajú znova zahrnúť.
        </P>
      </Section>

      <Section title="Súbory, ktoré sú už sledované">
        <P>
          <C>.gitignore</C> ovplyvňuje iba nesledované súbory. Ak bol súbor commitnutý skôr, než ste
          pridali pravidlo, Git ho sleduje ďalej. Odstráňte ho z indexu, pričom ho necháte na
          disku, a potom commitnite:
        </P>
        <Pre label="Shell">{`
git rm --cached .env
git rm -r --cached node_modules
git check-ignore -v path/to/file   # shows which rule matches
`}</Pre>
        <P>
          Ak súbor obsahoval tajomstvo, jeho odstránenie teraz ho z histórie neodstráni: tajomstvo
          vymeňte. Pre osobné súbory, ktoré by nemali byť v žiadnom repozitári, nastavte globálny
          ignore súbor pomocou <C>git config --global core.excludesFile ~/.gitignore_global</C> a
          pre pravidlá, ktoré v jednom repozitári potrebujete iba vy, použite{" "}
          <C>.git/info/exclude</C>.
        </P>
      </Section>

      <Section title="Súkromné a offline">
        <P>
          Šablóny sú súčasťou stránky a kombinuje ich JavaScript vo vašom prehliadači. Nič o vašom
          výbere sa neposiela na server. Pri zakladaní nového repozitára sa vám môže hodiť aj{" "}
          <ToolLink id="readme-generator" locale="sk">
            generátor README
          </ToolLink>{" "}
          a{" "}
          <ToolLink id="license-generator" locale="sk">
            generátor súboru LICENSE
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako vytvoriť súbor .gitignore?",
      answer:
        "Zaškrtnite šablóny pre svoj jazyk, framework, operačný systém a editor, stlačte Vygenerovať .gitignore, skopírujte výsledok a uložte ho ako .gitignore v koreni repozitára.",
    },
    {
      question: "Prečo je súbor stále sledovaný, aj keď som ho pridal do .gitignore?",
      answer:
        "Súbor .gitignore platí iba pre nesledované súbory. Spustite na súbore git rm --cached (alebo na priečinku git rm -r --cached) a commitnite; súbor zostane na disku, ale Git ho prestane sledovať.",
    },
    {
      question: "Mám commitovať súbory .env?",
      answer:
        "Nie. Zvyčajne obsahujú prihlasovacie údaje. Šablóny Node.js a Python ignorujú .env a Node.js ignoruje aj .env.local a jeho varianty. Namiesto toho commitnite .env.example s fiktívnymi hodnotami.",
    },
    {
      question: "Môžem skombinovať viacero šablón?",
      answer:
        "Áno. Zaškrtnite ich toľko, koľko potrebujete. Spoja sa v poradí, v akom ste ich zaškrtli, každá s vlastnou hlavičkou s komentárom, a pravidlo, ktoré už pridala skoršia šablóna, sa vynechá, pokiaľ negácia medzi nimi nespôsobí, že na opakovaní záleží.",
    },
  ],
};
