import type { ToolGuide } from "@/guides/types";
import { C, Ext, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every pattern, explanation and match list below is asserted in
// src/tools/__tests__/regex-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Générateur de regex : expressions régulières courantes avec explications",
  features: [
    "15 motifs prêts à l'emploi, de l'e-mail et l'URL à l'IPv4, aux dates et aux couleurs hex",
    "Recherche de motif à partir d'une courte description",
    "Une explication de gauche à droite de chaque partie du motif",
    "Motifs ancrés avec ^ et $ pour valider des valeurs entières",
    "Testeur intégré qui vérifie une valeur par ligne",
    "Copie du motif en un clic",
    "Fonctionne dans votre navigateur",
  ],
  body: (
    <>
      <Section title="Obtenir une regex pour un motif courant">
        <P>
          Il y a deux façons d&apos;obtenir un motif. Cliquez sur l&apos;un des boutons sous{" "}
          <strong>Ou sélectionnez un motif courant</strong>, ou tapez une courte description comme{" "}
          <C>email address</C> dans <strong>Décrivez ce que vous voulez détecter</strong> et
          cliquez sur <strong>Générer le regex</strong>. Le motif apparaît dans{" "}
          <strong>Motif regex généré</strong> avec un bouton de copie, suivi d&apos;une{" "}
          <strong>Explication du motif</strong> et d&apos;un testeur.
        </P>
        <P>
          Chaque motif vérifie une valeur entière, comme un champ de formulaire. Pour le tester,
          saisissez des valeurs d&apos;exemple dans <strong>Chaîne de test</strong>, une par
          ligne, et cliquez sur <strong>Tester le motif</strong>. L&apos;outil exécute le motif
          avec les flags global et multiline, donc chaque ligne est vérifiée séparément, et liste
          chaque ligne qui correspond, numérotée, sous <strong>Correspondances</strong>. Le motif
          Email appliqué à ces quatre lignes :
        </P>
        <Pre label="Chaîne de test">{`
ada@example.com
ops@mail.example.org
bob@localhost
Contact ada@example.com
`}</Pre>
        <P>donne :</P>
        <Pre label="Correspondances (2)">{`
1. "ada@example.com"
2. "ops@mail.example.org"
`}</Pre>
        <P>
          <C>bob@localhost</C> n&apos;a pas de point dans le domaine, et la dernière ligne
          contient du texte autour de l&apos;adresse, donc aucune des deux n&apos;est un e-mail
          valide à elle seule. Le champ généré est en lecture seule. Pour modifier un motif ou
          essayer d&apos;autres flags, copiez-le dans le{" "}
          <ToolLink id="regex-tester" locale="fr">testeur de regex</ToolLink>.
        </P>
      </Section>

      <Section title="Comment les descriptions sont reconnues">
        <P>
          La description n&apos;est pas interprétée par un modèle de langage. L&apos;outil la met
          en minuscules, la découpe en mots et cherche des mots-clés dans un ordre fixe ; la
          première correspondance l&apos;emporte. Un mot-clé ne compte que comme mot entier, avec
          une terminaison de pluriel facultative, donc <C>emails</C> et <C>phone numbers</C>{" "}
          fonctionnent, <C>zip code</C> donne le motif ZIP et <C>ip address</C> donne IPv4. Une
          description sans mot-clé connu, comme <C>birthday</C> ou <C>tooltip text</C>, affiche{" "}
          <strong>
            Impossible de générer un motif à partir de la description. Essayez de sélectionner un
            motif courant ci-dessous.
          </strong>
        </P>
        <Table
          caption="Mots-clés de description, vérifiés dans cet ordre"
          head={["Mots-clés", "Motif"]}
          rows={[
            ["email, e-mail", "Email"],
            ["phone, telephone", "Téléphone (US)"],
            ["url, link, website", "URL"],
            ["ipv6, ou ip avec v6", "Adresse IPv6"],
            ["ipv4, ip", "Adresse IPv4"],
            ["date avec iso ou yyyy", "Date (YYYY-MM-DD)"],
            ["date", "Date (MM/DD/YYYY)"],
            ["time", "Heure (24h)"],
            ["hex, color", "Couleur hex"],
            ["credit, card", "Carte de crédit"],
            ["zip, zipcode, postal", "Code postal (US)"],
            ["username, user name", "Nom d'utilisateur"],
            ["password", "Mot de passe (fort)"],
            ["number, digit", <C key="p">{String.raw`^\d+$`}</C>],
            ["word", <C key="p">{String.raw`^\w+$`}</C>],
            ["slug", "Slug"],
            ["html, tag", "Balise HTML"],
          ]}
        />
      </Section>

      <Section title="Ce que les motifs reconnaissent">
        <P>
          Les motifs utilisent la syntaxe des expressions régulières JavaScript, définie dans la{" "}
          <Ext href="https://tc39.es/ecma262/#sec-regexp-regular-expression-objects">
            spécification ECMAScript
          </Ext>{" "}
          et expliquée dans le{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions">
            guide MDN
          </Ext>
          . Ils vérifient la forme d&apos;une valeur, pas son existence. Ces résultats viennent
          du testeur, avec une valeur par ligne :
        </P>
        <Table
          caption="Motifs courants, lignes d'exemple et lignes qui correspondent"
          head={["Motif", "Lignes de test", "Correspondances", "Remarque"]}
          rows={[
            ["Téléphone (US)", <C key="t">(555) 123-4567 / 555-123-4567 / 555.123.4567 / 12345678901</C>, <C key="m">(555) 123-4567, 555-123-4567</C>, "Espaces ou tirets entre les groupes ; les points et un 1 initial ne sont pas acceptés"],
            ["Adresse IPv4", <C key="t">192.168.1.10 / 10.0.0.256 / 255.255.255.255</C>, <C key="m">192.168.1.10, 255.255.255.255</C>, "Chaque octet est limité à 0-255"],
            ["Adresse IPv6", <C key="t">2001:0db8:85a3:0000:0000:8a2e:0370:7334 / 2001:db8::1</C>, "Seulement la première", "Forme complète à 8 groupes uniquement ; la forme abrégée :: n'est pas reconnue"],
            ["Date (YYYY-MM-DD)", <C key="t">2024-02-31 / 2024-13-01 / 2024-12-25</C>, <C key="m">2024-02-31, 2024-12-25</C>, "Vérifie les plages de mois et de jours, pas le calendrier"],
            ["Couleur hex", <C key="t">#fff / #ff8800 / #abcd / #12</C>, <C key="m">#fff, #ff8800</C>, "3 ou 6 chiffres ; pas de formes alpha à 4 ou 8 chiffres"],
            ["Nom d'utilisateur", <C key="t">ab / alice_99 / a_very_long_username_here</C>, <C key="m">alice_99</C>, "3 à 16 caractères, en commençant par une lettre"],
            ["Mot de passe (fort)", <C key="t">password / Passw0rd!</C>, <C key="m">Passw0rd!</C>, "Exige une minuscule, une majuscule, un chiffre et l'un de @$!%*?&"],
            ["URL", <C key="t">https://example.com/docs?q=1#top / https://api.example.com:8443/v1 / http://localhost:3000</C>, <C key="m">https://example.com/docs?q=1#top, https://api.example.com:8443/v1</C>, "Exige un point dans l'hôte ; un port, un chemin, une query et un fragment sont autorisés"],
            ["Code postal (US)", <C key="t">12345 / 12345-6789 / 1234 / 123456</C>, <C key="m">12345, 12345-6789</C>, "5 chiffres avec un suffixe -1234 facultatif"],
          ]}
        />
        <P>
          Dans le tableau, <C>/</C> sépare les lignes du texte de test. Le motif Carte de crédit
          accepte 16 chiffres quelconques par groupes de quatre, avec des espaces ou des tirets,
          et n&apos;exécute pas la somme de contrôle de Luhn. Heure (24h) accepte{" "}
          <C>HH:MM</C> avec des secondes facultatives, et Slug accepte des lettres minuscules et
          des chiffres reliés par des tirets simples.
        </P>
      </Section>

      <Section title="Ancrés pour la validation">
        <P>
          Chaque motif commence par <C>^</C> et se termine par <C>$</C>, il n&apos;accepte donc
          une valeur que si la valeur entière correspond. C&apos;est ce dont la validation de
          formulaire a besoin : le motif IPv4 accepte <C>10.0.0.1</C> mais pas{" "}
          <C>host 10.0.0.1 is up</C>, qui donne <strong>Aucune correspondance trouvée</strong>.
          Les ancres font aussi en sorte que les lookaheads de Mot de passe (fort) vérifient la
          seule valeur testée, donc <C>password</C> est rejeté même si un mot de passe plus fort
          suit sur la ligne suivante.
        </P>
        <P>
          Pour chercher des valeurs dans un texte plus long, comme un fichier de log, retirez le{" "}
          <C>^</C> initial et le <C>$</C> final et exécutez le résultat dans le{" "}
          <ToolLink id="regex-tester" locale="fr">testeur de regex</ToolLink> avec le flag
          global.
        </P>
      </Section>

      <Section title="Lire l'explication">
        <P>
          L&apos;explication parcourt le motif de gauche à droite et donne une ligne par
          construction. Les caractères littéraux, y compris les caractères échappés comme{" "}
          <C>\.</C>, sont affichés avec le texte qu&apos;ils reconnaissent, et les lignes à
          l&apos;intérieur d&apos;un groupe sont indentées sous celui-ci. Pour le motif e-mail,
          elle affiche :
        </P>
        <Pre label="Explication du motif">{`
^ - Début de chaîne/ligne
[...] - Classe de caractères : correspond à l'un de a-zA-Z0-9._%+-
+ - Un ou plusieurs de l'élément précédent
@ - Correspond littéralement à "@"
[...] - Classe de caractères : correspond à l'un de a-zA-Z0-9.-
+ - Un ou plusieurs de l'élément précédent
\\. - Correspond littéralement à "."
[...] - Classe de caractères : correspond à l'un de a-zA-Z
{n,} - 2 occurrences ou plus
$ - Fin de chaîne/ligne
`}</Pre>
        <P>
          Un quantificateur comme <C>+</C> ou <C>{"{n}"}</C> s&apos;applique à la ligne juste
          au-dessus. Un groupe non capturant <C>(?:...)</C> est désigné comme tel, comme dans le
          motif ZIP, où <C>(?:-\d{"{4}"})?</C> est listé comme un groupe non capturant contenant
          un tiret littéral et exactement 4 chiffres, suivi de « ? - Zéro ou un de l&apos;élément
          précédent (facultatif) ».
        </P>
      </Section>

      <Section title="Privé par défaut">
        <P>
          La recherche de motif et les tests s&apos;exécutent dans votre navigateur avec le
          moteur <C>RegExp</C> intégré. Les chaînes de test ne sont envoyées nulle part ni
          stockées, vous pouvez donc tester sur de vraies lignes de log ou de vraies adresses sur
          votre propre appareil.
        </P>
      </Section>

      <Section title="Outils associés">
        <P>
          Testez n&apos;importe quel motif avec des flags et des groupes de capture dans le{" "}
          <ToolLink id="regex-tester" locale="fr">testeur de regex</ToolLink>. Créez des slugs
          d&apos;URL avec le{" "}
          <ToolLink id="slug-generator" locale="fr">générateur de slug</ToolLink>, créez des mots
          de passe robustes avec le{" "}
          <ToolLink id="password-generator" locale="fr">générateur de mots de passe</ToolLink>, et
          travaillez sur les adresses que trouve le motif IPv4 dans le{" "}
          <ToolLink id="ip-calculator" locale="fr">calculateur d&apos;adresse IP</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment générer une regex pour une adresse e-mail ?",
      answer:
        "Cliquez sur le bouton Email, ou tapez email address et cliquez sur Générer le regex. L'outil affiche le motif, une explication et un testeur où vous pouvez le vérifier sur votre propre texte avant de le copier.",
    },
    {
      question: "Pourquoi le testeur ne trouve-t-il rien dans une phrase ?",
      answer:
        "Les motifs sont ancrés avec ^ et $, donc chaque ligne du texte de test doit être exactement une valeur, comme un champ de formulaire. Pour trouver des valeurs dans un texte plus long, retirez le ^ et le $ et utilisez le testeur de regex avec le flag global.",
    },
    {
      question: "Puis-je décrire n'importe quel motif en langage courant ?",
      answer:
        "Non. La description est comparée à une liste fixe de mots-clés comme email, phone, url, date, time, hex, zip et slug. Chaque mot-clé doit apparaître comme mot entier, donc zip code trouve le motif ZIP plutôt qu'IPv4. Les descriptions sans mot-clé connu affichent une erreur, et vous pouvez choisir un motif courant à la place.",
    },
    {
      question: "Les motifs générés sont-ils des validateurs complets ?",
      answer:
        "Non. Ils vérifient la forme d'une valeur. Le motif de date accepte 2024-02-31, le motif de carte de crédit n'exécute pas le contrôle de Luhn, et le motif IPv6 ne reconnaît que la forme complète à 8 groupes.",
    },
    {
      question: "Mon texte de test est-il envoyé à un serveur ?",
      answer: "Non. La correspondance s'exécute dans votre navigateur et le texte n'est ni envoyé ni stocké.",
    },
  ],
};
