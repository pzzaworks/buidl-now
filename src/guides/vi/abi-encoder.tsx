import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every encoding, decoded value and error message below is asserted in
// src/tools/__tests__/abi-encoder-guide.test.tsx, by running the inputs through the
// real AbiEncoderTool component.

export const guide: ToolGuide = {
  heading: "Bộ mã hóa và giải mã ABI",
  features: [
    "Mã hóa giá trị thành hex ABI, đúng các byte mà abi.encode của Solidity tạo ra",
    "Giải mã hex ABI trở lại thành giá trị, hiển thị dưới dạng JSON",
    "Kiểu tĩnh và động: address, bool, intN, uintN, bytesN, bytes, string",
    "Mảng, mảng kích thước cố định và tuple, lồng nhau theo mọi cách kết hợp",
    "Giá trị nhập dưới dạng một mảng JSON, số nguyên ở mọi kích thước được đọc chính xác",
    "Tên tham số trong danh sách kiểu là tùy chọn",
    "Đầu vào giải mã được cắt khoảng trắng và tự thêm tiền tố 0x nếu thiếu",
    "Thông báo lỗi cho địa chỉ không hợp lệ, số vượt phạm vi và độ dài sai",
  ],
  body: (
    <>
      <Section title="Mã hóa và giải mã tham số ABI">
        <P>Trang có hai khung độc lập:</P>
        <List>
          <Item>
            <strong>Mã hóa tham số ABI</strong>: nhập các kiểu Solidity vào{" "}
            <strong>Kiểu (phân tách bằng dấu phẩy)</strong> và các giá trị vào{" "}
            <strong>Giá trị (định dạng mảng JSON)</strong>, rồi nhấn <strong>Mã hóa</strong>. Kết
            quả xuất hiện dưới <strong>Dữ liệu đã mã hóa</strong> kèm nút sao chép.
          </Item>
          <Item>
            <strong>Giải mã tham số ABI</strong>: nhập các kiểu và dán hex vào{" "}
            <strong>Dữ liệu đã mã hóa (hex)</strong>, rồi nhấn <strong>Giải mã</strong>. Các giá
            trị xuất hiện dưới <strong>Giá trị đã giải mã</strong> dưới dạng JSON.
          </Item>
        </List>
        <P>
          Mỗi khung có nút <strong>Đặt lại</strong> riêng. Việc mã hóa và giải mã chạy trong trình
          duyệt của bạn bằng{" "}
          <Ext href="https://viem.sh/docs/abi/encodeAbiParameters">encodeAbiParameters</Ext> và{" "}
          <Ext href="https://viem.sh/docs/abi/decodeAbiParameters">decodeAbiParameters</Ext> của
          viem; không có yêu cầu mạng nào được gửi đi. Đầu ra là bản mã hóa chuẩn chỉ của các tham
          số, tức thứ mà <C>abi.encode</C> của Solidity trả về. Nó không có function selector ở
          đầu và không phải bản mã hóa packed của <C>abi.encodePacked</C>.
        </P>
      </Section>

      <Section title="Cách viết kiểu và giá trị">
        <P>
          Các kiểu được viết như trong Solidity và phân tách bằng dấu phẩy. Cho phép có khoảng
          trắng và tên tham số (<C>address to, uint256 amount</C> mã hóa giống hệt{" "}
          <C>address,uint256</C>). Tuple đặt trong ngoặc tròn, chẳng hạn <C>(address,uint256)</C>,
          còn mảng dùng ngoặc vuông: <C>uint256[]</C>, <C>bytes32[3]</C>,{" "}
          <C>(address,uint256)[]</C>.
        </P>
        <P>
          Giá trị là một mảng JSON với một phần tử cho mỗi kiểu, theo đúng thứ tự của các kiểu:{" "}
          <C>[&quot;0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045&quot;, 1000000000000000000]</C>{" "}
          cho <C>address,uint256</C>. Nếu thiếu cặp ngoặc vuông bên ngoài, công cụ sẽ hiển thị{" "}
          <C>Giá trị phải là một mảng JSON với một phần tử cho mỗi kiểu, ví dụ [&quot;0x...&quot;, 1].</C>{" "}
          Chuỗi cần dấu ngoặc kép; dấu nháy đơn không phải JSON hợp lệ. Giá trị của một mảng hay
          tuple tự nó là một mảng JSON nằm bên trong mảng ngoài, nên một <C>uint256[]</C> duy nhất
          được viết là <C>[[1, 2, 3]]</C>.
        </P>
        <Table
          caption="Cách viết từng giá trị"
          head={["Kiểu", "Giá trị", "Ghi chú"]}
          rows={[
            [<C key="t">address</C>, <C key="v">&quot;0xd8dA...6045&quot;</C>, "Dạng có checksum hoặc toàn chữ thường. Địa chỉ viết hoa thường lẫn lộn với checksum sai sẽ bị từ chối."],
            [<C key="t">uint256, int256, uint8...</C>, <C key="v">42, 1e18, &quot;1000000000000000000&quot;, &quot;0x10&quot;</C>, "Một số JSON, chính xác ở mọi kích thước, hoặc một chuỗi thập phân hay hex 0x. Số thập phân lẻ như 1.5 sẽ bị từ chối."],
            [<C key="t">bool</C>, <C key="v">true</C>, "true hoặc false, không có dấu ngoặc kép"],
            [<C key="t">string</C>, <C key="v">&quot;Hello&quot;</C>, "Được mã hóa dưới dạng UTF-8"],
            [<C key="t">bytes</C>, <C key="v">&quot;0x1234&quot;</C>, "Chuỗi hex có độ dài bất kỳ"],
            [<C key="t">bytes32 (bytesN)</C>, <C key="v">&quot;0x00...01&quot;</C>, "Chuỗi hex có đúng N byte"],
            [<C key="t">T[] and T[k]</C>, <C key="v">[1, 2, 3]</C>, "Một mảng JSON; mảng kích thước cố định cần đúng k phần tử"],
            [<C key="t">(T1,T2)</C>, <C key="v">[&quot;0x...&quot;, 5]</C>, "Một mảng JSON gồm các thành phần, theo đúng thứ tự"],
          ]}
        />
        <SubSection title="Số nguyên lớn được đọc chính xác">
          <P>
            Một lệnh <C>JSON.parse</C> thông thường biến mọi số thành số double của JavaScript, vốn
            chỉ chính xác đến 2^53, nên <C>123456789012345678901</C> sẽ âm thầm trở thành{" "}
            <C>123456789012345683968</C>. Công cụ tự đọc các literal số và giữ lại mọi chữ số:{" "}
            <C>[123456789012345678901]</C> cho một <C>uint256</C> mã hóa đúng giá trị đó, giống hệt
            dạng có ngoặc kép <C>[&quot;123456789012345678901&quot;]</C>. Số nguyên viết dạng số mũ
            cũng dùng được (<C>1e18</C> là 10^18). Một số có phần thập phân sẽ bị từ chối thay vì
            làm tròn: <C>[1.5]</C> hiển thị{" "}
            <C>1.5 không phải số nguyên vừa với một kiểu số nguyên ABI.</C> Với số lượng wei và
            token,{" "}
            <ToolLink id="eth-unit-converter" locale="vi">
              trình chuyển đổi đơn vị ETH
            </ToolLink>{" "}
            cho bạn số nguyên để dán vào.
          </P>
        </SubSection>
      </Section>

      <Section title="Cách bố trí bản mã hóa">
        <P>
          <Ext href="https://docs.soliditylang.org/en/latest/abi-spec.html#formal-specification-of-the-encoding">
            Đặc tả Solidity ABI
          </Ext>{" "}
          mã hóa mọi giá trị trong các word 32 byte. Kiểu tĩnh (<C>address</C>, <C>uintN</C>,{" "}
          <C>bool</C>, <C>bytesN</C>, cùng tuple hoặc mảng cố định của chúng) nằm tại chỗ: số và
          địa chỉ được đệm bên trái, <C>bytesN</C> được đệm bên phải. Kiểu <C>address,uint256</C>{" "}
          với giá trị{" "}
          <C>[&quot;0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045&quot;, &quot;1000000000000000000&quot;]</C>:
        </P>
        <Pre label="Dữ liệu đã mã hóa, tách thành các word">{`
000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045   address
0000000000000000000000000000000000000000000000000de0b6b3a7640000   uint256 10^18
`}</Pre>
        <P>
          Kiểu động (<C>string</C>, <C>bytes</C>, <C>T[]</C>) đặt một offset ở phần head, trỏ tới
          phần tail, nơi lưu độ dài và nội dung. Kiểu <C>string,uint256</C> với giá trị{" "}
          <C>[&quot;Hello&quot;, 42]</C>:
        </P>
        <Pre label="Dữ liệu đã mã hóa, tách thành các word">{`
0000000000000000000000000000000000000000000000000000000000000040   offset of the string: 64 bytes
000000000000000000000000000000000000000000000000000000000000002a   uint256 42
0000000000000000000000000000000000000000000000000000000000000005   string length: 5 bytes
48656c6c6f000000000000000000000000000000000000000000000000000000   "Hello", padded on the right
`}</Pre>
        <P>
          Số nguyên có dấu dùng phần bù hai, nên <C>int256</C> <C>-1</C> là 32 byte <C>ff</C>. Một
          giá trị âm cho kiểu <C>uint</C> là lỗi.
        </P>
      </Section>

      <Section title="Tạo calldata cho một lời gọi hàm">
        <P>
          Calldata là function selector 4 byte theo sau là các đối số đã mã hóa, chính là thứ mà{" "}
          <C>abi.encodeWithSelector</C> và <C>abi.encodeWithSignature</C> trả về. Lấy selector từ{" "}
          <ToolLink id="function-selector" locale="vi">
            công cụ tính function selector
          </ToolLink>{" "}
          (<C>0xa9059cbb</C> cho <C>transfer(address,uint256)</C>) rồi nối thêm Dữ liệu đã mã hóa
          từ ví dụ trên, bỏ đi <C>0x</C> của nó:
        </P>
        <Pre label="Calldata của transfer">{`
0xa9059cbb000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa960450000000000000000000000000000000000000000000000000de0b6b3a7640000
`}</Pre>
      </Section>

      <Section title="Giải mã: nên dán gì">
        <P>
          Giá trị uint và int được trả về dưới dạng chuỗi thập phân, địa chỉ kèm checksum EIP-55,
          còn tuple và mảng là các mảng JSON lồng nhau. Giải mã ví dụ đầu tiên cho ra{" "}
          <C>[&quot;0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045&quot;, &quot;1000000000000000000&quot;]</C>.
        </P>
        <List>
          <Item>
            <strong>Bỏ selector đi.</strong> Dán calldata còn nguyên 4 byte đầu sẽ giải mã mọi word
            lệch 4 byte mà không báo lỗi: địa chỉ ở trên trở thành{" "}
            <C>0x00000000d8DA6bF26964af9D7eED9e03e53415d3</C>. Hãy xóa 8 chữ số hex sau <C>0x</C>{" "}
            trước. Điều này cũng áp dụng cho dữ liệu revert: sau khi bỏ <C>0x08c379a0</C>, payload{" "}
            <C>Error(string)</C> giải mã với kiểu <C>string</C> ra thông điệp lỗi.
          </Item>
          <Item>
            <strong>Dán hex nguyên như bạn có.</strong> Khoảng trắng và ngắt dòng xung quanh được
            loại bỏ và <C>0x</C> bị thiếu sẽ được thêm vào, nên <C>000000...0000</C> giải mã giống
            hệt <C>0x000000...0000</C>.
          </Item>
          <Item>
            <strong>Cung cấp đủ dữ liệu.</strong> Quá ít byte so với các kiểu sẽ thất bại, ví dụ với{" "}
            <C>uint256</C> và <C>0x1234</C> là{" "}
            <C>Data size of 2 bytes is too small for given parameters.</C>
          </Item>
          <Item>
            <strong>Giải mã được không chứng minh các kiểu là đúng.</strong> 64 byte bất kỳ đều
            giải mã được thành <C>address,uint256</C>. Hãy kiểm tra xem các giá trị có hợp lý không,
            hoặc xác nhận signature bằng{" "}
            <ToolLink id="method-id-finder" locale="vi">
              trình tìm method ID
            </ToolLink>
            .
          </Item>
        </List>
      </Section>

      <Section title="Lỗi khi mã hóa">
        <Table
          caption="Các lỗi mã hóa thường gặp và nguyên nhân"
          head={["Kiểu", "Giá trị", "Thông báo (dòng đầu tiên)"]}
          rows={[
            [<C key="t">address,uint256</C>, <C key="v">[&quot;0xd8dA...6045&quot;]</C>, <C key="m">ABI encoding params/values length mismatch.</C>],
            [<C key="t">address,uint256</C>, <C key="v">[&quot;0x123&quot;, 1]</C>, <C key="m">Address &quot;0x123&quot; is invalid.</C>],
            [<C key="t">uint8</C>, <C key="v">[256]</C>, <C key="m">Number &quot;256&quot; is not in safe 8-bit unsigned integer range (0 to 255)</C>],
            [<C key="t">bytes32</C>, <C key="v">[&quot;0x1234&quot;]</C>, <C key="m">Size of bytes &quot;0x1234&quot; (bytes2) does not match expected size (bytes32).</C>],
          ]}
        />
        <P>
          Dòng đầu tiên là trường hợp số lượng giá trị khác số lượng kiểu, thường do thiếu một giá
          trị. JSON không hợp lệ, chẳng hạn dấu nháy đơn hoặc <C>0x10</C> không có ngoặc kép, sẽ
          chỉ ra ký tự nơi việc phân tích dừng lại: <C>[0x10]</C> cho ra{" "}
          <C>Giá trị không phải JSON hợp lệ (lỗi tại ký tự thứ 3). Chuỗi và địa chỉ cần dấu ngoặc
          kép.</C> Lỗi checksum trên một địa chỉ bạn tin cậy thường có nghĩa là nó đã bị gõ lại;{" "}
          <ToolLink id="address-checksum" locale="vi">
            công cụ checksum địa chỉ
          </ToolLink>{" "}
          cho bạn dạng đúng.
        </P>
      </Section>

      <Section title="Làm điều tương tự trong code">
        <Pre label="TypeScript (viem)">{`
import { decodeAbiParameters, encodeAbiParameters, parseAbiParameters } from "viem";

const params = parseAbiParameters("address to, uint256 amount");
const data = encodeAbiParameters(params, ["0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045", 10n ** 18n]);
const [to, amount] = decodeAbiParameters(params, data); // amount is a bigint
`}</Pre>
        <P>
          Trong ethers v6, <C>AbiCoder.defaultAbiCoder().encode(types, values)</C> và{" "}
          <C>.decode(types, data)</C> làm điều tương tự với một mảng các chuỗi kiểu. Trong
          Solidity là <C>abi.encode(to, amount)</C> và <C>abi.decode(data, (address, uint256))</C>.
          Để hash các byte đã mã hóa, như trong <C>keccak256(abi.encode(...))</C>, hãy dán chúng
          vào{" "}
          <ToolLink id="keccak-hash" locale="vi">
            công cụ Keccak-256
          </ToolLink>{" "}
          ở chế độ Hex. Thêm nhiều công cụ khác trong{" "}
          <PageLink href="/?category=web3" locale="vi">
            công cụ lập trình Web3
          </PageLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm thế nào để nhập giá trị vào bộ mã hóa ABI?",
      answer:
        "Nhập một mảng JSON với một giá trị cho mỗi kiểu, theo thứ tự của các kiểu: với address,uint256 hãy nhập [\"0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045\", 1000000000000000000]. Chuỗi và địa chỉ cần dấu ngoặc kép, còn giá trị mảng và tuple là các mảng JSON lồng nhau. Số nguyên ở mọi kích thước có thể viết không cần ngoặc kép.",
    },
    {
      question: "Đây là abi.encode hay abi.encodePacked?",
      answer:
        "abi.encode. Mỗi giá trị chiếm ít nhất một word 32 byte và kiểu động mang theo offset và độ dài. abi.encodePacked nối các giá trị lại mà không đệm và không được công cụ này hỗ trợ.",
    },
    {
      question: "Tại sao giải mã calldata lại cho ra giá trị kỳ lạ?",
      answer:
        "Calldata vẫn bắt đầu bằng function selector 4 byte. Khi đó bộ giải mã đọc mọi word lệch 4 byte, cho ra những giá trị như một địa chỉ có các byte 0 ở đầu, mà không báo lỗi. Hãy xóa 8 chữ số hex đầu tiên sau 0x rồi giải mã lại.",
    },
    {
      question: "Số nguyên lớn có được mã hóa chính xác không?",
      answer:
        "Có. Công cụ tự đọc các literal số thay vì dùng JSON.parse, nên 123456789012345678901 không có ngoặc kép vẫn giữ chính xác thay vì trở thành số double 123456789012345683968. Chuỗi thập phân hoặc hex 0x có ngoặc kép cũng dùng được. Số có phần thập phân sẽ bị từ chối thay vì làm tròn.",
    },
    {
      question: "Làm thế nào để tạo calldata cho một lời gọi hợp đồng?",
      answer:
        "Mã hóa các đối số ở đây, rồi đặt selector 4 byte của hàm trước phần hex đã mã hóa. Với transfer(address,uint256), selector là 0xa9059cbb, bạn có thể tính bằng công cụ tính function selector.",
    },
  ],
};
