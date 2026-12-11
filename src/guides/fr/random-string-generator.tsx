import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The character sets, limits, messages and bit counts below are asserted in
// src/tools/__tests__/random-string-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Générateur de chaîne aléatoire : tokens, hex et clés d'API",
  features: [
    "Jeux de caractères Alphanumérique, Hex, Numérique et Personnalisé",
    "Jeu personnalisé composé de minuscules, majuscules, chiffres et symboles",
    "Longueur de 1 à 512 caractères, 32 par défaut",
    "Génération en lot, de 1 à 100 chaînes à la fois",
    "Caractères aléatoires uniformes issus de crypto.getRandomValues, sans biais de modulo",
  ],
  body: (
    <>
      <Section title="Générer des chaînes aléatoires">
        <P>
          Choisissez un <strong>Type de caractères</strong>, réglez <strong>Longueur (1-512)</strong>{" "}
          et <strong>Nombre de chaînes (1-100)</strong>, puis cliquez sur{" "}
          <strong>Générer une chaîne</strong> (ou <strong>Générer des chaînes</strong> si vous en
          demandez plus d&apos;une). Une chaîne unique apparaît dans un seul champ avec un bouton
          de copie ; plusieurs chaînes apparaissent une par ligne, et le bouton de copie les copie
          toutes.
        </P>
        <P>
          La longueur commence à 32. Les deux champs n&apos;acceptent que des nombres entiers :
          une longueur de 0, un champ vide ou une valeur supérieure à 512 affiche{" "}
          <strong>La longueur doit être un nombre entier de 1 à 512.</strong> sous le champ, et le
          nombre affiche{" "}
          <strong>Le nombre de chaînes doit être un nombre entier de 1 à 100.</strong> de la même
          façon. Tant qu&apos;un champ est invalide, cliquer sur le bouton ne génère rien et
          efface la sortie précédente.
        </P>
      </Section>

      <Section title="Jeux de caractères">
        <Table
          caption="Types de caractères, leurs caractères et l'entropie par caractère"
          head={["Type de caractères", "Caractères", "Taille du jeu", "Bits par caractère"]}
          rows={[
            ["Alphanumérique (par défaut)", <C key="c">a-z A-Z 0-9</C>, "62", "5,95"],
            ["Hex", <C key="c">0-9 a-f</C>, "16", "4"],
            ["Numérique", <C key="c">0-9</C>, "10", "3,32"],
            ["Personnalisé, les quatre cochées", <C key="c">{"a-z A-Z 0-9 !@#$%^&*()_+-=[]{}|;:,.<>?"}</C>, "88", "6,46"],
          ]}
        />
        <P>
          <strong>Personnalisé</strong> affiche quatre cases sous{" "}
          <strong>Inclure les caractères</strong> : Minuscules, Majuscules et Chiffres sont
          cochées au départ, Symboles ne l&apos;est pas. Le jeu de symboles comprend les 26
          caractères <C>{"!@#$%^&*()_+-=[]{}|;:,.<>?"}</C>. La sortie Hex est en minuscules et
          n&apos;a pas de préfixe <C>0x</C>.
        </P>
        <P>
          Chaque caractère est tiré avec{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues">
            crypto.getRandomValues
          </Ext>
          , et les tirages qui rendraient certains caractères plus probables que d&apos;autres
          sont rejetés et refaits, donc chaque caractère du jeu a exactement la même probabilité.
          C&apos;est le même générateur que celui du{" "}
          <ToolLink id="password-generator" locale="fr">générateur de mots de passe</ToolLink>.
        </P>
      </Section>

      <Section title="Quelle longueur pour un token ?">
        <P>
          L&apos;entropie vaut longueur × bits par caractère. 128 bits est un objectif courant
          pour les tokens qui ne doivent pas pouvoir être devinés, et la{" "}
          <Ext href="https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html">
            OWASP Session Management Cheat Sheet
          </Ext>{" "}
          demande au moins 64 bits pour un identifiant de session.
        </P>
        <Table
          caption="Longueurs courantes et leur entropie"
          head={["Réglage", "Entropie", "Usage typique"]}
          rows={[
            ["Numérique, 6 caractères", "environ 19,9 bits", "Codes à usage unique, uniquement avec une limitation de débit"],
            ["Hex, 32 caractères", "128 bits (16 octets)", "Identifiants de requête, tokens CSRF"],
            ["Alphanumérique, 22 caractères", "environ 131 bits", "Plus courte chaîne alphanumérique au-dessus de 128 bits"],
            ["Alphanumérique, 32 caractères (par défaut)", "environ 190,5 bits", "Clés d'API, tokens de session"],
            ["Hex, 64 caractères", "256 bits (32 octets)", "Secrets de signature, clés de chiffrement en configuration"],
          ]}
        />
        <P>
          Deux caractères hex forment un octet, donc quand une bibliothèque demande un secret de
          32 octets en hex, générez 64 caractères hex.
        </P>
      </Section>

      <Section title="Cas particuliers">
        <List>
          <Item>
            <strong>Zéros initiaux.</strong> Les chaînes Numérique et Hex peuvent commencer par{" "}
            <C>0</C>. Stockez-les comme du texte ; enregistrer <C>000123</C> dans une colonne
            d&apos;entiers ou un tableur le transforme en <C>123</C>.
          </Item>
          <Item>
            <strong>Symboles dans les fichiers de configuration.</strong> <C>$</C>, <C>#</C> et{" "}
            <C>&amp;</C> peuvent être interprétés comme des variables, des commentaires ou des
            séparateurs dans les shells, les fichiers <C>.env</C> et les URL. Alphanumérique ou
            Hex évite ce problème.
          </Item>
          <Item>
            <strong>Jeu Personnalisé vide.</strong> Si toutes les cases sont décochées, il
            n&apos;y a rien dans lequel tirer, donc l&apos;outil affiche{" "}
            <strong>Sélectionnez au moins un jeu de caractères pour générer une chaîne.</strong> et
            ne génère rien tant que vous ne cochez pas une case.
          </Item>
          <Item>
            <strong>Pas uniques par construction.</strong> Les chaînes aléatoires ne sont uniques
            qu&apos;en pratique, et les courtes se répètent plus tôt qu&apos;on ne le pense. Pour
            des identifiants, ajoutez une contrainte d&apos;unicité ou utilisez le{" "}
            <ToolLink id="uuid-generator" locale="fr">générateur d&apos;UUID</ToolLink> ou le{" "}
            <ToolLink id="nanoid-generator" locale="fr">générateur de Nano ID</ToolLink>.
          </Item>
        </List>
      </Section>

      <Section title="La même chose en code">
        <P>
          Quand un script ou un pipeline de déploiement a besoin d&apos;un secret, créez-le là où
          il est utilisé au lieu de le copier depuis une page web :
        </P>
        <Pre label="Shell (OpenSSL)">{`openssl rand -hex 32`}</Pre>
        <Pre label="Node.js">{`import { randomBytes } from "node:crypto";

const secret = randomBytes(32).toString("hex"); // 64 hex characters`}</Pre>
        <P>
          Les deux affichent 64 caractères hex, comme le type Hex avec une longueur de 64.
        </P>
      </Section>

      <Section title="Privé par défaut">
        <P>
          Les chaînes sont générées dans votre navigateur et ne sont ni envoyées à un serveur ni
          stockées. Recharger la page les fait disparaître, donc copiez d&apos;abord ce dont vous
          avez besoin. Pour calculer l&apos;empreinte d&apos;une valeur existante au lieu
          d&apos;en créer une nouvelle, utilisez le{" "}
          <ToolLink id="hash-generator" locale="fr">générateur de hash</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment générer une clé d'API aléatoire ?",
      answer:
        "Choisissez Alphanumérique, gardez la longueur à 32 et cliquez sur Générer une chaîne. Cela donne environ 190 bits d'entropie. Choisissez Hex avec une longueur de 64 si le système attend une clé de 32 octets en hex.",
    },
    {
      question: "Les chaînes sont-elles cryptographiquement sûres ?",
      answer:
        "Oui. Chaque caractère est tiré avec crypto.getRandomValues, la source aléatoire cryptographiquement sûre du navigateur, avec un échantillonnage par rejet pour que chaque caractère du jeu ait la même probabilité.",
    },
    {
      question: "Comment inclure des symboles ?",
      answer:
        "Choisissez Personnalisé et cochez Symboles. Le jeu de symboles est !@#$%^&*()_+-=[]{}|;:,.<>? et peut être combiné avec les minuscules, les majuscules et les chiffres.",
    },
    {
      question: "Combien de chaînes puis-je générer à la fois ?",
      answer:
        "Jusqu'à 100, chacune pouvant atteindre 512 caractères. Elles apparaissent une par ligne et un seul bouton de copie les copie toutes.",
    },
  ],
};
