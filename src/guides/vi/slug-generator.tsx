import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Every slug below is asserted in src/tools/__tests__/slug-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Trình tạo slug: biến tiêu đề thành slug cho URL",
  features: [
    "Slug thân thiện với URL được tạo ngay khi bạn gõ",
    "Ký tự phân tách là gạch ngang hoặc gạch dưới",
    "Tùy chọn chuyển thành chữ thường",
    "Chuyển tự chữ Latinh có dấu (é thành e, ő thành o, İ thành I, ß thành ss, ł thành l)",
    "Loại bỏ dấu câu và ký hiệu, gộp các ký tự phân tách lặp lại",
    "Sao chép slug chỉ với một cú nhấp",
  ],
  body: (
    <>
      <Section title="Tạo một slug">
        <P>
          Nhập hoặc dán một tiêu đề vào <strong>Văn bản đầu vào</strong>. Slug xuất hiện trong{" "}
          <strong>Slug đã tạo</strong> ngay khi bạn gõ, kèm nút sao chép; không cần nhấn nút nào.{" "}
          <C>Hello World!</C> thành <C>hello-world</C>.
        </P>
        <P>Ba tùy chọn làm thay đổi kết quả, và slug được cập nhật ngay khi bạn đổi một tùy chọn:</P>
        <List>
          <Item>
            <strong>Chuyển thành chữ thường</strong> (bật theo mặc định). Tắt nó đi để giữ nguyên
            chữ hoa ban đầu: <C>Hello-World</C>.
          </Item>
          <Item>
            <strong>Chuyển tự các ký tự đặc biệt</strong> (bật theo mặc định). Thay chữ Latinh có
            dấu bằng chữ không dấu trước mọi bước khác.
          </Item>
          <Item>
            <strong>Ký tự phân tách</strong>: <strong>Gạch ngang (-)</strong> hoặc{" "}
            <strong>Gạch dưới (_)</strong>. Với gạch dưới, <C>Hello World!</C> thành{" "}
            <C>hello_world</C>.
          </Item>
        </List>
        <P>
          <strong>Đặt lại</strong> xóa văn bản và giữ nguyên các tùy chọn của bạn.
        </P>
      </Section>

      <Section title="Slug được tạo như thế nào">
        <List ordered>
          <Item>
            Chữ có dấu được chuyển tự, nếu tùy chọn đó được bật: <C>é</C> thành <C>e</C>,{" "}
            <C>ş</C> thành <C>s</C>, <C>İ</C> thành <C>I</C>, <C>ß</C> thành <C>ss</C>, <C>æ</C>{" "}
            thành <C>ae</C>, <C>ł</C> thành <C>l</C>. Chữ hoa vẫn là chữ hoa.
          </Item>
          <Item>Văn bản được chuyển thành chữ thường, nếu tùy chọn đó được bật.</Item>
          <Item>
            Mọi ký tự không phải là chữ cái ASCII, chữ số, gạch dưới, gạch ngang hoặc khoảng trắng
            đều bị xóa. Dấu nháy đơn biến mất mà không để lại khoảng trống, nên{" "}
            <C>Don&apos;t</C> thành <C>dont</C>.
          </Item>
          <Item>
            Mỗi chuỗi liên tiếp gồm khoảng trắng, gạch ngang và gạch dưới trở thành một ký tự phân
            tách, và các ký tự phân tách ở đầu và cuối bị loại bỏ.
          </Item>
        </List>
        <Table
          caption="Ví dụ slug với các tùy chọn mặc định"
          head={["Đầu vào", "Slug"]}
          rows={[
            [<C key="i">Crème Brûlée &amp; Café</C>, <C key="o">creme-brulee-cafe</C>],
            [<C key="i">Top 10 Tips (2024 Edition)</C>, <C key="o">top-10-tips-2024-edition</C>],
            [<C key="i">Don&apos;t Stop Me Now</C>, <C key="o">dont-stop-me-now</C>],
            [<C key="i">C++ vs C#</C>, <C key="o">c-vs-c</C>],
            [<C key="i">--Already--slugged__text</C>, <C key="o">already-slugged-text</C>],
            [<C key="i">İstanbul&apos;da Şehir Gezisi</C>, <C key="o">istanbulda-sehir-gezisi</C>],
            [<C key="i">Ærø Øl</C>, <C key="o">aero-ol</C>],
          ]}
        />
      </Section>

      <Section title="Dấu, các hệ chữ viết khác và ký hiệu">
        <P>
          Bước chuyển tự trước tiên áp dụng phân rã chính tắc Unicode (
          <Ext href="https://unicode.org/reports/tr15/">NFD</Ext>), tách một chữ như <C>é</C>,{" "}
          <C>ő</C> hay <C>İ</C> thành chữ gốc và các dấu của nó, rồi bỏ các dấu đi. Cách này bao
          quát mọi chữ Latinh có dấu mà Unicode có thể phân rã, trong bất kỳ ngôn ngữ nào:{" "}
          <C>Szőlő és bor</C> thành <C>szolo-es-bor</C>. Những chữ không phân rã được thì lấy từ
          một bảng nhỏ: <C>æ</C>, <C>œ</C>, <C>ß</C>, <C>ð</C>, <C>đ</C>, <C>þ</C>, <C>ø</C>,{" "}
          <C>ł</C>, <C>ı</C> và vài chữ hiếm hơn, nên <C>Đorđe Łódź</C> thành <C>dorde-lodz</C>.
          Mỗi chữ chỉ ánh xạ sang một dạng không dấu, nên umlaut tiếng Đức mất dấu chấm chứ không
          thêm <C>e</C>: <C>Ärger über Straße</C> thành <C>arger-uber-strasse</C>, không phải{" "}
          <C>aerger-ueber-strasse</C>.
        </P>
        <P>Một vài kết quả dễ bỏ sót:</P>
        <List>
          <Item>
            <strong>Chữ hoa vẫn giữ nguyên sau khi chuyển tự.</strong> Khi tắt{" "}
            <strong>Chuyển thành chữ thường</strong>, <C>İstanbul&apos;da Şehir Gezisi</C> thành{" "}
            <C>Istanbulda-Sehir-Gezisi</C> và <C>Ærø Øl Straße</C> thành{" "}
            <C>Aero-Ol-Strasse</C>.
          </Item>
          <Item>
            <strong>Hệ chữ viết không phải Latinh biến mất hoàn toàn.</strong> Chữ Kirin, Hy Lạp,
            Ả Rập, chữ Hán và các hệ chữ khác không được chuyển tự, nên <C>Привет мир</C> không để
            lại gì và không có slug nào được hiển thị. Hãy viết tiêu đề bằng chữ Latinh cho những
            trang đó, hoặc giữ nguyên hệ chữ gốc và để trình duyệt mã hóa phần trăm.
          </Item>
          <Item>
            <strong>Ký hiệu không mang ý nghĩa gì.</strong> <C>C++</C> và <C>C#</C> đều thành{" "}
            <C>c</C>, và <C>&amp;</C> bị xóa chứ không được viết thành chữ. Hãy viết <C>and</C>,{" "}
            <C>plus</C> hoặc <C>sharp</C> trong tiêu đề nếu sự khác biệt là quan trọng.
          </Item>
          <Item>
            <strong>Tắt chuyển tự sẽ xóa các chữ có dấu.</strong> Khi đó{" "}
            <C>Crème Brûlée &amp; Café</C> cho ra <C>crme-brle-caf</C>, nên hãy giữ tùy chọn này
            bật trừ khi đầu vào của bạn chỉ là ASCII thuần.
          </Item>
        </List>
      </Section>

      <Section title="Gạch ngang hay gạch dưới?">
        <P>
          Hãy dùng gạch ngang cho URL.{" "}
          <Ext href="https://developers.google.com/search/docs/crawling-indexing/url-structure">
            Hướng dẫn về cấu trúc URL
          </Ext>{" "}
          của Google khuyên dùng dấu gạch ngang thay vì gạch dưới để phân tách các từ, và hầu hết
          blog, CMS và framework đều tạo slug bằng gạch ngang. Gạch dưới tiện cho các định danh
          không phải URL, như tên tệp, khóa cơ sở dữ liệu hoặc tên kiểu biến môi trường.
        </P>
        <P>
          Cả hai ký tự phân tách đều thuộc nhóm ký tự không dành riêng (unreserved) của{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3986#section-2.3">RFC 3986</Ext>, cùng với
          chữ cái ASCII, chữ số, dấu chấm và dấu ngã. Vì slug từ công cụ này chỉ chứa những ký tự
          đó, nó không bao giờ cần mã hóa phần trăm và trông giống hệt nhau trên thanh địa chỉ,
          trong log và trong liên kết.
        </P>
        <P>
          Công cụ không rút ngắn slug hay bỏ các từ như <C>a</C> hoặc <C>the</C>, nên tiêu đề dài
          sẽ cho slug dài. Hãy rút ngắn tiêu đề, hoặc sửa slug bằng tay, nếu bạn muốn một URL gọn.
        </P>
      </Section>

      <Section title="Riêng tư theo mặc định">
        <P>
          Slug được tính trong trình duyệt của bạn ngay khi bạn gõ. Không có gì bị gửi tới máy chủ
          hay được lưu trữ.
        </P>
      </Section>

      <Section title="Công cụ liên quan">
        <List>
          <Item>
            <ToolLink id="case-converter" locale="vi">
              Chuyển đổi giữa camelCase, snake_case và kebab-case
            </ToolLink>{" "}
            cho định danh trong code.
          </Item>
          <Item>
            <ToolLink id="url-encoder" locale="vi">Mã hóa URL cho văn bản</ToolLink> khi bạn cần
            giữ lại những ký tự mà slug sẽ loại bỏ.
          </Item>
          <Item>
            <ToolLink id="punycode" locale="vi">Chuyển đổi tên miền quốc tế hóa</ToolLink> sang dạng{" "}
            <C>xn--</C> của nó.
          </Item>
          <Item>
            <ToolLink id="whitespace-remover" locale="vi">Dọn dẹp khoảng trắng</ToolLink> trong văn
            bản nguồn.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Slug của URL là gì?",
      answer:
        "Slug là phần dễ đọc của URL dùng để đặt tên cho một trang, chẳng hạn hello-world trong example.com/blog/hello-world. Nó thường chỉ chứa chữ thường, chữ số và dấu gạch ngang.",
    },
    {
      question: "Slug nên dùng gạch ngang hay gạch dưới?",
      answer:
        "Gạch ngang. Google khuyên dùng dấu gạch ngang thay vì gạch dưới để phân tách các từ trong URL. Công cụ này dùng gạch ngang theo mặc định và có tùy chọn gạch dưới cho các định danh không phải URL.",
    },
    {
      question: "Các ký tự có dấu được xử lý như thế nào?",
      answer:
        "Khi bật Chuyển tự các ký tự đặc biệt, dấu được loại bỏ thông qua phân rã Unicode, nên é thành e, ő thành o và İ thành I, còn những chữ không phân rã được thì lấy từ một bảng nhỏ, ví dụ ß thành ss và ł thành l. Các hệ chữ viết không phải Latinh bị loại bỏ.",
    },
    {
      question: "Tại sao slug của tôi lại trống?",
      answer:
        "Mọi thứ không phải chữ cái ASCII, chữ số, khoảng trắng, gạch ngang hoặc gạch dưới đều bị xóa. Một tiêu đề chỉ viết bằng chữ Kirin, chữ Hán hoặc một hệ chữ không phải Latinh khác, hoặc chỉ gồm ký hiệu, sẽ không để lại gì.",
    },
  ],
};
