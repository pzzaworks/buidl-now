import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The limits, messages, alphabet and collision figures below are asserted in
// src/tools/__tests__/nanoid-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Trình tạo Nano ID: ID duy nhất ngắn gọn, an toàn cho URL",
  features: [
    "Nano ID từ bảng chữ cái 64 ký tự an toàn cho URL",
    "Độ dài từ 1 đến 128 ký tự, mặc định là 21",
    "Tạo hàng loạt, từ 1 đến 100 ID mỗi lần",
    "Ước tính khả năng trùng lặp trực tiếp cho độ dài đã chọn",
    "Tính ngẫu nhiên an toàn về mật mã qua crypto.getRandomValues",
    "Mỗi dòng một ID, sao chép tất cả chỉ với một cú nhấp",
  ],
  body: (
    <>
      <Section title="Tạo Nano ID">
        <P>
          Đặt <strong>Độ dài (1-128)</strong>, đặt <strong>Số lượng ID (1-100)</strong> và nhấn{" "}
          <strong>Tạo Nanoid</strong> (nút vẫn ghi <strong>Tạo Nanoid</strong> khi bạn yêu cầu
          nhiều hơn một ID). Một ID duy nhất xuất hiện trong một trường; nhiều ID xuất hiện mỗi dòng
          một cái, và nút sao chép sẽ sao chép toàn bộ danh sách.
        </P>
        <P>
          Cả hai trường chỉ nhận số nguyên. Độ dài bằng 0, trường trống, số thập phân hoặc giá trị
          lớn hơn 128 sẽ hiển thị{" "}
          <strong>Độ dài phải là số nguyên từ 1 đến 128.</strong> bên dưới trường, và trường số
          lượng hiển thị <strong>Số lượng ID phải là số nguyên từ 1 đến 100.</strong> theo cùng cách.
          Khi một trường không hợp lệ, nhấn nút sẽ không tạo gì cả và xóa mọi kết quả trước đó.
        </P>
      </Section>

      <Section title="Bảng chữ cái và tính ngẫu nhiên">
        <P>
          Mọi ký tự đều lấy từ cùng bảng chữ cái 64 ký hiệu mà thư viện{" "}
          <Ext href="https://github.com/ai/nanoid">nanoid</Ext> dùng theo mặc định: <C>A-Z</C>,{" "}
          <C>a-z</C>, <C>0-9</C>, <C>_</C> và <C>-</C>. Đó là bộ ký tự base64url trong{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4648#section-5">RFC 4648</Ext>, và tất cả
          đều thuộc tập ký tự không dành riêng (unreserved) của{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3986#section-2.3">RFC 3986</Ext>, nên một ID
          có thể nằm trong đường dẫn URL hoặc query string mà không cần percent-encoding.
        </P>
        <P>
          Công cụ có một bản cài đặt nhỏ của riêng nó thay vì tải gói thư viện. Nó điền một mảng
          byte từ{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues">
            crypto.getRandomValues
          </Ext>{" "}
          và giữ 6 bit thấp của mỗi byte. Vì 256 là bội số chính xác của 64, mọi ký tự đều có khả
          năng xuất hiện như nhau và không có sai lệch do phép modulo. Mỗi ký tự mang đúng 6 bit,
          nên một ID 21 ký tự có 126 bit ngẫu nhiên.
        </P>
      </Section>

      <Section title="ID nên dài bao nhiêu?">
        <P>
          Câu hỏi là bạn sẽ tạo bao nhiêu ID trước khi hai ID trùng nhau. Bên dưới trường{" "}
          <strong>Độ dài</strong>, công cụ hiển thị câu trả lời cho độ dài bạn đã nhập, được tính từ
          kích thước bảng chữ cái và độ dài. Với 21 ký tự mặc định, nó ghi:
        </P>
        <Pre label="Ước tính trùng lặp ở độ dài 21">{`
About 1.3 × 10¹⁸ IDs give a 1% chance of a collision. At 1 million IDs per second, that takes 41.4 thousand years.
`}</Pre>
        <P>
          Nó dùng cùng công thức giới hạn ngày sinh (birthday bound) như{" "}
          <Ext href="https://zelark.github.io/nano-id-cc/">trình tính xác suất trùng lặp Nano ID</Ext>: số ID
          để có 1% khả năng xảy ra ít nhất một lần trùng lặp là căn bậc hai của 2 ×
          2<sup>bits</sup> × ln(1 / 0,99). Ước tính cập nhật khi bạn thay đổi độ dài:
        </P>
        <Table
          caption="Độ dài Nano ID, số bit ngẫu nhiên và ước tính trùng lặp của công cụ"
          head={["Độ dài", "Bit ngẫu nhiên", "Số ID cho 1% khả năng trùng lặp một lần", "Thời gian ở tốc độ 1 triệu ID mỗi giây"]}
          rows={[
            ["8", "48", "2,38 triệu", "2 giây"],
            ["10", "60", "152 triệu", "3 phút"],
            ["12", "72", "9,74 tỷ", "3 giờ"],
            ["16", "96", "39,9 nghìn tỷ", "1,26 năm"],
            ["21 (mặc định)", "126", "1,3 × 10¹⁸", "41,4 nghìn năm"],
            ["32", "192", "1,1 × 10²⁸", "356 nghìn tỷ năm"],
          ]}
        />
        <P>
          ID ngắn trùng nhau rất nhanh: 8 ký tự trông có vẻ ngẫu nhiên nhưng đạt 1% khả năng trùng
          lặp chỉ sau vài triệu ID, nên một ID ngắn dùng làm khóa cơ sở dữ liệu cần ràng buộc unique
          và cơ chế thử lại khi xung đột. Công cụ tính được liên kết ở trên cũng nhận các bảng chữ
          cái và tốc độ tạo khác.
        </P>
      </Section>

      <Section title="Những điều cần lưu ý">
        <List>
          <Item>
            <strong>
              ID có thể bắt đầu bằng <C>-</C> hoặc <C>_</C>.
            </strong>{" "}
            Một ID như <C>-abc…</C> truyền cho công cụ dòng lệnh có thể bị đọc thành một tùy chọn,
            nên hãy đặt nó trong dấu nháy hoặc đặt nó sau <C>--</C>.
          </Item>
          <Item>
            <strong>Phân biệt chữ hoa chữ thường.</strong> <C>aBc</C> và <C>abc</C> là hai ID khác
            nhau. Một collation cột hoặc hệ thống tệp không phân biệt chữ hoa chữ thường sẽ gộp
            chúng lại và âm thầm cắt giảm số giá trị khả dĩ.
          </Item>
          <Item>
            <strong>Chọn từ.</strong> Nhiều trình soạn thảo và terminal dừng vùng chọn khi nhấp đúp
            tại <C>-</C>, nên bạn có thể chỉ sao chép được nửa ID. Hãy dùng nút sao chép.
          </Item>
          <Item>
            <strong>Không sắp xếp được.</strong> Nano ID là ngẫu nhiên, nên chúng không cho biết gì
            về thứ tự tạo và làm các lần chèn rải rác khắp chỉ mục B-tree, giống như UUID v4.
          </Item>
        </List>
      </Section>

      <Section title="Nano ID và UUID">
        <P>
          Một UUID v4 dài 36 ký tự có dấu gạch nối và mang 122 bit ngẫu nhiên. Một Nano ID mặc định
          dài 21 ký tự và mang 126 bit, vì mỗi ký tự chứa 6 bit thay vì 4 bit như một chữ số hex.
          Hãy chọn UUID khi cột cơ sở dữ liệu, API hoặc thư viện yêu cầu định dạng đó, và chọn Nano
          ID khi giá trị xuất hiện trong URL, tên tệp hoặc bất cứ thứ gì con người đọc.{" "}
          <ToolLink id="uuid-generator" locale="vi">
            Trình tạo UUID
          </ToolLink>{" "}
          tạo UUID v4, còn{" "}
          <ToolLink id="random-string-generator" locale="vi">
            trình tạo chuỗi ngẫu nhiên
          </ToolLink>{" "}
          hỗ trợ các bảng chữ cái khác như chỉ hex hoặc chỉ chữ số.
        </P>
        <Pre label="JavaScript (gói nanoid)">{`
import { nanoid, customAlphabet } from "nanoid";

nanoid();     // 21 characters, URL-safe alphabet
nanoid(10);   // 10 characters

const hexId = customAlphabet("0123456789abcdef", 16);
hexId();      // 16 hex characters
`}</Pre>
      </Section>

      <Section title="Riêng tư theo mặc định">
        <P>
          ID được tạo trong trình duyệt của bạn. Công cụ không gửi chúng đi đâu hay lưu trữ chúng,
          và chúng sẽ mất khi bạn tải lại trang, nên hãy sao chép những gì bạn cần trước.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Nano ID là gì?",
      answer:
        "Một ID ngẫu nhiên ngắn gồm các ký tự an toàn cho URL: A-Z, a-z, 0-9, dấu gạch dưới và dấu gạch nối. Độ dài mặc định là 21 ký tự, chứa 126 bit ngẫu nhiên.",
    },
    {
      question: "Nano ID có ngắn hơn UUID không?",
      answer:
        "Có. Một Nano ID mặc định dài 21 ký tự so với 36 của một UUID có dấu gạch nối, và nó ngẫu nhiên hơn một chút: 126 bit so với 122 của UUID v4.",
    },
    {
      question: "Khả năng trùng lặp Nano ID là bao nhiêu?",
      answer:
        "Ở 21 ký tự mặc định, bạn cần khoảng 1,3 × 10¹⁸ ID để có 1% khả năng xảy ra một lần trùng lặp, tức mất 41,4 nghìn năm ở tốc độ 1 triệu ID mỗi giây. ID ngắn hơn trùng lặp sớm hơn nhiều: ở 8 ký tự, cùng mức 1% đó đến sau khoảng 2,38 triệu ID. Công cụ hiển thị ước tính này bên dưới trường Độ dài cho bất kỳ độ dài nào bạn nhập.",
    },
    {
      question: "Tôi có thể dùng Nano ID trong URL không?",
      answer:
        "Có. Mọi ký tự đều thuộc tập ký tự không dành riêng của RFC 3986, nên ID không cần percent-encoding trong đường dẫn hay query string.",
    },
    {
      question: "Tôi có thể tạo nhiều Nano ID cùng lúc không?",
      answer:
        "Có. Đặt Số lượng ID thành bất kỳ giá trị nào từ 1 đến 100 và nhấn Tạo Nanoid. Các ID xuất hiện mỗi dòng một cái và một nút sao chép sẽ sao chép tất cả.",
    },
  ],
};
