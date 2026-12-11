import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every size, percentage and message below is asserted in
// src/tools/__tests__/contract-size-calculator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Công cụ tính kích thước hợp đồng thông minh (giới hạn 24 KB của EIP-170)",
  features: [
    "Kích thước tính bằng byte của bytecode hex, có hoặc không có tiền tố 0x",
    "Tỷ lệ so với giới hạn 24,576 byte của EIP-170 và số byte còn lại",
    "Ba mức trạng thái kèm mẹo tối ưu hóa khi gần chạm giới hạn",
    "Chạy ngay trong trình duyệt của bạn",
  ],
  body: (
    <>
      <Section title="Đo kích thước bytecode của một hợp đồng">
        <P>
          Dán hex vào <strong>Bytecode hợp đồng (Hex)</strong> và nhấn{" "}
          <strong>Tính kích thước</strong>. Công cụ bỏ tiền tố <C>0x</C> ở đầu, kiểm tra phần còn
          lại có phải là hệ thập lục phân với số chữ số chẵn hay không, và tính hai chữ số hex là
          một byte. Bạn nhận được kích thước theo byte và KB, một thanh tiến độ so với giới hạn
          24,576 byte, <strong>Kích thước hiện tại</strong> và số byte{" "}
          <strong>Còn lại</strong>.
        </P>
        <P>
          Lấy một ví dụ nhỏ, dễ kiểm chứng: runtime code của một minimal proxy ERC-1167 dài 45
          byte:
        </P>
        <Pre label="Đầu vào và kết quả">{`
0x363d3d373d3d3d363d73bebebebebebebebebebebebebebebebebebebebe5af43d82803e903d91602b57fd5bf3

Contract size is within safe limits
45 bytes (0.04 KB)   Size Limit Progress 0.2%   Remaining 24531 bytes
`}</Pre>
        <P>
          Mọi thứ được tính trong trình duyệt của bạn. Bytecode của bạn không được gửi đi đâu cả
          và không có gì được lưu trữ. Công cụ chỉ đo bytecode đã biên dịch; nó không ước tính
          kích thước từ mã nguồn Solidity, vì kích thước thực phụ thuộc vào phiên bản trình biên
          dịch, optimizer và mọi hợp đồng cũng như library được kế thừa.
        </P>
      </Section>

      <Section title="Giới hạn EIP-170 và những gì được tính">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-170">EIP-170</Ext>, có hiệu lực trên
          Ethereum kể từ fork Spurious Dragon, khiến việc tạo hợp đồng thất bại khi code mà nó
          trả về dài hơn <C>0x6000</C> byte, tức 24,576. Code được trả về đó là runtime code,
          những byte nằm lại tại địa chỉ hợp đồng. Một hợp đồng dài đúng 24,576 byte vẫn triển
          khai được; thêm một byte nữa thì không.
        </P>
        <P>
          Creation code (initcode) chạy constructor có giới hạn riêng, lớn hơn, kể từ Shanghai:{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-3860">EIP-3860</Ext> giới hạn nó ở mức gấp
          đôi giới hạn code, tức 49,152 byte. Công cụ này chỉ so sánh với 24,576, nên hãy dán
          runtime code để nhận được câu trả lời có ý nghĩa:
        </P>
        <Table
          caption="Nơi tìm runtime bytecode"
          head={["Nguồn", "Trường hoặc lệnh"]}
          rows={[
            ["Artifact của Hardhat", <C key="h">deployedBytecode</C>],
            ["Artifact của Foundry (out/<File>.sol/<Contract>.json)", <C key="f">deployedBytecode.object</C>],
            ["solc", <C key="s">solc --bin-runtime</C>],
            ["Một hợp đồng đã triển khai", <><C>eth_getCode</C>, hoặc <C>cast code</C> với Foundry</>],
          ]}
        />
        <P>
          Trường <C>bytecode</C> của artifact là creation code. Nó dài hơn runtime code vì còn
          chứa constructor và một bản sao của runtime code, nên đo nó sẽ phóng đại kích thước mà
          EIP-170 kiểm tra. Metadata Solidity được gắn vào cuối runtime code, được mô tả trong{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/metadata.html">tài liệu Solidity</Ext>,
          là một phần của code đã triển khai và được tính vào giới hạn.
        </P>
      </Section>

      <Section title="Cách đặt các mức trạng thái">
        <Table
          caption="Các ngưỡng trạng thái mà công cụ tính sử dụng"
          head={["Kích thước theo byte", "Trạng thái hiển thị"]}
          rows={[
            ["Dưới 20,480", "Kích thước hợp đồng nằm trong giới hạn an toàn"],
            ["Từ 20,480 đến 24,576", "Hợp đồng đang tiến gần giới hạn kích thước - cân nhắc tối ưu hóa"],
            ["Từ 24,577 trở lên", "Hợp đồng vượt quá giới hạn 24KB và sẽ triển khai thất bại!"],
          ]}
        />
        <P>
          Giới hạn này bao gồm cả giá trị biên, nên trạng thái đỏ có nghĩa là hợp đồng không thể
          triển khai: 24,576 byte hiển thị trạng thái vàng với 100.0% và 0 byte còn lại, còn
          24,577 byte là kích thước đầu tiên hiển thị màu đỏ. Ngoài vùng an toàn, công cụ còn liệt
          kê các mẹo tối ưu hóa và đoạn code mẫu ngắn, trong đó có một đoạn Hardhat đọc{" "}
          <C>deployedBytecode</C> từ artifact và bỏ <C>0x</C> trước khi chia đôi độ dài.
        </P>
      </Section>

      <Section title="Những lỗi thường gặp">
        <List>
          <Item>
            <strong>Dấu cách hoặc ngắt dòng bên trong hex.</strong> Chỉ khoảng trắng ở đầu và cuối
            được cắt bỏ; mọi thứ khác sẽ trả về <C>Bytecode phải là chuỗi thập lục phân hợp lệ</C>.
          </Item>
          <Item>
            <strong>Library chưa được liên kết.</strong> Bytecode vẫn còn placeholder liên kết{" "}
            <C>__$...$__</C> không phải là hex và cũng gặp lỗi tương tự. Trước tiên hãy liên kết
            library hoặc thay placeholder bằng một địa chỉ 20 byte có cùng độ dài.
          </Item>
          <Item>
            <strong>Bản sao bị cắt cụt.</strong> Số chữ số hex lẻ, như <C>0x123</C>, bị từ chối
            với thông báo <C>Bytecode có số chữ số hex lẻ</C>, vì nhiều khả năng một phần bytecode
            đã bị thiếu.
          </Item>
          <Item>
            <strong>Tin vào một lần chạy thử cục bộ.</strong> Mạng phát triển có thể gỡ bỏ giới
            hạn, ví dụ tùy chọn <C>allowUnlimitedContractSize</C> của Hardhat hoặc{" "}
            <C>--disable-code-size-limit</C> của Anvil. Một hợp đồng triển khai được ở đó vẫn có
            thể thất bại trên chuỗi công khai.
          </Item>
        </List>
      </Section>

      <Section title="Đưa kích thước xuống dưới giới hạn">
        <P>
          Bật optimizer với giá trị <C>runs</C> thấp sẽ ưu tiên code nhỏ hơn thay vì lệnh gọi rẻ
          hơn. Dùng custom error thay cho chuỗi trong <C>require</C> sẽ loại bỏ các chuỗi đó khỏi
          bytecode. Chuyển code vào các hàm library bên ngoài hoặc vào các hợp đồng riêng (ví dụ
          sau một proxy hoặc dưới dạng facet) sẽ chia kích thước ra nhiều lần triển khai. Hãy đo
          lại sau mỗi thay đổi; với Foundry, <C>forge build --sizes</C> in ra kích thước runtime
          và initcode của mọi hợp đồng trong dự án.
        </P>
        <Pre label="Solidity">{`
// The revert string is stored in the bytecode
require(msg.sender == owner, "Only owner can call this function");

// A custom error only stores its 4-byte selector
error NotOwner();
if (msg.sender != owner) revert NotOwner();
`}</Pre>
        <P>
          Để xem những byte nào đã thay đổi giữa hai bản build, bạn có thể{" "}
          <ToolLink id="bytecode-differ" locale="vi">
            so sánh hai bytecode
          </ToolLink>
          . Nếu bạn tách một hợp đồng ra sau proxy, hãy{" "}
          <ToolLink id="delegatecall-analyzer" locale="vi">
            kiểm tra bố cục storage
          </ToolLink>{" "}
          của proxy và implementation, và{" "}
          <ToolLink id="proxy-implementation-checker" locale="vi">
            tìm implementation của một proxy đã triển khai
          </ToolLink>{" "}
          để đo phần code thực sự được chạy.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Kích thước tối đa của một hợp đồng thông minh trên Ethereum là bao nhiêu?",
      answer:
        "24,576 byte (0x6000) runtime code, do EIP-170 quy định. Một hợp đồng dài đúng 24,576 byte vẫn triển khai được; bất cứ thứ gì dài hơn sẽ khiến việc tạo hợp đồng thất bại. Kể từ Shanghai, EIP-3860 cũng giới hạn creation code (initcode) ở 49,152 byte.",
    },
    {
      question: "Tôi nên dán bytecode hay deployedBytecode?",
      answer:
        "Hãy dán runtime code: deployedBytecode trong artifact của Hardhat, deployedBytecode.object trong artifact của Foundry, hoặc kết quả của eth_getCode với một hợp đồng đã triển khai. Trường bytecode là creation code, vốn chứa cả constructor, nên nó phóng đại kích thước mà EIP-170 kiểm tra.",
    },
    {
      question: "Công cụ tính đếm byte như thế nào?",
      answer:
        "Nó bỏ tiền tố 0x ở đầu, kiểm tra phần còn lại có phải hệ thập lục phân với số chữ số chẵn hay không, rồi chia số chữ số hex cho hai. Kết quả được so sánh với 24,576 byte để ra phần trăm và số byte còn lại.",
    },
    {
      question: "Công cụ có ước tính kích thước từ mã nguồn Solidity được không?",
      answer:
        "Không. Kích thước của code đã biên dịch phụ thuộc vào phiên bản trình biên dịch, cài đặt optimizer, các import và quan hệ kế thừa, nên mọi ước tính từ số dòng mã nguồn đều sẽ gây hiểu lầm. Hãy biên dịch hợp đồng rồi dán runtime bytecode của nó, hoặc chạy forge build --sizes với Foundry.",
    },
    {
      question: "Làm thế nào để giảm kích thước hợp đồng?",
      answer:
        "Bật optimizer với giá trị runs thấp, thay chuỗi revert bằng custom error, loại bỏ code không dùng, và chuyển logic vào library bên ngoài hoặc các hợp đồng riêng đặt sau một proxy. Hãy đo lại sau mỗi thay đổi.",
    },
  ],
};
