import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted against the tool in
// src/tools/__tests__/chmod-calculator-guide.test.tsx.

const digitRows = [
  ["0", "---", "Sin acceso"],
  ["1", "--x", "Solo ejecución"],
  ["2", "-w-", "Solo escritura"],
  ["3", "-wx", "Escritura y ejecución"],
  ["4", "r--", "Solo lectura"],
  ["5", "r-x", "Lectura y ejecución"],
  ["6", "rw-", "Lectura y escritura"],
  ["7", "rwx", "Lectura, escritura y ejecución"],
].map(([digit, symbolic, meaning]) => [<C key="d">{digit}</C>, <C key="s">{symbolic}</C>, meaning]);

export const guide: ToolGuide = {
  heading: "Calculadora chmod: permisos de archivo en octal y simbólicos",
  features: [
    "Define lectura, escritura y ejecución para propietario, grupo y otros con casillas",
    "Convierte un modo octal de 3 o 4 dígitos a notación rwx y viceversa",
    "Bits setuid, setgid y sticky, con s, S, t y T en forma simbólica",
    "Errores claros para las entradas que no se pueden interpretar",
    "Comando chmod listo para copiar",
    "Preajustes para 755, 644, 777, 700, 600 y 444",
    "Tabla con el desglose de permisos por rol",
  ],
  body: (
    <>
      <Section title="Calcula un valor de chmod">
        <P>
          La calculadora mantiene sincronizadas tres vistas de los mismos permisos. Marca las
          casillas <strong>Lectura (r)</strong>, <strong>Escritura (w)</strong> y{" "}
          <strong>Ejecución (x)</strong> para <strong>Propietario (User)</strong>,{" "}
          <strong>Grupo</strong> y <strong>Otros (World)</strong>, escribe tres o cuatro dígitos
          en <strong>Numérico (Octal)</strong>, o escribe nueve caracteres en{" "}
          <strong>Simbólico</strong>. Cambies la que cambies, las otras dos se actualizan.
        </P>
        <P>
          Debajo de las entradas, <strong>chmod Comando</strong> muestra el comando que debes
          ejecutar, por ejemplo <C>chmod 640 filename</C>; cópialo y sustituye <C>filename</C> por
          tu ruta. Los botones de <strong>Preajustes comunes</strong> cargan 755, 644, 777, 700,
          600 y 444, <strong>Restablecer valores predeterminados (755)</strong> vuelve a{" "}
          <C>rwxr-xr-x</C>, y la tabla <strong>Desglose de permisos</strong> muestra cada rol con
          sus bits 4, 2 y 1, su dígito y su trío rwx.
        </P>
      </Section>

      <Section title="Cómo funcionan los permisos en octal">
        <P>
          Cada uno de los tres roles recibe un dígito octal, que se forma sumando lectura (4),
          escritura (2) y ejecución (1). El primer dígito es el propietario del archivo, el
          segundo su grupo y el tercero todos los demás. Escribir <C>640</C> da{" "}
          <C>rw-r-----</C>: el propietario puede leer y escribir (4 + 2), el grupo puede leer (4)
          y los demás no tienen nada (0). Escribir <C>rwxr-x---</C> en Simbólico da <C>750</C>.
        </P>
        <Table caption="Dígitos de permisos en octal" head={["Dígito", "Simbólico", "Significado"]} rows={digitRows} />
        <P>
          El formato lo define POSIX; consulta la{" "}
          <Ext href="https://pubs.opengroup.org/onlinepubs/9699919799/utilities/chmod.html">
            especificación de chmod
          </Ext>{" "}
          y el{" "}
          <Ext href="https://www.gnu.org/software/coreutils/manual/html_node/chmod-invocation.html">
            manual de GNU coreutils
          </Ext>{" "}
          para ver la sintaxis completa.
        </P>
      </Section>

      <Section title="Valores de permisos habituales">
        <Table
          caption="Valores de chmod habituales y dónde se usan"
          head={["Octal", "Simbólico", "Uso típico"]}
          rows={[
            [<C key="o">755</C>, <C key="s">rwxr-xr-x</C>, "Directorios, scripts y binarios que todos pueden ejecutar"],
            [<C key="o">644</C>, <C key="s">rw-r--r--</C>, "Archivos normales: páginas web, configuración, código fuente"],
            [<C key="o">700</C>, <C key="s">rwx------</C>, "Directorios privados como ~/.ssh"],
            [<C key="o">600</C>, <C key="s">rw-------</C>, "Secretos: claves privadas SSH, archivos .env, tokens"],
            [<C key="o">444</C>, <C key="s">r--r--r--</C>, "Archivos que nadie debería modificar"],
            [<C key="o">777</C>, <C key="s">rwxrwxrwx</C>, "Cualquiera puede cambiarlo o sustituirlo; evítalo"],
          ]}
        />
        <P>
          Recurrir a 777 para arreglar un error de «permission denied» suele esconder el problema
          real, que casi siempre es el propietario o el grupo equivocados. Compruébalos con{" "}
          <C>ls -l</C> y corrígelos con <C>chown</C> antes de ampliar el modo. Además, OpenSSH se
          niega a usar una clave privada que otros usuarios puedan leer, así que las claves
          necesitan 600 (o 400).
        </P>
      </Section>

      <Section title="Archivos frente a directorios">
        <P>Los mismos bits significan cosas distintas en un directorio:</P>
        <List>
          <Item>
            <strong>r</strong> lista los nombres del directorio.
          </Item>
          <Item>
            <strong>w</strong> crea, renombra y elimina entradas en él (junto con x).
          </Item>
          <Item>
            <strong>x</strong> te permite entrar en el directorio y llegar a los archivos que
            contiene. Sin x, el permiso de lectura solo te da los nombres, pero no los archivos.
          </Item>
        </List>
        <P>
          Por eso los directorios suelen ser 755 o 700 y los archivos 644 o 600. Un{" "}
          <C>chmod -R 644</C> recursivo quita la x de todos los directorios y te deja sin acceso a
          ellos. Usa una <C>X</C> mayúscula, que añade ejecución solo a los directorios y a los
          archivos que ya la tienen:
        </P>
        <Pre label="Shell">{`
chmod 640 notes.txt            # same as: chmod u=rw,g=r,o= notes.txt
chmod -R u=rwX,go=rX site/     # directories 755, plain files 644
stat -c '%a %A' notes.txt      # Linux: 640 -rw-r-----
stat -f '%Lp %Sp' notes.txt    # macOS: 640 -rw-r-----
`}</Pre>
      </Section>

      <Section title="Setuid, setgid y el sticky bit">
        <P>
          Un cuarto dígito octal delante de los otros tres contiene los bits especiales: setuid
          (4), setgid (2) y sticky (1). Escribe un modo de 4 dígitos en{" "}
          <strong>Numérico (Octal)</strong> o marca las casillas <strong>Setuid (4)</strong>,{" "}
          <strong>Setgid (2)</strong> y <strong>Sticky (1)</strong> en{" "}
          <strong>Bits especiales</strong>. Cuando no hay ningún bit especial activado, el modo se
          muestra con tres dígitos, así que <C>0755</C> da <C>chmod 755 filename</C>.
        </P>
        <Table
          caption="Bits de permisos especiales"
          head={["Octal", "Simbólico", "Significado"]}
          rows={[
            [<C key="o">4755</C>, <C key="s">rwsr-xr-x</C>, "Setuid: el programa se ejecuta como el propietario del archivo (passwd, sudo)"],
            [<C key="o">2755</C>, <C key="s">rwxr-sr-x</C>, "Setgid: se ejecuta como el grupo del archivo; en un directorio, los archivos nuevos heredan su grupo"],
            [<C key="o">1777</C>, <C key="s">rwxrwxrwt</C>, "Sticky en un directorio compartido como /tmp: solo el propietario de un archivo puede eliminarlo"],
            [<C key="o">4644</C>, <C key="s">rwSr--r--</C>, "Setuid sin ejecución, que se muestra como una S mayúscula (normalmente un error)"],
          ]}
        />
        <P>
          En forma simbólica, los bits especiales sustituyen la letra de ejecución de un rol:{" "}
          <C>s</C> en la posición del propietario para setuid, <C>s</C> en la posición del grupo
          para setgid y <C>t</C> en la última posición para sticky. Una letra minúscula significa
          que la ejecución también está activada, y una <C>S</C> o <C>T</C> mayúscula que no lo
          está, así que <C>rwxrwxrwT</C> es <C>1776</C>. GNU chmod conserva los bits setuid y
          setgid de un directorio cuando indicas un modo de 3 dígitos; bórralos con un cero
          inicial explícito, como <C>chmod 00755 dir</C>.
        </P>
      </Section>

      <Section title="Lo que la calculadora no cubre">
        <List>
          <Item>
            <strong>Modos simbólicos relativos.</strong> <C>u+x</C>, <C>g-w</C> o <C>a=r</C> son
            sintaxis de chmod, pero el campo Simbólico solo acepta la forma de nueve caracteres{" "}
            <C>rwxr-xr-x</C>, en minúsculas salvo <C>S</C> y <C>T</C>.
          </Item>
          <Item>
            <strong>El carácter de tipo de archivo.</strong> <C>ls -l</C> imprime diez caracteres,
            como <C>-rw-r--r--</C> o <C>drwxr-xr-x</C>. Pega solo los nueve últimos.
          </Item>
        </List>
        <P>
          Cada posición simbólica solo acepta su propia letra o <C>-</C>, así que{" "}
          <C>wr-r--r--</C> se rechaza en lugar de interpretarse como otra cosa. Una entrada que no
          encaja (un dígito mayor que 7, menos de tres dígitos, letras en el sitio equivocado,{" "}
          <C>RWX</C> en mayúsculas) muestra un error bajo el campo, como{" "}
          <C>Modo no válido: introduce 3 o 4 dígitos octales (0-7), como 755 o 4755.</C>, y las
          otras vistas conservan el último valor válido hasta que se corrige la entrada.
        </P>
        <P>
          Los archivos nuevos reciben su modo según el <C>umask</C> del proceso: con el umask
          habitual <C>022</C>, los archivos empiezan en 644 (666 sin los bits de 022) y los
          directorios en 755.
        </P>
      </Section>

      <Section title="Privacidad y herramientas relacionadas">
        <P>
          Todo se calcula en tu navegador; nada de lo que escribes se envía a ningún sitio. Para
          otras conversiones en octal, binario o hex, usa el{" "}
          <ToolLink id="number-base" locale="es">conversor de bases numéricas</ToolLink>. Si estás
          configurando un servidor, el <ToolLink id="crontab-guru" locale="es">Crontab Guru</ToolLink>{" "}
          explica las programaciones de cron y la{" "}
          <ToolLink id="cidr-calculator" locale="es">calculadora CIDR</ToolLink> calcula rangos
          para el firewall.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Qué significa chmod 755?",
      answer:
        "755 es rwxr-xr-x: el propietario puede leer, escribir y ejecutar (7 = 4 + 2 + 1), mientras que el grupo y todos los demás pueden leer y ejecutar (5 = 4 + 1), pero no escribir. Es el modo habitual para directorios y para scripts o programas que otros pueden ejecutar.",
    },
    {
      question: "¿Qué diferencia hay entre chmod 644 y 755?",
      answer:
        "Los dos permiten escribir solo al propietario. 644 (rw-r--r--) no da permiso de ejecución a nadie, lo que va bien para archivos normales. 755 (rwxr-xr-x) añade ejecución para todos, que es lo que necesita un directorio para poder entrar en él y un script para poder ejecutarse.",
    },
    {
      question: "¿Cómo convierto permisos rwx a números?",
      answer:
        "Divide los nueve caracteres en tres grupos de tres y suma 4 por la r, 2 por la w y 1 por la x en cada grupo. rw-r----- se convierte en 6, 4 y 0, es decir, 640. Escribe la cadena en el campo Simbólico y la calculadora muestra el número y el comando chmod.",
    },
    {
      question: "¿La calculadora admite setuid, setgid y el sticky bit?",
      answer:
        "Sí. Escribe un modo de 4 dígitos como 4755, 2755 o 1777, marca la casilla Setuid (4), Setgid (2) o Sticky (1), o escribe s, S, t o T en las posiciones de ejecución del campo Simbólico. 4755 se muestra como rwsr-xr-x y 1777 como rwxrwxrwt.",
    },
    {
      question: "¿Por qué chmod 777 es mala idea?",
      answer:
        "777 permite a cualquier usuario del sistema cambiar o sustituir el archivo y, en un directorio, eliminar cualquier archivo que contenga. Rara vez arregla la causa real de un error de permisos, que suele ser el propietario o el grupo equivocados. Corrige la propiedad con chown y usa 755 o 644 en su lugar.",
    },
  ],
};
