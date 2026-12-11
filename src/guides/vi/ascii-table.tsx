import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Rows, counts and search results below are asserted against the tool in
// src/tools/__tests__/ascii-table-guide.test.tsx.

const controlRows = [
  ["0", "0x00", "NUL", <C key="e">\0</C>, "Ký tự kết thúc chuỗi trong C"],
  ["9", "0x09", "HT", <C key="e">\t</C>, "Tab"],
  ["10", "0x0A", "LF", <C key="e">\n</C>, "Ký tự xuống dòng trên Linux và macOS"],
  ["13", "0x0D", "CR", <C key="e">\r</C>, "Đi cùng LF (CR LF) trên Windows và trong header HTTP"],
  ["27", "0x1B", "ESC", <C key="e">\x1b</C>, "Mở đầu các chuỗi điều khiển màu và con trỏ của terminal"],
  ["127", "0x7F", "DEL", "", "Xóa"],
];

export const guide: ToolGuide = {
  heading: "Bảng ASCII: mã thập phân, hex, bát phân và nhị phân",
  features: [
    "Toàn bộ 128 ký tự ASCII với giá trị thập phân, hex, bát phân và nhị phân 8 bit",
    "Tên và chữ viết tắt của 33 ký tự điều khiển",
    "Tìm theo giá trị thập phân, hex, ký tự hoặc mô tả",
    "Lọc theo khoảng giá trị thập phân",
    "Chỉ hiển thị ký tự in được hoặc chỉ ký tự điều khiển",
  ],
  body: (
    <>
      <Section title="Tìm mã của một ký tự">
        <P>
          Bảng liệt kê toàn bộ 128 ký tự ASCII, mỗi dòng một ký tự, với các cột{" "}
          <strong>Thập phân</strong>, <strong>Hex</strong>, <strong>Bát phân</strong>, <strong>Nhị phân</strong>,{" "}
          <strong>Ký tự</strong> và <strong>Mô tả</strong>. Bạn có thể thu hẹp bảng theo ba cách và
          kết hợp chúng với nhau:
        </P>
        <List>
          <Item>
            <strong>Tìm kiếm</strong> khớp với giá trị thập phân, giá trị hex, ký tự và tên của
            ký tự điều khiển, không phân biệt chữ hoa chữ thường. Các giá trị hex, bát phân và nhị
            phân có tiền tố như <C>0x41</C> được tra cứu chính xác.
          </Item>
          <Item>
            <strong>Lọc theo khoảng (thập phân)</strong> giữ lại các dòng từ Bắt đầu đến Kết thúc,
            bao gồm cả hai đầu. 48 đến 57 cho ra mười chữ số.
          </Item>
          <Item>
            <strong>Tất cả (128)</strong>, <strong>In được (95)</strong> và{" "}
            <strong>Điều khiển (33)</strong> chuyển đổi giữa các nhóm ký tự.{" "}
            <strong>Đặt lại</strong> xóa mọi bộ lọc.
          </Item>
        </List>
        <P>
          Tìm <C>65</C> trả về hai dòng, vì 65 vừa là một giá trị thập phân vừa là một giá trị hex:
        </P>
        <Table
          caption="Kết quả tìm kiếm cho 65"
          head={["Thập phân", "Hex", "Bát phân", "Nhị phân", "Ký tự", "Mô tả"]}
          rows={[
            ["65", "0x41", "101", "01000001", "A", "Ký tự 'A'"],
            ["101", "0x65", "145", "01100101", "e", "Ký tự 'e'"],
          ]}
        />
      </Section>

      <Section title="Mẹo tìm kiếm">
        <List>
          <Item>
            <strong>Số có tiền tố được khớp chính xác.</strong> <C>0x41</C> hoặc <C>\x41</C>{" "}
            (hex), <C>0o101</C> (bát phân) và <C>0b1000001</C> (nhị phân) đều chỉ trả về dòng
            của 65, <C>A</C>.
          </Item>
          <Item>
            <strong>Số không có tiền tố khớp ở bất kỳ đâu trong Dec hoặc Hex.</strong> <C>41</C>{" "}
            tìm thấy cả 41 (<C>)</C>) lẫn 0x41 (<C>A</C>).
          </Item>
          <Item>
            <strong>Một ký tự đơn tìm thấy chính ký tự đó.</strong> <C>a</C> (hoặc{" "}
            <C>&apos;a&apos;</C> có dấu nháy) trả về <C>A</C> và <C>a</C>, vì phép tìm kiếm không
            phân biệt chữ hoa chữ thường. Một chữ số đơn cũng khớp với mã có giá trị thập phân đó:{" "}
            <C>5</C> trả về ENQ (5) và chữ số <C>5</C> (53).
          </Item>
          <Item>
            <strong>Tìm ký tự điều khiển theo tên.</strong> <C>LF</C> tìm thấy line feed (10),{" "}
            <C>del</C> tìm thấy 127, còn <C>esc</C> tìm thấy cả ESC (27) lẫn DLE (16), vốn có tên
            là Data Link Escape. Nhãn “Ký tự &apos;X&apos;” của các dòng in được không được tìm
            kiếm, nên một từ như <C>character</C> không tìm thấy gì.
          </Item>
          <Item>
            <strong>Khoảng trắng quanh truy vấn được bỏ qua.</strong> Dán <C> 65 </C> cũng hoạt
            động giống như <C>65</C>.
          </Item>
          <Item>
            <strong>Bắt đầu phải nhỏ hơn Kết thúc.</strong> Một khoảng như 90 đến 65 không hiển
            thị dòng nào.
          </Item>
        </List>
      </Section>

      <Section title="ASCII được sắp xếp như thế nào">
        <P>
          ASCII là bảng mã 7 bit: 128 giá trị, từ 0 đến 127, được chuẩn hóa thành ANSI X3.4 và
          được mô tả cho mục đích dùng trên mạng trong{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc20">RFC 20</Ext>. Công cụ hiển thị cột nhị
          phân với 8 chữ số, vì giá trị nằm trong một byte với bit cao nhất bằng 0.
        </P>
        <Table
          caption="Các khoảng ASCII"
          head={["Khoảng (thập phân)", "Hex", "Nội dung"]}
          rows={[
            ["0-31 và 127", "0x00-0x1F, 0x7F", "Ký tự điều khiển (33)"],
            ["32", "0x20", "Dấu cách, hiển thị là ␣ trong cột Ký tự"],
            ["48-57", "0x30-0x39", "Chữ số 0-9"],
            ["65-90", "0x41-0x5A", "Chữ hoa A-Z"],
            ["97-122", "0x61-0x7A", "Chữ thường a-z"],
            ["Phần còn lại của 33-126", "", "Dấu câu và ký hiệu"],
          ]}
        />
        <P>Cách sắp xếp này có vài đặc tính hữu ích:</P>
        <List>
          <Item>
            Một chữ hoa và dạng chữ thường của nó chênh nhau 32 (<C>0x20</C>, chỉ một bit):{" "}
            <C>A</C> là 65 và <C>a</C> là 97, nên đảo bit đó sẽ đổi kiểu chữ.
          </Item>
          <Item>
            Giá trị của một chữ số bằng mã của nó trừ 48: <C>7</C> là 55.
          </Item>
          <Item>
            Nhóm In được (32 đến 126) bao gồm cả dấu cách. Nhóm Điều khiển là 0 đến 31 cộng thêm
            127 (DEL), đó là lý do nó có 33 mục.
          </Item>
        </List>
      </Section>

      <Section title="Những ký tự điều khiển bạn sẽ gặp">
        <Table
          caption="Các ký tự điều khiển thường gặp"
          head={["Dec", "Hex", "Tên", "Escape", "Nơi bạn gặp nó"]}
          rows={controlRows}
        />
        <P>
          Ký tự xuống dòng là nguồn rắc rối thường gặp: một tệp được viết trên Windows kết thúc mỗi
          dòng bằng CR LF (13 10), trong khi các công cụ Unix chỉ chờ LF. Một <C>\r</C> thừa ở cuối
          dòng sẽ làm hỏng shell script và các phép so sánh chuỗi.{" "}
          <ToolLink id="hex-text" locale="vi">
            Bộ mã hóa/giải mã Hex
          </ToolLink>{" "}
          hiển thị các byte thô của một đoạn văn bản, để bạn phát hiện các cặp <C>0d 0a</C>.
        </P>
      </Section>

      <Section title="ASCII trong mã">
        <Pre label="JavaScript">{`
"A".charCodeAt(0);                       // 65
String.fromCharCode(0x41);               // "A"
(65).toString(16);                       // "41"
(65).toString(2).padStart(8, "0");       // "01000001"
String.fromCharCode("g".charCodeAt(0) ^ 0x20); // "G"
`}</Pre>
        <Pre label="Shell">{`
printf '%d\\n' "'A"    # 65
printf '\\x41\\n'      # A
printf 'A' | xxd      # hex dump shows the byte 41
`}</Pre>
      </Section>

      <Section title="Vượt quá 127">
        <P>
          Bảng dừng ở 127 vì ASCII dừng ở đó. Các giá trị từ 128 đến 255 không phải ASCII: những
          bảng được gọi là ASCII mở rộng thực chất là các code page riêng biệt, như ISO-8859-1 hay
          Windows 1252, và chúng không thống nhất với nhau. Ngày nay văn bản gần như luôn là{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3629">UTF-8</Ext>, bảng mã giữ nguyên 0 đến
          127 y như ASCII và mã hóa mọi ký tự khác thành hai đến bốn byte, mỗi byte từ 128 trở lên.
          Vì vậy mọi tệp ASCII cũng đều là UTF-8 hợp lệ.
        </P>
        <P>
          Với các ký tự không thuộc ASCII, hãy dùng{" "}
          <ToolLink id="unicode-escape" locale="vi">
            Bộ mã hóa Unicode Escape
          </ToolLink>
          ; để chuyển đổi cả chuỗi, dùng{" "}
          <ToolLink id="binary-text" locale="vi">
            Bộ mã hóa/giải mã nhị phân
          </ToolLink>
          ; còn với từng giá trị đơn lẻ ở bất kỳ hệ cơ số nào, dùng{" "}
          <ToolLink id="number-base" locale="vi">
            Trình chuyển đổi hệ cơ số
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Quyền riêng tư">
        <P>
          Bảng được tạo trong trình duyệt của bạn và việc tìm kiếm không bao giờ rời khỏi trang.
          Không có gì bạn gõ được gửi tới máy chủ.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Mã ASCII của A là gì?",
      answer:
        "Chữ A hoa là 65 ở hệ thập phân, 0x41 ở hệ hex, 101 ở hệ bát phân và 01000001 ở hệ nhị phân. Chữ a thường là 97 (0x61), cao hơn đúng 32, và điều này đúng với mọi chữ cái.",
    },
    {
      question: "Có bao nhiêu ký tự ASCII?",
      answer:
        "128, được đánh số từ 0 đến 127. 95 ký tự trong số đó in được (32 đến 126, kể cả dấu cách) và 33 là ký tự điều khiển (0 đến 31, cộng thêm 127 cho DEL).",
    },
    {
      question: "LF và CR khác nhau thế nào?",
      answer:
        "LF (line feed, 10, \\n) kết thúc một dòng trên Linux và macOS. CR (carriage return, 13, \\r) được dùng cùng với LF thành CR LF trên Windows và trong các giao thức như HTTP. Trộn lẫn chúng là nguyên nhân phổ biến khiến script bị hỏng và phép so sánh văn bản thất bại.",
    },
    {
      question: "Làm sao tra một ký tự theo mã hex của nó?",
      answer:
        "Gõ mã kèm tiền tố, như 0x41 hoặc \\x41, và bảng sẽ hiển thị đúng dòng đó (65, A). Không có tiền tố, 41 được khớp ở bất kỳ đâu trong cột thập phân và hex, nên nó trả về cả 41 lẫn 0x41. Tiền tố bát phân (0o101) và nhị phân (0b1000001) hoạt động theo cùng cách.",
    },
    {
      question: "ASCII mở rộng (128 đến 255) có được đưa vào không?",
      answer:
        "Không. ASCII chỉ định nghĩa từ 0 đến 127. Các giá trị lớn hơn thuộc về những bảng mã khác như ISO-8859-1, Windows 1252 hay UTF-8, và mang nghĩa ký tự khác nhau trong mỗi bảng mã, nên bảng không liệt kê chúng.",
    },
  ],
};
