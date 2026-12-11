import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/punycode-guide.test.tsx,
// and the encodings are checked against Node.js's url.domainToASCII().

export const guide: ToolGuide = {
  heading: "Công cụ chuyển đổi Punycode cho tên miền quốc tế hóa",
  features: [
    "Chuyển tên miền Unicode sang dạng Punycode (xn--)",
    "Giải mã các nhãn xn-- trở lại Unicode",
    "Chuyển đổi từng nhãn một; các nhãn ASCII được giữ nguyên",
    "Dán cả một URL hoặc địa chỉ email: chỉ phần hostname được chuyển đổi",
    "Thông báo lỗi rõ ràng cho nhãn xn-- không hợp lệ và ký tự không được phép",
    "Thuật toán Punycode theo RFC 3492, kể cả emoji và các ký tự ngoài BMP khác",
    "Chạy ngay trong trình duyệt của bạn",
  ],
  body: (
    <>
      <Section title="Chuyển đổi một tên miền">
        <P>
          Chọn <strong>Mã hóa (Unicode sang Punycode)</strong> hoặc{" "}
          <strong>Giải mã (Punycode sang Unicode)</strong>, nhập một tên miền rồi nhấn{" "}
          <strong>Mã hóa sang Punycode</strong> hoặc <strong>Giải mã sang Unicode</strong>. Kết
          quả hiện bên dưới kèm nút sao chép. <strong>Đặt lại</strong> xóa đầu vào và kết quả.
        </P>
        <Table
          caption="Tên miền Unicode và dạng Punycode của chúng"
          head={["Unicode", "Punycode"]}
          rows={[
            [<C key="u">münchen.de</C>, <C key="p">xn--mnchen-3ya.de</C>],
            [<C key="u">bücher.example</C>, <C key="p">xn--bcher-kva.example</C>],
            [<C key="u">faß.de</C>, <C key="p">xn--fa-hia.de</C>],
            [<C key="u">例え.テスト</C>, <C key="p">xn--r8jz45g.xn--zckzah</C>],
            [<C key="u">ドメイン名例.jp</C>, <C key="p">xn--eckwd4c7cu47r2wf.jp</C>],
          ]}
        />
        <P>
          Tên miền được tách tại các dấu chấm và mỗi nhãn được chuyển đổi riêng. Những nhãn vốn
          đã là ASCII thuần, như <C>de</C> hay <C>example</C>, được giữ nguyên. Khi giải mã, mọi
          nhãn bắt đầu bằng <C>xn--</C> đều được chuyển đổi, phần còn lại giữ nguyên.
        </P>
      </Section>

      <Section title="Punycode hoạt động như thế nào">
        <P>
          DNS chỉ chứa chữ cái, chữ số và dấu gạch nối. Tên miền quốc tế hóa (IDN) vượt qua giới
          hạn này bằng cách lưu mỗi nhãn không phải ASCII ở một dạng ASCII, được định nghĩa bởi{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3492">RFC 3492 (Punycode)</Ext> và được{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc5891">IDNA2008 (RFC 5891)</Ext> sử dụng:
        </P>
        <List ordered>
          <Item>
            Mọi ký tự ASCII của nhãn được sao chép trước, theo sau là một dấu gạch nối:{" "}
            <C>münchen</C> bắt đầu bằng <C>mnchen-</C>.
          </Item>
          <Item>
            Các ký tự không phải ASCII cùng vị trí của chúng được mã hóa thành một con số gọn,
            viết bằng <C>a-z</C> và <C>0-9</C>: ở đây <C>3ya</C> nghĩa là “chèn ü vào vị trí 1”.
          </Item>
          <Item>
            Tiền tố <C>xn--</C> đánh dấu nhãn đã được mã hóa, cho ra <C>xn--mnchen-3ya</C>.
          </Item>
        </List>
        <P>
          Một nhãn viết hoàn toàn bằng hệ chữ viết khác sẽ không có phần ASCII và không có dấu
          gạch nối ngăn cách, như <C>xn--r8jz45g</C> cho <C>例え</C>. Công cụ cũng xử lý được các
          ký tự nằm ngoài Basic Multilingual Plane: <C>😀.example</C> được mã hóa thành{" "}
          <C>xn--e28h.example</C>, dù hầu hết các nhà đăng ký không chấp nhận tên miền emoji.
        </P>
      </Section>

      <Section title="URL, địa chỉ email và danh sách">
        <P>
          Bạn có thể dán cả một URL hoặc một địa chỉ email. Chỉ phần hostname được chuyển đổi;
          scheme, tên người dùng, cổng, đường dẫn, query và fragment được giữ đúng như khi gõ:
        </P>
        <Table
          caption="Hostname bên trong URL và địa chỉ"
          head={["Đầu vào", "Kết quả"]}
          rows={[
            [<C key="i">https://münchen.de/path</C>, <C key="o">https://xn--mnchen-3ya.de/path</C>],
            [<C key="i">info@münchen.de</C>, <C key="o">info@xn--mnchen-3ya.de</C>],
          ]}
        />
        <P>
          Đường dẫn không được mã hóa phần trăm, nên văn bản không phải ASCII phía sau host vẫn
          giữ nguyên; hãy dùng{" "}
          <ToolLink id="url-encoder" locale="vi">
            bộ mã hóa URL
          </ToolLink>{" "}
          cho phần đó. Nhập mỗi dòng một tên miền hoặc URL để chuyển đổi nhiều mục cùng lúc. Giải
          mã cũng hoạt động theo cùng cách, nên <C>https://xn--mnchen-3ya.de/path</C> được giải mã
          thành <C>https://münchen.de/path</C>.
        </P>
      </Section>

      <Section title="Nhãn không hợp lệ">
        <P>
          Khi giải mã, công cụ kiểm tra mọi nhãn <C>xn--</C> và hiển thị lỗi nêu tên nhãn đó thay
          vì trả nó về nguyên trạng. Một nhãn bị từ chối khi:
        </P>
        <List>
          <Item>
            nó chứa ký tự không phải chữ số Punycode, như trong <C>xn--zz!.com</C>:{" "}
            <C>Nhãn xn--zz!: Punycode không hợp lệ: chữ số không hợp lệ</C>;
          </Item>
          <Item>
            nó bị cắt cụt, như trong <C>xn--mnchen-3y.de</C>:{" "}
            <C>dữ liệu đầu vào kết thúc bất ngờ</C>;
          </Item>
          <Item>
            nó giải mã ra một ký tự mà không tên miền nào được chứa, chẳng hạn ký tự điều khiển:{" "}
            <C>xn--a</C> là Punycode hợp lệ cho U+0080, nên công cụ báo{" "}
            <C>U+0080 không được phép trong tên miền</C>;
          </Item>
          <Item>
            nó giải mã ra ASCII thuần, như trong <C>xn--abc-.com</C>, vốn phải được viết mà không
            có tiền tố;
          </Item>
          <Item>nó không phải cách mã hóa chuẩn của văn bản mà nó giải mã ra.</Item>
        </List>
        <P>
          Khi mã hóa, công cụ áp dụng cùng bước kiểm tra ký tự, nên <C>mün chen.de</C> sẽ báo rằng
          U+0020, tức dấu cách, không được phép.
        </P>
      </Section>

      <Section title="Những gì công cụ chuyển đổi không làm">
        <P>
          Công cụ áp dụng thuật toán Punycode cùng các bước kiểm tra ở trên, chứ không phải toàn
          bộ quy trình xử lý IDNA mà trình duyệt hay nhà đăng ký tên miền thực hiện:
        </P>
        <List>
          <Item>
            <strong>Chỉ chuyển chữ thường trong các nhãn được mã hóa.</strong> Một nhãn có ký tự
            không phải ASCII được chuyển sang chữ thường trước khi mã hóa, nhưng các nhãn ASCII
            giữ nguyên kiểu chữ: <C>MÜNCHEN.DE</C> cho ra <C>xn--mnchen-3ya.DE</C>. DNS không phân
            biệt hoa thường nên nó vẫn hoạt động, nhưng chữ thường là dạng thông dụng.
          </Item>
          <Item>
            <strong>Không chuẩn hóa và không áp dụng quy tắc của nhà đăng ký.</strong> Đầu vào
            không được chuẩn hóa sang NFC, không được ánh xạ như{" "}
            <Ext href="https://www.unicode.org/reports/tr46/">UTS #46</Ext> yêu cầu, và không được
            kiểm tra việc trộn hệ chữ viết hay giới hạn 63 ký tự cho mỗi nhãn. Vì vậy, kết quả từ
            công cụ này có thể là một cái tên mà không nhà đăng ký nào cấp.
          </Item>
        </List>
      </Section>

      <Section title="Nhận diện tên miền giả mạo trông giống thật">
        <P>
          Một số chữ cái từ hệ chữ viết khác trông giống hệt chữ Latinh. Chữ <C>а</C> của
          Cyrillic (U+0430) trông giống chữ <C>a</C> Latinh, nên <C>аpple.com</C> viết bằng chữ
          đó là một tên miền khác: công cụ này mã hóa nó thành <C>xn--pple-43d.com</C>. Kẻ tấn
          công đăng ký những cái tên như vậy để lừa đảo (phishing), một kỹ thuật được gọi là tấn
          công IDN homograph.
        </P>
        <P>
          Giải mã Punycode của một liên kết đáng ngờ sẽ cho thấy nó đang bắt chước cái gì:{" "}
          <C>xn--80ak6aa92e.com</C> giải mã thành <C>аррӏе.com</C>, được viết hoàn toàn bằng chữ
          Cyrillic. Chính vì lý do này mà trình duyệt chuyển sang hiển thị dạng <C>xn--</C> với
          nhiều tên trộn lẫn hệ chữ viết. Nếu một tên <C>xn--</C> xuất hiện ở chỗ bạn đang mong
          đợi một thương hiệu quen thuộc, hãy giải mã nó tại đây trước khi tin tưởng.
        </P>
      </Section>

      <Section title="Riêng tư theo mặc định">
        <P>
          Quá trình chuyển đổi chạy trong trình duyệt của bạn bằng một bản triển khai Punycode có
          sẵn. Công cụ không tra cứu DNS, không gửi yêu cầu mạng nào và không lưu trữ gì.
        </P>
      </Section>

      <Section title="Công cụ liên quan">
        <List>
          <Item>
            <ToolLink id="url-encoder" locale="vi">
              Bộ mã hóa URL
            </ToolLink>{" "}
            cho đường dẫn và query của URL, vốn dùng mã hóa phần trăm thay vì Punycode.
          </Item>
          <Item>
            <ToolLink id="unicode-escape" locale="vi">
              Công cụ chuyển đổi escape Unicode
            </ToolLink>{" "}
            để xem code point của từng ký tự trong một cái tên đáng ngờ.
          </Item>
          <Item>
            <ToolLink id="ens-resolver" locale="vi">
              Trình phân giải ENS
            </ToolLink>{" "}
            cho các tên Ethereum Name Service, vốn tuân theo quy tắc chuẩn hóa riêng thay vì IDNA.
          </Item>
          <Item>
            <ToolLink id="slug-generator" locale="vi">
              Trình tạo slug
            </ToolLink>{" "}
            cho đường dẫn URL chỉ gồm ký tự ASCII.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Punycode là gì?",
      answer:
        "Punycode, được định nghĩa trong RFC 3492, là cách viết văn bản Unicode chỉ bằng các chữ cái ASCII, chữ số và dấu gạch nối mà DNS cho phép. Tên miền quốc tế hóa lưu mỗi nhãn không phải ASCII ở dạng này với tiền tố xn--.",
    },
    {
      question: "xn-- trong tên miền có nghĩa là gì?",
      answer:
        "Nó đánh dấu một nhãn đã được mã hóa bằng Punycode. Hãy giải mã nó để xem tên Unicode gốc, ví dụ xn--mnchen-3ya.de là münchen.de.",
    },
    {
      question: "Làm thế nào để chuyển một IDN sang Punycode?",
      answer:
        "Chọn Mã hóa (Unicode sang Punycode), nhập tên miền hoặc cả một URL rồi nhấn Mã hóa sang Punycode. Mỗi nhãn không phải ASCII của hostname trở thành một nhãn xn--, còn các nhãn ASCII và phần còn lại của URL giữ nguyên.",
    },
    {
      question: "Punycode có giúp phát hiện tên miền lừa đảo không?",
      answer:
        "Có. Tên miền giả mạo thường dùng chữ cái từ hệ chữ viết khác trông giống chữ Latinh. Giải mã dạng xn-- sẽ cho thấy các ký tự thật, ví dụ xn--80ak6aa92e.com giải mã thành một cái tên viết bằng chữ Cyrillic trông giống apple.com.",
    },
  ],
};
