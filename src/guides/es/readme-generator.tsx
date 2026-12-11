import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The README output, headings and badge URL below are asserted in
// src/tools/__tests__/readme-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Generador de README para archivos README.md",
  features: [
    "Tres estilos de plantilla: Minimalista, Estándar y Detallado",
    "Campos para el nombre del proyecto, el autor, la descripción y la lista de características",
    "Comandos de instalación y de uso personalizados",
    "Elección de licencia: MIT, Apache 2.0, GPL 3.0, BSD 3-Clause, ISC o Unlicense",
    "Índice y badge de licencia en el estilo Detallado",
    "Copia el Markdown con un clic",
  ],
  body: (
    <>
      <Section title="Genera un README.md">
        <P>
          Elige un <strong>Estilo de plantilla</strong>, rellena los campos y pulsa{" "}
          <strong>Generar README</strong>. El Markdown aparece en{" "}
          <strong>README.md generado</strong> con un botón para copiarlo; guárdalo como{" "}
          <C>README.md</C> en la raíz de tu repositorio. <strong>Nombre del proyecto *</strong>{" "}
          es el único campo obligatorio. Si está vacío, pulsar Generar README borra la salida en
          lugar de producir un archivo.
        </P>
        <P>
          <strong>Comando de instalación</strong> y <strong>Comando de uso</strong> empiezan con{" "}
          <C>npm install</C> y <C>npm start</C>, y <strong>Licencia</strong> empieza en MIT.
          Escribe una característica por línea en{" "}
          <strong>Características (una por línea)</strong>: cada línea se convierte en una viñeta
          de Markdown, se recortan los espacios de alrededor y se omiten las líneas en blanco.
          Este es el estilo Minimalista para un pequeño indexador:
        </P>
        <Pre label="Minimalista">{`
# Transfer Indexer

Indexes ERC-20 Transfer events into Postgres.

## Installation

\`\`\`bash
pnpm install
\`\`\`

## Usage

\`\`\`bash
pnpm dev
\`\`\`

## License

MIT
`}</Pre>
        <P>
          La salida es una instantánea. Cambiar de estilo o editar un campo no la modifica hasta
          que vuelves a pulsar Generar README. <strong>Restablecer</strong> devuelve los campos a
          sus valores por defecto y borra la salida, pero mantiene el estilo seleccionado.
        </P>
      </Section>

      <Section title="Minimalista, Estándar o Detallado">
        <Table
          caption="Secciones de cada estilo de plantilla"
          head={["Estilo", "Secciones después del título y la descripción", "Usa el autor y las características"]}
          rows={[
            ["Minimalista", "Installation, Usage, License", "No"],
            ["Estándar", "Features, Installation, Usage, Contributing, License, Author", "Sí"],
            [
              "Detallado",
              "License badge, Table of Contents, Features, Prerequisites, Installation, Usage, Configuration, API Reference, Contributing, Testing, License, Author",
              "Sí",
            ],
          ]}
        />
        <P>
          Minimalista va bien para scripts y paquetes pequeños. Estándar es una opción razonable
          por defecto para la mayoría de los proyectos de código abierto. Detallado es un
          esqueleto completo: añade los pasos de clonado y <C>cd</C> construidos a partir del
          nombre del proyecto (en minúsculas y con los espacios convertidos en guiones, así que
          «Transfer Indexer» se convierte en <C>transfer-indexer</C>), una Table of Contents que
          enlaza a cada encabezado y un flujo de contribución numerado.
        </P>
      </Section>

      <Section title="Marcadores que hay que sustituir">
        <P>
          Los estilos Estándar y Detallado rellenan los huecos con texto de ejemplo para que la
          estructura quede completa. Busca estos marcadores en la salida antes de publicar:
        </P>
        <List>
          <Item>
            <C>- Feature 1</C>, <C>- Feature 2</C>, <C>- Feature 3</C> cuando el campo
            Características está vacío, y <C>Your Name</C> cuando Autor está vacío.
          </Item>
          <Item>
            En Detallado: <C>github.com/username/...</C> en la URL de clonado, los usuarios de
            GitHub y Twitter <C>@username</C>, los requisitos previos{" "}
            <C>Node.js &gt;= 18.0.0</C> y <C>npm &gt;= 9.0.0</C>, las variables de ejemplo de{" "}
            <C>.env</C> y el endpoint de ejemplo <C>GET /api/example</C>. Borra las secciones
            que no apliquen; una biblioteca sin API HTTP no necesita una API Reference.
          </Item>
          <Item>
            La sección Testing siempre dice <C>npm test</C>, sean cuales sean tus comandos de
            instalación y de uso.
          </Item>
        </List>
        <P>
          Los valores de los campos se insertan tal cual, sin escapar, así que el Markdown de tu
          descripción (enlaces, <C>**bold**</C>, código en línea) se renderiza al ver el README.
          Es útil, pero un <C>#</C> o un <C>*</C> suelto al principio de una línea se convertirá
          en un encabezado o en una viñeta.
        </P>
      </Section>

      <Section title="El badge de licencia en el estilo Detallado">
        <P>
          Detallado empieza con un{" "}
          <Ext href="https://shields.io/badges/static-badge">badge estático de Shields.io</Ext>{" "}
          construido a partir del nombre de la licencia:
        </P>
        <Pre label="Con Apache 2.0 seleccionada">{`
[![License](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)
`}</Pre>
        <P>
          Shields lee la ruta como <C>label-message-color</C> separados por guiones simples, así
          que un guion dentro del nombre de la licencia tiene que escribirse como <C>--</C> (y un
          guion bajo como <C>__</C>). El generador lo hace por ti: <C>Apache-2.0</C> se convierte
          en <C>Apache--2.0</C> y <C>BSD-3-Clause</C> en <C>BSD--3--Clause</C>, y el badge sigue
          mostrando «license: Apache-2.0». MIT, ISC y Unlicense no tienen guion y se usan tal
          cual.
        </P>
      </Section>

      <Section title="Qué hace útil a un README">
        <P>
          GitHub muestra el README en la página del repositorio y{" "}
          <Ext href="https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes">
            describe lo que debe cubrir un README
          </Ext>
          : qué hace el proyecto, por qué es útil, cómo empezar, dónde conseguir ayuda y quién lo
          mantiene. Las secciones generadas se corresponden con esa lista. Hay algunas cosas que
          las plantillas no pueden saber y que deberías añadir: un ejemplo de una línea de salida
          real, las versiones o cadenas compatibles y el estado del proyecto.
        </P>
        <P>
          El archivo es{" "}
          <Ext href="https://github.github.com/gfm/">GitHub Flavored Markdown</Ext>, que añade
          tablas y bloques de código delimitados a{" "}
          <Ext href="https://spec.commonmark.org/">CommonMark</Ext>. Para ver cómo se renderiza
          antes de hacer push, pégalo en la{" "}
          <ToolLink id="markdown-preview" locale="es">
            vista previa de Markdown
          </ToolLink>{" "}
          o conviértelo en HTML con{" "}
          <ToolLink id="markdown-html" locale="es">
            Markdown a HTML
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Acompáñalo de un LICENSE y un .gitignore">
        <P>
          El README solo nombra la licencia. El texto legal va en un archivo <C>LICENSE</C>{" "}
          aparte, al que el estilo Detallado ya enlaza: créalo con el{" "}
          <ToolLink id="license-generator" locale="es">
            generador de licencias
          </ToolLink>
          . Para un repositorio nuevo, el{" "}
          <ToolLink id="gitignore-generator" locale="es">
            generador de .gitignore
          </ToolLink>{" "}
          cubre el tercer archivo con el que empiezan la mayoría de los proyectos.
        </P>
        <P>
          Todo lo genera JavaScript en tu navegador. Los datos del proyecto que escribes no se
          envían a ningún servidor ni se guardan, y al cerrar la pestaña se pierden.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo creo un archivo README.md?",
      answer:
        "Elige un estilo de plantilla, escribe al menos un nombre de proyecto, añade una descripción, características y comandos, y pulsa Generar README. Copia el Markdown y guárdalo como README.md en la raíz de tu repositorio.",
    },
    {
      question: "¿Qué estilo de README debo elegir?",
      answer:
        "Minimalista solo incluye instalación, uso y licencia. Estándar añade las secciones de características, contribución y autor. Detallado añade un badge, un índice, requisitos previos, configuración, referencia de la API y tests, con texto de ejemplo que tienes que sustituir.",
    },
    {
      question: "¿Por qué la URL del badge contiene Apache--2.0?",
      answer:
        "Shields.io separa la etiqueta, el mensaje y el color del badge con guiones simples, así que un guion dentro del nombre de la licencia debe duplicarse. El generador escribe Apache-2.0 como Apache--2.0, GPL-3.0 como GPL--3.0 y BSD-3-Clause como BSD--3--Clause, y el badge muestra el nombre con guiones simples.",
    },
    {
      question: "¿El generador de README también crea el archivo LICENSE?",
      answer:
        "No. Solo menciona la licencia en el README. Usa el generador de licencias para crear el propio archivo LICENSE.",
    },
  ],
};
