import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every parse result below is asserted in src/tools/__tests__/user-agent-parser-guide.test.tsx.

const exampleRows = [
  ["Chrome 120 sur Windows", "Chrome 120.0.0.0", "Windows 10/11", "Ordinateur", "Blink 120.0.0.0"],
  ["Edge 120 sur Windows", "Microsoft Edge 120.0.2210.91", "Windows 10/11", "Ordinateur", "Blink 120.0.0.0"],
  ["Opera 106 sur Windows", "Opera 106.0.0.0", "Windows 10/11", "Ordinateur", "Blink 120.0.0.0"],
  ["Safari 17 sur un Mac", "Safari 17.2", "macOS 10.15.7", "Ordinateur", "WebKit 605.1"],
  ["Firefox 121 sur Ubuntu", "Firefox 121.0", "Ubuntu", "Ordinateur", "Gecko 121.0"],
  ["Safari sur un iPhone", "Safari 17.0", "iOS 17.0", "Mobile, Apple, iPhone", "WebKit 605.1"],
  ["Safari sur un iPad", "Safari 17.2", "iOS 17.2", "Tablette, Apple, iPad", "WebKit 605.1"],
  ["Chrome sur un iPhone", "Chrome 120.0.6099.119", "iOS 17.2", "Mobile, Apple, iPhone", "WebKit 605.1"],
  ["Chrome sur un Samsung Galaxy S9", "Chrome 74.0.3729.157", "Android 9", "Mobile, Samsung, SM-G960F", "Blink 74.0.3729.157"],
  ["Chrome sur une tablette Android", "Chrome 120.0.0.0", "Android 13", "Tablette", "Blink 120.0.0.0"],
  ["Internet Explorer 11", "Internet Explorer 11.0", "Windows 7", "Ordinateur", "Trident 7.0"],
  [<C key="c">curl/8.4.0</C>, "Inconnu", "Inconnu", "Ordinateur", "Inconnu"],
];

export const guide: ToolGuide = {
  heading: "Analyseur de chaînes User-Agent",
  features: [
    "Nom et version du navigateur : Chrome, Edge, Firefox, Safari, Opera et Internet Explorer",
    "Système d'exploitation et version : Windows, macOS, Android, iOS, distributions Linux et Chrome OS",
    "Type d'appareil (ordinateur, mobile, tablette, smart TV), avec le fabricant et le modèle lorsque la chaîne les contient",
    "Moteur de rendu et version : Blink, WebKit, Gecko, Trident et Presto",
    "Analyse en un clic du User-Agent de votre propre navigateur",
    "Chaînes d'exemple à essayer",
  ],
  body: (
    <>
      <Section title="Analyser une chaîne User-Agent">
        <P>
          Collez une chaîne dans <strong>Chaîne User-Agent</strong> et cliquez sur{" "}
          <strong>Analyser le User-Agent</strong>, ou cliquez sur{" "}
          <strong>Analyser mon User-Agent</strong> pour remplir et analyser la chaîne que signale
          votre propre navigateur, affichée en haut de l&apos;outil. Les trois boutons sous{" "}
          <strong>Exemples de User-Agents</strong> (Chrome sur Windows, Safari sur iPhone, Chrome
          sur macOS) chargent et analysent une chaîne d&apos;exemple. Le résultat comporte quatre
          blocs :
        </P>
        <List>
          <Item>
            <strong>Navigateur</strong> : nom et version.
          </Item>
          <Item>
            <strong>Système d&apos;exploitation</strong> : nom et version.
          </Item>
          <Item>
            <strong>Appareil</strong> : type, fabricant et modèle.
          </Item>
          <Item>
            <strong>Moteur de rendu</strong> : nom et version.
          </Item>
        </List>
        <P>
          Les champs que l&apos;analyseur ne trouve pas affichent <strong>Inconnu</strong> pour les
          noms et <strong>N/A</strong> pour les versions, les fabricants et les modèles.
          L&apos;analyse se fait dans votre navigateur à l&apos;aide d&apos;une série de
          vérifications sur la chaîne ; le texte que vous collez n&apos;est envoyé nulle part.
        </P>
      </Section>

      <Section title="Ce que contient une chaîne User-Agent">
        <P>
          Les navigateurs envoient la chaîne dans l&apos;en-tête de requête <C>User-Agent</C>,
          défini dans la{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc9110#field.user-agent">RFC 9110</Ext> comme
          une liste de jetons de produit avec des commentaires facultatifs entre parenthèses. En
          pratique, presque tous les navigateurs commencent par <C>Mozilla/5.0</C> pour des raisons
          de compatibilité historique, puis listent la plateforme et les moteurs auxquels ils
          veulent être assimilés :
        </P>
        <Pre label="Chrome 120 sur Windows">{`
Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36
`}</Pre>
        <P>
          Chrome mentionne ici WebKit, KHTML, Gecko et Safari, mais seul{" "}
          <C>Chrome/120.0.0.0</C> désigne le véritable navigateur. C&apos;est pourquoi les
          analyseurs vérifient les jetons dans un ordre fixe : les chaînes d&apos;Edge et
          d&apos;Opera contiennent aussi un jeton Chrome et celles de Chrome un jeton Safari, donc
          Edge et Opera sont vérifiés avant Chrome, et Chrome avant Safari.
        </P>
        <Table
          caption="Résultats d'analyse pour des chaînes User-Agent courantes"
          head={["Chaîne", "Navigateur", "OS", "Appareil", "Moteur"]}
          rows={exampleRows}
        />
      </Section>

      <Section title="Comment l'analyseur décide">
        <List>
          <Item>
            <strong>Navigateur</strong> : vérifié dans l&apos;ordre <C>Firefox/</C> ou{" "}
            <C>FxiOS/</C>, <C>Edg/</C> (ainsi que <C>EdgA/</C> et <C>EdgiOS/</C>), <C>OPR/</C> ou{" "}
            <C>Opera/</C>, <C>CriOS/</C> ou <C>Chrome/</C>, <C>Safari/</C> (dont la version
            provient de <C>Version/</C>), puis <C>MSIE</C> ou <C>Trident/</C>. La première
            correspondance l&apos;emporte, donc Opera est signalé comme Opera avec sa version{" "}
            <C>OPR/</C>, et non comme Chrome.
          </Item>
          <Item>
            <strong>Windows</strong> : la version NT correspond à une version de Windows.{" "}
            <C>Windows NT 10.0</C> s&apos;affiche comme <C>10/11</C> car Windows 11 envoie toujours
            10.0 ; 6.3 correspond à 8.1, 6.2 à 8 et 6.1 à 7.
          </Item>
          <Item>
            <strong>Appareils mobiles Apple</strong> : une chaîne contenant <C>iPhone</C>,{" "}
            <C>iPad</C> ou <C>iPod</C> est iOS, avec la version tirée de <C>OS 17_2</C> sous la
            forme 17.2. Ces chaînes contiennent aussi <C>like Mac OS X</C>, elles sont donc
            vérifiées avant macOS.
          </Item>
          <Item>
            <strong>Autres systèmes</strong> : <C>Mac OS X 10_15_7</C> devient macOS 10.15.7,
            la version d&apos;Android est lue après <C>Android</C>, et les chaînes Linux qui
            mentionnent Ubuntu, Fedora ou Debian affichent cette distribution. <C>CrOS</C>{" "}
            correspond à Chrome OS.
          </Item>
          <Item>
            <strong>Appareil</strong> : <C>iPad</C> donne Tablette, <C>iPhone</C> et{" "}
            <C>iPod</C> donnent Mobile, tous avec Apple comme fabricant. <C>TV</C> donne Smart TV.
            Une chaîne <C>Android</C> donne Mobile lorsqu&apos;elle contient <C>Mobile</C> et
            Tablette sinon, c&apos;est ainsi que les navigateurs Android distinguent les deux. Les
            autres chaînes contenant <C>Mobile</C> donnent Mobile, celles contenant{" "}
            <C>Tablet</C> donnent Tablette, et tout le reste donne Ordinateur. Pour Android, le
            modèle est le texte qui précède <C>Build/</C>, et les modèles qui commencent par{" "}
            <C>SM-</C> ou contiennent Pixel, Xiaomi ou Redmi reçoivent Samsung, Google ou Xiaomi
            comme fabricant.
          </Item>
          <Item>
            <strong>Moteur</strong> : tous les navigateurs sur iPhone, iPad et iPod utilisent
            WebKit, car Apple l&apos;impose. Ailleurs, <C>Gecko/</C> donne Gecko avec la version{" "}
            <C>rv:</C>, un jeton <C>Chrome/</C> signifie Blink (Chrome, Edge, Opera et les autres
            navigateurs Chromium) avec la version de Chromium, et toute autre chaîne{" "}
            <C>AppleWebKit/</C>, comme Safari sur un Mac, donne WebKit. Trident et Presto couvrent
            les anciennes versions d&apos;Internet Explorer et d&apos;Opera.
          </Item>
        </List>
      </Section>

      <Section title="Limites de l'analyse des User-Agents">
        <P>
          Une chaîne User-Agent est déclarée par le client lui-même, facile à modifier et pleine de
          jetons de compatibilité, donc tout analyseur qui se fonde uniquement sur la chaîne se
          trompe dans certains cas. Les connaître aide à interpréter les résultats de
          celui-ci :
        </P>
        <List>
          <Item>
            Safari sur iPadOS envoie par défaut une chaîne de Mac de bureau, qu&apos;aucun
            analyseur ne peut distinguer d&apos;un Mac, elle s&apos;affiche donc comme macOS et
            Ordinateur. Seules les chaînes qui mentionnent <C>iPad</C> sont signalées comme un
            iPad.
          </Item>
          <Item>
            Les tablettes Android sont reconnues à l&apos;absence du jeton <C>Mobile</C>, donc une
            application ou un navigateur Android qui omet ce jeton sur un téléphone est signalé
            comme Tablette.
          </Item>
          <Item>
            Les navigateurs Chromium autres qu&apos;Edge et Opera sont signalés comme Chrome :
            Samsung Internet s&apos;affiche comme Chrome avec la version de Chromium, et Brave et
            Vivaldi envoient volontairement une chaîne Chrome standard.
          </Item>
          <Item>
            Les bots et les clients en ligne de commande comme <C>curl/8.4.0</C> ou Googlebot ne
            sont pas reconnus : chaque champ vaut Inconnu et le type d&apos;appareil se rabat
            sur Ordinateur.
          </Item>
        </List>
        <P>
          Les navigateurs Chromium{" "}
          <Ext href="https://www.chromium.org/updates/ua-reduction/">réduisent aussi la chaîne</Ext>
           : la version mineure est toujours <C>0.0.0</C>, macOS est figé à{" "}
          <C>10_15_7</C>, Windows à <C>NT 10.0</C> et Android à la version 10 avec le modèle{" "}
          <C>K</C>. Une chaîne Android réduite comme <C>Linux; Android 10; K</C> s&apos;analyse
          donc comme Android 10 sans fabricant ni modèle, quel que soit le téléphone. Pour obtenir
          des données fiables sur la plateforme et le modèle, Chromium propose les{" "}
          <Ext href="https://wicg.github.io/ua-client-hints/">User-Agent Client Hints</Ext>{" "}
          (en-têtes <C>Sec-CH-UA-*</C> et <C>navigator.userAgentData</C>) ; Firefox et
          Safari ne les prennent pas en charge.
        </P>
        <P>
          Pour la prise en charge d&apos;une fonctionnalité, testez la fonctionnalité elle-même
          plutôt que le nom du navigateur, comme le{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Browser_detection_using_the_user_agent">
            recommande MDN
          </Ext>
          . Réservez l&apos;analyse des User-Agents aux statistiques, aux logs et au débogage.
        </P>
      </Section>

      <Section title="Outils associés">
        <P>
          Pour retrouver le code de statut qu&apos;un serveur a renvoyé avec une réponse, utilisez
          la{" "}
          <ToolLink id="http-status" locale="fr">référence des codes de statut HTTP</ToolLink>.
          Pour décoder les chaînes encodées en pourcentage des logs d&apos;accès, utilisez l&apos;
          <ToolLink id="url-encoder" locale="fr">encodeur et décodeur d&apos;URL</ToolLink>, et pour
          tester une expression régulière sur une liste de chaînes User-Agent, utilisez le{" "}
          <ToolLink id="regex-tester" locale="fr">testeur d&apos;expressions régulières</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Qu'est-ce qu'une chaîne User-Agent ?",
      answer:
        "C'est la valeur de l'en-tête HTTP User-Agent, que les navigateurs et les autres clients envoient avec chaque requête pour identifier le logiciel, sa version et la plateforme sur laquelle il tourne. Les serveurs l'utilisent pour les statistiques, la journalisation et parfois pour servir un contenu différent.",
    },
    {
      question: "Comment trouver le User-Agent de mon navigateur ?",
      answer:
        "Ouvrez l'analyseur : la chaîne de votre navigateur s'affiche en haut de l'outil, et Analyser mon User-Agent la décompose en navigateur, système d'exploitation, appareil et moteur. Dans le code, navigator.userAgent renvoie la même chaîne.",
    },
    {
      question: "Pourquoi mon PC sous Windows 11 affiche-t-il Windows 10/11 ?",
      answer:
        "Les navigateurs sous Windows 11 envoient toujours Windows NT 10.0 dans la chaîne User-Agent, comme sous Windows 10, donc la chaîne ne permet pas de les distinguer. Les navigateurs Chromium exposent la vraie version via le client hint Sec-CH-UA-Platform-Version.",
    },
    {
      question: "Pourquoi Chrome affiche-t-il Blink alors que sa chaîne indique AppleWebKit ?",
      answer:
        "Le moteur de Chrome est Blink, un fork de WebKit, mais sa chaîne User-Agent contient toujours AppleWebKit/537.36 pour des raisons de compatibilité. L'analyseur traite un jeton Chrome/ comme Blink, donc Chrome, Edge et Opera affichent Blink avec la version de Chromium. Sur un iPhone ou un iPad, tous les navigateurs, Chrome compris, doivent utiliser WebKit, ils affichent donc WebKit.",
    },
    {
      question: "Le User-Agent que je colle est-il envoyé à un serveur ?",
      answer:
        "Non. La chaîne est analysée dans votre navigateur et ne quitte jamais la page.",
    },
  ],
};
