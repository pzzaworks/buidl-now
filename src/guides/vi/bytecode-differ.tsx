import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every score and message below is asserted in
// src/tools/__tests__/bytecode-differ-guide.test.tsx.

const metadataExample =
  "a2646970667358221220<32-byte IPFS hash>64736f6c6343<3-byte solc version>0033";

export const guide: ToolGuide = {
  heading: "So sánh bytecode EVM: đối chiếu hai hợp đồng",
  features: [
    "So sánh từng byte của hai bytecode được dán vào",
    "Lấy mã đã triển khai của hai địa chỉ bằng eth_getCode qua bất kỳ RPC EVM nào",
    "Điểm tương đồng và bảng so sánh song song các đoạn khớp và khác nhau",
    "Hiển thị metadata Solidity của từng bytecode tách riêng khỏi phần mã",
  ],
  body: (
    <>
      <Section title="So sánh hai bytecode">
        <P>
          Ở chế độ <strong>Bytecode trực tiếp</strong>, dán một bytecode vào{" "}
          <strong>Bytecode 1 (hex)</strong> và bytecode còn lại vào{" "}
          <strong>Bytecode 2 (hex)</strong>, rồi nhấn <strong>So sánh bytecode</strong>. Ở chế độ{" "}
          <strong>Lấy từ RPC</strong>, hãy nhập một <strong>RPC URL</strong> và hai địa chỉ hợp
          đồng; công cụ đọc cả hai bằng <C>eth_getCode</C> tại block mới nhất, điền kết quả vào
          hai trường bytecode và so sánh chúng.
        </P>
        <P>Kết quả gồm ba phần:</P>
        <List>
          <Item>
            <strong>Điểm tương đồng</strong>, kèm <strong>Các bytecode giống hệt nhau</strong> khi
            đạt 100%, hoặc số đoạn khác nhau trong trường hợp còn lại;
          </Item>
          <Item>
            <strong>Hash metadata</strong> của mỗi bên, khi công cụ tìm thấy metadata Solidity ở
            cuối;
          </Item>
          <Item>
            <strong>Xem khác biệt</strong>, liệt kê phần mã thành các đoạn xen kẽ gồm byte khớp
            (màu xanh lá) và byte khác nhau (màu đỏ), theo sau là hai khối metadata (màu vàng).
          </Item>
        </List>
        <P>
          Chế độ trực tiếp chạy hoàn toàn trong trình duyệt của bạn và không gửi gì đi. Chế độ lấy
          dữ liệu gửi hai yêu cầu <C>eth_getCode</C> từ trình duyệt của bạn tới RPC URL bạn nhập,
          nên nhà cung cấp đó thấy được cả hai địa chỉ. Trường này không có giá trị mặc định; hãy
          dán RPC URL của chain chứa các hợp đồng.
        </P>
      </Section>

      <Section title="Điểm số được tính như thế nào">
        <P>
          Cả hai đầu vào được chuyển thành chữ thường và bỏ <C>0x</C>. Nếu một đầu vào kết thúc
          bằng phần đuôi metadata Solidity, công cụ cắt bỏ nó (xem thêm bên dưới) và chỉ so sánh
          phần mã đứng trước. Sau đó nó duyệt từng byte của cả hai mã theo vị trí: một byte chỉ
          được tính là khớp khi bytecode kia có cùng byte đó tại cùng offset. Điểm số là số byte
          khớp chia cho độ dài của mã dài hơn.
        </P>
        <Table
          caption="Điểm số cho các bytecode ví dụ nhỏ"
          head={["Thay đổi giữa hai đầu vào", "Kết quả"]}
          rows={[
            ["Cùng mã, metadata hash khác nhau", "100%, Các bytecode giống hệt nhau"],
            ["Một byte bị đổi trong 21 byte mã", "95.24%, Đã phát hiện 1 khác biệt"],
            ["Một byte được chèn gần cuối cùng một mã", "72.73%, Đã phát hiện 1 khác biệt"],
            [<><C>0x</C> ở cả hai bên (không có mã)</>, "0%, Đã phát hiện 0 khác biệt"],
          ]}
        />
        <P>
          Phép so sánh dựa trên vị trí, không phải căn chỉnh chuỗi. Một byte được chèn thêm hoặc
          bị xóa sẽ đẩy lệch mọi thứ phía sau, và phần còn lại của mã hiện là khác nhau dù thực ra
          vẫn giống. Vì vậy điểm thấp có nghĩa là &quot;không giống hệt&quot;, chứ không phải
          &quot;bị viết lại gần hết&quot;. Số khác biệt là số đoạn màu đỏ, không phải số byte.
        </P>
      </Section>

      <Section title="Metadata Solidity và vì sao cùng mã nguồn vẫn có thể khác nhau">
        <P>
          Trình biên dịch Solidity nối thêm một map mã hóa CBOR vào cuối runtime code, theo sau là
          độ dài của nó trong hai byte. Với thiết lập mặc định, map này chứa một IPFS hash của tệp
          metadata của hợp đồng cùng phiên bản trình biên dịch, và độ dài là <C>0x0033</C> (51
          byte).{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/metadata.html">
            Tài liệu metadata của Solidity
          </Ext>{" "}
          mô tả bố cục này, và <Ext href="https://www.rfc-editor.org/rfc/rfc8949">RFC 8949</Ext>{" "}
          định nghĩa CBOR:
        </P>
        <Pre label="Phần đuôi metadata Solidity mặc định">{metadataExample}</Pre>
        <P>
          Tệp metadata bao gồm hash của mã nguồn và các thiết lập, nên một chú thích, đường dẫn
          tệp hay thiết lập trình biên dịch bị thay đổi sẽ làm đổi hash trong khi mã thực thi vẫn
          giữ nguyên. Đó là lý do công cụ báo hai bản build chỉ khác nhau ở phần này là giống hệt
          nhau và hiển thị riêng hai hash. Sourcify gọi đây là{" "}
          <Ext href="https://docs.sourcify.dev/docs/full-vs-partial-match/">partial match</Ext>{" "}
          (khớp một phần).
        </P>
        <P>Những lý do khác khiến hai lần triển khai cùng mã nguồn có mã khác nhau:</P>
        <List>
          <Item>
            <strong>Immutable.</strong> Các giá trị gán cho biến <C>immutable</C> trong constructor
            được ghi vào runtime code, nên hai lần triển khai với tham số constructor khác nhau sẽ
            khác nhau tại các offset đó.
          </Item>
          <Item>
            <strong>Phiên bản và thiết lập trình biên dịch.</strong> Một phiên bản solc, thiết lập
            optimizer hay <C>viaIR</C> khác nhau sẽ tạo ra mã khác nhau.
          </Item>
          <Item>
            <strong>Thư viện được liên kết.</strong> Địa chỉ thư viện là một phần của mã.
          </Item>
        </List>
        <P>
          Tham số constructor không thuộc runtime code mà <C>eth_getCode</C> trả về. Chúng được
          nối vào creation code trong giao dịch triển khai.
        </P>
      </Section>

      <Section title="Metadata được tìm thấy như thế nào">
        <P>
          Công cụ đọc hai byte cuối của mỗi đầu vào làm độ dài của khối CBOR đứng trước chúng, rồi
          cắt bỏ đúng số byte đó cộng với hai byte độ dài. Nó chỉ làm vậy khi khối dữ liệu nằm gọn
          trong đầu vào và bắt đầu giống metadata của Solidity: một header map CBOR từ <C>a1</C>{" "}
          đến <C>a5</C> theo sau là một khóa văn bản như <C>ipfs</C>, <C>bzzr0</C> hoặc{" "}
          <C>solc</C>. Vì vị trí cắt được xác định từ độ dài, một chuỗi <C>a264</C> tình cờ xuất
          hiện bên trong mã vẫn được coi là mã, và thay đổi phía sau nó vẫn được tính điểm: trong
          trường hợp đó công cụ báo <strong>95.83%</strong> và{" "}
          <strong>Đã phát hiện 1 khác biệt</strong> cho đoạn mã ví dụ dài 24 byte.
        </P>
        <List>
          <Item>
            Phần đuôi Solidity mặc định hiện thành 102 ký tự hex bắt đầu bằng{" "}
            <C>a2646970667358</C>.
          </Item>
          <Item>
            Với <C>bytecodeHash: &quot;none&quot;</C>, phần đuôi chỉ chứa phiên bản trình biên dịch
            và kết thúc bằng <C>000a</C>; nó cũng được nhận diện và hiện thành{" "}
            <C>a164736f6c6343</C> cộng với 3 byte phiên bản.
          </Item>
          <Item>
            Khi hai byte cuối không trỏ tới một map như vậy, không có gì bị cắt và toàn bộ đầu vào
            được so sánh như mã. Điều này áp dụng cho Vyper, hợp đồng biên dịch không kèm metadata
            và creation code có nối thêm tham số constructor.
          </Item>
          <Item>
            Đầu vào không được kiểm tra có phải hex hay không. Khoảng trắng hoặc ngắt dòng bên
            trong được so sánh như thể chúng là byte.
          </Item>
        </List>
        <P>
          Để có câu trả lời chặt chẽ, hãy so sánh toàn bộ chuỗi hex hoặc hash của chúng. Với
          Foundry, <C>cast code $ADDRESS --rpc-url $RPC_URL</C> in ra mã đã triển khai của một địa
          chỉ, và{" "}
          <ToolLink id="keccak-hash" locale="vi">
            công cụ Keccak-256
          </ToolLink>{" "}
          ở chế độ hex biến mỗi mã thành một hash 32 byte mà bạn có thể so bằng mắt.
        </P>
      </Section>

      <Section title="Cách dùng điển hình">
        <List>
          <Item>
            Trước và sau khi nâng cấp proxy, tìm cả hai implementation bằng{" "}
            <ToolLink id="proxy-implementation-checker" locale="vi">
              trình kiểm tra implementation proxy
            </ToolLink>
            , rồi lấy và so sánh chúng tại đây.
          </Item>
          <Item>
            Kiểm tra rằng cùng một hợp đồng đã được triển khai trên hai chain (lấy mã của từng địa
            chỉ bằng RPC của chain tương ứng và dán kết quả vào chế độ trực tiếp).
          </Item>
          <Item>
            So sánh bản build cục bộ với mã đã triển khai, dùng <C>deployedBytecode</C> từ
            artifact thay vì creation code.
          </Item>
        </List>
        <P>
          Để xem bản build còn cách giới hạn triển khai 24 KB bao xa, hãy dùng{" "}
          <ToolLink id="contract-size-calculator" locale="vi">
            trình tính kích thước hợp đồng
          </ToolLink>
          . Một giá trị 4 byte khác nhau bên trong dispatcher thường là function selector; hãy tra
          nó bằng{" "}
          <ToolLink id="function-selector" locale="vi">
            công cụ function selector
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Tại sao cùng một mã nguồn Solidity lại tạo ra bytecode khác nhau?",
      answer:
        "Trình biên dịch nối thêm một metadata hash, vốn thay đổi theo chú thích, đường dẫn tệp và thiết lập. Các giá trị immutable được đặt trong constructor, địa chỉ thư viện được liên kết, phiên bản trình biên dịch và thiết lập optimizer cũng làm thay đổi mã đã triển khai.",
    },
    {
      question: "Công cụ so sánh bytecode có bỏ qua metadata không?",
      answer:
        "Có, khi nó tìm thấy metadata. Công cụ đọc độ dài CBOR từ 2 byte cuối, kiểm tra rằng các byte phía trước bắt đầu bằng một map metadata Solidity, rồi hiển thị phần đuôi đó dưới dạng metadata và loại nó khỏi điểm tương đồng. Nếu không có phần đuôi nhận diện được, toàn bộ đầu vào được so sánh như mã.",
    },
    {
      question: "Tại sao điểm tương đồng lại thấp như vậy chỉ với một thay đổi nhỏ?",
      answer:
        "Các byte được so sánh theo vị trí. Chỉ một byte được chèn thêm hoặc bị xóa cũng đẩy lệch mọi thứ phía sau, nên phần còn lại của mã không còn thẳng hàng nữa dù không hề thay đổi.",
    },
    {
      question: "Công cụ này có gửi bytecode của tôi đi đâu không?",
      answer:
        "Chế độ Bytecode trực tiếp chạy hoàn toàn trong trình duyệt của bạn. Chế độ Lấy từ RPC gửi các yêu cầu eth_getCode cho hai địa chỉ từ trình duyệt của bạn tới RPC URL bạn nhập.",
    },
  ],
};
