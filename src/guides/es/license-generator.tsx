import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The output lines, summaries and fallbacks below are asserted in
// src/tools/__tests__/license-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Generador de licencias open source",
  features: [
    "Ocho licencias: MIT, Apache 2.0, GPL 3.0, BSD 3-Clause, BSD 2-Clause, ISC, Unlicense y MPL 2.0",
    "Resumen de permisos, condiciones y limitaciones de cada licencia",
    "Textos de licencia completos y literales de gnu.org, mozilla.org, apache.org y las plantillas de GitHub",
    "Año y titular del copyright rellenados donde cada licencia los espera",
    "Aviso por archivo para Apache 2.0, GPL 3.0 y MPL 2.0",
    "Copia el texto de LICENSE con un clic",
    "Se ejecuta en tu navegador",
  ],
  body: (
    <>
      <Section title="Genera un archivo LICENSE">
        <P>
          Elige una licencia en <strong>Seleccionar licencia</strong>, revisa el{" "}
          <strong>Año</strong> (empieza en el año actual) e introduce el{" "}
          <strong>Autor / Titular del copyright</strong>; después pulsa{" "}
          <strong>Generar licencia</strong>. El texto aparece en{" "}
          <strong>LICENSE generado</strong> con un botón de copiar. Guárdalo como <C>LICENSE</C>{" "}
          (o <C>LICENSE.md</C>, <C>LICENSE.txt</C>) en la raíz de tu repositorio, que es donde lo
          buscan GitHub y los registros de paquetes.
        </P>
        <Pre label="MIT License, primeras líneas">{`
MIT License

Copyright (c) 2024 Example Labs
`}</Pre>
        <P>
          Cada licencia es el texto completo tal como lo distribuye su editor, terminado en un
          salto de línea, para que GitHub y los escáneres de licencias lo reconozcan. Los dos
          campos se insertan exactamente como los escribes, así que un rango como{" "}
          <C>2019-2024</C> da <C>Copyright (c) 2019-2024 Example Labs</C>. Si dejas el autor vacío,
          el texto pone <C>[Author Name]</C>, y un año vacío vuelve al año actual. Cambiar la
          licencia o los campos no actualiza un texto que ya generaste; pulsa Generar licencia de
          nuevo. <strong>Restablecer</strong> vuelve a MIT, al año actual y a un autor vacío.
        </P>
      </Section>

      <Section title="Compara las licencias">
        <P>
          Encima de los campos, la herramienta resume la licencia seleccionada en tres listas:{" "}
          <strong>Permisos</strong>, <strong>Condiciones</strong> y{" "}
          <strong>Limitaciones</strong>. Los mismos datos, uno al lado del otro:
        </P>
        <Table
          caption="Licencias disponibles y sus términos principales"
          head={["Licencia", "ID SPDX", "Tipo", "Condiciones", "Concesión de patentes"]}
          rows={[
            ["MIT License", <C key="s">MIT</C>, "Permisiva", "Conservar el aviso de licencia y copyright", "No"],
            ["ISC License", <C key="s">ISC</C>, "Permisiva", "Conservar el aviso de licencia y copyright", "No"],
            ["BSD 2-Clause", <C key="s">BSD-2-Clause</C>, "Permisiva", "Conservar el aviso de licencia y copyright", "No"],
            ["BSD 3-Clause", <C key="s">BSD-3-Clause</C>, "Permisiva", "Como la 2-Clause, y además no usar tu nombre para respaldar productos", "No"],
            ["Apache License 2.0", <C key="s">Apache-2.0</C>, "Permisiva", "Conservar los avisos, indicar los cambios", "Sí"],
            ["Mozilla Public License 2.0", <C key="s">MPL-2.0</C>, "Copyleft débil (por archivo)", "Compartir los archivos modificados bajo MPL", "Sí"],
            ["GNU GPL v3.0", <C key="s">GPL-3.0</C>, "Copyleft fuerte", "Compartir todo el código fuente bajo GPL, indicar los cambios", "Sí"],
            ["The Unlicense", <C key="s">Unlicense</C>, "Dedicación al dominio público", "Ninguna", "No"],
          ]}
        />
        <P>
          Todas las licencias de la lista excluyen la garantía y la responsabilidad. Apache 2.0 y
          MPL 2.0 también incluyen el uso de marcas registradas como limitación: la licencia cubre
          el código, no el nombre ni el logotipo de tu proyecto. Para los términos exactos, lee los
          textos completos en la{" "}
          <Ext href="https://spdx.org/licenses/">SPDX License List</Ext> o en la{" "}
          <Ext href="https://opensource.org/licenses">Open Source Initiative</Ext>, y{" "}
          <Ext href="https://choosealicense.com/">choosealicense.com</Ext> explica las ventajas e
          inconvenientes en lenguaje sencillo.
        </P>
      </Section>

      <Section title="Dónde van el año y el autor">
        <P>
          Los textos vienen de sus editores:{" "}
          <Ext href="https://www.gnu.org/licenses/gpl-3.0.txt">gnu.org/licenses/gpl-3.0.txt</Ext>,{" "}
          <Ext href="https://www.mozilla.org/en-US/MPL/2.0/">mozilla.org/MPL/2.0</Ext>,{" "}
          <Ext href="https://www.apache.org/licenses/LICENSE-2.0.txt">apache.org/licenses/LICENSE-2.0.txt</Ext>{" "}
          y, para las licencias cortas, las plantillas que usa GitHub en{" "}
          <Ext href="https://choosealicense.com/">choosealicense.com</Ext>. Solo se rellenan los
          campos que marcan esas plantillas; no se cambia nada más.
        </P>
        <List>
          <Item>
            <strong>MIT, ISC, BSD 2-Clause y BSD 3-Clause</strong> tienen una línea de copyright
            cerca del principio, que recibe el año y el autor.
          </Item>
          <Item>
            <strong>Apache 2.0</strong> es el texto completo, incluido su apéndice, «How to apply
            the Apache License to your work». El apéndice pide sustituir sus campos{" "}
            <C>[yyyy]</C> y <C>[name of copyright owner]</C>, así que reciben el año y el autor,
            igual que hace GitHub.
          </Item>
          <Item>
            <strong>GPL 3.0 y MPL 2.0</strong> deben distribuirse sin cambios, así que el año y el
            autor no se escriben en ellas. Van en el aviso que aparece debajo del texto de la
            licencia.
          </Item>
          <Item>
            <strong>The Unlicense</strong> no tiene ninguna línea de copyright.
          </Item>
        </List>
        <P>
          Para Apache 2.0, GPL 3.0 y MPL 2.0, un segundo cuadro,{" "}
          <strong>Aviso para el inicio de cada archivo fuente</strong>, contiene el aviso que la
          propia licencia pide poner en un comentario al principio de cada archivo fuente. Está
          copiado del apéndice de la licencia (el Exhibit A en el caso de MPL) con tu año y tu
          nombre rellenados. En GPL 3.0, la primera línea sigue siendo la indicación de la licencia
          para que pongas en una línea el nombre y una breve descripción de tu programa;
          sustitúyela por la tuya.
        </P>
        <Pre label="Aviso de GPL 3.0, primeras líneas">{`
<one line to give the program's name and a brief idea of what it does.>
Copyright (C) 2024  Example Labs

This program is free software: you can redistribute it and/or modify
`}</Pre>
        <Pre label="Aviso de MPL 2.0">{`
Copyright 2024 Example Labs

This Source Code Form is subject to the terms of the Mozilla Public
License, v. 2.0. If a copy of the MPL was not distributed with this
file, You can obtain one at https://mozilla.org/MPL/2.0/.
`}</Pre>
        <P>
          El Exhibit A de MPL no tiene una línea de copyright propia, pero admite «additional
          accurate notices of copyright ownership» (avisos adicionales y precisos de titularidad
          del copyright), y de ahí sale la primera línea.
        </P>
      </Section>

      <Section title="Detalles que confunden a la gente">
        <List>
          <Item>
            <strong>La línea de copyright cambia según la licencia.</strong> MIT e ISC escriben{" "}
            <C>Copyright (c) 2024 Example Labs</C>; las dos variantes BSD añaden una coma,{" "}
            <C>Copyright (c) 2024, Example Labs</C>; Apache escribe{" "}
            <C>Copyright 2024 Example Labs</C>, y el aviso de GPL{" "}
            <C>Copyright (C) 2024  Example Labs</C> con dos espacios. Conserva la forma que use la
            licencia.
          </Item>
          <Item>
            <strong>The Unlicense ignora el año y el autor.</strong> Dedica la obra al dominio
            público, así que no hay ninguna línea de copyright que rellenar. Algunas jurisdicciones
            no reconocen las dedicaciones al dominio público; si eso te importa, MIT o{" "}
            <Ext href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</Ext> son
            alternativas habituales.
          </Item>
          <Item>
            <strong>¿Quién es el titular del copyright?</strong> La persona u organización
            propietaria del código. El trabajo hecho para un empleador suele pertenecer al
            empleador.
          </Item>
          <Item>
            <strong>Cambiar de licencia más adelante</strong> requiere el acuerdo de todos los que
            tienen copyright sobre el código, lo que se complica a medida que se suman
            contribuidores. Decídelo antes de aceptar contribuciones externas.
          </Item>
        </List>
        <P>
          Esta página genera texto de licencias; no es asesoramiento legal. Para código comercial o
          propiedad de una empresa, consúltalo con quien se ocupe de tus cuestiones legales.
        </P>
      </Section>

      <Section title="Declara la licencia en tu proyecto">
        <P>
          Además del archivo LICENSE, los gestores de paquetes y los escáneres leen un{" "}
          <Ext href="https://spdx.dev/learn/handling-license-info/">identificador SPDX</Ext>. Usa
          los ID de la tabla anterior:
        </P>
        <Pre label="package.json">{`
{
  "license": "MIT"
}
`}</Pre>
        <Pre label="Cabecera de archivo fuente (Solidity, JavaScript, Rust...)">{`
// SPDX-License-Identifier: MIT
`}</Pre>
        <P>
          El compilador de Solidity avisa cuando un archivo fuente no tiene el comentario{" "}
          <C>SPDX-License-Identifier</C>, así que los repositorios de smart contracts suelen
          llevarlo en la primera línea de cada archivo <C>.sol</C>. Menciona también la licencia en
          tu README; el{" "}
          <ToolLink id="readme-generator" locale="es">
            generador de README
          </ToolLink>{" "}
          añade una sección License, y el{" "}
          <ToolLink id="gitignore-generator" locale="es">
            generador de .gitignore
          </ToolLink>{" "}
          cubre el otro archivo que necesitan la mayoría de los repositorios nuevos.
        </P>
      </Section>

      <Section title="Se ejecuta en tu navegador">
        <P>
          Todos los textos de licencia vienen incluidos en la página y se rellenan con JavaScript
          en tu navegador. El nombre y el año que introduces no se envían a ningún servidor ni se
          guardan.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo añado una licencia a mi proyecto?",
      answer:
        "Selecciona una licencia, introduce el año y el titular del copyright, pulsa Generar licencia y guarda el texto como LICENSE en la raíz de tu repositorio. Para Apache 2.0, GPL 3.0 y MPL 2.0, copia también el aviso generado en un comentario al principio de cada archivo fuente.",
    },
    {
      question: "¿Qué diferencia hay entre MIT y Apache 2.0?",
      answer:
        "Las dos son permisivas. MIT es corta y solo pide que se conserven el aviso de copyright y el de licencia. Apache 2.0 añade una concesión explícita de patentes por parte de los contribuidores, exige que los archivos modificados indiquen que se cambiaron y aclara que la licencia no concede derechos sobre marcas registradas.",
    },
    {
      question: "¿Qué licencia obliga a otros a compartir sus cambios?",
      answer:
        "GPL 3.0 exige que cualquiera que distribuya el software o una obra derivada publique el código fuente completo bajo GPL 3.0. MPL 2.0 es más débil: solo los archivos modificados que tenían licencia MPL deben seguir bajo MPL. MIT, BSD, ISC, Apache 2.0 y The Unlicense no exigen compartir los cambios.",
    },
    {
      question: "¿Por qué The Unlicense no incluye mi nombre?",
      answer:
        "The Unlicense dedica la obra al dominio público, así que no tiene línea de copyright. La herramienta ignora los campos de año y autor para esta licencia.",
    },
  ],
};
