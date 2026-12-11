import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every hex string and decoded value below is asserted in
// src/tools/__tests__/hex-text-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Công cụ chuyển văn bản sang hex và hex sang văn bản",
  features: [
    "Mã hóa văn bản thành các byte UTF-8 dạng thập lục phân chữ thường, hai chữ số mỗi byte",
    "Giải mã hex trở lại văn bản UTF-8, kèm thông báo lỗi rõ ràng khi đầu vào không hợp lệ",
    "Chấp nhận tiền tố 0x hoặc 0X cùng khoảng trắng hay ngắt dòng giữa các byte",
    "Sao chép kết quả chỉ với một cú nhấp",
    "Chạy ngay trong trình duyệt của bạn",
  ],
  body: (
    <>
      <Section title="Chuyển văn bản sang hex và ngược lại">
        <P>
          Chọn <strong>Mã hóa (Văn bản → Hex)</strong> hoặc{" "}
          <strong>Giải mã (Hex → Văn bản)</strong>, dán dữ liệu đầu vào rồi nhấn{" "}
          <strong>Mã hóa sang Hex</strong> hoặc <strong>Giải mã sang văn bản</strong>. Kết quả
          hiện bên dưới kèm nút sao chép. Đổi chế độ sẽ xóa kết quả, còn <strong>Đặt lại</strong>{" "}
          xóa cả hai ô.
        </P>
        <Table
          caption="Ví dụ chuyển đổi hex"
          head={["Chế độ", "Đầu vào", "Kết quả"]}
          rows={[
            ["Mã hóa", <C key="i">Hello</C>, <C key="o">48656c6c6f</C>],
            ["Mã hóa", <C key="i">Hello World</C>, <C key="o">48656c6c6f20576f726c64</C>],
            ["Giải mã", <C key="i">48656c6c6f</C>, <C key="o">Hello</C>],
            ["Giải mã", <C key="i">48 65 6c 6c 6f</C>, <C key="o">Hello</C>],
            ["Giải mã", <C key="i">0x48656c6c6f</C>, <C key="o">Hello</C>],
          ]}
        />
        <P>
          Kết quả mã hóa là chữ thường, không có ký tự phân cách và không có tiền tố <C>0x</C>.
          Khi giải mã, khoảng trắng, tab và ngắt dòng được loại bỏ trước, nên một bản hex dump
          tách thành từng cặp byte hay từng dòng vẫn giải mã như nhau, và tiền tố <C>0x</C> hoặc{" "}
          <C>0X</C> ở đầu cũng được chấp nhận.
        </P>
      </Section>

      <Section title="Mã hóa hex hoạt động như thế nào">
        <P>
          Hệ thập lục phân là hệ cơ số 16: các chữ số <C>0-9</C> và các chữ cái <C>a-f</C>. Một
          chữ số hex chứa 4 bit, nên hai chữ số mô tả một byte, từ <C>00</C> đến <C>ff</C>. Trong
          ASCII, mỗi ký tự là một byte: <C>H</C> là 72, tức <C>48</C> trong hex, và <C>e</C> là
          101, tức <C>65</C>. Viết các byte đó nối tiếp nhau sẽ được <C>48656c6c6f</C> cho{" "}
          <C>Hello</C>. Dấu cách là <C>20</C> và ký tự xuống dòng (line feed) là <C>0a</C>.
        </P>
        <P>
          Bảng ánh xạ đầy đủ có trong{" "}
          <ToolLink id="ascii-table" locale="vi">
            bảng ASCII
          </ToolLink>
          , và <Ext href="https://www.rfc-editor.org/rfc/rfc20">RFC 20</Ext> là tiêu chuẩn ASCII
          gốc dành cho việc sử dụng trên mạng.
        </P>
      </Section>

      <Section title="Chữ có dấu, hệ chữ viết khác và emoji">
        <P>
          Văn bản được chuyển thành các byte UTF-8 trước khi viết ra dạng hex, nên kết quả khớp
          với <C>xxd</C>, Node.js và viem. Ký tự ASCII vẫn là một byte; các ký tự khác chiếm từ
          hai đến bốn byte, và khi giải mã thì các byte được đọc lại theo UTF-8:
        </P>
        <Table
          caption="Hex UTF-8 cho các ký tự ngoài ASCII"
          head={["Văn bản", "Hex"]}
          rows={[
            [<C key="i">é</C>, <C key="u">c3a9</C>],
            [<C key="i">€</C>, <C key="u">e282ac</C>],
            [<C key="i">😀</C>, <C key="u">f09f9880</C>],
          ]}
        />
      </Section>

      <Section title="Đầu vào bị bộ giải mã từ chối">
        <P>Việc giải mã sẽ hiện thông báo lỗi và để trống kết quả khi:</P>
        <List>
          <Item>
            chuỗi hex có số chữ số lẻ, chẳng hạn <C>48656c6c6</C>, thường do thiếu số 0 ở đầu hoặc
            sao chép bị cắt mất;
          </Item>
          <Item>
            nó chứa bất cứ thứ gì ngoài chữ số hex, khoảng trắng và tiền tố <C>0x</C> hoặc{" "}
            <C>0X</C> ở đầu, chẳng hạn dấu hai chấm trong <C>48:65</C> hay chữ <C>G</C> trong{" "}
            <C>4G</C>;
          </Item>
          <Item>
            các byte không phải văn bản UTF-8 hợp lệ, chẳng hạn <C>e9</C> (<C>é</C> trong Latin-1)
            hoặc <C>d83d</C> (một nửa của emoji UTF-16).
          </Item>
        </List>
      </Section>

      <Section title="Chuỗi hex trong Web3">
        <P>
          Công cụ Ethereum viết byte dưới dạng hex có tiền tố <C>0x</C>, nên văn bản ngắn thường
          xuất hiện dạng hex trong calldata, dữ liệu event, storage slot và giá trị{" "}
          <C>bytes32</C>. Dán <C>0x48656c6c6f</C> vào đây sẽ thấy <C>Hello</C>. Trong Solidity,{" "}
          <C>bytes(&quot;Hello&quot;)</C> cũng chính là <C>0x48656c6c6f</C>.
        </P>
        <P>
          Giá trị <C>bytes32</C> được đệm thêm các byte 0 ở bên phải, và chúng giải mã thành các
          ký tự NUL vô hình; hãy cắt bỏ các cặp <C>00</C> ở cuối trước. Trong code, hãy dùng hàm
          hỗ trợ có hiểu UTF-8:
        </P>
        <Pre label="TypeScript (viem)">{`
import { hexToString, stringToHex } from "viem";

stringToHex("Hello");          // "0x48656c6c6f"
hexToString("0x48656c6c6f");   // "Hello"
`}</Pre>
        <P>
          Thông báo revert được mã hóa theo ABI, không phải văn bản hex thuần; hãy giải mã chúng
          bằng{" "}
          <ToolLink id="revert-reason-decoder" locale="vi">
            bộ giải mã lý do revert
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Riêng tư theo mặc định">
        <P>
          Quá trình chuyển đổi chạy trong trình duyệt của bạn. Công cụ không gửi gì qua mạng và
          không lưu trữ gì.
        </P>
      </Section>

      <Section title="Công cụ liên quan">
        <List>
          <Item>
            <ToolLink id="binary-text" locale="vi">
              Nhị phân sang văn bản
            </ToolLink>{" "}
            hiển thị cùng các byte đó dưới dạng số 0 và 1, có hỗ trợ UTF-8.
          </Item>
          <Item>
            <ToolLink id="number-base" locale="vi">
              Bộ chuyển đổi hệ cơ số
            </ToolLink>{" "}
            cho từng số riêng lẻ ở dạng hex, thập phân và nhị phân.
          </Item>
          <Item>
            <ToolLink id="base64-text" locale="vi">
              Bộ mã hóa Base64
            </ToolLink>{" "}
            cho cách mã hóa byte thành văn bản gọn hơn.
          </Item>
          <Item>
            <ToolLink id="keccak-hash" locale="vi">
              Hash Keccak-256
            </ToolLink>{" "}
            để băm đầu vào dạng văn bản hoặc hex.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm thế nào để chuyển hex sang văn bản?",
      answer:
        "Chọn Giải mã (Hex → Văn bản), dán chuỗi hex rồi nhấn Giải mã sang văn bản. Khoảng trắng, ngắt dòng và tiền tố 0x đều được chấp nhận, nên cả 0x48656c6c6f lẫn 48 65 6c 6c 6f đều giải mã thành Hello.",
    },
    {
      question: "Hello trong hex là gì?",
      answer:
        "48656c6c6f. Mỗi ký tự ASCII là một byte, được viết bằng hai chữ số hex: 48 65 6c 6c 6f.",
    },
    {
      question: "Công cụ có xử lý được chữ có dấu và emoji không?",
      answer:
        "Có. Văn bản được mã hóa thành các byte UTF-8, nên é thành c3a9, € thành e282ac và 😀 thành f09f9880, giống hệt xxd, Node.js và viem. Khi giải mã, các byte được đọc lại theo UTF-8.",
    },
    {
      question: "Tại sao giải mã lại báo lỗi?",
      answer:
        "Đầu vào có số chữ số hex lẻ, chứa ký tự khác ngoài 0-9, a-f, khoảng trắng và tiền tố 0x, hoặc các byte của nó không phải văn bản UTF-8 hợp lệ. Thông báo bên dưới các nút cho biết là trường hợp nào.",
    },
  ],
};
