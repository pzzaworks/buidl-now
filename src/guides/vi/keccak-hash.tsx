import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every hash below is asserted in src/tools/__tests__/keccak-hash-guide.test.tsx by
// typing the input into the real KeccakHashTool component (and, for the storage
// slot example, the AbiEncoderTool). The SHA3-256 values come from Node's crypto.

export const guide: ToolGuide = {
  heading: "Trình tính hash Keccak-256",
  features: [
    "Hash Keccak-256 đúng như Ethereum và keccak256 của Solidity sử dụng",
    "Chế độ Văn bản băm các byte UTF-8 của đầu vào, kể cả khi nó trông giống hex",
    "Chế độ Hex băm byte thô, có hoặc không có tiền tố 0x, và từ chối hex không hợp lệ",
    "Hash cập nhật ngay khi bạn gõ; đổi chế độ sẽ băm lại cùng đầu vào",
    "Sao chép hash 32 byte chỉ với một cú nhấp",
  ],
  body: (
    <>
      <Section title="Băm văn bản hoặc hex bằng Keccak-256">
        <P>
          Chọn <strong>Văn bản</strong> hoặc <strong>Hex</strong> ở phía trên, rồi gõ hoặc dán vào
          ô <strong>Đầu vào</strong>. Hash 32 byte xuất hiện trong trường{" "}
          <strong>Hash Keccak-256</strong> ngay khi bạn gõ, dưới dạng chuỗi hex có tiền tố{" "}
          <C>0x</C> kèm nút sao chép. <strong>Băm</strong> tính lại hash, <strong>Đặt lại</strong>{" "}
          xóa đầu vào và đầu ra, còn việc chuyển giữa Văn bản và Hex sẽ băm lại nội dung đang có
          trong ô theo chế độ mới.
        </P>
        <P>
          Hash được tính ngay trong trình duyệt của bạn bằng{" "}
          <Ext href="https://viem.sh/docs/utilities/keccak256">keccak256 của viem</Ext>, chính là
          hàm mà các thư viện Ethereum sử dụng. Không có gì được gửi qua mạng, nên bạn có thể yên
          tâm băm cả những dữ liệu mà bạn sẽ không dán vào một trang web có backend.
        </P>
      </Section>

      <Section title="Chế độ Văn bản và chế độ Hex">
        <P>
          Hash được tính trên byte, nên chế độ quyết định đầu vào của bạn đại diện cho những byte
          nào. Chế độ Văn bản dùng mã hóa UTF-8 của các ký tự; chế độ Hex đọc đầu vào như các chữ
          số hex, hai chữ số cho mỗi byte. Cùng tám ký tự cho ra hai hash khác nhau:
        </P>
        <Table
          caption="Ví dụ đầu vào và hash Keccak-256 của chúng"
          head={["Chế độ", "Đầu vào", "Keccak-256"]}
          rows={[
            ["Văn bản", <C key="i">Hello, World!</C>, <C key="h">0xacaf3289d7b601cbd114fb36c4d29c85bbfd5e133f14cb355c3fd8d99367964f</C>],
            ["Văn bản", <C key="i">transfer(address,uint256)</C>, <C key="h">0xa9059cbb2ab09eb219583f4a59a5d0623ade346d962bcd4e46b11da047c9049b</C>],
            ["Văn bản", <C key="i">deadbeef</C>, <C key="h">0x9f24c52e0fcd1ac696d00405c3bd5adc558c48936919ac5ab3718fcb7d70f93f</C>],
            ["Hex", <C key="i">0xdeadbeef</C>, <C key="h">0xd4fd4e189132273036449fc9e11198c739161b4c0116a9a2dccdfa1c492006f1</C>],
          ]}
        />
        <P>
          Hàng thứ hai chính là nguồn gốc của function selector: 4 byte đầu tiên,{" "}
          <C>0xa9059cbb</C>, là selector của <C>transfer(address,uint256)</C>.
        </P>
        <SubSection title="Chi tiết về bộ phân tích hex">
          <List>
            <Item>
              Tiền tố <C>0x</C> là tùy chọn: <C>deadbeef</C> và <C>0xdeadbeef</C> cho cùng một
              hash, và chữ số viết hoa cũng được chấp nhận.
            </Item>
            <Item>
              Khoảng trắng và ngắt dòng ở trước và sau chuỗi hex được bỏ qua, nhưng ở bên trong thì
              không.
            </Item>
            <Item>
              Hex không hợp lệ bị từ chối kèm thông báo lỗi và không có hash. Những đầu vào như{" "}
              <C>zz</C> hay <C>0xde ad</C> (có khoảng trắng) hiển thị{" "}
              <em>
                Hex không hợp lệ. Chỉ dùng các chữ số 0-9 và a-f, tiền tố 0x là tùy chọn và không
                có khoảng trắng. Để hash dưới dạng chuỗi, hãy chuyển sang Văn bản.
              </em>
            </Item>
            <Item>
              Số chữ số lẻ cũng bị từ chối, vì nó không tạo thành các byte trọn vẹn:{" "}
              <C>0xabc</C> hiển thị{" "}
              <em>
                Hex không hợp lệ: đầu vào có số chữ số lẻ nên không tạo thành các byte trọn vẹn.
                Hãy thêm số 0 ở đầu nếu bạn muốn như vậy.
              </em>{" "}
              Nhập <C>0x0abc</C> để băm các byte <C>0a bc</C>.
            </Item>
          </List>
        </SubSection>
        <SubSection title="Văn bản trông giống hex">
          <P>
            Chế độ Văn bản luôn băm đúng các ký tự bạn đã gõ. Văn bản <C>0xdeadbeef</C> gồm 10 ký
            tự, nên nó cho ra{" "}
            <C>0x4f440a001006a49f24a7de53c04eca3f79aef851ac58e460c9630d044277c8b0</C>, chứ không phải
            hash của 4 byte <C>0xd4fd4e18...</C> mà chế độ Hex cho ra. Hãy để ý điều này trong mã:{" "}
            <C>toBytes</C> của viem đọc chuỗi bắt đầu bằng <C>0x</C> như hex, nên hãy dùng{" "}
            <C>stringToBytes</C> cho văn bản.
          </P>
        </SubSection>
        <SubSection title="Băm đầu vào rỗng">
          <P>
            Ô trống thì không hiển thị hash. Để lấy hash của không byte nào, hãy nhập <C>0x</C>, vốn
            được phân tích thành dữ liệu rỗng:
          </P>
          <Pre label="keccak256 của đầu vào rỗng">{`
0xc5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470
`}</Pre>
          <P>
            Bạn sẽ gặp giá trị này on-chain: đó là code hash của một tài khoản tồn tại nhưng không
            có mã, như <C>EXTCODEHASH</C> trả về.
          </P>
        </SubSection>
      </Section>

      <Section title="Keccak-256 không phải là SHA3-256">
        <P>
          Ethereum chọn Keccak trước khi NIST hoàn tất chuẩn SHA-3.{" "}
          <Ext href="https://csrc.nist.gov/pubs/fips/202/final">FIPS 202</Ext>, phiên bản SHA-3
          cuối cùng, giữ lại{" "}
          <Ext href="https://keccak.team/keccak.html">phép hoán vị Keccak</Ext> nhưng thay đổi cách
          đệm, nên SHA3-256 và Keccak-256 trả về hash khác nhau cho cùng một đầu vào. Cả hai đều
          dài 256 bit, nên sự nhầm lẫn này rất dễ bị bỏ sót:
        </P>
        <Table
          caption="So sánh Keccak-256 và SHA3-256"
          head={["Đầu vào", "Keccak-256 (Ethereum)", "SHA3-256 (FIPS 202)"]}
          rows={[
            [<C key="i">abc</C>, <C key="k">0x4e03657aea45a94fc7d47ba826c8d667c0d1e6e33a64a036ec44f58fa12d6c45</C>, <C key="s">3a985da74fe225b2045c172d6bd390bd855f086e3e9d525b46bfe24511431532</C>],
            ["rỗng", <C key="k">0xc5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470</C>, <C key="s">a7ffc6f8bf1ed76651c14756a061d662f580ff4de43b49fa82d80a4b80f8434a</C>],
          ]}
        />
        <P>
          <Ext href="https://docs.soliditylang.org/en/latest/units-and-global-variables.html#mathematical-and-cryptographic-functions">
            keccak256
          </Ext>{" "}
          của Solidity và opcode <C>KECCAK256</C> của EVM (từng có tên <C>SHA3</C>) đều là
          Keccak-256. Một hàm thư viện tên <C>sha3_256</C>, hay{" "}
          <C>crypto.createHash(&quot;sha3-256&quot;)</C> của Node, là phiên bản FIPS và sẽ không
          khớp với Ethereum.
        </P>
      </Section>

      <Section title="Ethereum dùng Keccak-256 ở đâu">
        <List>
          <Item>
            <strong>Selector của hàm và lỗi</strong>: 4 byte đầu tiên của hash chữ ký.{" "}
            <ToolLink id="function-selector" locale="vi">
              Trình tính function selector
            </ToolLink>{" "}
            cắt sẵn phần đó cho bạn.
          </Item>
          <Item>
            <strong>Topic của event</strong>: topic0 của một log là toàn bộ hash của chữ ký event;
            xem{" "}
            <ToolLink id="event-topic" locale="vi">
              trình tính event topic
            </ToolLink>
            .
          </Item>
          <Item>
            <strong>Địa chỉ</strong>: địa chỉ tài khoản là 20 byte cuối của hash khóa công khai (
            <ToolLink id="private-key-to-address" locale="vi">
              khóa riêng sang địa chỉ
            </ToolLink>
            ), và checksum EIP-55 viết hoa các chữ cái dựa trên hash của địa chỉ viết thường (
            <ToolLink id="address-checksum" locale="vi">
              checksum địa chỉ
            </ToolLink>
            ).
          </Item>
          <Item>
            <strong>Storage slot</strong>: giá trị của mapping nằm tại hash của khóa và slot của
            mapping (
            <ToolLink id="contract-storage-slot" locale="vi">
              trình tính storage slot
            </ToolLink>
            ).
          </Item>
          <Item>
            <strong>Chữ ký và triển khai</strong>: dữ liệu có kiểu EIP-712 (
            <ToolLink id="eip712-hasher" locale="vi">
              trình băm EIP-712
            </ToolLink>
            ) và địa chỉ CREATE2 (
            <ToolLink id="create2-address-predictor" locale="vi">
              trình dự đoán CREATE2
            </ToolLink>
            ) được tạo từ các hash Keccak-256 lồng nhau.
          </Item>
        </List>
      </Section>

      <Section title="Tái tạo keccak256(abi.encode(...))">
        <P>
          Solidity băm byte, nên để khớp với <C>keccak256(abi.encode(a, b))</C> bạn phải băm đúng
          các byte mà hợp đồng băm. Hãy mã hóa các giá trị trước, rồi băm kết quả ở chế độ Hex. Ví
          dụ, storage slot của <C>balances[0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045]</C>{" "}
          trong một <C>mapping(address =&gt; uint256)</C> ở slot 0:
        </P>
        <List ordered>
          <Item>
            Trong{" "}
            <ToolLink id="abi-encoder" locale="vi">
              bộ mã hóa ABI
            </ToolLink>
            , mã hóa các kiểu <C>address,uint256</C> với giá trị{" "}
            <C>[&quot;0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045&quot;, 0]</C>.
          </Item>
          <Item>Dán dữ liệu đã mã hóa vào đây ở chế độ Hex.</Item>
        </List>
        <Pre label="Khóa và slot đã mã hóa, rồi đến hash">{`
0x000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045
  0000000000000000000000000000000000000000000000000000000000000000

keccak256 = 0xfca351f4d96129454cfc8ef7930b638ac71fea35eb69ee3b8d959496beb04a33
`}</Pre>
        <P>
          <C>abi.encodePacked</C> nối các giá trị mà không đệm, nên byte và hash của nó khác với{" "}
          <C>abi.encode</C>. Hãy tự dựng các byte packed (với một <C>string</C>, chế độ Văn bản cho
          ra đúng các byte đó) và cẩn thận với va chạm:{" "}
          <C>abi.encodePacked(&quot;ab&quot;, &quot;c&quot;)</C> và{" "}
          <C>abi.encodePacked(&quot;a&quot;, &quot;bc&quot;)</C> có cùng byte và cùng hash.
        </P>
      </Section>

      <Section title="Lỗi thường gặp">
        <List>
          <Item>
            <strong>Băm hex như văn bản.</strong> <C>deadbeef</C> và <C>0xdeadbeef</C> ở chế độ
            Văn bản là 8 và 10 ký tự, không phải 4 byte. Hãy dùng chế độ Hex cho dữ liệu vốn đã là
            byte.
          </Item>
          <Item>
            <strong>Ký tự vô hình.</strong> Chữ hoa chữ thường, khoảng trắng và một dấu ngắt dòng ở
            cuối đều làm thay đổi hash: <C>hello</C> cho <C>0x1c8aff95...</C>, <C>Hello</C> cho{" "}
            <C>0x06b3dfae...</C>.
          </Item>
        </List>
      </Section>

      <Section title="Tính trong mã">
        <Pre label="TypeScript (viem)">{`
import { keccak256, stringToBytes, hexToBytes } from "viem";

keccak256(stringToBytes("Hello, World!")); // 0xacaf3289...7964f, always UTF-8
keccak256(hexToBytes("0xdeadbeef"));       // 0xd4fd4e18...006f1, raw bytes
`}</Pre>
        <P>
          Trong ethers v6, <C>id(text)</C> là <C>keccak256(toUtf8Bytes(text))</C>, còn{" "}
          <C>keccak256(bytesLike)</C> băm byte. Trong Solidity:
        </P>
        <Pre label="Solidity">{`
bytes32 h1 = keccak256(bytes("Hello, World!"));
bytes32 h2 = keccak256(abi.encode(account, uint256(0)));
`}</Pre>
        <P>
          Với checksum MD5, SHA-1 và SHA-256, hãy dùng{" "}
          <ToolLink id="hash-generator" locale="vi">
            bộ tạo hash
          </ToolLink>
          . Các công cụ khác cho việc làm hợp đồng có trong{" "}
          <PageLink href="/?category=web3" locale="vi">
            công cụ cho nhà phát triển Web3
          </PageLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Keccak-256 có giống SHA-3 không?",
      answer:
        "Không. Ethereum dùng Keccak-256 nguyên bản, còn SHA3-256 trong FIPS 202 dùng cách đệm khác, nên hai thuật toán cho hash khác nhau với cùng một đầu vào. Ví dụ, hash của đầu vào rỗng là 0xc5d24601...5d85a470 với Keccak-256 và a7ffc6f8...80f8434a với SHA3-256.",
    },
    {
      question: "Tôi nên băm đầu vào dưới dạng văn bản hay hex?",
      answer:
        "Dùng Văn bản cho chuỗi như chữ ký hàm hoặc thông điệp, vốn được băm dưới dạng UTF-8. Dùng Hex cho dữ liệu vốn đã là byte, như giá trị đã mã hóa ABI hoặc một địa chỉ, vì khi đó các chữ số hex đại diện cho byte chứ không phải ký tự.",
    },
    {
      question: "Hash Keccak-256 của chuỗi rỗng là gì?",
      answer:
        "0xc5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470. Trong công cụ này, ô trống không hiển thị gì, nên hãy nhập 0x để băm không byte nào. Giá trị này cũng là code hash của một tài khoản tồn tại nhưng không có mã.",
    },
    {
      question: "Làm sao khớp với keccak256(abi.encode(...)) của Solidity tại đây?",
      answer:
        "Mã hóa các giá trị bằng bộ mã hóa ABI với đúng các kiểu mà hợp đồng dùng, rồi dán chuỗi hex đã mã hóa vào công cụ này ở chế độ Hex. Với abi.encodePacked, hãy dựng các byte không đệm, vì mã hóa packed và mã hóa chuẩn cho hash khác nhau.",
    },
  ],
};
