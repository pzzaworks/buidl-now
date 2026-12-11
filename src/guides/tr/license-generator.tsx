import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The output lines, summaries and fallbacks below are asserted in
// src/tools/__tests__/license-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Açık kaynak lisans üretici",
  features: [
    "Sekiz lisans: MIT, Apache 2.0, GPL 3.0, BSD 3-Clause, BSD 2-Clause, ISC, Unlicense ve MPL 2.0",
    "Her lisans için izinlerin, koşulların ve kısıtlamaların özeti",
    "gnu.org, mozilla.org, apache.org ve GitHub şablonlarından birebir alınmış eksiksiz lisans metinleri",
    "Yıl ve telif hakkı sahibi, her lisansın beklediği yere yerleştirilir",
    "Apache 2.0, GPL 3.0 ve MPL 2.0 için dosya başına bildirim",
    "LICENSE metnini tek tıkla kopyalama",
    "Tarayıcınızda çalışır",
  ],
  body: (
    <>
      <Section title="Bir LICENSE dosyası oluşturun">
        <P>
          <strong>Lisans seç</strong> altından bir lisans seçin, <strong>Yıl</strong> alanını
          kontrol edin (geçerli yılla başlar) ve <strong>Yazar / telif hakkı sahibi</strong>{" "}
          alanını doldurun, ardından <strong>Lisans oluştur</strong> düğmesine basın. Metin,
          kopyalama düğmesiyle birlikte <strong>Oluşturulan LICENSE</strong> alanında görünür.
          Onu deponuzun kök dizinine, GitHub&apos;ın ve paket kayıtlarının aradığı yere{" "}
          <C>LICENSE</C> (ya da <C>LICENSE.md</C>, <C>LICENSE.txt</C>) olarak kaydedin.
        </P>
        <Pre label="MIT License, ilk satırlar">{`
MIT License

Copyright (c) 2024 Example Labs
`}</Pre>
        <P>
          Her lisans, yayıncısının dağıttığı haliyle eksiksiz metindir ve bir satır sonuyla
          biter; böylece GitHub ve lisans tarayıcıları onu tanır. Her iki alan da yazıldığı gibi
          eklenir; yani <C>2019-2024</C> gibi bir aralık{" "}
          <C>Copyright (c) 2019-2024 Example Labs</C> sonucunu verir. Yazarı boş bırakırsanız
          metinde <C>[Author Name]</C> yazar, boş bir yıl ise geçerli yıla döner. Lisansı veya
          alanları değiştirmek daha önce oluşturduğunuz metni güncellemez; Lisans oluştur
          düğmesine yeniden basın. <strong>Sıfırla</strong> MIT&apos;e, geçerli yıla ve boş bir
          yazar alanına döner.
        </P>
      </Section>

      <Section title="Lisansları karşılaştırın">
        <P>
          Araç, alanların üstünde seçili lisansı üç listede özetler: <strong>İzinler</strong>,{" "}
          <strong>Koşullar</strong> ve <strong>Kısıtlamalar</strong>. Aynı veriler yan yana:
        </P>
        <Table
          caption="Sunulan lisanslar ve temel koşulları"
          head={["Lisans", "SPDX ID", "Tür", "Koşullar", "Patent hakkı"]}
          rows={[
            ["MIT License", <C key="s">MIT</C>, "Serbest", "Lisans ve telif hakkı bildirimini koruyun", "Hayır"],
            ["ISC License", <C key="s">ISC</C>, "Serbest", "Lisans ve telif hakkı bildirimini koruyun", "Hayır"],
            ["BSD 2-Clause", <C key="s">BSD-2-Clause</C>, "Serbest", "Lisans ve telif hakkı bildirimini koruyun", "Hayır"],
            ["BSD 3-Clause", <C key="s">BSD-3-Clause</C>, "Serbest", "2-Clause ile aynı, ayrıca adınız kullanılarak onay iması yapılamaz", "Hayır"],
            ["Apache License 2.0", <C key="s">Apache-2.0</C>, "Serbest", "Bildirimleri koruyun, değişiklikleri belirtin", "Evet"],
            ["Mozilla Public License 2.0", <C key="s">MPL-2.0</C>, "Zayıf copyleft (dosya bazında)", "Değiştirilen dosyaları MPL altında paylaşın", "Evet"],
            ["GNU GPL v3.0", <C key="s">GPL-3.0</C>, "Güçlü copyleft", "Tüm kaynak kodu GPL altında paylaşın, değişiklikleri belirtin", "Evet"],
            ["The Unlicense", <C key="s">Unlicense</C>, "Kamu malına adama", "Yok", "Hayır"],
          ]}
        />
        <P>
          Listedeki her lisans garanti ve sorumluluğu reddeder. Apache 2.0 ve MPL 2.0 ayrıca
          ticari marka kullanımını bir kısıtlama olarak listeler: lisans kodu kapsar, proje
          adınızı veya logonuzu değil. Kesin koşullar için tam metinleri{" "}
          <Ext href="https://spdx.org/licenses/">SPDX License List</Ext> veya{" "}
          <Ext href="https://opensource.org/licenses">Open Source Initiative</Ext> üzerinde okuyun;{" "}
          <Ext href="https://choosealicense.com/">choosealicense.com</Ext> da artı ve eksileri
          sade bir dille açıklar.
        </P>
      </Section>

      <Section title="Yıl ve yazar nereye yazılır">
        <P>
          Metinler yayıncılardan gelir:{" "}
          <Ext href="https://www.gnu.org/licenses/gpl-3.0.txt">gnu.org/licenses/gpl-3.0.txt</Ext>,{" "}
          <Ext href="https://www.mozilla.org/en-US/MPL/2.0/">mozilla.org/MPL/2.0</Ext>,{" "}
          <Ext href="https://www.apache.org/licenses/LICENSE-2.0.txt">apache.org/licenses/LICENSE-2.0.txt</Ext>{" "}
          ve kısa lisanslar için GitHub&apos;ın{" "}
          <Ext href="https://choosealicense.com/">choosealicense.com</Ext> üzerinde kullandığı
          şablonlar. Yalnızca bu şablonların işaretlediği alanlar doldurulur; başka hiçbir şey
          değiştirilmez.
        </P>
        <List>
          <Item>
            <strong>MIT, ISC, BSD 2-Clause ve BSD 3-Clause</strong> lisanslarının en üste yakın
            bir telif hakkı satırı vardır; yıl ve yazar oraya yazılır.
          </Item>
          <Item>
            <strong>Apache 2.0</strong>, &quot;How to apply the Apache License to your work&quot;
            ekiyle birlikte tam metindir. Bu ek, <C>[yyyy]</C> ve{" "}
            <C>[name of copyright owner]</C> alanlarını değiştirmenizi ister; bu yüzden GitHub&apos;ın
            yaptığı gibi bu alanlara yıl ve yazar yazılır.
          </Item>
          <Item>
            <strong>GPL 3.0 ve MPL 2.0</strong> değiştirilmeden dağıtılmalıdır; bu yüzden yıl ve
            yazar bu metinlere yazılmaz. Bunlar lisans metninin altındaki bildirime girer.
          </Item>
          <Item>
            <strong>The Unlicense</strong> metninde hiç telif hakkı satırı yoktur.
          </Item>
        </List>
        <P>
          Apache 2.0, GPL 3.0 ve MPL 2.0 için ikinci bir kutu,{" "}
          <strong>Her kaynak dosyanın başına eklenecek bildirim</strong>, lisansın kendisinin her
          kaynak dosyanın başına bir yorum olarak koymanızı istediği bildirimi içerir. Bildirim,
          yılınız ve adınız doldurulmuş olarak lisansın kendi ekinden (MPL için Exhibit A)
          kopyalanır. GPL 3.0&apos;da ilk satır, hâlâ lisansın programınızın adı ve tek satırlık
          açıklaması için bıraktığı yer tutucudur; onu kendi metninizle değiştirin.
        </P>
        <Pre label="GPL 3.0 bildirimi, ilk satırlar">{`
<one line to give the program's name and a brief idea of what it does.>
Copyright (C) 2024  Example Labs

This program is free software: you can redistribute it and/or modify
`}</Pre>
        <Pre label="MPL 2.0 bildirimi">{`
Copyright 2024 Example Labs

This Source Code Form is subject to the terms of the Mozilla Public
License, v. 2.0. If a copy of the MPL was not distributed with this
file, You can obtain one at https://mozilla.org/MPL/2.0/.
`}</Pre>
        <P>
          MPL&apos;in Exhibit A&apos;sının kendi telif hakkı satırı yoktur, ancak &quot;additional
          accurate notices of copyright ownership&quot; (telif hakkı sahipliğine dair ek doğru
          bildirimler) eklenmesine izin verir; ilk satır buradan gelir.
        </P>
      </Section>

      <Section title="Kafa karıştıran ayrıntılar">
        <List>
          <Item>
            <strong>Telif hakkı satırı lisansa göre değişir.</strong> MIT ve ISC{" "}
            <C>Copyright (c) 2024 Example Labs</C> yazar; iki BSD varyantı da bir virgül ekler:{" "}
            <C>Copyright (c) 2024, Example Labs</C>; Apache <C>Copyright 2024 Example Labs</C>{" "}
            yazar, GPL bildirimi ise iki boşlukla <C>Copyright (C) 2024  Example Labs</C> yazar.
            Lisans hangi biçimi kullanıyorsa onu koruyun.
          </Item>
          <Item>
            <strong>The Unlicense yılı ve yazarı yok sayar.</strong> Eseri kamu malına adar; bu
            yüzden doldurulacak bir telif hakkı satırı yoktur. Bazı hukuk düzenleri kamu malına
            adamayı tanımaz; bu sizin için önemliyse MIT veya{" "}
            <Ext href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</Ext> yaygın
            alternatiflerdir.
          </Item>
          <Item>
            <strong>Telif hakkı sahibi kimdir?</strong> Kodun sahibi olan kişiyi veya kuruluşu
            kullanın. Bir işveren için yapılan iş çoğu zaman işverene aittir.
          </Item>
          <Item>
            <strong>Lisansı sonradan değiştirmek</strong>, koddaki telif hakkına sahip herkesin
            onayını gerektirir ve katkıda bulunanlar arttıkça bu zorlaşır. Dışarıdan katkı kabul
            etmeden önce seçiminizi yapın.
          </Item>
        </List>
        <P>
          Bu sayfa lisans metni üretir; hukuki tavsiye değildir. Ticari veya şirkete ait kodlar
          için hukuki konularınızla ilgilenen kişiye danışın.
        </P>
      </Section>

      <Section title="Lisansı projenizde belirtin">
        <P>
          LICENSE dosyasının yanı sıra paket yöneticileri ve tarayıcılar bir{" "}
          <Ext href="https://spdx.dev/learn/handling-license-info/">SPDX tanımlayıcısı</Ext>{" "}
          okur. Yukarıdaki tablodaki ID&apos;leri kullanın:
        </P>
        <Pre label="package.json">{`
{
  "license": "MIT"
}
`}</Pre>
        <Pre label="Kaynak dosya başlığı (Solidity, JavaScript, Rust...)">{`
// SPDX-License-Identifier: MIT
`}</Pre>
        <P>
          Solidity derleyicisi, bir kaynak dosyada <C>SPDX-License-Identifier</C> yorumu yoksa
          uyarı verir; bu yüzden akıllı kontrat depoları genellikle bunu her <C>.sol</C>{" "}
          dosyasının ilk satırında taşır. Lisanstan README&apos;nizde de bahsedin;{" "}
          <ToolLink id="readme-generator" locale="tr">README üretici</ToolLink> bir License
          bölümü ekler, <ToolLink id="gitignore-generator" locale="tr">.gitignore üretici</ToolLink>{" "}
          de çoğu yeni deponun ihtiyaç duyduğu diğer dosyayı karşılar.
        </P>
      </Section>

      <Section title="Tarayıcınızda çalışır">
        <P>
          Tüm lisans metinleri sayfayla birlikte gelir ve tarayıcınızda JavaScript ile
          doldurulur. Girdiğiniz ad ve yıl bir sunucuya gönderilmez veya saklanmaz.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Projeme nasıl lisans eklerim?",
      answer:
        "Bir lisans seçin, yılı ve telif hakkı sahibini girin, Lisans oluştur düğmesine basın ve metni deponuzun kök dizinine LICENSE olarak kaydedin. Apache 2.0, GPL 3.0 ve MPL 2.0 için oluşturulan bildirimi de her kaynak dosyanın başındaki bir yoruma kopyalayın.",
    },
    {
      question: "MIT ile Apache 2.0 arasındaki fark nedir?",
      answer:
        "İkisi de serbest lisanslardır. MIT kısadır ve yalnızca telif hakkı ve lisans bildiriminin korunmasını ister. Apache 2.0 ise katkıda bulunanlardan açık bir patent hakkı ekler, değiştirilmiş dosyaların değiştirildiğini belirtmesini şart koşar ve lisansın ticari marka hakkı tanımadığını söyler.",
    },
    {
      question: "Hangi lisans başkalarının değişikliklerini paylaşmasını gerektirir?",
      answer:
        "GPL 3.0, yazılımı veya ondan türetilmiş bir eseri dağıtan herkesin tam kaynak kodunu GPL 3.0 altında yayımlamasını gerektirir. MPL 2.0 daha zayıftır: yalnızca MPL lisanslı olup değiştirilen dosyalar MPL altında kalmalıdır. MIT, BSD, ISC, Apache 2.0 ve The Unlicense değişikliklerin paylaşılmasını gerektirmez.",
    },
    {
      question: "The Unlicense neden adımı içermiyor?",
      answer:
        "The Unlicense eseri kamu malına adar; bu yüzden telif hakkı satırı yoktur. Araç bu lisans için yıl ve yazar alanlarını yok sayar.",
    },
  ],
};
