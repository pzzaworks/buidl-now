import type { ToolGuide } from "@/guides/types";
import { C, Ext, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

export const guide: ToolGuide = {
  heading: "Générateur d'UUID : UUID v4 aléatoires en ligne",
  features: [
    "Génère des UUID aléatoires de version 4",
    "Génération en masse, de 1 à 100 UUID à la fois",
    "Aléa cryptographiquement sûr via crypto.randomUUID()",
    "Un UUID par ligne, tout copier en un clic",
  ],
  body: (
    <>
      <Section title="Générer des UUID">
        <P>
          Indiquez combien d&apos;UUID il vous faut, de 1 à 100, et cliquez sur{" "}
          <strong>Générer</strong>. Un seul UUID apparaît dans un champ unique ; plusieurs
          apparaissent à raison d&apos;un par ligne, prêts à être collés dans du code, des
          fixtures, des fichiers de seed ou des lignes de base de données. Le bouton de copie
          copie toute la liste. Un nombre supérieur à 100 est ramené à 100, et 0 ou un champ vide
          donne un seul UUID.
        </P>
        <P>
          Chaque valeur est un UUID aléatoire de version 4 issu de{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/Crypto/randomUUID">
            crypto.randomUUID()
          </Ext>{" "}
          du navigateur, qui puise dans un générateur de nombres aléatoires cryptographiquement
          sûr. Les UUID sont créés dans votre navigateur et l&apos;outil ne les envoie ni ne les
          stocke.
        </P>
      </Section>

      <Section title="À quoi ressemble un UUID v4">
        <P>
          Un UUID fait 128 bits, écrits sous forme de 32 chiffres hexadécimaux en cinq groupes,
          8-4-4-4-12, soit 36 caractères avec les tirets. Dans un UUID de version 4, seuls deux
          emplacements sont fixes :
        </P>
        <Pre label="Structure">{`550e8400-e29b-41d4-a716-446655440000
xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
              ^    ^
              |    y = 8, 9, a or b (variant)
              4 = version`}</Pre>
        <Table
          caption="Parties d'un UUID v4"
          head={["Partie", "Dans l'exemple", "Signification"]}
          rows={[
            ["Premier chiffre du groupe 3", <C key="v">4</C>, "Version 4 : aléatoire"],
            [
              "Premier chiffre du groupe 4",
              <C key="y">a</C>,
              "Bits de variante 10, donc ce chiffre vaut toujours 8, 9, a ou b",
            ],
            ["Les 30 autres chiffres et les 2 bits de poids faible de y", "Hex aléatoire", "122 bits aléatoires"],
          ]}
        />
        <P>
          128 bits moins 4 bits de version moins 2 bits de variante laissent 122 bits aléatoires.
          Les deux champs sont définis dans la{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc9562">RFC 9562</Ext>, qui a remplacé la RFC
          4122 en 2024.
        </P>
      </Section>

      <Section title="Deux UUID peuvent-ils entrer en collision ?">
        <P>
          En théorie oui, en pratique non. Avec 2<sup>122</sup> valeurs possibles (environ 5,32 ×
          10<sup>36</sup>), le paradoxe des anniversaires indique qu&apos;il faut environ la racine
          carrée de ce nombre d&apos;UUID avant qu&apos;une répétition devienne probable :
        </P>
        <Pre label="Borne des anniversaires">{`n ≈ sqrt(2 × 2^122 × ln 2) ≈ 2.71 × 10^18`}</Pre>
        <P>
          Cela représente environ 2,71 trillions d&apos;UUID v4 pour 50 % de chances
          d&apos;une seule collision, soit environ 86 ans à générer un milliard d&apos;UUID chaque
          seconde. Même avec 103 billions d&apos;UUID, la probabilité d&apos;une quelconque
          collision reste d&apos;environ une sur un milliard.
        </P>
        <P>
          Ces chiffres supposent une bonne source d&apos;aléa. Un générateur faible comme{" "}
          <C>Math.random()</C> peut se répéter bien plus tôt, c&apos;est pourquoi cet outil
          utilise <C>crypto.randomUUID()</C>.
        </P>
      </Section>

      <Section title="UUID v4, v7 ou v1 comme clés de base de données">
        <Table
          caption="Comparaison des versions d'UUID"
          head={["Version", "Construit à partir de", "Trié par date", "Point d'attention"]}
          rows={[
            ["v4", "122 bits aléatoires", "Non", "Les insertions aléatoires se dispersent dans un index B-tree"],
            [
              "v7",
              "Temps Unix sur 48 bits en millisecondes, puis des bits aléatoires",
              "Oui",
              "Révèle quand l'ID a été créé",
            ],
            [
              "v1",
              "Horodatage sur 60 bits, séquence d'horloge et ID de nœud",
              "Pas sous forme de texte",
              "L'ID de nœud est souvent l'adresse MAC",
            ],
          ]}
        />
        <P>
          v4 est le choix sûr par défaut pour des ID qui ne doivent rien révéler. Comme clé
          primaire dans un index B-tree (PostgreSQL, MySQL InnoDB), en revanche, chaque nouvelle
          valeur aléatoire atterrit sur une page aléatoire, ce qui coûte des divisions de pages et
          des défauts de cache sur les grandes tables. La version 7 commence par un horodatage,
          donc les nouveaux ID se placent les uns à côté des autres en fin d&apos;index tout en
          restant uniques d&apos;une machine à l&apos;autre. La RFC 9562 recommande v7 plutôt que
          v1 et v6 pour les nouveaux systèmes. PostgreSQL 18 fournit une fonction{" "}
          <C>uuidv7()</C> et Python 3.14 ajoute <C>uuid.uuid7()</C>. Cet outil ne génère que des
          v4.
        </P>
      </Section>

      <Section title="UUID, GUID ou Nano ID">
        <P>
          GUID (globally unique identifier) est le nom que Microsoft donne à cette même valeur de
          128 bits, et la RFC 9562 précise que les UUID sont aussi appelés GUID. Les outils
          Microsoft affichent souvent les GUID en majuscules ou entre accolades, et la structure{" "}
          <C>GUID</C> de Windows stocke les trois premiers groupes dans l&apos;ordre
          d&apos;octets little-endian, mais la forme texte identifie la même valeur.
        </P>
        <P>
          Lorsque 36 caractères sont trop longs pour une URL ou un code court, utilisez des{" "}
          <ToolLink id="nanoid-generator" locale="fr">ID plus courts et compatibles URL</ToolLink>
           : un Nano ID par défaut compte 21 caractères tirés d&apos;un alphabet de 64
          symboles, soit 126 bits aléatoires. Pour obtenir l&apos;empreinte d&apos;un contenu
          plutôt que de le nommer, utilisez un{" "}
          <ToolLink id="hash-generator" locale="fr">générateur de hash</ToolLink>.
        </P>
      </Section>

      <Section title="Générer un UUID dans le code">
        <Pre label="JavaScript / TypeScript (navigateurs, Node.js 19+)">{`const id = crypto.randomUUID();`}</Pre>
        <Pre label="Python">{`import uuid

id = str(uuid.uuid4())`}</Pre>
        <Pre label="PostgreSQL 13+">{`SELECT gen_random_uuid();`}</Pre>
        <Pre label="Go (github.com/google/uuid)">{`import "github.com/google/uuid"

id := uuid.NewString()`}</Pre>
        <P>
          Dans les navigateurs, <C>crypto.randomUUID()</C> nécessite un contexte sécurisé (HTTPS
          ou localhost). Les anciennes versions de Node.js l&apos;exportent depuis{" "}
          <C>node:crypto</C>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment générer un UUID en ligne ?",
      answer:
        "Laissez le nombre à 1 et cliquez sur Générer un UUID, puis copiez la valeur. L'UUID est une valeur aléatoire de version 4 créée dans votre navigateur.",
    },
    {
      question: "Les valeurs UUID v4 sont-elles uniques ?",
      answer:
        "Ce n'est pas garanti, mais une collision est extrêmement improbable. Un UUID v4 a 122 bits aléatoires, il en faudrait donc environ 2,71 trillions pour 50 % de chances d'obtenir un doublon, à condition que la source d'aléa soit cryptographiquement sûre.",
    },
    {
      question: "Quelle est la différence entre UUID v4 et v7 ?",
      answer:
        "v4 est entièrement aléatoire, à part les bits de version et de variante. v7 commence par un horodatage Unix sur 48 bits en millisecondes : les ID v7 se trient donc par date de création et s'indexent mieux comme clés de base de données, mais ils révèlent quand ils ont été créés.",
    },
    {
      question: "Un UUID est-il la même chose qu'un GUID ?",
      answer:
        "Oui. GUID est le nom que Microsoft donne au même identifiant de 128 bits. Les outils Microsoft peuvent l'afficher en majuscules ou entre accolades, mais la valeur est la même.",
    },
    {
      question: "Puis-je générer des UUID en masse ?",
      answer:
        "Oui. Réglez le nombre sur n'importe quelle valeur de 1 à 100 et cliquez sur Générer des UUIDs. Ils apparaissent à raison d'un par ligne et le bouton de copie copie toute la liste.",
    },
    {
      question: "Un UUID v4 peut-il servir de token secret ?",
      answer:
        "Pas comme seule protection. Les valeurs issues de crypto.randomUUID() sont difficiles à deviner, mais la RFC 9562 met en garde contre l'idée que les UUID seraient difficiles à deviner et contre leur utilisation comme capacités de sécurité. Pour des tokens de session ou des clés d'API, utilisez un générateur de tokens aléatoires dédié et traitez le token comme un secret.",
    },
  ],
};
