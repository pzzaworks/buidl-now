import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every encoded and decoded value below is asserted in
// src/tools/__tests__/morse-code-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Traducteur de code Morse avec audio",
  features: [
    "Traduit du texte en code Morse",
    "Décode du code Morse en texte",
    "Lettres, chiffres et 18 signes de ponctuation",
    "Lecture du code Morse sous forme de tonalité à 600 Hz",
    "Tableau de référence A-Z et 0-9 intégré",
    "Fonctionne dans votre navigateur",
  ],
  body: (
    <>
      <Section title="Traduire du texte en code Morse et inversement">
        <P>
          Choisissez <strong>Texte vers Morse</strong> ou <strong>Morse vers texte</strong>,
          tapez ou collez votre saisie et cliquez sur <strong>Convertir en Morse</strong> ou{" "}
          <strong>Convertir en texte</strong>. Le résultat apparaît en dessous avec un bouton de
          copie. <strong>Réinitialiser</strong> vide la saisie et le résultat et arrête toute
          lecture en cours. Sous l&apos;outil, la <strong>Référence du code Morse</strong> liste
          les codes de A à Z et de 0 à 9.
        </P>
        <Pre label="Texte vers Morse">{`
Hello, World!

.... . .-.. .-.. --- --..-- / .-- --- .-. .-.. -.. -.-.--
`}</Pre>
        <P>
          La sortie utilise <C>.</C> pour un point et <C>-</C> pour un trait, une espace entre
          les lettres et <C>/</C> entre les mots. Majuscules et minuscules donnent le même code,
          car le Morse ne connaît pas la casse.
        </P>
        <P>
          Les sauts de ligne sont conservés. Chaque ligne est traduite séparément : un texte sur
          plusieurs lignes donne du Morse sur le même nombre de lignes, et décoder ce Morse
          rétablit les sauts de ligne :
        </P>
        <Pre label="Deux lignes">{`
Hello
World

.... . .-.. .-.. ---
.-- --- .-. .-.. -..
`}</Pre>
      </Section>

      <Section title="Décoder du code Morse">
        <P>
          Écrivez le code de la même manière : des points et des traits, une seule espace entre
          les lettres et <C>/</C> entre les mots. Deux espaces consécutives comptent aussi comme
          une séparation de mots, et chaque ligne de Morse se décode en une ligne de texte. Le
          texte décodé sort en majuscules.
        </P>
        <Table
          caption="Exemples de décodage"
          head={["Entrée de code Morse", "Sortie de texte"]}
          rows={[
            [<C key="i">... --- ...</C>, <C key="o">SOS</C>],
            [<C key="i">.... . .-.. .-.. --- / .-- --- .-. .-.. -..</C>, <C key="o">HELLO WORLD</C>],
            [<C key="i">{".-  -..."}</C>, <C key="o">A B</C>],
            [<C key="i">........ .-</C>, <C key="o">?A</C>],
          ]}
        />
        <P>
          Un code qui ne correspond à aucun caractère s&apos;affiche sous la forme <C>?</C>, ce
          qui permet de repérer facilement les fautes de frappe. Seuls le point et le trait
          d&apos;union ASCII sont lus comme point et trait. Les codes copiés depuis une page qui
          utilise la puce <C>•</C> ou le signe moins <C>−</C>, ou qui sépare les lettres par{" "}
          <C>|</C>, se décodent en <C>?</C> ; remplacez d&apos;abord ces caractères.
        </P>
      </Section>

      <Section title="Caractères pris en charge">
        <P>
          Le traducteur connaît les 26 lettres, les 10 chiffres et 18 signes de ponctuation :{" "}
          <C>{`. , ? ' ! / ( ) & : ; = + - _ " $ @`}</C>. Les lettres, les chiffres et la plupart
          des signes de ponctuation suivent la norme internationale,{" "}
          <Ext href="https://www.itu.int/rec/R-REC-M.1677-1-200910-I/">ITU-R M.1677-1</Ext>.
          Quelques symboles, comme <C>!</C>, <C>$</C>, <C>_</C> et <C>;</C>, ne figurent pas
          dans cette recommandation mais sont largement utilisés par les radioamateurs.
        </P>
        <Table
          caption="Codes de quelques signes de ponctuation"
          head={["Caractère", "Code", "Caractère", "Code"]}
          rows={[
            [<C key="a">.</C>, <C key="b">.-.-.-</C>, <C key="c">?</C>, <C key="d">..--..</C>],
            [<C key="a">,</C>, <C key="b">--..--</C>, <C key="c">@</C>, <C key="d">.--.-.</C>],
            [<C key="a">/</C>, <C key="b">-..-.</C>, <C key="c">=</C>, <C key="d">-...-</C>],
          ]}
        />
        <P>À l&apos;encodage, les caractères hors de cet ensemble sont omis sans avertissement :</P>
        <List>
          <Item>
            Les lettres accentuées, les autres écritures et les symboles comme <C>#</C> sont
            supprimés, mais les espaces qui les entourent produisent quand même des séparations de
            mots : <C># ok</C> devient <C>/ --- -.-</C>.
          </Item>
          <Item>
            Les prosignes ne sont pas pris en charge. <C>SOS</C> est encodé comme trois lettres
            séparées, <C>... --- ...</C>, alors que les opérateurs radio l&apos;envoient comme un
            seul signal continu.
          </Item>
        </List>
      </Section>

      <Section title="Écouter le code">
        <P>
          Après avoir converti du texte en Morse, cliquez sur <strong>Lire l&apos;audio</strong>{" "}
          pour l&apos;écouter ; le bouton devient <strong>Arrêter l&apos;audio</strong> pendant la
          lecture. Le son est généré dans le navigateur avec la Web Audio API, sous forme
          d&apos;une onde sinusoïdale à 600 Hz :
        </P>
        <List>
          <Item>un point dure 80 ms et un trait 240 ms, soit trois fois plus longtemps ;</Item>
          <Item>la pause entre les points et traits d&apos;une même lettre est de 80 ms (1 unité) ;</Item>
          <Item>
            la pause entre les lettres est de 240 ms (3 unités) et entre les mots de 560 ms (7
            unités). Un saut de ligne est joué comme une séparation de mots.
          </Item>
        </List>
        <P>
          Ce sont les durées standard, et un point de 80 ms correspond à une vitesse de 15 mots
          par minute selon la référence habituelle PARIS : la lecture sert donc aussi à
          s&apos;entraîner au rythme.
        </P>
      </Section>

      <Section title="Comment le code Morse est structuré">
        <P>
          Le code Morse donne des codes courts aux lettres fréquentes : <C>E</C> est un seul
          point et <C>T</C> un seul trait, tandis que des lettres plus rares comme <C>Q</C> (
          <C>--.-</C>) prennent quatre éléments. Le rythme porte le reste du sens : un trait dure
          trois points, l&apos;intervalle à l&apos;intérieur d&apos;une lettre un point, entre les
          lettres trois points et entre les mots sept points. Le Morse écrit remplace ces
          intervalles par des espaces et des barres obliques.
        </P>
      </Section>

      <Section title="Confidentiel par défaut">
        <P>
          La traduction et l&apos;audio s&apos;exécutent tous deux dans votre navigateur.
          L&apos;outil n&apos;envoie rien sur le réseau et n&apos;enregistre rien.
        </P>
      </Section>

      <Section title="Outils associés">
        <List>
          <Item>
            <ToolLink id="binary-text" locale="fr">
              Convertisseur binaire vers texte
            </ToolLink>{" "}
            pour un autre code composé de deux symboles.
          </Item>
          <Item>
            <ToolLink id="rot13" locale="fr">
              Encodeur ROT13
            </ToolLink>{" "}
            pour une simple substitution de lettres.
          </Item>
          <Item>
            <ToolLink id="ascii-art" locale="fr">
              Générateur d&apos;ASCII art
            </ToolLink>{" "}
            pour de grandes bannières de texte.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment traduire du texte en code Morse ?",
      answer:
        "Choisissez Texte vers Morse, tapez le texte et cliquez sur Convertir en Morse. Les lettres sont séparées par des espaces et les mots par une barre oblique : par exemple, SOS devient ... --- ...",
    },
    {
      question: "Comment décoder du code Morse ?",
      answer:
        "Choisissez Morse vers texte, saisissez des points et des traits avec une espace entre les lettres et une barre oblique entre les mots, puis cliquez sur Convertir en texte. Les codes inconnus s'affichent sous forme de point d'interrogation.",
    },
    {
      question: "Le traducteur conserve-t-il les sauts de ligne ?",
      answer:
        "Oui. Chaque ligne est traduite séparément : Hello et World sur deux lignes deviennent .... . .-.. .-.. --- et .-- --- .-. .-.. -.. sur deux lignes, et le décodage redonne HELLO et WORLD sur deux lignes.",
    },
    {
      question: "Puis-je écouter le code Morse ?",
      answer:
        "Oui. Après avoir converti du texte en Morse, cliquez sur Lire l'audio. Le code est joué sous forme de tonalité à 600 Hz avec des points de 80 ms, soit environ 15 mots par minute, avec les intervalles standard de 1, 3 et 7 longueurs de point. Arrêter l'audio y met fin.",
    },
    {
      question: "Quels caractères sont pris en charge ?",
      answer:
        "Les lettres de A à Z, les chiffres de 0 à 9 et 18 signes de ponctuation : . , ? ' ! / ( ) & : ; = + - _ \" $ @. Les autres caractères, comme les lettres accentuées, sont ignorés à l'encodage, tandis que les sauts de ligne sont conservés.",
    },
  ],
};
