import type { ToolGuide } from "@/guides/types";
import { C, Ext, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every pattern, explanation and match list below is asserted in
// src/tools/__tests__/regex-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Trình tạo regex: các biểu thức chính quy thông dụng kèm giải thích",
  features: [
    "15 mẫu dựng sẵn, từ email và URL đến IPv4, ngày tháng và mã màu hex",
    "Tra cứu mẫu từ một mô tả ngắn",
    "Giải thích từng phần của mẫu theo thứ tự từ trái sang phải",
    "Mẫu được neo bằng ^ và $ để kiểm tra hợp lệ toàn bộ giá trị",
    "Trình kiểm tra tích hợp, kiểm tra mỗi dòng một giá trị",
    "Sao chép mẫu chỉ với một cú nhấp",
    "Chạy trong trình duyệt của bạn",
  ],
  body: (
    <>
      <Section title="Lấy regex cho một mẫu thông dụng">
        <P>
          Có hai cách để lấy một mẫu. Nhấp vào một trong các nút dưới{" "}
          <strong>Hoặc chọn một mẫu phổ biến</strong>, hoặc gõ một mô tả ngắn như{" "}
          <C>email address</C> vào <strong>Mô tả những gì bạn muốn khớp</strong> rồi nhấn{" "}
          <strong>Tạo regex</strong>. Mẫu xuất hiện trong <strong>Mẫu regex đã tạo</strong> kèm
          nút sao chép, theo sau là phần <strong>Giải thích mẫu</strong> và một trình kiểm tra.
        </P>
        <P>
          Mỗi mẫu kiểm tra một giá trị trọn vẹn, chẳng hạn một trường biểu mẫu. Để thử, hãy gõ các
          giá trị mẫu vào <strong>Chuỗi kiểm tra</strong>, mỗi dòng một giá trị, rồi nhấn{" "}
          <strong>Kiểm tra mẫu</strong>. Công cụ chạy mẫu với cờ global và multiline, nên mỗi dòng
          được kiểm tra riêng, và liệt kê mọi dòng khớp, có đánh số, dưới{" "}
          <strong>Kết quả khớp</strong>. Mẫu Email trên bốn dòng sau:
        </P>
        <Pre label="Chuỗi kiểm tra">{`
ada@example.com
ops@mail.example.org
bob@localhost
Contact ada@example.com
`}</Pre>
        <P>cho ra:</P>
        <Pre label="Kết quả khớp (2)">{`
1. "ada@example.com"
2. "ops@mail.example.org"
`}</Pre>
        <P>
          <C>bob@localhost</C> không có dấu chấm trong tên miền, còn dòng cuối có văn bản bao
          quanh địa chỉ, nên không dòng nào là email hợp lệ khi đứng riêng. Trường kết quả chỉ để
          đọc. Để sửa một mẫu hoặc thử các cờ khác, hãy sao chép nó vào{" "}
          <ToolLink id="regex-tester" locale="vi">
            trình kiểm tra regex
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Cách khớp mô tả">
        <P>
          Mô tả không được một mô hình ngôn ngữ diễn giải. Công cụ chuyển nó thành chữ thường, tách
          thành các từ và tìm từ khóa theo một thứ tự cố định; từ khóa đầu tiên khớp sẽ thắng. Một
          từ khóa chỉ được tính khi là một từ trọn vẹn, có thể kèm đuôi số nhiều, nên <C>emails</C>{" "}
          và <C>phone numbers</C> đều dùng được, <C>zip code</C> cho ra mẫu ZIP và{" "}
          <C>ip address</C> cho ra IPv4. Một mô tả không có từ khóa nào đã biết, như{" "}
          <C>birthday</C> hoặc <C>tooltip text</C>, sẽ hiển thị{" "}
          <strong>Không thể tạo mẫu từ mô tả. Thử chọn một mẫu phổ biến bên dưới.</strong>
        </P>
        <Table
          caption="Từ khóa mô tả, được kiểm tra theo thứ tự này"
          head={["Từ khóa", "Mẫu"]}
          rows={[
            ["email, e-mail", "Email"],
            ["phone, telephone", "Điện thoại (US)"],
            ["url, link, website", "URL"],
            ["ipv6, hoặc ip đi cùng v6", "Địa chỉ IPv6"],
            ["ipv4, ip", "Địa chỉ IPv4"],
            ["date đi cùng iso hoặc yyyy", "Ngày (YYYY-MM-DD)"],
            ["date", "Ngày (MM/DD/YYYY)"],
            ["time", "Thời gian (24h)"],
            ["hex, color", "Màu Hex"],
            ["credit, card", "Thẻ tín dụng"],
            ["zip, zipcode, postal", "Mã ZIP (US)"],
            ["username, user name", "Tên người dùng"],
            ["password", "Mật khẩu (Mạnh)"],
            ["number, digit", <C key="p">{String.raw`^\d+$`}</C>],
            ["word", <C key="p">{String.raw`^\w+$`}</C>],
            ["slug", "Slug"],
            ["html, tag", "Thẻ HTML"],
          ]}
        />
      </Section>

      <Section title="Các mẫu khớp với những gì">
        <P>
          Các mẫu dùng cú pháp biểu thức chính quy của JavaScript, được định nghĩa trong{" "}
          <Ext href="https://tc39.es/ecma262/#sec-regexp-regular-expression-objects">
            đặc tả ECMAScript
          </Ext>{" "}
          và được giải thích trong{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions">
            hướng dẫn của MDN
          </Ext>
          . Chúng kiểm tra hình dạng của một giá trị, không kiểm tra giá trị đó có tồn tại hay
          không. Các kết quả dưới đây lấy từ trình kiểm tra, mỗi dòng một giá trị:
        </P>
        <Table
          caption="Các mẫu thông dụng, dòng thử và những dòng khớp"
          head={["Mẫu", "Dòng thử", "Kết quả khớp", "Ghi chú"]}
          rows={[
            ["Điện thoại (US)", <C key="t">(555) 123-4567 / 555-123-4567 / 555.123.4567 / 12345678901</C>, <C key="m">(555) 123-4567, 555-123-4567</C>, "Khoảng trắng hoặc dấu gạch nối giữa các nhóm; không chấp nhận dấu chấm và số 1 ở đầu"],
            ["Địa chỉ IPv4", <C key="t">192.168.1.10 / 10.0.0.256 / 255.255.255.255</C>, <C key="m">192.168.1.10, 255.255.255.255</C>, "Mỗi octet giới hạn trong 0-255"],
            ["Địa chỉ IPv6", <C key="t">2001:0db8:85a3:0000:0000:8a2e:0370:7334 / 2001:db8::1</C>, "Chỉ dòng đầu tiên", "Chỉ dạng đầy đủ 8 nhóm; dạng rút gọn :: không được khớp"],
            ["Ngày (YYYY-MM-DD)", <C key="t">2024-02-31 / 2024-13-01 / 2024-12-25</C>, <C key="m">2024-02-31, 2024-12-25</C>, "Kiểm tra phạm vi tháng và ngày, không kiểm tra theo lịch"],
            ["Màu Hex", <C key="t">#fff / #ff8800 / #abcd / #12</C>, <C key="m">#fff, #ff8800</C>, "3 hoặc 6 chữ số; không có dạng alpha 4 hoặc 8 chữ số"],
            ["Tên người dùng", <C key="t">ab / alice_99 / a_very_long_username_here</C>, <C key="m">alice_99</C>, "3 đến 16 ký tự, bắt đầu bằng một chữ cái"],
            ["Mật khẩu (Mạnh)", <C key="t">password / Passw0rd!</C>, <C key="m">Passw0rd!</C>, "Cần một chữ thường, một chữ hoa, một chữ số và một trong các ký tự @$!%*?&"],
            ["URL", <C key="t">https://example.com/docs?q=1#top / https://api.example.com:8443/v1 / http://localhost:3000</C>, <C key="m">https://example.com/docs?q=1#top, https://api.example.com:8443/v1</C>, "Cần một dấu chấm trong host; cho phép port, path, query và fragment"],
            ["Mã ZIP (US)", <C key="t">12345 / 12345-6789 / 1234 / 123456</C>, <C key="m">12345, 12345-6789</C>, "5 chữ số với hậu tố -1234 tùy chọn"],
          ]}
        />
        <P>
          Trong bảng, <C>/</C> phân tách các dòng của văn bản thử. Mẫu Thẻ tín dụng chấp nhận bất
          kỳ 16 chữ số nào theo nhóm bốn, với khoảng trắng hoặc dấu gạch nối, và không chạy
          checksum Luhn. Thời gian (24h) nhận <C>HH:MM</C> với giây tùy chọn, còn Slug nhận chữ
          thường và chữ số nối với nhau bằng một dấu gạch nối đơn.
        </P>
      </Section>

      <Section title="Được neo để kiểm tra hợp lệ">
        <P>
          Mọi mẫu đều bắt đầu bằng <C>^</C> và kết thúc bằng <C>$</C>, nên nó chỉ chấp nhận một giá
          trị khi toàn bộ giá trị đó khớp. Đó chính là điều mà việc kiểm tra biểu mẫu cần: mẫu IPv4
          chấp nhận <C>10.0.0.1</C> nhưng không chấp nhận <C>host 10.0.0.1 is up</C>, trường hợp
          này cho ra <strong>Không tìm thấy kết quả khớp</strong>. Các mỏ neo cũng khiến các
          lookahead trong Mật khẩu (Mạnh) chỉ kiểm tra đúng giá trị đang được thử, nên{" "}
          <C>password</C> bị từ chối ngay cả khi một mật khẩu mạnh hơn nằm ở dòng tiếp theo.
        </P>
        <P>
          Để tìm giá trị bên trong văn bản dài hơn, chẳng hạn một file log, hãy bỏ <C>^</C> ở đầu
          và <C>$</C> ở cuối rồi chạy kết quả trong{" "}
          <ToolLink id="regex-tester" locale="vi">
            trình kiểm tra regex
          </ToolLink>{" "}
          với cờ global.
        </P>
      </Section>

      <Section title="Đọc phần giải thích">
        <P>
          Phần giải thích đi qua mẫu từ trái sang phải và cho mỗi cấu trúc một dòng. Ký tự nguyên
          văn, kể cả ký tự được thoát như <C>\.</C>, được hiển thị cùng văn bản mà chúng khớp, và
          các dòng bên trong một nhóm được thụt lề bên dưới nhóm đó. Với mẫu email, nó hiển thị:
        </P>
        <Pre label="Giải thích mẫu">{`
^ - Start of string/line
[...] - Character class: matches any of a-zA-Z0-9._%+-
+ - One or more of the preceding
@ - Matches "@" literally
[...] - Character class: matches any of a-zA-Z0-9.-
+ - One or more of the preceding
\\. - Matches "." literally
[...] - Character class: matches any of a-zA-Z
{n,} - 2 or more occurrences
$ - End of string/line
`}</Pre>
        <P>
          Một lượng từ như <C>+</C> hoặc <C>{"{n}"}</C> áp dụng cho dòng ngay phía trên nó. Một
          nhóm không bắt <C>(?:...)</C> được gọi đúng tên như vậy, như trong mẫu ZIP, nơi{" "}
          <C>(?:-\d{"{4}"})?</C> được liệt kê là một nhóm không bắt chứa một dấu gạch nối nguyên
          văn và đúng 4 chữ số, theo sau là “? - Không hoặc một phần tử liền trước (tùy chọn)”.
        </P>
      </Section>

      <Section title="Riêng tư theo mặc định">
        <P>
          Việc tra cứu mẫu và kiểm tra chạy trong trình duyệt của bạn bằng engine <C>RegExp</C>{" "}
          tích hợp sẵn. Chuỗi kiểm tra không được gửi đi đâu và không được lưu trữ, nên bạn có thể
          thử với các dòng log hoặc địa chỉ thật ngay trên thiết bị của mình.
        </P>
      </Section>

      <Section title="Công cụ liên quan">
        <P>
          Thử bất kỳ mẫu nào với cờ và nhóm bắt trong{" "}
          <ToolLink id="regex-tester" locale="vi">
            trình kiểm tra regex
          </ToolLink>
          . Tạo slug cho URL bằng{" "}
          <ToolLink id="slug-generator" locale="vi">
            trình tạo slug
          </ToolLink>
          , tạo mật khẩu mạnh bằng{" "}
          <ToolLink id="password-generator" locale="vi">
            trình tạo mật khẩu
          </ToolLink>
          , và làm việc với các địa chỉ mà mẫu IPv4 tìm được trong{" "}
          <ToolLink id="ip-calculator" locale="vi">
            máy tính IP
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm thế nào để tạo regex cho một địa chỉ email?",
      answer:
        "Nhấp vào nút Email, hoặc gõ email address rồi nhấn Tạo regex. Công cụ hiển thị mẫu, phần giải thích và một trình kiểm tra để bạn thử với văn bản của chính mình trước khi sao chép.",
    },
    {
      question: "Tại sao trình kiểm tra không tìm thấy gì trong một câu?",
      answer:
        "Các mẫu được neo bằng ^ và $, nên mỗi dòng của văn bản thử phải đúng là một giá trị, chẳng hạn một trường biểu mẫu. Để tìm giá trị bên trong văn bản dài hơn, hãy bỏ ^ và $ rồi dùng trình kiểm tra regex với cờ global.",
    },
    {
      question: "Tôi có thể mô tả bất kỳ mẫu nào bằng tiếng Anh thông thường không?",
      answer:
        "Không. Mô tả được so khớp với một danh sách từ khóa cố định như email, phone, url, date, time, hex, zip và slug. Mỗi từ khóa phải xuất hiện như một từ trọn vẹn, nên zip code tìm ra mẫu ZIP chứ không phải IPv4. Mô tả không có từ khóa nào đã biết sẽ hiển thị lỗi và bạn có thể chọn một mẫu phổ biến thay thế.",
    },
    {
      question: "Các mẫu được tạo có phải là trình kiểm tra hợp lệ đầy đủ không?",
      answer:
        "Không. Chúng kiểm tra hình dạng của một giá trị. Mẫu ngày chấp nhận 2024-02-31, mẫu thẻ tín dụng không chạy kiểm tra Luhn, và mẫu IPv6 chỉ khớp dạng đầy đủ 8 nhóm.",
    },
    {
      question: "Văn bản thử của tôi có được gửi lên máy chủ không?",
      answer: "Không. Việc so khớp chạy trong trình duyệt của bạn và văn bản không được tải lên hay lưu trữ.",
    },
  ],
};
