import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The output lines, summaries and fallbacks below are asserted in
// src/tools/__tests__/license-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Generatore di licenze open source",
  features: [
    "Otto licenze: MIT, Apache 2.0, GPL 3.0, BSD 3-Clause, BSD 2-Clause, ISC, Unlicense e MPL 2.0",
    "Riepilogo di permessi, condizioni e limitazioni per ogni licenza",
    "Testi di licenza completi e testuali da gnu.org, mozilla.org, apache.org e dai template di GitHub",
    "Anno e titolare del copyright inseriti dove ogni licenza li prevede",
    "Avviso per singolo file per Apache 2.0, GPL 3.0 e MPL 2.0",
    "Copia il testo della LICENSE con un clic",
    "Funziona nel tuo browser",
  ],
  body: (
    <>
      <Section title="Genera un file LICENSE">
        <P>
          Scegli una licenza in <strong>Seleziona licenza</strong>, controlla l&apos;
          <strong>Anno</strong> (parte dall&apos;anno corrente) e inserisci l&apos;
          <strong>Autore / Titolare del copyright</strong>, poi premi{" "}
          <strong>Genera licenza</strong>. Il testo compare in <strong>LICENSE generata</strong>{" "}
          con un pulsante per copiarlo. Salvalo come <C>LICENSE</C> (oppure <C>LICENSE.md</C>,{" "}
          <C>LICENSE.txt</C>) nella root del tuo repository, dove lo cercano GitHub e i registri
          dei pacchetti.
        </P>
        <Pre label="Licenza MIT, prime righe">{`
MIT License

Copyright (c) 2024 Example Labs
`}</Pre>
        <P>
          Ogni licenza è il testo completo esattamente come lo distribuisce il suo editore, con
          un a capo finale, così GitHub e gli scanner di licenze la riconoscono. Entrambi i campi
          vengono inseriti esattamente come li scrivi, quindi un intervallo come{" "}
          <C>2019-2024</C> dà <C>Copyright (c) 2019-2024 Example Labs</C>. Se lasci vuoto
          l&apos;autore il testo riporta <C>[Author Name]</C>, e un anno vuoto torna
          all&apos;anno corrente. Cambiare la licenza o i campi non aggiorna un testo già
          generato; premi di nuovo Genera licenza. <strong>Reimposta</strong> torna a MIT,
          all&apos;anno corrente e a un autore vuoto.
        </P>
      </Section>

      <Section title="Confronta le licenze">
        <P>
          Sopra i campi, lo strumento riassume la licenza selezionata in tre elenchi:{" "}
          <strong>Permessi</strong>, <strong>Condizioni</strong> e{" "}
          <strong>Limitazioni</strong>. Gli stessi dati affiancati:
        </P>
        <Table
          caption="Licenze disponibili e loro termini principali"
          head={["Licenza", "ID SPDX", "Tipo", "Condizioni", "Concessione di brevetti"]}
          rows={[
            ["MIT License", <C key="s">MIT</C>, "Permissiva", "Mantenere l'avviso di licenza e copyright", "No"],
            ["ISC License", <C key="s">ISC</C>, "Permissiva", "Mantenere l'avviso di licenza e copyright", "No"],
            ["BSD 2-Clause", <C key="s">BSD-2-Clause</C>, "Permissiva", "Mantenere l'avviso di licenza e copyright", "No"],
            ["BSD 3-Clause", <C key="s">BSD-3-Clause</C>, "Permissiva", "Come la 2-Clause, più il divieto di usare il tuo nome per promuovere", "No"],
            ["Apache License 2.0", <C key="s">Apache-2.0</C>, "Permissiva", "Mantenere gli avvisi, indicare le modifiche", "Sì"],
            ["Mozilla Public License 2.0", <C key="s">MPL-2.0</C>, "Copyleft debole (per file)", "Condividere i file modificati sotto MPL", "Sì"],
            ["GNU GPL v3.0", <C key="s">GPL-3.0</C>, "Copyleft forte", "Condividere tutto il sorgente sotto GPL, indicare le modifiche", "Sì"],
            ["The Unlicense", <C key="s">Unlicense</C>, "Dedica al pubblico dominio", "Nessuna", "No"],
          ]}
        />
        <P>
          Tutte le licenze dell&apos;elenco escludono garanzia e responsabilità. Apache 2.0 e MPL
          2.0 elencano anche l&apos;uso del marchio tra le limitazioni: la licenza copre il
          codice, non il nome o il logo del tuo progetto. Per i termini esatti, leggi i testi
          completi nella <Ext href="https://spdx.org/licenses/">SPDX License List</Ext> o
          sull&apos;<Ext href="https://opensource.org/licenses">Open Source Initiative</Ext>, e{" "}
          <Ext href="https://choosealicense.com/">choosealicense.com</Ext> spiega i compromessi
          in parole semplici.
        </P>
      </Section>

      <Section title="Dove vanno l'anno e l'autore">
        <P>
          I testi provengono dagli editori:{" "}
          <Ext href="https://www.gnu.org/licenses/gpl-3.0.txt">gnu.org/licenses/gpl-3.0.txt</Ext>,{" "}
          <Ext href="https://www.mozilla.org/en-US/MPL/2.0/">mozilla.org/MPL/2.0</Ext>,{" "}
          <Ext href="https://www.apache.org/licenses/LICENSE-2.0.txt">apache.org/licenses/LICENSE-2.0.txt</Ext>{" "}
          e, per le licenze brevi, dai template che GitHub usa su{" "}
          <Ext href="https://choosealicense.com/">choosealicense.com</Ext>. Vengono compilati
          solo i campi indicati da quei template; nient&apos;altro viene modificato.
        </P>
        <List>
          <Item>
            <strong>MIT, ISC, BSD 2-Clause e BSD 3-Clause</strong> hanno una riga di copyright in
            alto, che riceve l&apos;anno e l&apos;autore.
          </Item>
          <Item>
            <strong>Apache 2.0</strong> è il testo completo con la sua appendice, «How to apply
            the Apache License to your work». L&apos;appendice chiede di sostituire i suoi campi{" "}
            <C>[yyyy]</C> e <C>[name of copyright owner]</C>, quindi ricevono l&apos;anno e
            l&apos;autore, come fa anche GitHub.
          </Item>
          <Item>
            <strong>GPL 3.0 e MPL 2.0</strong> devono essere distribuite senza modifiche, quindi
            l&apos;anno e l&apos;autore non vengono scritti al loro interno. Finiscono
            nell&apos;avviso sotto il testo della licenza.
          </Item>
          <Item>
            <strong>The Unlicense</strong> non ha alcuna riga di copyright.
          </Item>
        </List>
        <P>
          Per Apache 2.0, GPL 3.0 e MPL 2.0 un secondo riquadro,{" "}
          <strong>Avviso da inserire all&apos;inizio di ogni file sorgente</strong>, contiene
          l&apos;avviso che la licenza stessa chiede di mettere in un commento all&apos;inizio di
          ogni file sorgente. È copiato dall&apos;appendice della licenza (Exhibit A per MPL) con
          il tuo anno e il tuo nome già inseriti. Per GPL 3.0 la prima riga resta l&apos;invito
          della licenza a scrivere su una riga il nome e una breve descrizione del programma;
          sostituiscila con la tua.
        </P>
        <Pre label="Avviso GPL 3.0, prime righe">{`
<one line to give the program's name and a brief idea of what it does.>
Copyright (C) 2024  Example Labs

This program is free software: you can redistribute it and/or modify
`}</Pre>
        <Pre label="Avviso MPL 2.0">{`
Copyright 2024 Example Labs

This Source Code Form is subject to the terms of the Mozilla Public
License, v. 2.0. If a copy of the MPL was not distributed with this
file, You can obtain one at https://mozilla.org/MPL/2.0/.
`}</Pre>
        <P>
          L&apos;Exhibit A della MPL non ha una propria riga di copyright, ma ammette
          «additional accurate notices of copyright ownership», ed è da lì che viene la prima
          riga.
        </P>
      </Section>

      <Section title="Dettagli che traggono in inganno">
        <List>
          <Item>
            <strong>La riga di copyright cambia da licenza a licenza.</strong> MIT e ISC scrivono{" "}
            <C>Copyright (c) 2024 Example Labs</C>; entrambe le varianti BSD aggiungono una
            virgola, <C>Copyright (c) 2024, Example Labs</C>; Apache scrive{" "}
            <C>Copyright 2024 Example Labs</C>, e l&apos;avviso GPL{" "}
            <C>Copyright (C) 2024  Example Labs</C> con due spazi. Mantieni la forma usata dalla
            licenza.
          </Item>
          <Item>
            <strong>The Unlicense ignora l&apos;anno e l&apos;autore.</strong> Dedica l&apos;opera
            al pubblico dominio, quindi non c&apos;è nessuna riga di copyright da compilare.
            Alcuni ordinamenti giuridici non riconoscono le dediche al pubblico dominio; se per te
            è importante, MIT o{" "}
            <Ext href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</Ext> sono
            alternative diffuse.
          </Item>
          <Item>
            <strong>Chi è il titolare del copyright?</strong> Indica la persona o
            l&apos;organizzazione proprietaria del codice. Il lavoro svolto per un datore di
            lavoro spesso appartiene al datore di lavoro.
          </Item>
          <Item>
            <strong>Cambiare licenza in seguito</strong> richiede il consenso di tutti i titolari
            del copyright sul codice, cosa che diventa più difficile man mano che arrivano nuovi
            contributori. Scegli prima di accettare contributi esterni.
          </Item>
        </List>
        <P>
          Questa pagina genera testi di licenza; non è una consulenza legale. Per codice
          commerciale o di proprietà di un&apos;azienda, verifica con chi si occupa delle
          questioni legali per te.
        </P>
      </Section>

      <Section title="Dichiara la licenza nel tuo progetto">
        <P>
          Oltre al file LICENSE, i package manager e gli scanner leggono un{" "}
          <Ext href="https://spdx.dev/learn/handling-license-info/">identificatore SPDX</Ext>.
          Usa gli ID della tabella qui sopra:
        </P>
        <Pre label="package.json">{`
{
  "license": "MIT"
}
`}</Pre>
        <Pre label="Intestazione del file sorgente (Solidity, JavaScript, Rust...)">{`
// SPDX-License-Identifier: MIT
`}</Pre>
        <P>
          Il compilatore Solidity mostra un avviso quando un file sorgente non ha il commento{" "}
          <C>SPDX-License-Identifier</C>, per cui i repository di smart contract di solito lo
          riportano sulla prima riga di ogni file <C>.sol</C>. Cita la licenza anche nel README;
          il{" "}
          <ToolLink id="readme-generator" locale="it">
            generatore di README
          </ToolLink>{" "}
          aggiunge una sezione License, e il{" "}
          <ToolLink id="gitignore-generator" locale="it">
            generatore di .gitignore
          </ToolLink>{" "}
          copre l&apos;altro file di cui ha bisogno la maggior parte dei nuovi repository.
        </P>
      </Section>

      <Section title="Funziona nel tuo browser">
        <P>
          Tutti i testi di licenza sono inclusi nella pagina e vengono compilati da JavaScript
          nel tuo browser. Il nome e l&apos;anno che inserisci non vengono inviati a un server né
          salvati.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come aggiungo una licenza al mio progetto?",
      answer:
        "Seleziona una licenza, inserisci l'anno e il titolare del copyright, premi Genera licenza e salva il testo come LICENSE nella root del tuo repository. Per Apache 2.0, GPL 3.0 e MPL 2.0, copia anche l'avviso generato in un commento all'inizio di ogni file sorgente.",
    },
    {
      question: "Qual è la differenza tra MIT e Apache 2.0?",
      answer:
        "Sono entrambe permissive. La MIT è breve e chiede solo di mantenere l'avviso di copyright e di licenza. Apache 2.0 aggiunge una concessione esplicita di brevetti da parte dei contributori, richiede che i file modificati indichino di essere stati cambiati e specifica che la licenza non concede diritti sui marchi.",
    },
    {
      question: "Quale licenza obbliga gli altri a condividere le proprie modifiche?",
      answer:
        "La GPL 3.0 richiede a chiunque distribuisca il software o un'opera derivata di pubblicare il sorgente completo sotto GPL 3.0. La MPL 2.0 è più debole: solo i file modificati che erano sotto licenza MPL devono restare sotto MPL. MIT, BSD, ISC, Apache 2.0 e l'Unlicense non richiedono di condividere le modifiche.",
    },
    {
      question: "Perché l'Unlicense non include il mio nome?",
      answer:
        "L'Unlicense dedica l'opera al pubblico dominio, quindi non ha una riga di copyright. Per questa licenza lo strumento ignora i campi anno e autore.",
    },
  ],
};
