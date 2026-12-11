import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The outputs and counts below are asserted in
// src/tools/__tests__/gitignore-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Generador de .gitignore",
  features: [
    "16 plantillas para lenguajes, frameworks, sistemas operativos, editores y herramientas",
    "Combina tantas plantillas como quieras en un solo .gitignore",
    "Se eliminan las reglas repetidas entre plantillas",
    "Atajos para Seleccionar todo y Borrar todo",
    "Cada plantilla conserva un comentario de cabecera con su origen",
    "Copia el resultado con un clic",
    "Funciona en tu navegador",
  ],
  body: (
    <>
      <Section title="Genera un archivo .gitignore">
        <P>
          Marca las plantillas que encajan con tu proyecto en{" "}
          <strong>Seleccionar plantillas</strong> y pulsa <strong>Generar .gitignore</strong>. El
          resultado aparece en <strong>.gitignore generado</strong> con un botón de copiar;
          guárdalo como un archivo llamado <C>.gitignore</C> en la raíz de tu repositorio. Al abrir
          la página vienen marcados Node.js, macOS y VS Code, lo que cubre un proyecto típico de
          JavaScript en un Mac.
        </P>
        <P>
          Cada plantilla empieza con un comentario como <C># Node.js</C> y las plantillas van
          separadas por una línea en blanco, así que sigues viendo de dónde sale cada regla.
          Aparecen en el orden en que las marcaste, no en el orden de la pantalla. Borrar todo,
          luego VS Code y luego Linux da:
        </P>
        <Pre label=".gitignore generado">{`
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
          El resultado no sigue a las casillas en tiempo real. Después de cambiar la selección,
          pulsa Generar .gitignore otra vez. Sin nada marcado, el resultado se vacía.
        </P>
      </Section>

      <Section title="Plantillas disponibles">
        <Table
          caption="Plantillas por categoría"
          head={["Categoría", "Plantillas"]}
          rows={[
            ["Lenguajes", "Node.js, Python, Java, Go, Rust"],
            ["Frameworks", "React, Vue, Next.js"],
            ["SO", "macOS, Windows, Linux"],
            ["IDE", "VS Code, JetBrains, Vim"],
            ["Herramientas", "Docker, Terraform"],
          ]}
        />
        <P>
          Las plantillas son listas breves y seleccionadas en el espíritu de la colección{" "}
          <Ext href="https://github.com/github/gitignore">github/gitignore</Ext> de GitHub, no
          copias de ella, y siguen sus decisiones sobre lo que se queda bajo control de versiones:
          Rust no ignora <C>Cargo.lock</C> y Go no ignora <C>vendor/</C>. Una buena combinación es
          un lenguaje, el framework si lo hay, los sistemas operativos que usa tu equipo y sus
          editores. Los archivos del sistema operativo y del editor también encajan bien en un
          archivo de exclusión global (ver más abajo), así que no hace falta que vivan en cada
          repositorio.
        </P>
      </Section>

      <Section title="Revisa el resultado antes de hacer commit">
        <P>
          Un archivo generado es un punto de partida. Léelo una vez, porque algunas reglas pueden
          no encajar con tu proyecto:
        </P>
        <List>
          <Item>
            <strong>Rust solo ignora la salida de compilación.</strong> <C>/target/</C> y{" "}
            <C>/debug/</C> están anclados a la raíz del repositorio, tal como los escribe{" "}
            <C>cargo new</C>, así que una carpeta de módulo <C>src/debug</C> no queda atrapada.{" "}
            <C>Cargo.lock</C> se sigue versionando: las{" "}
            <Ext href="https://doc.rust-lang.org/cargo/faq.html#why-have-cargolock-in-version-control">
              preguntas frecuentes de Cargo
            </Ext>{" "}
            recomiendan hacer commit de él por defecto, tanto en bibliotecas como en aplicaciones.
            Un crate fuera de un workspace con su propia carpeta <C>target</C> necesita su propia
            regla.
          </Item>
          <Item>
            <strong>Docker solo ignora los overrides locales de Compose</strong>:{" "}
            <C>compose.override.yaml</C>, <C>docker-compose.override.yml</C> y sus gemelos{" "}
            <C>.yml</C>/<C>.yaml</C>. Compose fusiona automáticamente un archivo override en{" "}
            <C>compose.yaml</C>, lo que lo convierte en el sitio habitual para los puertos y
            montajes de cada desarrollador. Tu <C>compose.yaml</C> o <C>docker-compose.yml</C> se
            sigue versionando. Si tu equipo hace commit de un override compartido, borra esas
            líneas.
          </Item>
          <Item>
            <strong>Python ignora <C>lib/</C>, <C>build/</C> y <C>dist/</C>.</strong> Si tu código
            fuente vive en una carpeta llamada <C>lib</C>, esos archivos se quedarán fuera de Git
            sin avisar.
          </Item>
          <Item>
            <strong>Java ignora los archivos comprimidos</strong> como <C>*.jar</C>, <C>*.zip</C> y{" "}
            <C>*.tar.gz</C>, pero vuelve a incluir <C>gradle-wrapper.jar</C>, que necesita el
            wrapper de Gradle.
          </Item>
          <Item>
            <strong>Las plantillas que se solapan se deduplican.</strong> Una regla que ya añadió
            una plantilla anterior se omite, y lo mismo pasa con un bloque de comentario cuyas
            reglas estaban todas repetidas; cada plantilla conserva su cabecera <C># Name</C>. Con
            Seleccionar todo, <C>.idea/</C>, <C>/build</C>, <C>.DS_Store</C> y <C>*~</C> aparecen
            una sola vez cada una. Como Git aplica la última regla que coincide, una repetición se
            mantiene cuando una regla <C>!</C> entre las dos copias podría coincidir con los mismos
            archivos: con Vue y luego VS Code, <C>.vscode/*</C> y{" "}
            <C>!.vscode/extensions.json</C> aparecen dos veces, y el resultado es el mismo que si
            se mantuvieran todas las líneas.
          </Item>
        </List>
        <P>
          Las plantillas de Node.js y Python ignoran los archivos <C>.env</C>, y Node.js también
          ignora <C>.env.local</C> y las variantes <C>.local</C> por entorno. Conserva esas líneas:
          evitan que las credenciales acaben en tu historial. Si compartes una plantilla como{" "}
          <C>.env.example</C>, estos patrones no la capturan y se incluirá en el commit.
        </P>
      </Section>

      <Section title="Cómo funcionan los patrones de .gitignore">
        <P>
          Las reglas están definidas en la{" "}
          <Ext href="https://git-scm.com/docs/gitignore">documentación de gitignore</Ext>. Estas
          son las que encontrarás en el archivo generado:
        </P>
        <Table
          caption="Sintaxis de los patrones de gitignore"
          head={["Patrón", "Significado", "Ejemplo de las plantillas"]}
          rows={[
            [<C key="p">*</C>, "Cualquier carácter salvo /", <C key="e">*.log</C>],
            [<C key="p">**</C>, "Cualquier número de directorios", <C key="e">**/.terraform/*</C>],
            [<C key="p">?</C>, "Exactamente un carácter salvo /", "Ninguno; útil para nombres como log?.txt"],
            [<C key="p">[abc]</C>, "Un carácter del conjunto o rango", <C key="e">*.py[cod]</C>],
            ["/ al final", "Solo coincide con directorios", <C key="e">node_modules/</C>],
            ["/ al principio", "Anclado a la carpeta del .gitignore", <C key="e">/build</C>],
            [<C key="p">!</C>, "Vuelve a incluir un archivo que una regla anterior excluyó", <C key="e">!.vscode/settings.json</C>],
            [<C key="p">#</C>, "Línea de comentario", <C key="e"># Node.js</C>],
          ]}
        />
        <P>
          Una regla <C>!</C> no puede recuperar un archivo cuyo directorio padre está ignorado,
          porque Git nunca mira dentro de un directorio excluido. Por eso la plantilla de VS Code
          ignora <C>.vscode/*</C> (el contenido) en lugar de <C>.vscode/</C> (la carpeta): así los
          archivos de configuración compartidos se pueden volver a incluir.
        </P>
      </Section>

      <Section title="Archivos que ya están versionados">
        <P>
          <C>.gitignore</C> solo afecta a los archivos sin seguimiento. Si un archivo se incluyó en
          un commit antes de que añadieras la regla, Git lo sigue rastreando. Quítalo del índice
          manteniéndolo en disco y después haz commit:
        </P>
        <Pre label="Shell">{`
git rm --cached .env
git rm -r --cached node_modules
git check-ignore -v path/to/file   # shows which rule matches
`}</Pre>
        <P>
          Si el archivo contenía un secreto, quitarlo ahora no lo elimina del historial: rota el
          secreto. Para archivos personales que nunca deberían estar en ningún repositorio,
          configura un archivo de exclusión global con{" "}
          <C>git config --global core.excludesFile ~/.gitignore_global</C>, y para reglas que solo
          necesitas tú en un repositorio, usa <C>.git/info/exclude</C>.
        </P>
      </Section>

      <Section title="Privado y sin conexión">
        <P>
          Las plantillas vienen incluidas en la página y se combinan con JavaScript en tu
          navegador. No se envía nada de tu selección a ningún servidor. Al preparar un
          repositorio nuevo quizá también te venga bien un{" "}
          <ToolLink id="readme-generator" locale="es">generador de README</ToolLink> y un{" "}
          <ToolLink id="license-generator" locale="es">generador de archivos LICENSE</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo creo un archivo .gitignore?",
      answer:
        "Marca las plantillas de tu lenguaje, framework, sistema operativo y editor, pulsa Generar .gitignore, copia el resultado y guárdalo como .gitignore en la raíz de tu repositorio.",
    },
    {
      question: "¿Por qué un archivo sigue versionado después de añadirlo a .gitignore?",
      answer:
        "Un .gitignore solo se aplica a los archivos sin seguimiento. Ejecuta git rm --cached sobre el archivo (o git rm -r --cached sobre una carpeta) y haz commit; el archivo se queda en disco, pero Git deja de rastrearlo.",
    },
    {
      question: "¿Debo hacer commit de los archivos .env?",
      answer:
        "No. Suelen contener credenciales. Las plantillas de Node.js y Python ignoran .env, y Node.js también ignora .env.local y sus variantes. En su lugar, haz commit de un .env.example con valores de prueba.",
    },
    {
      question: "¿Puedo combinar varias plantillas?",
      answer:
        "Sí. Marca tantas como necesites. Se unen en el orden en que las marcaste, cada una con su propio comentario de cabecera, y una regla que ya añadió una plantilla anterior se omite, salvo que una negación intermedia haga que la repetición importe.",
    },
  ],
};
