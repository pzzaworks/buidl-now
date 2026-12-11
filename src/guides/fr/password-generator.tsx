import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Pool sizes, the entropy table and the no-digit odds are asserted in
// src/tools/__tests__/password-generator.test.tsx; the length handling, the symbol
// set and the other bit counts in src/tools/__tests__/password-generator-guide.test.tsx.

const entropyRows = [
  ["8", "38", "41", "48", "52"],
  ["12", "56", "62", "71", "78"],
  ["16", "75", "83", "95", "103"],
  ["20", "94", "103", "119", "129"],
  ["24", "113", "124", "143", "155"],
  ["32", "150", "165", "191", "207"],
];

export const guide: ToolGuide = {
  heading: "Générateur de mots de passe : des mots de passe aléatoires et robustes en ligne",
  features: [
    "Longueur de 4 à 128 caractères, 16 par défaut",
    "Minuscules, majuscules, chiffres et symboles, chacun activable séparément",
    "Caractères aléatoires uniformes issus de crypto.getRandomValues, sans biais de modulo",
    "Copie du mot de passe en un clic",
    "Fonctionne dans votre navigateur",
  ],
  body: (
    <>
      <Section title="Générer un mot de passe robuste">
        <P>
          Réglez <strong>Longueur du mot de passe (4-128)</strong>, choisissez les{" "}
          <strong>Types de caractères</strong> et cliquez sur{" "}
          <strong>Générer un mot de passe</strong>. Le résultat apparaît sous{" "}
          <strong>Mot de passe généré</strong> avec un bouton de copie. Chaque clic donne un
          nouveau mot de passe.
        </P>
        <P>
          La longueur commence à 16. Toute valeur inférieure à 4, y compris 0, est portée à 4,
          toute valeur supérieure à 128 est ramenée à 128, et un champ vide revient à 16. Si vous
          décochez les quatre types de caractères, il ne reste rien dans lequel puiser : aucun mot
          de passe n&apos;est donc affiché.
        </P>
        <Table
          caption="Types de caractères et leur taille"
          head={["Option", "Caractères", "Nombre"]}
          rows={[
            ["Minuscules (a-z)", <C key="c">abcdefghijklmnopqrstuvwxyz</C>, "26"],
            ["Majuscules (A-Z)", <C key="c">ABCDEFGHIJKLMNOPQRSTUVWXYZ</C>, "26"],
            ["Chiffres (0-9)", <C key="c">0123456789</C>, "10"],
            ["Symboles", <C key="c">{"!@#$%^&*()_+-=[]{}|;:,.<>?"}</C>, "26"],
            ["Les quatre (par défaut)", "", "88"],
          ]}
        />
      </Section>

      <Section title="Comment les caractères sont choisis">
        <P>
          Les types sélectionnés sont réunis en un seul ensemble, et chaque position y est tirée
          indépendamment avec{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues">
            crypto.getRandomValues
          </Ext>
          , la source d&apos;aléatoire cryptographiquement sûre du navigateur. Un simple{" "}
          <C>value % 88</C> appliqué à un nombre aléatoire de 32 bits favoriserait très
          légèrement certains caractères : les tirages qui tombent dans la plage supérieure
          incomplète sont donc rejetés et refaits (échantillonnage par rejet). Chaque caractère de
          l&apos;ensemble a exactement la même probabilité.
        </P>
        <P>
          Comme chaque position est indépendante, l&apos;outil n&apos;impose pas un caractère de
          chaque type. Avec 16 caractères parmi les 88, environ 1 mot de passe sur 7 (14,5 %) ne
          contient aucun chiffre. Si un site exige un chiffre ou un symbole et que le résultat
          n&apos;en a pas, générez-en un autre.
        </P>
      </Section>

      <Section title="Quelle longueur pour un mot de passe ?">
        <P>
          La robustesse d&apos;un mot de passe aléatoire est son entropie en bits : longueur ×
          log₂(taille de l&apos;ensemble). Chaque caractère de l&apos;ensemble de 88 caractères
          apporte environ 6,46 bits, un chiffre seul seulement 3,32, et chaque bit supplémentaire
          double le nombre d&apos;essais nécessaires à une attaque par force brute.
        </P>
        <Table
          caption="Bits d'entropie selon la longueur et l'ensemble de caractères"
          head={["Longueur", "Minuscules (26)", "Minuscules + chiffres (36)", "Lettres + chiffres (62)", "Les quatre (88)"]}
          rows={entropyRows}
        />
        <P>
          La longueur compte plus que la variété : 16 lettres minuscules (75 bits) battent 8
          caractères des quatre types (52 bits). Les 16 caractères par défaut, issus des quatre
          types, donnent environ 103 bits. Si un site refuse les symboles, deux caractères de plus
          compensent : 18 lettres et chiffres donnent environ 107 bits. Ces chiffres ne valent que
          pour des mots de passe générés aléatoirement ; un mot de passe que vous inventez
          vous-même a bien moins d&apos;entropie que sa longueur ne le laisse penser.
        </P>
        <P>
          La{" "}
          <Ext href="https://pages.nist.gov/800-63-4/sp800-63b.html">SP 800-63B-4</Ext> du NIST va
          dans le même sens. Elle demande aux services d&apos;exiger au moins 15 caractères quand
          le mot de passe est le seul facteur (8 avec un second facteur), d&apos;en accepter au
          moins 64, d&apos;abandonner les règles de composition comme « une majuscule et un
          symbole », de cesser d&apos;imposer des changements périodiques et d&apos;autoriser les
          gestionnaires de mots de passe et le collage.
        </P>
      </Section>

      <Section title="Les symboles qui posent problème">
        <P>
          L&apos;ensemble de symboles ne contient ni guillemets, ni barre oblique inverse, ni
          accent grave, ni barre oblique, ni espace, ce qui évite les pires problèmes
          d&apos;échappement. Quelques-uns de ses caractères demandent tout de même de la
          prudence quand un mot de passe se retrouve ailleurs que dans un formulaire de
          connexion :
        </P>
        <List>
          <Item>
            <C>$</C> est développé dans les chaînes shell entre guillemets doubles : entourez la
            valeur de guillemets simples en ligne de commande.
          </Item>
          <Item>
            <C>#</C> commence un commentaire dans les scripts shell et dans de nombreux parseurs
            de <C>.env</C> quand la valeur n&apos;est pas entre guillemets.
          </Item>
          <Item>
            <C>@</C>, <C>:</C>, <C>?</C>, <C>#</C> et <C>&amp;</C> ont un sens dans les URL : un
            mot de passe placé dans une chaîne de connexion comme{" "}
            <C>postgres://user:pass@host</C> doit être encodé en pourcent. L&apos;
            <ToolLink id="url-encoder" locale="fr">
              encodeur d&apos;URL
            </ToolLink>{" "}
            s&apos;en charge.
          </Item>
        </List>
        <P>
          Pour un secret machine qui ne vit que dans des fichiers de configuration, il est
          souvent plus simple de décocher Symboles et d&apos;ajouter de la longueur, ou
          d&apos;utiliser le{" "}
          <ToolLink id="random-string-generator" locale="fr">
            générateur de chaîne aléatoire
          </ToolLink>{" "}
          avec le jeu Hex ou Alphanumérique.
        </P>
      </Section>

      <Section title="Un générateur de mots de passe en ligne est-il sûr ?">
        <P>
          Cela dépend de l&apos;origine de l&apos;aléatoire et de la destination du résultat. Ici,
          l&apos;aléatoire provient de <C>crypto.getRandomValues</C>, et non de{" "}
          <C>Math.random</C>, qui n&apos;est pas conçu pour les secrets. Le mot de passe est créé
          dans votre navigateur ; l&apos;outil ne l&apos;envoie pas à un serveur et ne
          l&apos;enregistre pas : si vous fermez la page sans le copier, il est perdu. Collez-le
          directement dans votre gestionnaire de mots de passe plutôt que dans des notes, des
          discussions ou des captures d&apos;écran.
        </P>
        <List>
          <Item>
            Utilisez un mot de passe différent pour chaque compte, afin qu&apos;une fuite reste
            une seule fuite.
          </Item>
          <Item>Activez l&apos;authentification à deux facteurs quand le service la propose.</Item>
          <Item>
            Changez un mot de passe quand il y a une raison, comme une fuite signalée, pas selon un
            calendrier.
          </Item>
        </List>
        <P>
          Un mot de passe n&apos;est pas une sauvegarde de wallet. Pour créer une phrase de
          récupération pour un wallet crypto, utilisez le{" "}
          <ToolLink id="mnemonic-generator" locale="fr">
            générateur de mnémoniques BIP39
          </ToolLink>
          , et pour calculer l&apos;empreinte d&apos;un texte plutôt que protéger un compte,
          utilisez le{" "}
          <ToolLink id="hash-generator" locale="fr">
            générateur de hash
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Quelle longueur doit avoir mon mot de passe ?",
      answer:
        "Au moins 15 caractères quand le mot de passe est la seule protection du compte, c'est le minimum que la NIST SP 800-63B-4 demande aux services d'exiger. La valeur par défaut ici, 16 caractères issus des quatre types, donne environ 103 bits d'entropie. Avec un gestionnaire de mots de passe, 20 caractères ou plus ne coûtent rien.",
    },
    {
      question: "Chaque mot de passe généré contient-il un chiffre et un symbole ?",
      answer:
        "Pas forcément. Chaque caractère est tiré indépendamment de l'ensemble que vous choisissez : environ 1 mot de passe de 16 caractères sur 7 ne contient aucun chiffre. Si un site en exige un, générez-en un nouveau.",
    },
    {
      question: "Ce générateur de mots de passe est-il sûr ?",
      answer:
        "L'aléatoire provient du générateur cryptographique du navigateur, crypto.getRandomValues, avec un échantillonnage par rejet pour que chaque caractère soit équiprobable. Le mot de passe est créé dans votre navigateur et n'est ni envoyé nulle part ni enregistré.",
    },
    {
      question: "Dois-je inclure des symboles ?",
      answer:
        "Les symboles ajoutent de l'entropie par caractère, mais la longueur en ajoute davantage. Si un site ou un fichier de configuration a du mal avec les symboles, décochez-les et ajoutez deux caractères : 18 lettres et chiffres donnent environ 107 bits, plus que 16 caractères avec symboles.",
    },
    {
      question: "Les mots de passe que je génère sont-ils enregistrés ?",
      answer:
        "Non. L'outil garde le mot de passe uniquement sur la page, sans l'envoyer ni l'enregistrer. Recharger ou fermer la page le fait disparaître : copiez-le d'abord dans votre gestionnaire de mots de passe.",
    },
  ],
};
