import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted against the tool in
// src/tools/__tests__/chmod-calculator-guide.test.tsx.

const digitRows = [
  ["0", "---", "Erişim yok"],
  ["1", "--x", "Yalnızca çalıştırma"],
  ["2", "-w-", "Yalnızca yazma"],
  ["3", "-wx", "Yazma ve çalıştırma"],
  ["4", "r--", "Yalnızca okuma"],
  ["5", "r-x", "Okuma ve çalıştırma"],
  ["6", "rw-", "Okuma ve yazma"],
  ["7", "rwx", "Okuma, yazma ve çalıştırma"],
].map(([digit, symbolic, meaning]) => [<C key="d">{digit}</C>, <C key="s">{symbolic}</C>, meaning]);

export const guide: ToolGuide = {
  heading: "Chmod hesaplayıcı: sekizlik ve sembolik dosya izinleri",
  features: [
    "Sahip, grup ve diğerleri için okuma, yazma ve çalıştırma izinlerini onay kutularıyla ayarlama",
    "3 veya 4 basamaklı sekizlik modu rwx gösterimine ve tersine dönüştürme",
    "Sembolik biçimde s, S, t ve T ile setuid, setgid ve sticky bitleri",
    "Okunamayan girdiler için anlaşılır hata mesajları",
    "Kopyalanmaya hazır chmod komutu",
    "755, 644, 777, 700, 600 ve 444 için hazır ayarlar",
    "Rol bazında izin dağılımı tablosu",
  ],
  body: (
    <>
      <Section title="Bir chmod değerini hesaplayın">
        <P>
          Hesaplayıcı aynı izinlerin üç görünümünü eşzamanlı tutar.{" "}
          <strong>Sahip (kullanıcı)</strong>, <strong>Grup</strong> ve{" "}
          <strong>Diğer (herkes)</strong> için <strong>Okuma (r)</strong>,{" "}
          <strong>Yazma (w)</strong> ve <strong>Çalıştırma (x)</strong> kutularını işaretleyin,{" "}
          <strong>Sayısal (sekizlik)</strong> alanına üç veya dört basamak yazın ya da{" "}
          <strong>Sembolik</strong> alanına dokuz karakter girin. Hangisini değiştirirseniz
          değiştirin, diğer ikisi onu takip eder.
        </P>
        <P>
          Girdilerin altında <strong>chmod komutu</strong>, çalıştırılacak komutu gösterir; örneğin{" "}
          <C>chmod 640 filename</C>. Komutu kopyalayın ve <C>filename</C> yerine kendi yolunuzu
          yazın. <strong>Yaygın hazır ayarlar</strong> düğmeleri 755, 644, 777, 700, 600 ve
          444&apos;ü yükler, <strong>Varsayılana sıfırla (755)</strong>{" "}
          <C>rwxr-xr-x</C> değerine geri döner ve <strong>İzin dağılımı</strong> tablosu her rolü
          4, 2 ve 1 bitleri, basamağı ve rwx üçlüsüyle listeler.
        </P>
      </Section>

      <Section title="Sekizlik izinler nasıl çalışır">
        <P>
          Üç rolün her biri, okuma (4), yazma (2) ve çalıştırma (1) değerlerinin toplanmasıyla
          oluşan bir sekizlik basamak alır. İlk basamak dosyanın sahibine, ikincisi grubuna,
          üçüncüsü ise diğer herkese aittir. <C>640</C> yazmak <C>rw-r-----</C> sonucunu verir:
          sahip okuyabilir ve yazabilir (4 + 2), grup okuyabilir (4), diğerleri hiçbir şey
          yapamaz (0). Sembolik alanına <C>rwxr-x---</C> yazmak ise <C>750</C> verir.
        </P>
        <Table caption="Sekizlik izin basamakları" head={["Basamak", "Sembolik", "Anlamı"]} rows={digitRows} />
        <P>
          Biçim POSIX tarafından tanımlanır; tam söz dizimi için{" "}
          <Ext href="https://pubs.opengroup.org/onlinepubs/9699919799/utilities/chmod.html">
            chmod spesifikasyonuna
          </Ext>{" "}
          ve{" "}
          <Ext href="https://www.gnu.org/software/coreutils/manual/html_node/chmod-invocation.html">
            GNU coreutils kılavuzuna
          </Ext>{" "}
          bakın.
        </P>
      </Section>

      <Section title="Yaygın izin değerleri">
        <Table
          caption="Yaygın chmod değerleri ve kullanıldıkları yerler"
          head={["Sekizlik", "Sembolik", "Tipik kullanım"]}
          rows={[
            [<C key="o">755</C>, <C key="s">rwxr-xr-x</C>, "Dizinler, betikler ve herkesin çalıştırabileceği programlar"],
            [<C key="o">644</C>, <C key="s">rw-r--r--</C>, "Normal dosyalar: web sayfaları, yapılandırma, kaynak kod"],
            [<C key="o">700</C>, <C key="s">rwx------</C>, "~/.ssh gibi özel dizinler"],
            [<C key="o">600</C>, <C key="s">rw-------</C>, "Gizli bilgiler: SSH özel anahtarları, .env dosyaları, token'lar"],
            [<C key="o">444</C>, <C key="s">r--r--r--</C>, "Kimsenin değiştirmemesi gereken dosyalar"],
            [<C key="o">777</C>, <C key="s">rwxrwxrwx</C>, "Herkes değiştirebilir veya yerine başkasını koyabilir; kaçının"],
          ]}
        />
        <P>
          Bir &quot;permission denied&quot; hatasını düzeltmek için 777&apos;ye başvurmak genellikle
          asıl sorunu gizler; asıl sorun çoğu zaman yanlış sahip veya gruptur. Modu genişletmeden
          önce bunları <C>ls -l</C> ile kontrol edin ve <C>chown</C> ile düzeltin. OpenSSH ayrıca
          diğer kullanıcıların okuyabildiği bir özel anahtarı kullanmayı reddeder; bu yüzden
          anahtarların 600 (veya 400) olması gerekir.
        </P>
      </Section>

      <Section title="Dosyalar ve dizinler">
        <P>Aynı bitler bir dizin üzerinde farklı anlamlara gelir:</P>
        <List>
          <Item>
            <strong>r</strong> dizindeki adları listeler.
          </Item>
          <Item>
            <strong>w</strong> dizinde girdi oluşturur, yeniden adlandırır ve siler (x ile
            birlikte).
          </Item>
          <Item>
            <strong>x</strong> dizine girmenizi ve içindeki dosyalara erişmenizi sağlar. x
            olmadan, yalnızca okuma izni size adları verir ama dosyaları vermez.
          </Item>
        </List>
        <P>
          Bu yüzden dizinler genellikle 755 veya 700, dosyalar ise 644 veya 600&apos;dür.
          Özyinelemeli bir <C>chmod -R 644</C>, her dizinden x&apos;i kaldırır ve sizi bu
          dizinlerin dışında bırakır. Yalnızca dizinlere ve zaten çalıştırma izni olan dosyalara
          çalıştırma ekleyen büyük <C>X</C>&apos;i kullanın:
        </P>
        <Pre label="Shell">{`
chmod 640 notes.txt            # same as: chmod u=rw,g=r,o= notes.txt
chmod -R u=rwX,go=rX site/     # directories 755, plain files 644
stat -c '%a %A' notes.txt      # Linux: 640 -rw-r-----
stat -f '%Lp %Sp' notes.txt    # macOS: 640 -rw-r-----
`}</Pre>
      </Section>

      <Section title="Setuid, setgid ve sticky bit">
        <P>
          Diğer üç basamağın önündeki dördüncü bir sekizlik basamak özel bitleri tutar: setuid
          (4), setgid (2) ve sticky (1). <strong>Sayısal (sekizlik)</strong> alanına 4 basamaklı
          bir mod yazın ya da <strong>Özel bitler</strong> altındaki <strong>Setuid (4)</strong>,{" "}
          <strong>Setgid (2)</strong> ve <strong>Sticky (1)</strong> kutularını işaretleyin. Hiçbir
          özel bit ayarlı değilse mod üç basamakla gösterilir; bu yüzden <C>0755</C>,{" "}
          <C>chmod 755 filename</C> verir.
        </P>
        <Table
          caption="Özel izin bitleri"
          head={["Sekizlik", "Sembolik", "Anlamı"]}
          rows={[
            [<C key="o">4755</C>, <C key="s">rwsr-xr-x</C>, "Setuid: program dosyanın sahibi olarak çalışır (passwd, sudo)"],
            [<C key="o">2755</C>, <C key="s">rwxr-sr-x</C>, "Setgid: dosyanın grubu olarak çalışır; bir dizinde yeni dosyalar dizinin grubunu devralır"],
            [<C key="o">1777</C>, <C key="s">rwxrwxrwt</C>, "/tmp gibi paylaşılan bir dizinde sticky: bir dosyayı yalnızca sahibi silebilir"],
            [<C key="o">4644</C>, <C key="s">rwSr--r--</C>, "Çalıştırma olmadan setuid, büyük S ile gösterilir (genellikle bir hatadır)"],
          ]}
        />
        <P>
          Sembolik biçimde özel bitler bir rolün çalıştırma harfinin yerini alır: setuid için sahip
          konumunda <C>s</C>, setgid için grup konumunda <C>s</C> ve sticky için son konumda{" "}
          <C>t</C>. Küçük harf çalıştırma izninin de ayarlı olduğu, büyük <C>S</C> veya <C>T</C>{" "}
          ise ayarlı olmadığı anlamına gelir; bu yüzden <C>rwxrwxrwT</C>, <C>1776</C>&apos;dır.
          GNU chmod, 3 basamaklı bir mod verdiğinizde bir dizinin setuid ve setgid bitlerini korur;
          bunları <C>chmod 00755 dir</C> gibi açık bir baştaki sıfırla temizleyin.
        </P>
      </Section>

      <Section title="Hesaplayıcının kapsamadıkları">
        <List>
          <Item>
            <strong>Göreli sembolik modlar.</strong> <C>u+x</C>, <C>g-w</C> veya <C>a=r</C> chmod
            söz dizimidir, ancak Sembolik alanı yalnızca dokuz karakterlik <C>rwxr-xr-x</C>{" "}
            biçimini, <C>S</C> ve <C>T</C> dışında küçük harfle kabul eder.
          </Item>
          <Item>
            <strong>Dosya türü karakteri.</strong> <C>ls -l</C>, <C>-rw-r--r--</C> veya{" "}
            <C>drwxr-xr-x</C> gibi on karakter yazdırır. Yalnızca son dokuzunu yapıştırın.
          </Item>
        </List>
        <P>
          Her sembolik konum yalnızca kendi harfini veya <C>-</C> kabul eder; bu yüzden{" "}
          <C>wr-r--r--</C> başka bir şey olarak yorumlanmak yerine reddedilir. Uymayan girdiler
          (7&apos;den büyük bir basamak, üçten az basamak, yanlış yerde harfler, büyük harfli{" "}
          <C>RWX</C>) alanın altında{" "}
          <C>Geçersiz mod: 755 veya 4755 gibi 3 ya da 4 sekizlik basamak (0-7) girin.</C> gibi bir
          hata gösterir ve diğer görünümler, girdi düzeltilene kadar son geçerli değeri korur.
        </P>
        <P>
          Yeni dosyalar modlarını sürecin <C>umask</C> değerinden alır: yaygın <C>022</C> umask
          değeriyle dosyalar 644&apos;ten (022 maskelenmiş 666), dizinler ise 755&apos;ten başlar.
        </P>
      </Section>

      <Section title="Gizlilik ve ilgili araçlar">
        <P>
          Her şey tarayıcınızda hesaplanır; yazdığınız hiçbir şey hiçbir yere gönderilmez. Diğer
          sekizlik, ikilik veya hex dönüşümleri için{" "}
          <ToolLink id="number-base" locale="tr">
            Sayı Tabanı Dönüştürücü
          </ToolLink>
          &apos;yü kullanın. Bir sunucu kuruyorsanız{" "}
          <ToolLink id="crontab-guru" locale="tr">
            Crontab Guru
          </ToolLink>{" "}
          cron zamanlamalarını açıklar,{" "}
          <ToolLink id="cidr-calculator" locale="tr">
            CIDR Hesaplayıcı
          </ToolLink>{" "}
          ise güvenlik duvarı aralıklarını hesaplar.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "chmod 755 ne anlama gelir?",
      answer:
        "755, rwxr-xr-x demektir: sahip okuyabilir, yazabilir ve çalıştırabilir (7 = 4 + 2 + 1); grup ve diğer herkes ise okuyabilir ve çalıştırabilir (5 = 4 + 1) ama yazamaz. Dizinler ile başkalarının çalıştırabileceği betik ve programlar için olağan moddur.",
    },
    {
      question: "chmod 644 ile 755 arasındaki fark nedir?",
      answer:
        "İkisi de yalnızca sahibin yazmasına izin verir. 644 (rw-r--r--) kimseye çalıştırma izni vermez; bu normal dosyalara uygundur. 755 (rwxr-xr-x) herkese çalıştırma izni ekler; bir dizine girilebilmesi ve bir betiğin çalıştırılabilmesi için bu gerekir.",
    },
    {
      question: "rwx izinlerini sayılara nasıl dönüştürürüm?",
      answer:
        "Dokuz karakteri üçerli üç gruba ayırın ve her grupta r için 4, w için 2 ve x için 1 ekleyin. rw-r----- 6, 4 ve 0 olur, yani 640. Dizeyi Sembolik alanına yazdığınızda hesaplayıcı sayıyı ve chmod komutunu gösterir.",
    },
    {
      question: "Hesaplayıcı setuid, setgid ve sticky biti destekliyor mu?",
      answer:
        "Evet. 4755, 2755 veya 1777 gibi 4 basamaklı bir mod yazın, Setuid (4), Setgid (2) veya Sticky (1) kutusunu işaretleyin ya da Sembolik alanının çalıştırma konumlarına s, S, t veya T yazın. 4755, rwsr-xr-x olarak; 1777 ise rwxrwxrwt olarak gösterilir.",
    },
    {
      question: "chmod 777 neden kötü bir fikir?",
      answer:
        "777, sistemdeki her kullanıcının dosyayı değiştirmesine veya yerine başkasını koymasına, bir dizinde ise içindeki herhangi bir dosyayı silmesine izin verir. Genellikle yanlış sahip veya gruptan kaynaklanan izin hatasının asıl nedenini nadiren düzeltir. Sahipliği chown ile düzeltin ve bunun yerine 755 veya 644 kullanın.",
    },
  ],
};
