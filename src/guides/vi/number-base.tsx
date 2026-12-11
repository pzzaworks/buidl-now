import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/number-base-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Trình chuyển đổi hệ cơ số: thập phân, nhị phân, bát phân và thập lục phân",
  features: [
    "Chuyển đổi giữa thập phân, nhị phân, bát phân và thập lục phân",
    "Chuyển đổi trực tiếp: sửa bất kỳ ô nào trong bốn ô",
    "Kết quả chính xác cho số nguyên ở mọi kích thước",
    "Số âm ở mọi hệ cơ số",
    "Báo chữ số không hợp lệ thay vì đoán",
    "Kết quả thập lục phân viết hoa",
    "Sao chép từng giá trị chỉ với một cú nhấp",
    "Chạy ngay trong trình duyệt",
  ],
  body: (
    <>
      <Section title="Chuyển một số giữa các hệ cơ số">
        <P>
          Công cụ có bốn ô liên kết với nhau: <strong>Thập phân (Cơ số 10)</strong>,{" "}
          <strong>Nhị phân (Cơ số 2)</strong>, <strong>Bát phân (Cơ số 8)</strong> và{" "}
          <strong>Thập lục phân (Cơ số 16)</strong>. Nhập vào ô bất kỳ và ba ô còn lại cập nhật
          ngay khi bạn gõ; không có nút chuyển đổi. Mỗi ô có nút sao chép riêng, và{" "}
          <strong>Đặt lại</strong> đưa cả bốn ô về <C>0</C>. Xóa trống một ô cũng có tác dụng
          tương tự.
        </P>
        <Table
          caption="Ví dụ chuyển đổi"
          head={["Thập phân", "Nhị phân", "Bát phân", "Thập lục phân"]}
          rows={[
            [<C key="d">42</C>, <C key="b">101010</C>, <C key="o">52</C>, <C key="h">2A</C>],
            [<C key="d">255</C>, <C key="b">11111111</C>, <C key="o">377</C>, <C key="h">FF</C>],
            [<C key="d">493</C>, <C key="b">111101101</C>, <C key="o">755</C>, <C key="h">1ED</C>],
            [<C key="d">1000</C>, <C key="b">1111101000</C>, <C key="o">1750</C>, <C key="h">3E8</C>],
            [<C key="d">3735928559</C>, <C key="b">11011110101011011011111011101111</C>, <C key="o">33653337357</C>, <C key="h">DEADBEEF</C>],
          ]}
        />
        <P>
          Kết quả thập lục phân được viết hoa. Ô bạn đang gõ giữ nguyên văn bản như bạn nhập, nên{" "}
          <C>ff</C> vẫn là chữ thường trong khi ô thập phân hiển thị <C>255</C>. Mỗi ô cũng chấp
          nhận tiền tố quen thuộc của nó, viết hoa hay thường đều được: <C>0b</C> cho nhị phân,{" "}
          <C>0o</C> cho bát phân và <C>0x</C> cho thập lục phân. Nhị phân <C>0b1010</C> cho ra{" "}
          <C>10</C>, bát phân <C>0o755</C> cho ra <C>493</C> và thập lục phân <C>0x1F</C> cho ra{" "}
          <C>31</C>.
        </P>
      </Section>

      <Section title="Hệ cơ số theo vị trí hoạt động như thế nào">
        <P>
          Trong hệ đếm theo vị trí, mỗi chữ số được nhân với cơ số lũy thừa theo vị trí của nó,
          đếm từ 0 ở bên phải. Cùng một giá trị được viết khác nhau ở mỗi hệ cơ số:
        </P>
        <Pre label="1000 ở từng hệ cơ số">{`
decimal  1000        = 1×10^3
binary   1111101000  = 2^9 + 2^8 + 2^7 + 2^6 + 2^5 + 2^3
octal    1750        = 1×8^3 + 7×8^2 + 5×8^1 + 0×8^0
hex      3E8         = 3×16^2 + 14×16^1 + 8×16^0
`}</Pre>
        <P>
          Một chữ số hex đúng bằng bốn bit và một chữ số bát phân bằng ba bit, đó là lý do hex là
          cách thông dụng để viết byte, địa chỉ và màu sắc, còn bát phân vẫn tồn tại trong quyền
          tệp Unix như <C>755</C>. Công cụ đọc từng chữ số vào một{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt">
            BigInt
          </Ext>{" "}
          của JavaScript và ghi kết quả bằng <C>BigInt.prototype.toString(radix)</C>.
        </P>
      </Section>

      <Section title="Số lớn vẫn giữ chính xác">
        <P>
          Vì các giá trị là số nguyên lớn chứ không phải số dấu phẩy động, không có giới hạn trên
          và không bị làm tròn, kể cả khi vượt quá{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MAX_SAFE_INTEGER">
            Number.MAX_SAFE_INTEGER
          </Ext>{" "}
          (2<sup>53</sup> - 1):
        </P>
        <List>
          <Item>
            Thập phân <C>9007199254740993</C> chuyển thành hex <C>20000000000001</C>.
          </Item>
          <Item>
            Hex <C>ffffffffffffffff</C>, giá trị không dấu 64 bit lớn nhất, cho ra thập phân{" "}
            <C>18446744073709551615</C>.
          </Item>
          <Item>
            Sáu mươi tư chữ số <C>F</C>, giá trị <C>uint256</C> lớn nhất, cho ra thập phân{" "}
            <C>115792089237316195423570985008687907853269984665640564039457584007913129639935</C>.
          </Item>
        </List>
        <P>
          Nhờ vậy công cụ dùng an toàn cho ID 64 bit, giá trị <C>uint256</C>, hash và private key
          được viết dưới dạng số. Với số lượng token có phần thập phân,{" "}
          <ToolLink id="eth-unit-converter" locale="vi">trình chuyển đổi đơn vị ETH</ToolLink> xử
          lý việc quy đổi đơn vị.
        </P>
      </Section>

      <Section title="Số âm">
        <P>
          Mọi ô đều chấp nhận một dấu trừ ở đầu, và kết quả giữ dấu ở cả bốn hệ cơ số. Thập phân{" "}
          <C>-255</C> hiển thị nhị phân <C>-11111111</C>, bát phân <C>-377</C> và hex{" "}
          <C>-FF</C>; nhị phân <C>-101</C> hiển thị <C>-5</C>. Dấu trừ đứng trước tiền tố, như
          trong <C>-0x1F</C>. Công cụ hiển thị giá trị có dấu, không phải dạng bit bù hai.
        </P>
      </Section>

      <Section title="Đầu vào không hợp lệ">
        <P>
          Mọi ký tự đều phải là chữ số của hệ cơ số tương ứng với ô. Khi có ký tự không phải, công
          cụ nêu tên ký tự đó bên dưới ô, xóa trống ba ô còn lại và giữ nguyên văn bản của bạn để
          bạn sửa:
        </P>
        <Table
          caption="Thông báo cho đầu vào không hợp lệ"
          head={["Ô", "Bạn nhập", "Thông báo"]}
          rows={[
            ["Thập phân", <C key="i">12abc</C>, <C key="m">“a” không phải là chữ số hợp lệ trong hệ cơ số 10</C>],
            ["Thập phân", <C key="i">3.9</C>, <C key="m">“.” không phải là chữ số hợp lệ trong hệ cơ số 10</C>],
            ["Thập phân", <C key="i">1e3</C>, <C key="m">“e” không phải là chữ số hợp lệ trong hệ cơ số 10</C>],
            ["Nhị phân", <C key="i">1012</C>, <C key="m">“2” không phải là chữ số hợp lệ trong hệ cơ số 2</C>],
            ["Thập lục phân", <C key="i">1G</C>, <C key="m">“G” không phải là chữ số hợp lệ trong hệ cơ số 16</C>],
          ]}
        />
        <P>
          Phân số và ký hiệu khoa học không được hỗ trợ, nên <C>3.9</C> và <C>1e3</C> bị từ chối
          thay vì được đọc thành <C>3</C> hay <C>1</C>. Khi bạn mới chỉ gõ dấu trừ hoặc một tiền tố
          như <C>0x</C>, công cụ chờ bạn nhập chữ số mà không báo lỗi.
        </P>
      </Section>

      <Section title="Riêng tư theo mặc định">
        <P>
          Mọi phép chuyển đổi đều chạy trong trình duyệt của bạn. Công cụ không gửi gì qua mạng và
          không lưu trữ gì.
        </P>
      </Section>

      <Section title="Công cụ liên quan">
        <List>
          <Item>
            Biến văn bản thành các byte hex hoặc nhị phân bằng{" "}
            <ToolLink id="hex-text" locale="vi">hex sang văn bản</ToolLink> và{" "}
            <ToolLink id="binary-text" locale="vi">nhị phân sang văn bản</ToolLink>.
          </Item>
          <Item>
            Tính quyền tệp dạng bát phân như <C>755</C> bằng{" "}
            <ToolLink id="chmod-calculator" locale="vi">công cụ tính chmod</ToolLink>.
          </Item>
          <Item>
            Chuyển một màu hex sang RGB và HSL bằng{" "}
            <ToolLink id="color-converter" locale="vi">trình chuyển đổi màu</ToolLink>.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm sao chuyển thập phân sang thập lục phân?",
      answer:
        "Nhập số vào ô Thập phân (Cơ số 10). Ô Thập lục phân (Cơ số 16) cập nhật ngay khi bạn gõ, ở dạng chữ hoa: 255 thành FF và 1000 thành 3E8.",
    },
    {
      question: "Tôi có thể dán giá trị hex có tiền tố 0x không?",
      answer:
        "Có. Trong ô thập lục phân, 0x1F được đọc là 31. Ô nhị phân chấp nhận 0b và ô bát phân chấp nhận 0o theo cùng cách. Tiền tố được giữ nguyên trong ô bạn gõ, còn các ô khác hiển thị giá trị đã chuyển đổi.",
    },
    {
      question: "Công cụ có xử lý được số rất lớn không?",
      answer:
        "Có. Việc chuyển đổi dùng BigInt, nên không có giới hạn kích thước và không bị làm tròn: hex ffffffffffffffff cho ra chính xác 18446744073709551615, và giá trị 256 bit cũng được chuyển đổi chính xác.",
    },
    {
      question: "Trình chuyển đổi có hỗ trợ số âm hoặc phân số không?",
      answer:
        "Số âm được hỗ trợ ở mọi ô: dấu trừ ở đầu cho ra kết quả có dấu ở tất cả các hệ cơ số, nên thập phân -255 thành hex -FF và nhị phân -101 thành -5. Công cụ không tạo dạng bù hai. Phân số không được hỗ trợ, và 3.9 bị báo là chữ số không hợp lệ.",
    },
  ],
};
