import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The output lines, summaries and fallbacks below are asserted in
// src/tools/__tests__/license-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Générateur de licences open source",
  features: [
    "Huit licences : MIT, Apache 2.0, GPL 3.0, BSD 3-Clause, BSD 2-Clause, ISC, Unlicense et MPL 2.0",
    "Résumé des permissions, conditions et limitations de chaque licence",
    "Textes de licence complets et à l'identique, issus de gnu.org, mozilla.org, apache.org et des modèles de GitHub",
    "Année et détenteur du copyright insérés là où chaque licence les attend",
    "Avis par fichier pour Apache 2.0, GPL 3.0 et MPL 2.0",
    "Copie du texte de LICENSE en un clic",
    "Fonctionne dans votre navigateur",
  ],
  body: (
    <>
      <Section title="Générer un fichier LICENSE">
        <P>
          Choisissez une licence sous <strong>Sélectionner une licence</strong>, vérifiez le
          champ <strong>Année</strong> (il démarre à l&apos;année en cours) et saisissez{" "}
          <strong>Auteur / Détenteur du copyright</strong>, puis cliquez sur{" "}
          <strong>Générer la licence</strong>. Le texte apparaît dans{" "}
          <strong>LICENSE générée</strong> avec un bouton de copie. Enregistrez-le sous le nom{" "}
          <C>LICENSE</C> (ou <C>LICENSE.md</C>, <C>LICENSE.txt</C>) à la racine de votre dépôt,
          là où GitHub et les registres de paquets le cherchent.
        </P>
        <Pre label="Licence MIT, premières lignes">{`
MIT License

Copyright (c) 2024 Example Labs
`}</Pre>
        <P>
          Chaque licence est le texte complet, exactement tel que son éditeur le distribue, et se
          termine par un saut de ligne, afin que GitHub et les scanners de licences la
          reconnaissent. Les deux champs sont insérés exactement tels que vous les tapez : une
          plage comme <C>2019-2024</C> donne <C>Copyright (c) 2019-2024 Example Labs</C>. Si
          vous laissez l&apos;auteur vide, le texte indique <C>[Author Name]</C>, et une année
          vide est remplacée par l&apos;année en cours. Modifier la licence ou les champs ne met
          pas à jour un texte déjà généré ; cliquez à nouveau sur Générer la licence.{" "}
          <strong>Réinitialiser</strong> revient à MIT, à l&apos;année en cours et à un auteur
          vide.
        </P>
      </Section>

      <Section title="Comparer les licences">
        <P>
          Au-dessus des champs, l&apos;outil résume la licence sélectionnée en trois listes :{" "}
          <strong>Permissions</strong>, <strong>Conditions</strong> et{" "}
          <strong>Limitations</strong>. Voici les mêmes données côte à côte :
        </P>
        <Table
          caption="Licences proposées et leurs principales conditions"
          head={["Licence", "ID SPDX", "Type", "Conditions", "Concession de brevets"]}
          rows={[
            ["MIT License", <C key="s">MIT</C>, "Permissive", "Conserver l'avis de licence et de copyright", "Non"],
            ["ISC License", <C key="s">ISC</C>, "Permissive", "Conserver l'avis de licence et de copyright", "Non"],
            ["BSD 2-Clause", <C key="s">BSD-2-Clause</C>, "Permissive", "Conserver l'avis de licence et de copyright", "Non"],
            ["BSD 3-Clause", <C key="s">BSD-3-Clause</C>, "Permissive", "Comme la 2-Clause, plus aucune caution utilisant votre nom", "Non"],
            ["Apache License 2.0", <C key="s">Apache-2.0</C>, "Permissive", "Conserver les avis, indiquer les modifications", "Oui"],
            ["Mozilla Public License 2.0", <C key="s">MPL-2.0</C>, "Copyleft faible (par fichier)", "Partager les fichiers modifiés sous MPL", "Oui"],
            ["GNU GPL v3.0", <C key="s">GPL-3.0</C>, "Copyleft fort", "Partager tout le code source sous GPL, indiquer les modifications", "Oui"],
            ["The Unlicense", <C key="s">Unlicense</C>, "Dédicace au domaine public", "Aucune", "Non"],
          ]}
        />
        <P>
          Toutes les licences de la liste excluent toute garantie et toute responsabilité. Apache
          2.0 et MPL 2.0 indiquent aussi l&apos;usage des marques comme limitation : la licence
          couvre le code, pas le nom ni le logo de votre projet. Pour les conditions exactes,
          lisez les textes complets dans la{" "}
          <Ext href="https://spdx.org/licenses/">SPDX License List</Ext> ou sur le site de
          l&apos;<Ext href="https://opensource.org/licenses">Open Source Initiative</Ext>, et{" "}
          <Ext href="https://choosealicense.com/">choosealicense.com</Ext> explique les compromis
          en langage simple.
        </P>
      </Section>

      <Section title="Où vont l'année et l'auteur">
        <P>
          Les textes proviennent des éditeurs :{" "}
          <Ext href="https://www.gnu.org/licenses/gpl-3.0.txt">gnu.org/licenses/gpl-3.0.txt</Ext>,{" "}
          <Ext href="https://www.mozilla.org/en-US/MPL/2.0/">mozilla.org/MPL/2.0</Ext>,{" "}
          <Ext href="https://www.apache.org/licenses/LICENSE-2.0.txt">apache.org/licenses/LICENSE-2.0.txt</Ext>{" "}
          et, pour les licences courtes, des modèles que GitHub utilise sur{" "}
          <Ext href="https://choosealicense.com/">choosealicense.com</Ext>. Seuls les champs
          marqués dans ces modèles sont remplis ; rien d&apos;autre n&apos;est modifié.
        </P>
        <List>
          <Item>
            <strong>MIT, ISC, BSD 2-Clause et BSD 3-Clause</strong> ont une ligne de copyright
            près du début, qui reçoit l&apos;année et l&apos;auteur.
          </Item>
          <Item>
            <strong>Apache 2.0</strong> est le texte complet, y compris son annexe « How to apply
            the Apache License to your work ». Cette annexe vous demande de remplacer ses champs{" "}
            <C>[yyyy]</C> et <C>[name of copyright owner]</C> : ils reçoivent donc l&apos;année et
            l&apos;auteur, comme le fait GitHub.
          </Item>
          <Item>
            <strong>GPL 3.0 et MPL 2.0</strong> doivent être distribuées sans modification :
            l&apos;année et l&apos;auteur n&apos;y sont donc pas écrits. Ils vont dans l&apos;avis
            situé sous le texte de la licence.
          </Item>
          <Item>
            <strong>The Unlicense</strong> n&apos;a aucune ligne de copyright.
          </Item>
        </List>
        <P>
          Pour Apache 2.0, GPL 3.0 et MPL 2.0, un second champ,{" "}
          <strong>Avis à placer en tête de chaque fichier source</strong>, contient l&apos;avis que
          la licence elle-même vous demande de placer dans un commentaire au début de chaque
          fichier source. Il est copié depuis l&apos;annexe de la licence (Exhibit A pour la MPL),
          avec votre année et votre nom. Pour la GPL 3.0, la première ligne reste l&apos;invite de
          la licence qui demande, sur une ligne, le nom et une description de votre programme ;
          remplacez-la par la vôtre.
        </P>
        <Pre label="Avis GPL 3.0, premières lignes">{`
<one line to give the program's name and a brief idea of what it does.>
Copyright (C) 2024  Example Labs

This program is free software: you can redistribute it and/or modify
`}</Pre>
        <Pre label="Avis MPL 2.0">{`
Copyright 2024 Example Labs

This Source Code Form is subject to the terms of the Mozilla Public
License, v. 2.0. If a copy of the MPL was not distributed with this
file, You can obtain one at https://mozilla.org/MPL/2.0/.
`}</Pre>
        <P>
          L&apos;Exhibit A de la MPL n&apos;a pas de ligne de copyright propre mais autorise des
          « additional accurate notices of copyright ownership », et c&apos;est de là que vient la
          première ligne.
        </P>
      </Section>

      <Section title="Les détails qui piègent">
        <List>
          <Item>
            <strong>La ligne de copyright diffère selon la licence.</strong> MIT et ISC écrivent{" "}
            <C>Copyright (c) 2024 Example Labs</C> ; les deux variantes BSD ajoutent une virgule,{" "}
            <C>Copyright (c) 2024, Example Labs</C> ; Apache écrit{" "}
            <C>Copyright 2024 Example Labs</C>, et l&apos;avis GPL{" "}
            <C>Copyright (C) 2024  Example Labs</C> avec deux espaces. Conservez la forme
            qu&apos;utilise la licence.
          </Item>
          <Item>
            <strong>The Unlicense ignore l&apos;année et l&apos;auteur.</strong> Elle place
            l&apos;œuvre dans le domaine public : il n&apos;y a donc aucune ligne de copyright à
            remplir. Certaines juridictions ne reconnaissent pas les dédicaces au domaine public ;
            si c&apos;est important pour vous, MIT ou{" "}
            <Ext href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</Ext> sont des
            alternatives courantes.
          </Item>
          <Item>
            <strong>Qui est le détenteur du copyright ?</strong> Indiquez la personne ou
            l&apos;organisation propriétaire du code. Le travail réalisé pour un employeur lui
            appartient souvent.
          </Item>
          <Item>
            <strong>Changer de licence plus tard</strong> exige l&apos;accord de tous ceux qui
            détiennent des droits d&apos;auteur sur le code, ce qui devient plus difficile à mesure
            que des contributeurs arrivent. Choisissez avant d&apos;accepter des contributions
            extérieures.
          </Item>
        </List>
        <P>
          Cette page génère des textes de licence ; elle ne constitue pas un conseil juridique.
          Pour du code commercial ou appartenant à une entreprise, vérifiez auprès de la personne
          qui gère vos questions juridiques.
        </P>
      </Section>

      <Section title="Déclarer la licence dans votre projet">
        <P>
          En plus du fichier LICENSE, les gestionnaires de paquets et les scanners lisent un{" "}
          <Ext href="https://spdx.dev/learn/handling-license-info/">identifiant SPDX</Ext>.
          Utilisez les ID du tableau ci-dessus :
        </P>
        <Pre label="package.json">{`
{
  "license": "MIT"
}
`}</Pre>
        <Pre label="En-tête de fichier source (Solidity, JavaScript, Rust...)">{`
// SPDX-License-Identifier: MIT
`}</Pre>
        <P>
          Le compilateur Solidity émet un avertissement quand un fichier source n&apos;a pas de
          commentaire <C>SPDX-License-Identifier</C> : les dépôts de smart contracts le placent
          donc généralement sur la première ligne de chaque fichier <C>.sol</C>. Mentionnez aussi
          la licence dans votre README ; le{" "}
          <ToolLink id="readme-generator" locale="fr">
            générateur de README
          </ToolLink>{" "}
          ajoute une section License, et le{" "}
          <ToolLink id="gitignore-generator" locale="fr">
            générateur de .gitignore
          </ToolLink>{" "}
          couvre l&apos;autre fichier dont la plupart des nouveaux dépôts ont besoin.
        </P>
      </Section>

      <Section title="Fonctionne dans votre navigateur">
        <P>
          Tous les textes de licence sont intégrés à la page et remplis par JavaScript dans votre
          navigateur. Le nom et l&apos;année que vous saisissez ne sont ni envoyés à un serveur ni
          enregistrés.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment ajouter une licence à mon projet ?",
      answer:
        "Sélectionnez une licence, saisissez l'année et le détenteur du copyright, cliquez sur Générer la licence et enregistrez le texte sous le nom LICENSE à la racine de votre dépôt. Pour Apache 2.0, GPL 3.0 et MPL 2.0, copiez aussi l'avis généré dans un commentaire en tête de chaque fichier source.",
    },
    {
      question: "Quelle est la différence entre MIT et Apache 2.0 ?",
      answer:
        "Les deux sont permissives. MIT est courte et demande seulement de conserver l'avis de copyright et de licence. Apache 2.0 ajoute une concession explicite de brevets de la part des contributeurs, exige que les fichiers modifiés indiquent qu'ils ont été changés et précise que la licence n'accorde aucun droit sur les marques.",
    },
    {
      question: "Quelle licence oblige les autres à partager leurs modifications ?",
      answer:
        "La GPL 3.0 exige que quiconque distribue le logiciel ou une œuvre dérivée publie l'intégralité du code source sous GPL 3.0. La MPL 2.0 est plus faible : seuls les fichiers modifiés qui étaient sous MPL doivent rester sous MPL. MIT, BSD, ISC, Apache 2.0 et The Unlicense n'imposent pas de partager les modifications.",
    },
    {
      question: "Pourquoi The Unlicense n'inclut-elle pas mon nom ?",
      answer:
        "The Unlicense place l'œuvre dans le domaine public : elle n'a donc pas de ligne de copyright. L'outil ignore les champs année et auteur pour cette licence.",
    },
  ],
};
