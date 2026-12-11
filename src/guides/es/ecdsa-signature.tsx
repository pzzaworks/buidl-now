import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every signature, component and message below is asserted in
// src/tools/__tests__/ecdsa-signature-guide.test.tsx against the tool and viem. The
// example is "Hello World!" signed with personal_sign by the demo private key 1, a
// trivially guessable key that must never hold funds.
const demoKey = "0x0000000000000000000000000000000000000000000000000000000000000001";
const demoAddress = "0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf";
const r = "0x7b994b87f3ce1d0be4082d5303642836b33df8ffcd3e112342792f99a1dd05c4";
const s = "0x56bd61e2fd85d656c73505a737e01fe2d3c66c93253f91bf125f5db051f18157";
const signature = `${r}${s.slice(2)}1c`;
const compactS = "0xd6bd61e2fd85d656c73505a737e01fe2d3c66c93253f91bf125f5db051f18157";
const highS = `${r}a9429e1d027a29a938cafa58c81fe01be6e870538a090e7cad7300dc7e44bfea1b`;

const vRows = [
  ["1b / 1c", "27 / 28", "0 (par) / 1 (impar)", "personal_sign, EIP-712 y lo que espera el ecrecover de Solidity"],
  ["00 / 01", "0 / 1", "0 (par) / 1 (impar)","La paridad Y sin procesar, como en las transacciones tipadas (EIP-2930, EIP-1559)"],
  ["25 / 26", "37 / 38", "0 (Chain ID: 1) / 1 (Chain ID: 1)", "Transacción legacy EIP-155 en la cadena 1"],
].map((row) => row.map((cell, index) => (index === 0 ? <C key="v">{cell}</C> : cell)));

export const guide: ToolGuide = {
  heading: "Analizador de firmas ECDSA: separa r, s y v",
  features: [
    "Separa una firma Ethereum de 65 bytes en r, s y v",
    "Muestra la paridad Y para v de 27/28 y 0/1, y el chain id para los valores v de EIP-155 de 35 en adelante",
    "Marca cualquier otro valor de v como no válido en lugar de adivinar un chain id",
    "Decodifica firmas compactas EIP-2098 de 64 bytes en r, s, v y paridad Y",
    "Avisa de las firmas con s alto (EIP-2) y muestra la firma equivalente con s bajo",
    "Prefijo 0x opcional; los espacios en blanco alrededor se ignoran",
    "Analiza mientras escribes, sin ninguna petición de red",
  ],
  body: (
    <>
      <Section title="Separa una firma en r, s y v">
        <P>
          Pega una firma en <strong>Firma (cadena hex)</strong>. La herramienta la analiza
          mientras escribes (el botón <strong>Analizar</strong> vuelve a ejecutar el mismo paso) y
          muestra cuatro campos: <strong>Componente: r</strong>, <strong>Componente: s</strong> y{" "}
          <strong>Componente: v</strong>, cada uno en hex, y <strong>Paridad Y</strong>.{" "}
          <strong>Restablecer</strong> lo borra todo.
        </P>
        <P>
          Aquí tienes <C>Hello World!</C> firmado con <C>personal_sign</C> por la clave privada de
          demostración <C>{demoKey}</C> (dirección <C>{demoAddress}</C>). Claves como esta son
          claves de demostración trivialmente adivinables: cualquiera puede firmar con ellas, así
          que nunca envíes fondos a sus direcciones.
        </P>
        <Pre label="Entrada">{signature}</Pre>
        <Pre label="Salida">{`
Componente: r  ${r}
Componente: s  ${s}
Componente: v  0x1c (28)
Paridad Y      1 (impar)
`}</Pre>
        <P>
          El prefijo <C>0x</C> es opcional y los espacios y saltos de línea alrededor se ignoran.
          Una <C>0X</C> mayúscula o cualquier carácter no hexadecimal da{" "}
          <C>Cadena hex no válida</C>; cualquier longitud distinta de 128 o 130 caracteres hex da{" "}
          <C>La firma debe tener 64 o 65 bytes (128 o 130 caracteres hex)</C>. La herramienta
          comprueba que r y s estén entre 1 y n - 1 y marca una s alta, pero no comprueba que la
          firma corresponda a ningún mensaje.
        </P>
      </Section>

      <Section title="Qué son r, s y v">
        <P>
          Ethereum firma con ECDSA sobre la curva{" "}
          <Ext href="https://www.secg.org/sec2-v2.pdf">secp256k1</Ext>. El firmante elige un
          número de un solo uso k, calcula el punto k·G y toma su coordenada x (mod n) como{" "}
          <strong>r</strong>. <strong>s</strong> vincula r con el hash del mensaje y la clave
          privada. Cada uno ocupa 32 bytes. Con r y s solos, dos claves públicas distintas podrían
          haber generado la firma; <strong>v</strong> indica cuál, registrando si la coordenada y
          de k·G es par o impar (la paridad Y). Eso es lo que permite a <C>ecrecover</C> devolver
          una dirección a partir de un hash y una firma.
        </P>
        <P>La forma de 65 bytes es r, luego s y luego un byte v. El byte v viene en tres estilos:</P>
        <Table
          head={["Byte v", "Decimal", "Paridad Y mostrada", "Dónde lo ves"]}
          rows={vRows}
        />
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-155">EIP-155</Ext> fija{" "}
          <C>v = chainId × 2 + 35 + yParity</C> para las transacciones legacy, así que solo una v
          de 35 o más lleva un chain id: <C>chainId = (v - 35) &gt;&gt; 1</C> y la paridad Y es el
          bit más bajo de <C>v - 35</C>. Un solo byte solo puede contener chain ids hasta 110 (v =
          255), así que los valores EIP-155 de la mayoría de las redes nunca aparecen en una firma
          de 65 bytes. Cualquier otra v (de 2 a 26 y de 29 a 34) no es un valor de recuperación
          válido. La herramienta muestra la Paridad Y como <C>Desconocida (v no válido)</C> y avisa,
          para v = 29:{" "}
          <C>
            v = 29 no es un valor de recuperación válido. Se espera 27 o 28, 0 o 1, o un valor
            EIP-155 de 35 o más (chainId × 2 + 35 + paridad Y).
          </C>{" "}
          Una v así en la firma de un mensaje suele indicar una firma corrupta o mal ensamblada.
        </P>
      </Section>

      <Section title="Firmas compactas de 64 bytes (EIP-2098)">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-2098">EIP-2098</Ext> elimina el byte v
          guardando la paridad Y en el bit más alto de s, que siempre es 0 en una firma canónica
          (con s bajo). Los segundos 32 bytes se llaman entonces <C>yParityAndS</C>. No lo
          confundas con una v de 0 o 1: eso es una firma de 65 bytes que lleva la paridad Y sin
          procesar, no una compacta. La forma compacta de la firma de ejemplo es r seguida de:
        </P>
        <Pre label="yParityAndS">{compactS}</Pre>
        <P>
          La herramienta decodifica una entrada de 64 bytes como EIP-2098. El bit más alto de la
          segunda palabra es la paridad Y, y al ponerlo a cero se obtiene s: aquí el primer dígito
          hex <C>d</C> pasa a ser <C>5</C>, así que <strong>Componente: s</strong> muestra{" "}
          <C>{s}</C>, <strong>Componente: v</strong> muestra <C>0x1c (28)</C> (27 + paridad Y, ya
          que una firma compacta no guarda v) y <strong>Paridad Y</strong> muestra{" "}
          <C>1 (impar)</C>: los mismos valores que la firma de 65 bytes. Una nota encima de los
          campos repite la palabra <C>yParityAndS</C> sin procesar.
        </P>
        <Pre label="TypeScript (viem)">{`
import {
  compactSignatureToSignature,
  parseCompactSignature,
  parseSignature,
  serializeSignature,
} from "viem";

const { r, s, v, yParity } = parseSignature(signature65);
const signature65again = serializeSignature(
  compactSignatureToSignature(parseCompactSignature(compact64)),
);
`}</Pre>
      </Section>

      <Section title="s bajo y maleabilidad">
        <P>
          Para cada firma válida (r, s) existe una segunda, (r, n − s) con la paridad opuesta, que
          recupera la misma dirección. Desde{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-2">EIP-2</Ext>, las transacciones deben
          usar el valor bajo, s ≤ n/2 ={" "}
          <C>0x7fffffffffffffffffffffffffffffff5d576e7357a4501ddfe92f46681b20a0</C>, y bibliotecas
          como <C>ECDSA</C> de OpenZeppelin rechazan una s alta. El <C>ecrecover</C> a secas no lo
          hace.
        </P>
        <P>
          La herramienta marca una s alta. La gemela invertida de la firma de ejemplo,{" "}
          <C>{highS}</C>, muestra s como{" "}
          <C>0xa9429e1d027a29a938cafa58c81fe01be6e870538a090e7cad7300dc7e44bfea</C>, v como{" "}
          <C>0x1b (27)</C> y la Paridad Y como <C>0 (par)</C>, con el aviso{" "}
          <C>
            s alto: s es mayor que n/2. EIP-2 rechaza esta forma en las transacciones, y
            bibliotecas como ECDSA de OpenZeppelin también la rechazan. La gemela con s bajo (n - s
            con la paridad Y opuesta) recupera el mismo firmante.
          </C>{" "}
          Debajo de los campos, <strong>Firma normalizada con s bajo</strong> muestra la gemela en
          el mismo formato que la entrada, que aquí vuelve a ser la firma original. El byte v se
          invierte dentro de su estilo: 27 y 28 se intercambian, 0 y 1 se intercambian, y una v de
          EIP-155 se mueve en uno. Con una v no válida la paridad es desconocida, así que solo
          aparece el aviso.
        </P>
      </Section>

      <Section title="Errores comunes y herramientas relacionadas">
        <List>
          <Item>
            <strong>Pasar 0/1 a ecrecover.</strong> El <C>ecrecover</C> de Solidity espera 27 o
            28; suma primero 27 a una paridad Y sin procesar.
          </Item>
          <Item>
            <strong>Orden de bytes equivocado.</strong> El formato de 65 bytes de Ethereum es r,
            s, v. Algunas API devuelven los tres como campos separados, y las firmas de mensajes
            al estilo de Bitcoin ponen primero el byte de recuperación; reconstruye los bytes en
            el orden r, s, v antes de pegarlos.
          </Item>
          <Item>
            <strong>Cortar en el sitio equivocado.</strong> r son los caracteres hex del 1 al 64
            después de <C>0x</C>, s del 65 al 128 y v del 129 al 130. Un byte de más en cualquier
            parte desplaza todos los campos, por eso la herramienta rechaza otras longitudes.
          </Item>
          <Item>
            <strong>Esperar que el analizador verifique.</strong> Analizar solo separa bytes. Para
            comprobar quién firmó un mensaje, usa el{" "}
            <ToolLink id="signature-verifier" locale="es">
              verificador de firmas
            </ToolLink>
            ; para calcular un digest EIP-712, usa la{" "}
            <ToolLink id="eip712-hasher" locale="es">
              calculadora de hash EIP-712
            </ToolLink>
            .
          </Item>
        </List>
        <P>
          La herramienta se ejecuta en tu navegador y no hace ninguna petición de red. Una firma
          es un dato público que no revela la clave privada, así que analizarla aquí es seguro.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo separo una firma de Ethereum en r, s y v?",
      answer:
        "Toma la firma hex de 65 bytes: r son los primeros 32 bytes, s los 32 siguientes y v el último byte. Pégala en la herramienta y te mostrará las tres partes y la paridad Y. En viem, parseSignature hace lo mismo.",
    },
    {
      question: "¿Qué diferencia hay entre v = 27/28 y v = 0/1?",
      answer:
        "Ambos codifican el mismo bit de paridad Y. 27 y 28 son la convención de personal_sign, EIP-712 y el ecrecover de Solidity; 0 y 1 son la paridad sin procesar que se usa en las transacciones tipadas. Suma o resta 27 para convertir.",
    },
    {
      question: "¿Qué es una firma compacta EIP-2098?",
      answer:
        "Una firma de 64 bytes que guarda la paridad Y en el bit más alto de s en lugar de en un byte v aparte. La herramienta la decodifica: el bit más alto da la paridad Y, al ponerlo a cero se obtiene s, y v se muestra como 27 más la paridad. Una v de 0 o 1 en una firma de 65 bytes es la paridad Y sin procesar, no EIP-2098.",
    },
    {
      question: "¿Comprueba esta herramienta las firmas con s alto o no válidas?",
      answer:
        "En parte. Avisa cuando s está por encima de n/2 (prohibido por EIP-2) y muestra la firma equivalente con s bajo, marca r o s fuera del rango de 1 a n - 1, y marca una v que no sea 0, 1, 27, 28 o de 35 en adelante. No comprueba que la firma corresponda a ningún mensaje; para eso usa el verificador de firmas.",
    },
  ],
};
