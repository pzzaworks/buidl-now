import type { ToolGuide } from "@/guides/types";
import {
  C,
  Ext,
  Item,
  List,
  P,
  PageLink,
  Pre,
  Section,
  SubSection,
  Table,
  ToolLink,
} from "@/guides/blocks";

// Every decoded value, hash and sender below is asserted in
// src/tools/__tests__/transaction-decoder-guide.test.tsx. The legacy example is the
// signed transaction from EIP-155; the EIP-1559 one is signed with the demo private
// key 1, a trivially guessable key that must never hold funds.

const eip155Tx =
  "0xf86c098504a817c800825208943535353535353535353535353535353535353535880de0b6b3a76400008025a028ef61340bd939bc2195fe537567866003e1a15d3c71ff63e1590620aa636276a067cbe9d8997f761aecb703304b3800ccf555c9f3dc64214b297fb1966a3b6d83";

const eip1559Tx =
  "0x02f87201808459682f008506fc23ac008252089470997970c51812dc3a010c7d01b50e0d17dc79c8872386f26fc1000080c080a0ddcfb945dacf4064a94cea87eaaad560399f50c5eb534c9ee1d72f3142ae4f31a039348e33624cd313014bc7c0b719a920446f29fe0e4a7c540349400978165f41";

export const guide: ToolGuide = {
  heading: "Trình giải mã giao dịch Ethereum",
  features: [
    "Giải mã giao dịch Ethereum đã tuần tự hóa, đã ký hoặc chưa ký, bằng parseTransaction của viem",
    "Các envelope legacy (có hoặc không có chain id EIP-155), EIP-2930, EIP-1559, EIP-4844 và EIP-7702",
    "Khôi phục người gửi (Địa chỉ gửi (from)) và tính hash giao dịch của giao dịch đã ký",
    "Hiển thị loại, chain id, người nhận với checksum EIP-55, giá trị theo wei và ETH, calldata, nonce và gas limit",
    "Gas price theo wei và gwei cho legacy và EIP-2930, max fee và priority fee theo gwei cho EIP-1559 trở về sau, kể cả phí bằng 0",
    "Hiển thị lỗi phân tích của viem khi đầu vào không phải giao dịch hợp lệ",
  ],
  body: (
    <>
      <Section title="Giải mã một giao dịch thô">
        <P>
          Dán một giao dịch đã tuần tự hóa (chuỗi hex <C>0x</C> mà bạn truyền cho{" "}
          <C>eth_sendRawTransaction</C>, hoặc giao dịch thô mà block explorer hay ví xuất ra) vào{" "}
          <strong>Giao dịch thô (Hex)</strong> rồi nhấn <strong>Giải mã giao dịch</strong>. Dưới{" "}
          <strong>Các trường giao dịch đã giải mã</strong>, công cụ hiển thị hash giao dịch, loại,
          chain ID, người gửi, người nhận, giá trị theo wei và theo ETH, calldata, nonce, gas limit
          và các trường phí thuộc về loại giao dịch đó.
        </P>
        <P>
          Hãy dùng nó để kiểm tra thứ mà ví hoặc script sắp phát lên mạng trước khi bạn gửi, hoặc
          để đọc lại một giao dịch mà bạn chỉ có dưới dạng hex. Việc giải mã diễn ra trong trình
          duyệt của bạn bằng{" "}
          <Ext href="https://viem.sh/docs/utilities/parseTransaction">parseTransaction của viem</Ext>
          ; công cụ không gửi yêu cầu mạng nào, nên nó không thể cho bạn biết giao dịch đã được
          đưa vào block hay chưa, hay liệu nó có thành công không.
        </P>
        <P>
          Một giao dịch đã tuần tự hóa không có trường người gửi. Với giao dịch đã ký, công cụ khôi
          phục người gửi từ chữ ký và hiển thị nó là <strong>Địa chỉ gửi (from)</strong>, đồng thời hiển
          thị <strong>Hash giao dịch</strong>, tức hash Keccak-256 của các byte đã ký (xem bên
          dưới). Giao dịch chưa ký không có cả hai, nên công cụ báo{" "}
          <C>Giao dịch chưa ký: không có chữ ký thì không có người gửi để khôi phục và không có
          hash giao dịch.</C> Calldata được hiển thị dưới dạng hex thô, không được giải mã thành
          lời gọi hàm.
        </P>
      </Section>

      <Section title="Ví dụ minh họa: giao dịch thử nghiệm EIP-155">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-155">Đặc tả EIP-155</Ext> kết thúc bằng
          một ví dụ đã ký: nonce 9, gas price 20 gwei, 21.000 gas và 1 ETH gửi tới{" "}
          <C>0x3535...3535</C> trên chain 1.
        </P>
        <Pre label="Đầu vào">{eip155Tx}</Pre>
        <Pre label="Đã giải mã">{`
Transaction Hash   0x33469b22e9f636356c4160a87eb19df52b7412e8eac32a4a55ffe88ea8350788
Type               legacy
Chain ID           1
From Address       0x9d8A62f656a8d1615C1294fd71e9CFb3E4855A4F
To Address         0x3535353535353535353535353535353535353535
Value (Wei)        1000000000000000000
Value (ETH)        1
Data               0x
Nonce              9
Gas Limit          21000
Gas Price (Wei)    20000000000
Gas Price (Gwei)   20
`}</Pre>
        <P>
          Một giao dịch chuyển 0,01 ETH theo EIP-1559, được ký bằng private key demo{" "}
          <C>0x0000000000000000000000000000000000000000000000000000000000000001</C> (một key demo
          dễ đoán đến mức tầm thường, tuyệt đối không bao giờ được chứa tiền) giải mã ra loại{" "}
          <C>eip1559</C>, giá trị <C>10000000000000000</C> wei, <strong>Max Fee Per Gas</strong>{" "}
          <C>30 gwei</C> và <strong>Max Priority Fee</strong> <C>1.5 gwei</C>. Người gửi là địa chỉ
          của key demo và người nhận được hiển thị kèm checksum EIP-55:
        </P>
        <Pre label="Đầu vào EIP-1559">{eip1559Tx}</Pre>
        <Pre label="Đã giải mã (trích đoạn)">{`
Transaction Hash   0xfb6310730614acb27f9395a142d9b1af6883b1ecb060691f40ecb5b0ab11ee76
From Address       0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf
To Address         0x70997970C51812dc3A010C7d01b50e0d17dc79C8
`}</Pre>
      </Section>

      <Section title="Các loại giao dịch và cách mã hóa">
        <P>
          Giao dịch legacy là một danh sách{" "}
          <Ext href="https://ethereum.org/en/developers/docs/data-structures-and-encoding/rlp/">RLP</Ext>{" "}
          thuần, nên byte đầu tiên của nó là <C>0xc0</C> hoặc cao hơn (ví dụ trên bắt đầu bằng{" "}
          <C>0xf8</C>). Kể từ{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-2718">EIP-2718</Ext>, các giao dịch mới hơn
          là một byte loại theo sau là payload RLP của loại đó. Công cụ báo loại giao dịch theo tên
          mà viem dùng:
        </P>
        <Table
          head={["Byte đầu tiên", "Loại hiển thị", "Các trường phí hiển thị", "Đặc tả"]}
          rows={[
            ["0xc0 đến 0xff", <C key="t">legacy</C>, "Gas Price (Wei), Gas Price (Gwei)", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-155">EIP-155</Ext>],
            ["0x01", <C key="t">eip2930</C>, "Gas Price (Wei), Gas Price (Gwei)", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-2930">EIP-2930</Ext>],
            ["0x02", <C key="t">eip1559</C>, "Max Fee Per Gas, Max Priority Fee", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-1559">EIP-1559</Ext>],
            ["0x03", <C key="t">eip4844</C>, "Max Fee Per Gas, Max Priority Fee", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-4844">EIP-4844</Ext>],
            ["0x04", <C key="t">eip7702</C>, "Max Fee Per Gas, Max Priority Fee", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-7702">EIP-7702</Ext>],
          ]}
        />
        <P>
          Chỉ các trường chung cho mọi loại mới được hiển thị. Access list (EIP-2930 trở về sau),
          blob fee và blob hash (EIP-4844), authorization list (EIP-7702) và các giá trị chữ ký{" "}
          <C>v</C>, <C>r</C> và <C>s</C> được phân tích nhưng không hiển thị; chữ ký được dùng để
          khôi phục người gửi.
        </P>
        <SubSection title="Chain ID và EIP-155">
          <P>
            Giao dịch có kiểu mang chain id như một trường riêng. Giao dịch legacy mã hóa nó trong
            giá trị <C>v</C> của chữ ký: <C>v = chainId * 2 + 35</C> hoặc <C>+ 36</C>. Ví dụ có{" "}
            <C>v = 0x25</C> (37), tức chain 1. Một giao dịch legacy được ký trước EIP-155, với{" "}
            <C>v</C> là 27 hoặc 28, không có chain id; nó hợp lệ trên mọi chain vẫn chấp nhận loại
            giao dịch này, và trường <strong>Chain ID</strong> để trống.
          </P>
        </SubSection>
      </Section>

      <Section title="Trường hợp đặc biệt và lỗi">
        <List>
          <Item>
            <strong>Phí bằng 0 vẫn được hiển thị.</strong> viem bỏ qua phí bằng 0 trong giao dịch
            đã phân tích, nhưng công cụ vẫn hiển thị mọi trường phí của loại đó: priority fee bằng
            0 hiển thị <C>0 gwei</C> và gas price legacy bằng 0 hiển thị <C>0</C>.
          </Item>
          <Item>
            <strong>Tạo hợp đồng.</strong> Giao dịch không có người nhận sẽ triển khai một hợp
            đồng: <strong>Địa chỉ nhận (to)</strong> để trống và <strong>Dữ liệu</strong> chứa init code.
          </Item>
          <Item>
            <strong>Người nhận có checksum.</strong> Người nhận được mã hóa bằng chữ thường, và
            công cụ hiển thị nó ở dạng có checksum EIP-55, giống như{" "}
            <ToolLink id="address-checksum" locale="vi">
              công cụ checksum địa chỉ
            </ToolLink>
            .
          </Item>
          <Item>
            <strong>Không phải giao dịch.</strong> Đầu vào không phân tích được sẽ hiển thị thông
            báo riêng của viem sau <C>Lỗi:</C>. Với <C>0x1234</C> đó là{" "}
            <C>Serialized transaction type &quot;0x12&quot; is invalid.</C>, vì <C>0x12</C> không
            phải byte loại đã biết. Một giao dịch bị cắt cụt sẽ liệt kê các thuộc tính còn thiếu.
          </Item>
          <Item>
            <strong>Hash giao dịch không phải là giao dịch.</strong> Hash 32 byte hiển thị trên
            explorer không thể giải mã được; bạn cần toàn bộ các byte đã tuần tự hóa.
          </Item>
          <Item>
            <strong>Giao dịch blob có sidecar.</strong> Một giao dịch EIP-4844 ở dạng mạng mang
            theo blob, commitment và proof sau payload đã ký. Hash chỉ bao gồm giao dịch đã ký, nên
            công cụ hash nó mà không có sidecar.
          </Item>
          <Item>
            <strong>Chữ ký không hợp lệ.</strong> Nếu không thể khôi phục từ các giá trị chữ ký, ví
            dụ <C>r</C> nằm ngoài bậc của đường cong, hash vẫn được hiển thị và{" "}
            <strong>Địa chỉ gửi (from)</strong> để trống kèm <C>Không thể khôi phục người gửi:</C> theo
            sau là lý do.
          </Item>
        </List>
      </Section>

      <Section title="Cách suy ra người gửi và hash">
        <P>
          Hash giao dịch là keccak256 của các byte đã ký được tuần tự hóa. Công cụ{" "}
          <ToolLink id="keccak-hash" locale="vi">
            hash Keccak-256
          </ToolLink>{" "}
          ở chế độ Hex cho ra cùng giá trị với ví dụ EIP-155,{" "}
          <C>0x33469b22e9f636356c4160a87eb19df52b7412e8eac32a4a55ffe88ea8350788</C>. Người gửi
          được khôi phục từ chữ ký trên payload chưa ký, chính là việc công cụ làm với viem:
        </P>
        <Pre label="TypeScript (viem)">{`
import { keccak256, parseTransaction, recoverTransactionAddress } from "viem";

const tx = parseTransaction(raw);          // the fields the tool shows
const hash = keccak256(raw);               // the transaction hash
const from = await recoverTransactionAddress({ serializedTransaction: raw });
// EIP-155 example: 0x9d8A62f656a8d1615C1294fd71e9CFb3E4855A4F
// EIP-1559 example: 0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf (demo key 1)
`}</Pre>
        <P>
          Trong ethers v6, <C>Transaction.from(raw)</C> phân tích các byte và cung cấp{" "}
          <C>from</C> cùng <C>hash</C> cho giao dịch đã ký.
        </P>
      </Section>

      <Section title="Công cụ liên quan">
        <P>
          Tra cứu hàm đứng sau bốn byte đầu của calldata bằng{" "}
          <ToolLink id="method-id-finder" locale="vi">
            trình tìm method ID
          </ToolLink>
          , và giải mã các đối số theo sau bằng{" "}
          <ToolLink id="abi-encoder" locale="vi">
            bộ mã hóa và giải mã ABI
          </ToolLink>
          . Chuyển đổi số lượng wei và gwei bằng{" "}
          <ToolLink id="eth-unit-converter" locale="vi">
            trình chuyển đổi đơn vị ETH
          </ToolLink>
          . Nếu một giao dịch thất bại on-chain,{" "}
          <ToolLink id="revert-reason-decoder" locale="vi">
            trình giải mã lý do revert
          </ToolLink>{" "}
          sẽ giải thích nguyên nhân. Thêm nhiều công cụ khác trong{" "}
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
      question: "Làm thế nào để giải mã một giao dịch Ethereum thô?",
      answer:
        "Dán chuỗi hex 0x vào trình giải mã và nhấn Giải mã giao dịch. Công cụ phân tích danh sách RLP hoặc envelope có kiểu bằng parseTransaction của viem và hiển thị loại, chain id, người nhận, giá trị, calldata, nonce, gas limit và các trường phí, cùng với người gửi và hash giao dịch nếu giao dịch đã được ký. Trong code, parseTransaction của viem hoặc Transaction.from của ethers làm điều tương tự.",
    },
    {
      question: "Làm sao trình giải mã biết được địa chỉ From?",
      answer:
        "Giao dịch đã tuần tự hóa không có trường from: người gửi được khôi phục từ chữ ký bằng recoverTransactionAddress của viem, giống như Transaction.from(raw).from của ethers. Giao dịch chưa ký không có chữ ký, nên trình giải mã không hiển thị người gửi hay hash cho nó.",
    },
    {
      question: "Làm sao biết một giao dịch thô thuộc loại nào?",
      answer:
        "Hãy nhìn byte đầu tiên. 0x01 là EIP-2930, 0x02 là EIP-1559, 0x03 là EIP-4844 và 0x04 là EIP-7702. Byte đầu tiên từ 0xc0 trở lên nghĩa là một danh sách RLP legacy. Trình giải mã hiển thị loại là legacy, eip2930, eip1559, eip4844 hoặc eip7702.",
    },
    {
      question: "Làm thế nào để lấy hash giao dịch từ hex của giao dịch thô?",
      answer:
        "Hash là keccak256 của toàn bộ giao dịch đã ký được tuần tự hóa. Trình giải mã hiển thị nó là Hash giao dịch cho mọi giao dịch đã ký; trong code, hãy gọi keccak256(raw) trong viem.",
    },
    {
      question: "Trình giải mã giao dịch có gửi giao dịch của tôi đi đâu không?",
      answer:
        "Không. Việc phân tích chạy trong trình duyệt của bạn và công cụ không gửi yêu cầu mạng nào. Nó cũng không thể phát giao dịch lên mạng hay kiểm tra xem giao dịch đã được đưa vào block chưa.",
    },
  ],
};
