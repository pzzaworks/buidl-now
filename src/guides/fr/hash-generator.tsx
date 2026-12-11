import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every digest below is asserted in src/tools/__tests__/hash-generator-guide.test.tsx
// against the tool itself; the shell outputs match the same values.

export const guide: ToolGuide = {
  heading: "Générateur de hash : MD5, SHA-1, SHA-256 et SHA-512 en ligne",
  features: [
    "MD5, SHA-1, SHA-256 et SHA-512 du même texte en une seule fois",
    "Empreintes mises à jour pendant la saisie",
    "Texte encodé en UTF-8 avant le hachage",
    "Sortie hexadécimale en minuscules avec un bouton de copie par algorithme",
    "Fonctionne dans votre navigateur",
  ],
  body: (
    <>
      <Section title="Hacher un texte avec quatre algorithmes à la fois">
        <P>
          Saisissez ou collez votre texte dans <strong>Texte d&apos;entrée</strong> et les quatre
          champs sous <strong>Hachages</strong> se remplissent pendant la saisie : MD5, SHA-1, SHA-256
          et SHA-512, chacun en hexadécimal minuscule avec son propre bouton de copie.{" "}
          <strong>Générer</strong> recalcule les empreintes du texte actuel et{" "}
          <strong>Réinitialiser</strong> efface tout. Une entrée vide n&apos;affiche aucune empreinte.
        </P>
        <P>
          Le texte est encodé en UTF-8 avant le hachage, ce que font la plupart des outils en ligne de
          commande et des langages de programmation avec une chaîne. L&apos;outil ne hache que du
          texte ; il ne permet pas d&apos;envoyer un fichier, donc pour la somme de contrôle d&apos;un
          fichier téléchargé, utilisez les commandes plus bas.
        </P>
        <Pre label="Entrée : Hello, World!">{`
MD5      65a8e27d8879283831b664bd8b7f0ad4
SHA-1    0a0a9f2a6772942557ab5355d76af442f8f65e01
SHA-256  dffd6021bb2bd5b0af676290809ec3a53191dd81c7f70a4b28688a362182986f
SHA-512  374d794a95cdcfd8b35993185fef9ba368f160d8daf432d08ba9f1ed1e5abe6cc69291e0fa2fe0006a52570ef18c19def4e617c33ce52ef0a6e5fbe318cb0387
`}</Pre>
      </Section>

      <Section title="Les quatre algorithmes comparés">
        <Table
          caption="Algorithmes de hachage proposés par l'outil"
          head={["Algorithme", "Taille de l'empreinte", "Caractères hex", "Défini dans", "Résistance aux collisions"]}
          rows={[
            [
              "MD5",
              "128 bits",
              "32",
              <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc1321">RFC 1321</Ext>,
              "Cassé : des collisions peuvent être produites sur du matériel ordinaire",
            ],
            [
              "SHA-1",
              "160 bits",
              "40",
              <Ext key="s" href="https://csrc.nist.gov/pubs/fips/180-4/upd1/final">FIPS 180-4</Ext>,
              "Cassé : des collisions pratiques ont été publiées",
            ],
            ["SHA-256", "256 bits", "64", "FIPS 180-4 (SHA-2)", "Aucune attaque pratique connue"],
            ["SHA-512", "512 bits", "128", "FIPS 180-4 (SHA-2)", "Aucune attaque pratique connue"],
          ]}
        />
        <P>
          MD5 et SHA-1 restent valables comme sommes de contrôle contre une corruption accidentelle,
          et de nombreuses pages de téléchargement et d&apos;anciens systèmes les publient encore. Ils
          ne sont pas sûrs là où quelqu&apos;un pourrait fabriquer deux entrées différentes ayant le
          même hash, comme pour des signatures ou des certificats.{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc6151">RFC 6151</Ext> décrit les faiblesses de
          MD5, et le NIST est en train de{" "}
          <Ext href="https://csrc.nist.gov/news/2022/nist-transitioning-away-from-sha-1-for-all-apps">
            retirer SHA-1
          </Ext>{" "}
          pour toutes les applications. Choisissez SHA-256 pour tout nouveau projet, ou SHA-512 quand
          un format ou un protocole exige l&apos;empreinte plus longue.
        </P>
      </Section>

      <Section title="Pourquoi votre hash ne correspond pas">
        <P>
          Un hash change complètement dès qu&apos;un seul octet de l&apos;entrée change : une
          différence signifie donc presque toujours que l&apos;entrée n&apos;est pas identique octet
          par octet. Changer une seule lettre suffit : le SHA-256 de <C>Hello, world!</C> est{" "}
          <C>315f5bdb76d0…</C>, rien à voir avec le <C>dffd6021bb2b…</C> de <C>Hello, World!</C>{" "}
          ci-dessus. Les suspects habituels :
        </P>
        <List>
          <Item>
            <strong>Un retour à la ligne final.</strong> <C>echo</C> ajoute un saut de ligne, il hache
            donc <C>hello\n</C> et non <C>hello</C>. Utilisez <C>printf</C> ou <C>echo -n</C> en ligne
            de commande, et vérifiez que votre éditeur n&apos;a pas ajouté de saut de ligne à la fin.
          </Item>
          <Item>
            <strong>Espaces et casse.</strong> Une espace au début ou à la fin, une tabulation au lieu
            d&apos;espaces ou une autre capitalisation comptent toutes comme une entrée différente.
          </Item>
          <Item>
            <strong>Encodage des caractères.</strong> Cet outil hache de l&apos;UTF-8, donc <C>é</C>{" "}
            correspond aux deux octets <C>c3 a9</C>. Un programme qui encode le même texte en Latin-1
            ou en UTF-16 hache d&apos;autres octets et obtient une autre empreinte.
          </Item>
          <Item>
            <strong>Casse de l&apos;hexadécimal.</strong> Certains outils affichent l&apos;hexadécimal
            en majuscules. <C>2CF24D…</C> et <C>2cf24d…</C> sont la même empreinte, comparez-les donc
            sans tenir compte de la casse.
          </Item>
        </List>
        <Pre label="Shell (macOS, Linux)">{`
$ printf 'hello' | shasum -a 256
2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824  -

$ echo 'hello' | shasum -a 256
5891b5b522d5df086d0ff0b110fbd9d21bb4fc7163af34d08286a2e846f6be03  -
`}</Pre>
        <P>
          La première ligne correspond à ce que l&apos;outil affiche pour <C>hello</C>. La seconde est
          le hash de <C>hello</C> suivi d&apos;un retour à la ligne.
        </P>
      </Section>

      <Section title="Vérifier un fichier téléchargé">
        <P>
          Pour vérifier un téléchargement par rapport à une somme de contrôle publiée, hachez le
          fichier localement et comparez. Sous macOS et Linux, lancez <C>shasum -a 256 file.zip</C>{" "}
          (ou <C>sha256sum file.zip</C>), et dans Windows PowerShell, lancez{" "}
          <C>Get-FileHash file.zip -Algorithm SHA256</C>. Une somme de contrôle hébergée sur le même
          serveur que le fichier ne détecte que les téléchargements corrompus ; une somme de contrôle
          signée ou un hash publié ailleurs protège aussi contre un serveur compromis.
        </P>
      </Section>

      <Section title="Ne hachez pas de mots de passe avec cet outil">
        <P>
          MD5, SHA-1 et les fonctions SHA-2 sont conçus pour être rapides, exactement ce que vous ne
          voulez pas pour des mots de passe stockés : un attaquant disposant d&apos;une table qui a
          fuité peut tester des milliards de candidats par seconde, et le hash non salé d&apos;un mot
          de passe courant peut être retrouvé directement. Stockez les mots de passe avec une fonction
          de hachage de mots de passe lente et salée comme Argon2id, scrypt ou bcrypt, comme le
          recommande l&apos;
          <Ext href="https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html">
            OWASP Password Storage Cheat Sheet
          </Ext>
          . Pour créer le mot de passe lui-même, utilisez le{" "}
          <ToolLink id="password-generator" locale="fr">
            générateur de mots de passe
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Le hachage dans le Web3 : Keccak-256 n'est pas SHA-256">
        <P>
          Ethereum hache avec Keccak-256, la soumission Keccak d&apos;origine. Il diffère à la fois de
          SHA-256 et du SHA3-256 standardisé, si bien qu&apos;aucune des empreintes de cette page ne
          correspondra à un hash Ethereum. Utilisez pour cela l&apos;
          <ToolLink id="keccak-hash" locale="fr">
            outil de hash Keccak-256
          </ToolLink>
          , ou le{" "}
          <ToolLink id="function-selector" locale="fr">
            calculateur de sélecteur de fonction
          </ToolLink>{" "}
          et l&apos;
          <ToolLink id="event-topic" locale="fr">
            outil de topic d&apos;événement
          </ToolLink>{" "}
          pour les 4 premiers octets et le hash complet d&apos;une signature Solidity.
        </P>
      </Section>

      <Section title="Privé par défaut">
        <P>
          Les hashs sont calculés dans votre navigateur avec la bibliothèque crypto-js. Votre texte
          n&apos;est ni envoyé à un serveur ni stocké. Si vous avez besoin de valeurs aléatoires
          plutôt que d&apos;empreintes d&apos;une entrée connue, le{" "}
          <ToolLink id="random-string-generator" locale="fr">
            générateur de chaînes aléatoires
          </ToolLink>{" "}
          crée des jetons hexadécimaux ou alphanumériques.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment générer un hash SHA-256 en ligne ?",
      answer:
        "Saisissez ou collez votre texte dans Texte d'entrée. L'empreinte SHA-256 apparaît pendant la saisie, avec MD5, SHA-1 et SHA-512, et chacune a un bouton de copie.",
    },
    {
      question: "Pourquoi mon hash diffère-t-il de celui qu'affiche mon terminal ?",
      answer:
        "Généralement parce que l'entrée n'est pas exactement la même. echo ajoute un retour à la ligne final, utilisez donc printf ou echo -n. Des espaces en trop, une casse différente et un autre encodage de texte changent aussi le hash. Cet outil hache le texte en UTF-8.",
    },
    {
      question: "MD5 ou SHA-1 sont-ils encore sûrs ?",
      answer:
        "Les deux conviennent pour détecter une corruption accidentelle, mais tous deux subissent des attaques par collision pratiques : ne les utilisez donc pas pour des signatures, des certificats ou tout ce qu'un attaquant pourrait falsifier. Utilisez plutôt SHA-256 ou SHA-512.",
    },
    {
      question: "Puis-je hacher un fichier avec cet outil ?",
      answer:
        "Non, il ne hache que du texte. Pour un fichier, lancez shasum -a 256 ou sha256sum sous macOS et Linux, ou Get-FileHash dans Windows PowerShell.",
    },
    {
      question: "Un hash peut-il être inversé ?",
      answer:
        "Pas directement : les fonctions de hachage sont à sens unique. Mais des entrées courtes ou courantes, comme des mots de passe simples, peuvent être retrouvées en devinant et en comparant, c'est pourquoi de simples hashs ne sont pas un moyen sûr de stocker des mots de passe.",
    },
  ],
};
