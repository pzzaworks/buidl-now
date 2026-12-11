import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every selector and calldata value below is asserted in
// src/tools/__tests__/function-selector-guide.test.tsx, by typing the input into
// the real FunctionSelectorTool component.

export const guide: ToolGuide = {
  heading: "Calcolatore del selettore di funzione Solidity",
  features: [
    "Selettore di funzione da 4 byte da una firma o da una dichiarazione Solidity completa",
    "Mostra la firma canonica su cui è stato calcolato l'hash",
    "Si aggiorna mentre scrivi, con un pulsante Converti per ricalcolare",
    "Errori chiari per input non analizzabili e nomi di struct",
    "Funziona con le firme degli errori personalizzati, che usano la stessa formula",
    "Tipi di parametro tupla (struct) e array",
    "Copia il selettore con un clic",
  ],
  body: (
    <>
      <Section title="Calcola un selettore di funzione">
        <P>
          Scrivi una firma di funzione come <C>transfer(address,uint256)</C>, oppure incolla una
          dichiarazione completa come{" "}
          <C>function transfer(address to, uint256 amount) external returns (bool)</C>, nel campo{" "}
          <strong>Funzione</strong>. Mentre scrivi, il campo <strong>Firma canonica</strong> mostra
          la stringa esatta su cui si calcola l&apos;hash, qui <C>transfer(address,uint256)</C>, e
          il campo <strong>Selettore di funzione (codifica a 4 byte)</strong> mostra il selettore,{" "}
          <C>0xa9059cbb</C>. Entrambi hanno un pulsante di copia. <strong>Converti</strong>{" "}
          ricalcola l&apos;input corrente e <strong>Reimposta</strong> cancella tutto.
        </P>
        <P>
          Un input che non si può analizzare mostra un errore al posto del selettore. Un nome da
          solo come <C>transfer</C> restituisce{" "}
          <em>
            Firma di funzione non valida. Usa una forma come transfer(address,uint256) o function
            transfer(address to, uint256 amount).
          </em>{" "}
          La firma viene analizzata con{" "}
          <Ext href="https://viem.sh/docs/abi/parseAbiItem">parseAbiItem di viem</Ext> e l&apos;hash
          viene calcolato con <Ext href="https://viem.sh/docs/utilities/keccak256">keccak256</Ext>{" "}
          nel tuo browser; nulla viene inviato in rete.
        </P>
      </Section>

      <Section title="Come si calcola un selettore">
        <P>
          La{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/abi-spec.html#function-selector">
            specifica ABI di Solidity
          </Ext>{" "}
          definisce il selettore come i primi 4 byte dell&apos;hash Keccak-256 della firma
          canonica della funzione: il suo nome e l&apos;elenco tra parentesi dei tipi dei
          parametri, separati da virgole, senza spazi. Il tipo di ritorno non ne fa parte.
        </P>
        <Pre label="Selettore">{`
selector = bytes4(keccak256("transfer(address,uint256)"))
         = 0xa9059cbb
`}</Pre>
        <P>Selettori delle funzioni ERC-20 ed ERC-721 più comuni, così come li calcola lo strumento:</P>
        <Table
          caption="Selettori di funzione comuni"
          head={["Firma", "Selettore"]}
          rows={[
            [<C key="s">transfer(address,uint256)</C>, <C key="v">0xa9059cbb</C>],
            [<C key="s">approve(address,uint256)</C>, <C key="v">0x095ea7b3</C>],
            [<C key="s">transferFrom(address,address,uint256)</C>, <C key="v">0x23b872dd</C>],
            [<C key="s">balanceOf(address)</C>, <C key="v">0x70a08231</C>],
            [<C key="s">totalSupply()</C>, <C key="v">0x18160ddd</C>],
            [<C key="s">ownerOf(uint256)</C>, <C key="v">0x6352211e</C>],
          ]}
        />
        <P>
          La stessa formula dà i selettori degli errori personalizzati:{" "}
          <C>InsufficientBalance(uint256,uint256)</C> è <C>0xcf479181</C>, e l&apos;
          <C>Error(string)</C> integrato usato da <C>require(cond, &quot;message&quot;)</C> è{" "}
          <C>0x08c379a0</C>. Gli eventi sono diversi: il loro topic è l&apos;hash completo da 32
          byte, che ottieni con il{" "}
          <ToolLink id="event-topic" locale="it">
            calcolatore di topic degli eventi
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Le dichiarazioni vengono trasformate nella firma canonica">
        <P>
          Calcolare l&apos;hash di una dichiarazione come testo grezzo dà un selettore
          dall&apos;aspetto valido ma sbagliato: il testo <C>function ownerOf(uint256 tokenId)</C>,
          il placeholder stesso del campo, ha come hash <C>0xa761a7bb</C>, non il{" "}
          <C>0x6352211e</C> di ERC-721. Per questo lo strumento analizza ciò che scrivi e
          ricostruisce la firma canonica prima di calcolarne l&apos;hash. Ogni input qui sotto dà
          il selettore corretto:
        </P>
        <Table
          caption="Input, firma canonica e selettore restituito dallo strumento"
          head={["Input", "Firma canonica", "Selettore"]}
          rows={[
            [<C key="i">function ownerOf(uint256 tokenId)</C>, <C key="c">ownerOf(uint256)</C>, <C key="o">0x6352211e</C>],
            [<C key="i">ownerOf(uint256 tokenId)</C>, <C key="c">ownerOf(uint256)</C>, <C key="o">0x6352211e</C>],
            [<C key="i">transfer(address, uint256)</C>, <C key="c">transfer(address,uint256)</C>, <C key="o">0xa9059cbb</C>],
            [<C key="i">transfer(address,uint)</C>, <C key="c">transfer(address,uint256)</C>, <C key="o">0xa9059cbb</C>],
            [<C key="i">function balanceOf(address owner) external view returns (uint256)</C>, <C key="c">balanceOf(address)</C>, <C key="o">0x70a08231</C>],
            [<C key="i">error InsufficientBalance(uint256 available, uint256 required);</C>, <C key="c">InsufficientBalance(uint256,uint256)</C>, <C key="o">0xcf479181</C>],
          ]}
        />
        <SubSection title="Cosa fa e cosa non fa il parser">
          <List>
            <Item>
              Rimuove la parola chiave <C>function</C> o <C>error</C>, i nomi dei parametri,{" "}
              <C>memory</C>/<C>calldata</C>, <C>payable</C>, la visibilità, la mutabilità,{" "}
              <C>returns (...)</C>, gli spazi e un punto e virgola finale. Senza parola chiave,
              l&apos;input viene letto come una funzione.
            </Item>
            <Item>
              Espande <C>uint</C> in <C>uint256</C> e <C>int</C> in <C>int256</C>.
            </Item>
            <Item>
              Le tuple inline funzionano: <C>
                function batch((address target, address token, uint256 amount, bytes data)[] calldata calls)
              </C>{" "}
              diventa <C>batch((address,address,uint256,bytes)[])</C>, selettore <C>0xc16ae7a4</C>.
            </Item>
            <Item>
              Non può vedere le tue definizioni di tipo. Una struct scritta per nome, come in{" "}
              <C>function deposit(Order order)</C>, restituisce{" "}
              <em>
                Tipo sconosciuto &quot;Order&quot;. Scrivi una struct come tupla dei tipi dei suoi
                membri, ad esempio (address,uint256), e un enum come uint8.
              </em>{" "}
              Allo stesso modo, scrivi i tipi contratto e interfaccia come <C>address</C> e i tipi
              valore definiti dall&apos;utente come il loro tipo sottostante.
            </Item>
            <Item>
              Gli eventi vengono rifiutati, perché il loro topic è l&apos;hash completo da 32 byte;
              i costruttori, <C>fallback</C> e <C>receive</C> vengono rifiutati, perché non hanno
              un selettore.
            </Item>
            <Item>
              Il nome resta sensibile alle maiuscole: <C>Transfer(address,uint256)</C> è{" "}
              <C>0x69ca02dd</C>, non <C>0xa9059cbb</C>.
            </Item>
          </List>
        </SubSection>
      </Section>

      <Section title="I selettori nella calldata">
        <P>
          La calldata di una chiamata a un contratto è il selettore seguito dagli argomenti
          codificati secondo l&apos;ABI. Per{" "}
          <C>transfer(0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045, 1000000000000000000)</C>, gli
          argomenti codificati con l&apos;
          <ToolLink id="abi-encoder" locale="it">
            encoder ABI
          </ToolLink>{" "}
          (tipi <C>address,uint256</C>) vengono aggiunti dopo <C>0xa9059cbb</C>:
        </P>
        <Pre label="Calldata di transfer">{`
0xa9059cbb                                                         selector
000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045   to
0000000000000000000000000000000000000000000000000de0b6b3a7640000   amount = 10^18
`}</Pre>
        <P>
          Il percorso inverso, dai primi 4 byte di una calldata sconosciuta a una firma, richiede
          un database di firme note, perché un hash non si può invertire. Il{" "}
          <ToolLink id="method-id-finder" locale="it">
            cercatore di method ID
          </ToolLink>{" "}
          apre quella ricerca su 4byte.directory.
        </P>
        <SubSection title="Collisioni">
          <P>
            Quattro byte lasciano circa 4,3 miliardi di valori possibili, quindi firme diverse
            possono condividere un selettore. <C>burn(uint256)</C> e{" "}
            <C>collate_propagate_storage(bytes16)</C> danno entrambe <C>0x42966c68</C>. Il
            compilatore rifiuta due funzioni con lo stesso selettore nello stesso contratto, ma un
            proxy e la sua implementazione vengono compilati separatamente: se una funzione del
            proxy condivide un selettore con una funzione dell&apos;implementazione, le chiamate
            destinate all&apos;implementazione finiscono sul proxy. Confronta i selettori di
            entrambi i lati quando scrivi o verifichi un proxy.
          </P>
        </SubSection>
      </Section>

      <Section title="Calcola un selettore nel codice">
        <P>
          Anche <C>toFunctionSelector</C> di viem analizza prima il suo input, quindi, come questo
          strumento, accetta una dichiarazione di funzione completa e la normalizza:
        </P>
        <Pre label="TypeScript (viem)">{`
import { toFunctionSelector } from "viem";

toFunctionSelector("transfer(address,uint256)");          // 0xa9059cbb
toFunctionSelector("function ownerOf(uint256 tokenId)");  // 0x6352211e
`}</Pre>
        <P>
          In ethers v6, <C>id(signature).slice(0, 10)</C> calcola l&apos;hash del testo così
          com&apos;è, quindi richiede la forma canonica; copiala dal campo{" "}
          <strong>Firma canonica</strong>. In Solidity, usa il membro <C>.selector</C> di una
          funzione, oppure calcola l&apos;hash della stringa della firma:
        </P>
        <Pre label="Solidity">{`
bytes4 a = IERC20.transfer.selector;                   // 0xa9059cbb
bytes4 b = bytes4(keccak256("transfer(address,uint256)"));
bytes memory data = abi.encodeWithSelector(a, to, amount);
`}</Pre>
        <P>
          Per calcolare l&apos;hash di altre stringhe o di byte grezzi, usa lo strumento{" "}
          <ToolLink id="keccak-hash" locale="it">
            hash Keccak-256
          </ToolLink>
          . Per dare un nome al selettore all&apos;inizio di un revert, usa il{" "}
          <ToolLink id="revert-reason-decoder" locale="it">
            decodificatore del motivo di revert
          </ToolLink>
          . Altri strumenti per i contratti si trovano negli{" "}
          <PageLink href="/?category=web3" locale="it">
            strumenti per sviluppatori Web3
          </PageLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come si calcola il selettore di una funzione Solidity?",
      answer:
        "Prendi la firma canonica, cioè il nome della funzione e i tipi dei suoi parametri senza spazi né nomi, ad esempio transfer(address,uint256). Calcolane l'hash con Keccak-256 e tieni i primi 4 byte. Per transfer(address,uint256) il risultato è 0xa9059cbb.",
    },
    {
      question: "Perché il mio selettore non corrisponde a quello della transazione?",
      answer:
        "Quasi sempre la firma su cui è stato calcolato l'hash non è canonica. Nomi dei parametri, la parola chiave function, spazi o uint al posto di uint256 cambiano tutti l'hash quando il testo viene usato così com'è. Questo strumento analizza la dichiarazione e mostra la firma canonica di cui ha calcolato l'hash, quindi confrontala con quella su cui il tuo codice calcola l'hash. Una struct va scritta come tupla dei tipi dei suoi membri, perché lo strumento non può vederne la definizione.",
    },
    {
      question: "Il tipo di ritorno fa parte del selettore di funzione?",
      answer:
        "No. Il selettore copre solo il nome della funzione e i tipi dei parametri. Visibilità, mutabilità dello stato e clausola returns non sono inclusi, quindi cambiare ciò che una funzione restituisce non cambia il suo selettore.",
    },
    {
      question: "Due funzioni possono avere lo stesso selettore?",
      answer:
        "Sì, 4 byte possono collidere: burn(uint256) e collate_propagate_storage(bytes16) hanno entrambe il selettore 0x42966c68. Solidity rifiuta un conflitto all'interno di un singolo contratto, ma un proxy e la sua implementazione possono entrare in conflitto, ed è per questo che i pattern proxy lo controllano.",
    },
    {
      question: "Gli errori personalizzati usano la stessa formula del selettore?",
      answer:
        "Sì. Il selettore di un errore personalizzato è dato dai primi 4 byte del keccak256 della sua firma canonica, quindi InsufficientBalance(uint256,uint256) è 0xcf479181. I dati di revert iniziano con quel selettore, così come la calldata inizia con quello della funzione.",
    },
  ],
};
