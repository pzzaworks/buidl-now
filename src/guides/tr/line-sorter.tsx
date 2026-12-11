import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every sorted output below is asserted in src/tools/__tests__/line-sorter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Satır sıralayıcı: satırları alfabetik sıralayın ve yinelenenleri kaldırın",
  features: [
    "Satırları artan (A'dan Z'ye) ya da azalan (Z'den A'ya) düzende sıralama",
    "Büyük/küçük harfe duyarsız ya da duyarlı karşılaştırma",
    "İlk geçtiği yeri koruyarak yinelenen satırları kaldırma",
    "Boş ve yalnızca boşluk içeren satırları kaldırma",
    "Sıralanmış sonucu tek tıkla kopyalama",
    "Tarayıcınızda çalışır",
  ],
  body: (
    <>
      <Section title="Bir satır listesini sıralayın">
        <P>
          Listenizi <strong>Girdi metni (her satırda bir öğe)</strong> alanına yapıştırın, bir{" "}
          <strong>Sıralama düzeni</strong> seçin, üç seçeneği ayarlayın ve{" "}
          <strong>Satırları sırala</strong> düğmesine basın. Sonuç, kopyalama düğmesiyle birlikte{" "}
          <strong>Sıralanmış çıktı</strong> alanında görünür. Düğmeye basana kadar hiçbir şey
          olmaz; bu yüzden seçenekleri değiştirip istediğiniz kadar yeniden sıralayabilirsiniz.{" "}
          <strong>Sıfırla</strong> hem girdiyi hem de çıktıyı temizler.
        </P>
        <List>
          <Item>
            <strong>Artan (A → Z)</strong> ya da <strong>Azalan (Z → A)</strong> yönü belirler.
            Sayfa açıldığında Artan seçilidir.
          </Item>
          <Item>
            <strong>Büyük/küçük harf duyarlı</strong> (varsayılan olarak kapalı), hem sıralama hem
            de yinelenenlerin kaldırılması için <C>Apple</C> ile <C>apple</C>&apos;ın aynı metin
            sayılıp sayılmayacağını belirler.
          </Item>
          <Item>
            <strong>Yinelenenleri kaldır</strong> (varsayılan olarak kapalı), her satırın yalnızca
            ilk geçtiği yeri tutar.
          </Item>
          <Item>
            <strong>Boş satırları kaldır</strong> (varsayılan olarak açık), boş satırları ve
            yalnızca boşluk ya da sekme içeren satırları atar.
          </Item>
        </List>
        <P>
          Adımlar her zaman aynı sırayla çalışır: önce boş satırlar, sonra yinelenenler kaldırılır
          ve ancak ondan sonra kalan satırlar sıralanır.
        </P>
      </Section>

      <Section title="Seçenekler sonucu nasıl değiştirir">
        <P>Aşağıdaki dört sonucun hepsi, biri boş olan aynı altı satırdan başlar:</P>
        <Pre label="Girdi">{`banana
Apple
cherry

apple
Banana`}</Pre>
        <Table
          caption="Her seçenek kombinasyonu için sıralanmış çıktı"
          head={["Seçenekler", "Sıralanmış çıktı"]}
          rows={[
            ["Varsayılanlar (artan, büyük/küçük harfe duyarsız)", <C key="o">Apple, apple, banana, Banana, cherry</C>],
            ["Yinelenenleri kaldır", <C key="o">Apple, banana, cherry</C>],
            ["Yinelenenleri kaldır + Büyük/küçük harf duyarlı", <C key="o">apple, Apple, banana, Banana, cherry</C>],
            ["Yinelenenleri kaldır + Azalan (Z → A)", <C key="o">cherry, banana, Apple</C>],
          ]}
        />
        <P>
          Çıktıda her öğe ayrı bir satırdadır; tablo onları yalnızca yer kazanmak için virgülle
          birleştirir. Bilmeye değer birkaç ayrıntı:
        </P>
        <List>
          <Item>
            Büyük/küçük harf duyarlı kapalıyken yalnızca harf büyüklüğünde farklılaşan satırlar
            eşittir; bu yüzden girdideki sıralarını korurlar: <C>Apple</C>, <C>apple</C>&apos;dan
            önce geliyordu, <C>banana</C> da <C>Banana</C>&apos;dan önce.
          </Item>
          <Item>
            Yinelenenleri kaldırma, ilk gördüğü yazımı tutar. Girdide <C>banana</C>,{" "}
            <C>Banana</C>&apos;dan önce geçtiği için küçük harfli olan kalır.
          </Item>
          <Item>
            Büyük/küçük harf duyarlı açıkken, diğer açılardan aynı olan satırlarda küçük harfli
            satır büyük harfle başlayandan önce gelir. Bu sözlük sırasıdır; tüm büyük harflerin tüm
            küçük harflerden önce geldiği düz bir <C>sort</C> komutunun ASCII sırası değildir.
          </Item>
        </List>
      </Section>

      <Section title="Sıralama düzeni ve harmanlama (collation)">
        <P>
          Satırlar, tarayıcınızın dilinin harmanlama kurallarını izleyen JavaScript&apos;in{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/localeCompare">
            String.prototype.localeCompare
          </Ext>{" "}
          fonksiyonuyla karşılaştırılır. Bu kurallar{" "}
          <Ext href="https://www.unicode.org/reports/tr10/">Unicode Collation Algorithm</Ext>
          &apos;dan gelir; bu yüzden aksanlı harfler <C>z</C>&apos;den sonra değil, temel
          harflerinin yanında sıralanır (<C>é</C>, <C>e</C>&apos;nin yakınında). Bazı dillerin,
          örneğin <C>å</C>&apos;yı <C>z</C>&apos;den sonra koyan İsveççenin, kendi kuralları
          vardır; bu yüzden İngilizce olmayan metinlerin tam sırası tarayıcının dil ayarına
          bağlı olabilir.
        </P>
      </Section>

      <Section title="Sık karşılaşılan sürprizler">
        <List>
          <Item>
            <strong>Sayılar metin olarak sıralanır.</strong> Karşılaştırma karakter karakter
            yapılır; bu yüzden <C>10</C>, <C>9</C>, <C>100</C>, <C>2</C> sırası <C>10</C>,{" "}
            <C>100</C>, <C>2</C>, <C>9</C> olur. Sayısal sıraya ihtiyacınız varsa sayıların
            başını sıfırla doldurun (<C>002</C>, <C>009</C>, <C>010</C>).
          </Item>
          <Item>
            <strong>Baştaki boşluklar önemlidir.</strong> Satırlar kırpılmaz ve boşluk harflerden
            önce sıralanır; bu yüzden <C>{"  zebra"}</C>, <C>apple</C>&apos;ın üstüne düşer. Girinti
            anlamlı değilse önce onu kaldırın.
          </Item>
          <Item>
            <strong>Sondaki boşluklar yinelenenleri kaldırmayı bozar.</strong> <C>apple</C> ile{" "}
            <C>{"apple "}</C> (sonunda bir boşlukla) farklı satırlardır; bu yüzden ikisi de
            tutulur.
          </Item>
          <Item>
            <strong>Boş satırlar en üste çıkar.</strong> Boş satırları kaldır&apos;ı kapatırsanız,
            artan düzende boş bir satır her şeyden önce sıralanır: <C>b</C>, boş satır,{" "}
            <C>a</C> girdisi, ilk satırı boş olan ve ardından <C>a</C> ile <C>b</C> gelen bir
            sonuç verir.
          </Item>
          <Item>
            <strong>Boş girdi hiçbir şey vermez.</strong> Boş bir kutuyu sıralamak hiçbir çıktı
            göstermez; boş satırlar kaldırıldıktan sonra boşalan girdi de öyle.
          </Item>
        </List>
      </Section>

      <Section title="İlgili metin araçları">
        <List>
          <Item>
            Hangi satırların bir listede olup diğerinde olmadığını bulmak için{" "}
            <ToolLink id="list-comparer" locale="tr">liste karşılaştırıcıyı</ToolLink> kullanın.
          </Item>
          <Item>
            Bir dosyanın iki sürümü arasında neyin değiştiğini görmek için{" "}
            <ToolLink id="text-comparer" locale="tr">metin karşılaştırıcıyı</ToolLink> ya da{" "}
            <ToolLink id="diff-viewer" locale="tr">diff görüntüleyiciyi</ToolLink> kullanın. Önce
            iki tarafı da sıralamak, yalnızca yeniden sıralamadan ibaret olan değişiklikleri
            gizler.
          </Item>
          <Item>
            Bir metinde her kelimenin kaç kez geçtiğini saymak için{" "}
            <ToolLink id="word-frequency" locale="tr">kelime frekansı</ToolLink> aracını kullanın.
          </Item>
          <Item>
            Sıralamadan önce harf büyüklüğünü normalleştirmek için satırları{" "}
            <ToolLink id="case-converter" locale="tr">yazım biçimi dönüştürücüden</ToolLink>{" "}
            geçirin.
          </Item>
        </List>
      </Section>

      <Section title="Varsayılan olarak gizli">
        <P>
          Sıralama, yinelenenleri kaldırma ve boş satır temizleme işlemlerinin hepsi tarayıcınızda
          gerçekleşir. Araç listenizi hiçbir yere göndermez ve saklamaz; bu yüzden bulunduğunuz
          cihaza güvendiğiniz sürece e-posta adresi, host adı ya da cüzdan adresi listeleri için
          uygundur.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Satırları alfabetik olarak nasıl sıralarım?",
      answer:
        "Metninizi her satırda bir öğe olacak şekilde yapıştırın, Artan (A → Z) seçili kalsın ve Satırları sırala düğmesine basın. Ters sıra için Azalan (Z → A) seçin. Sonuç, kopyalama düğmesiyle birlikte Sıralanmış çıktı alanında görünür.",
    },
    {
      question: "Yinelenen satırları nasıl kaldırırım?",
      answer:
        "Satırları sırala düğmesine basmadan önce Yinelenenleri kaldır seçeneğini işaretleyin. Her satırın ilk geçtiği yer tutulur. Büyük/küçük harf duyarlı kapalıyken yalnızca büyük ve küçük harf açısından farklılaşan satırlar yinelenen sayılır.",
    },
    {
      question: "10 neden 2'den önce geliyor?",
      answer:
        "Sıralayıcı satırları metin olarak, karakter karakter karşılaştırır ve 1 karakteri 2'den önce gelir. Bu araçla sayıları değerlerine göre sıralamak için hepsi aynı uzunlukta olacak şekilde başlarını sıfırla doldurun.",
    },
    {
      question: "Aynı görünen iki satır neden ikisi de tutuldu?",
      answer:
        "Satırlar tam olarak yazıldıkları gibi karşılaştırılır; bu yüzden sondaki bir boşluk, bir sekme ya da farklı türde bir boşluk karakteri onları farklı kılar. Büyük/küçük harf duyarlı açıkken büyük harf kullanımındaki bir fark da iki satırın da tutulmasına yol açar.",
    },
  ],
};
