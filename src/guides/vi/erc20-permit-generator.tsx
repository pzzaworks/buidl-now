import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every hash and error message below comes from src/lib/web3/permit.ts and is asserted in
// src/tools/__tests__/erc20-permit-generator-guide.test.tsx. The USDC domain separator
// equals DOMAIN_SEPARATOR() of USDC on Ethereum mainnet.

export const guide: ToolGuide = {
  heading: "Trình tạo typed data cho ERC-20 permit (EIP-2612)",
  features: [
    "Tạo typed data Permit theo EIP-2612 ở dạng JSON cho eth_signTypedData_v4",
    "Tính domain separator, struct hash của Permit và digest EIP-712",
    "Kiểm tra địa chỉ (kèm checksum EIP-55), giá trị uint256 và chain ID cho từng trường",
    "Ví dụ USDC trên Ethereum chỉ với một cú nhấp",
    "Đặt deadline thành 24 giờ kể từ bây giờ",
    "Đoạn mã viem ký trong ví và gọi permit()",
    "Không bao giờ yêu cầu private key",
  ],
  body: (
    <>
      <Section title="Tạo một permit để ký">
        <P>
          Điền domain của token (<strong>Tên token</strong>, <strong>Phiên bản</strong>,{" "}
          <strong>Chain ID</strong>, <strong>Địa chỉ hợp đồng token (verifyingContract)</strong>) và
          thông tin phê duyệt (<strong>Địa chỉ owner</strong>, <strong>Địa chỉ spender</strong>,{" "}
          <strong>Giá trị (đơn vị thô)</strong>, <strong>Nonce</strong>,{" "}
          <strong>Deadline (giây Unix)</strong>), rồi nhấn{" "}
          <strong>Tạo typed data và digest</strong>. <strong>Tải ví dụ USDC</strong> điền sẵn USDC
          trên Ethereum với một phê duyệt cho Permit2 của Uniswap và tạo kết quả ngay lập tức.
        </P>
        <P>Công cụ trả về:</P>
        <List>
          <Item>
            <strong>Digest EIP-712 (giá trị owner ký)</strong>, giá trị 32 byte mà ví sẽ ký;
          </Item>
          <Item>
            <strong>Domain Separator</strong>, để so sánh với <C>DOMAIN_SEPARATOR()</C> của
            token;
          </Item>
          <Item>
            <strong>Struct Hash của Permit</strong>, hash của chính phê duyệt đó;
          </Item>
          <Item>
            <strong>Typed data (JSON eth_signTypedData_v4)</strong>, sẵn sàng cho một yêu cầu gửi
            tới ví;
          </Item>
          <Item>một đoạn mã viem yêu cầu ví đã kết nối ký rồi gọi <C>permit()</C>.</Item>
        </List>
        <P>
          Công cụ không ký bất cứ thứ gì và không có ô nhập private key. Owner ký typed data trong
          ví của chính mình, và đoạn mã tách chữ ký thành <C>v</C>, <C>r</C> và <C>s</C> cho lời
          gọi hợp đồng.
        </P>
      </Section>

      <Section title="EIP-2612 permit hoạt động như thế nào">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-2612">EIP-2612</Ext> bổ sung{" "}
          <C>permit(owner, spender, value, deadline, v, r, s)</C> vào ERC-20. Thay vì gửi một giao
          dịch <C>approve</C>, owner ký một thông điệp{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-712">EIP-712</Ext>, và bất kỳ ai cũng có
          thể gửi nó lên. Token dựng lại digest, khôi phục người ký, kiểm tra đó có phải là owner
          không, kiểm tra deadline, dùng hết nonce và đặt allowance. Digest là:
        </P>
        <Pre label="Digest EIP-2612">{`
digest = keccak256(0x1901 || DOMAIN_SEPARATOR || hashStruct(Permit))

Permit(address owner,address spender,uint256 value,uint256 nonce,uint256 deadline)
EIP712Domain(string name,string version,uint256 chainId,address verifyingContract)
`}</Pre>
        <P>
          Với <strong>Tải ví dụ USDC</strong> (name <C>USD Coin</C>, version <C>2</C>, chain 1,
          owner <C>0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045</C>, spender{" "}
          <C>0x000000000022D473030F116dDEE9F6B43aC78BA3</C>, value <C>1000000000</C> (1.000
          USDC), nonce 0, deadline <C>1893456000</C>), công cụ in ra:
        </P>
        <Table
          caption="Các hash của ví dụ USDC"
          head={["Kết quả", "Giá trị"]}
          rows={[
            ["Type hash của Permit", <C key="v">0x6e71edae12b1b97f4d1f60370fef10105fa2faae0126114a169c64845d6126c9</C>],
            ["Domain Separator", <C key="v">0x06c37168a7db5138defc7866392bb87a741f9b3d104deb5094588ce041cae335</C>],
            ["Struct Hash của Permit", <C key="v">0x46764ace6c21974e5d7e3130aeeb83ec9985cc0754c64accc42a5a4707e9f73d</C>],
            ["Digest EIP-712", <C key="v">0xd0a23d61376c7d0d7dce4b2ae9a7199ca61d79cd8493daaaea5c7e366e66f830</C>],
          ]}
        />
        <P>
          Domain separator này chính là giá trị mà <C>DOMAIN_SEPARATOR()</C> của USDC trả về trên
          Ethereum mainnet. Để xem từng bước EIP-712 cho một struct bất kỳ, hãy dùng{" "}
          <ToolLink id="eip712-hasher" locale="vi">công cụ băm EIP-712</ToolLink>.
        </P>
      </Section>

      <Section title="Đặt domain thật chính xác">
        <P>
          Name và version được băm theo từng byte, và công cụ không cắt khoảng trắng của chúng.
          Chỉ một ký tự sai cũng cho ra domain separator khác, chữ ký sẽ khôi phục ra một địa chỉ
          khác, và <C>permit()</C> bị revert. Với ví dụ USDC:
        </P>
        <Table
          caption="Domain separator khi domain của USDC có giá trị sai"
          head={["Thay đổi", "Domain Separator"]}
          rows={[
            ["Đúng (USD Coin, 2, chain 1)", <C key="v">0x06c37168a7db5138defc7866392bb87a741f9b3d104deb5094588ce041cae335</C>],
            ["Version 1 thay vì 2", <C key="v">0x53af746ecdec49e555bd241cdef7a4e3f4012770364b774a3f9b60cc4ae63717</C>],
            ["Name USDC thay vì USD Coin", <C key="v">0xe6984e982685c9d14478427463a34399d82bb28b963be70b7da59d2d666963f5</C>],
            ["Chain ID 8453 thay vì 1", <C key="v">0x482341c5e8fa836a1bebe0ca8233192058cfaf2d09db7b338f9a268b29180a11</C>],
          ]}
        />
        <P>
          Hãy đọc các giá trị từ hợp đồng, không phải từ một danh sách token: <C>name()</C>,{" "}
          <C>version()</C> nếu token có hàm này, hoặc <C>eip712Domain()</C> theo{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-5267">EIP-5267</Ext>, vốn được các token
          OpenZeppelin gần đây triển khai. Hầu hết token <C>ERC20Permit</C> của OpenZeppelin dùng
          version <C>1</C>; USDC dùng <C>2</C>. Nếu Domain Separator của công cụ khớp với{" "}
          <C>DOMAIN_SEPARATOR()</C> của token thì domain đã đúng.
        </P>
      </Section>

      <Section title="Quy tắc của các trường và thông báo lỗi">
        <List>
          <Item>
            <strong>Value</strong> tính theo đơn vị nhỏ nhất của token: 1 USDC (6 chữ số thập
            phân) là <C>1000000</C>. Hãy đổi số lượng thông thường bằng{" "}
            <ToolLink id="token-decimals-converter" locale="vi">
              công cụ chuyển đổi decimals của token
            </ToolLink>
            . Giá trị tối đa,{" "}
            <C>115792089237316195423570985008687907853269984665640564039457584007913129639935</C>{" "}
            (2^256 - 1), là một phê duyệt không giới hạn.
          </Item>
          <Item>
            <strong>Nonce</strong> phải bằng <C>nonces(owner)</C> trên token ngay lúc này. Mỗi
            permit thành công sẽ tăng nó lên, nên chữ ký dùng nonce cũ sẽ không còn hiệu lực.
          </Item>
          <Item>
            <strong>Deadline</strong> là thời gian Unix tính bằng giây;{" "}
            <strong>Đặt thành 24 giờ kể từ bây giờ</strong> sẽ điền sẵn một giá trị. Giá trị tính
            bằng mili giây vẫn được chấp nhận nhưng sẽ là một ngày ở rất xa trong tương lai. Hãy
            kiểm tra nó bằng{" "}
            <ToolLink id="epoch-converter" locale="vi">bộ chuyển đổi epoch</ToolLink>.
          </Item>
          <Item>
            <strong>Địa chỉ</strong> có thể viết thường toàn bộ, khi đó công cụ sẽ tự thêm
            checksum, hoặc viết hoa thường lẫn lộn với checksum EIP-55 hợp lệ. Checksum sai sẽ bị
            từ chối.
          </Item>
        </List>
        <P>Mỗi lỗi đều nêu tên trường, ví dụ:</P>
        <Pre label="Thông báo lỗi">{`
Spender Address: enter a valid address (0x followed by 40 hex digits, with a correct checksum if mixed case).
Value (raw units): enter a whole number from 0 to 2^256 - 1.
Chain ID: enter a positive whole number, such as 1 for Ethereum.
`}</Pre>
      </Section>

      <Section title="Các token không tuân theo EIP-2612">
        <P>
          Không phải ERC-20 nào cũng có <C>permit</C>, và một số dùng thông điệp khác. DAI trên
          Ethereum mainnet ký <C>Permit(holder, spender, nonce, expiry, allowed)</C>, còn domain
          của UNI không có trường version. Công cụ này không tạo được cả hai loại đó. Với các
          token không có permit, Permit2 của Uniswap cần một lần approve thông thường cho hợp đồng
          Permit2 rồi sau đó dùng các thông điệp đã ký của riêng nó. Hãy kiểm tra mã nguồn của
          token trước khi dựa vào permit.
        </P>
      </Section>

      <Section title="Quyền riêng tư và an toàn">
        <P>
          Mọi thứ được tính toán trong trình duyệt của bạn; công cụ không gửi yêu cầu mạng nào và
          không đọc gì từ chuỗi. Điều đó cũng có nghĩa là nó không thể kiểm tra nonce hay domain
          giúp bạn, nên hãy tự đối chiếu chúng với hợp đồng.
        </P>
        <P>
          Một chữ ký permit có sức mạnh ngang một giao dịch approve, và owner ký nó mà không tốn
          phí gì, nên đây là mục tiêu lừa đảo phishing phổ biến. Trước khi ký, hãy kiểm tra
          spender, value và deadline trong hộp thoại của ví. Để kiểm tra một chữ ký sau đó, hãy{" "}
          <ToolLink id="ecdsa-signature" locale="vi">tách nó thành r, s và v</ToolLink> hoặc{" "}
          <ToolLink id="signature-verifier" locale="vi">xác minh ai đã ký nó</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Một chữ ký permit EIP-2612 chứa những gì?",
      answer:
        "Owner ký digest EIP-712 của Permit(owner, spender, value, nonce, deadline) trong domain của token: name, version, chain ID và địa chỉ của nó. Hàm permit của token dựng lại digest này, khôi phục người ký và đặt allowance nếu người ký là owner, nonce khớp và deadline chưa qua.",
    },
    {
      question: "Tại sao permit() bị revert vì chữ ký không hợp lệ?",
      answer:
        "Thường là do domain hoặc nonce sai. Hãy so sánh Domain Separator của công cụ với DOMAIN_SEPARATOR() của token; nếu chúng khác nhau thì name, version, chain ID hoặc địa chỉ token đang sai. Sau đó kiểm tra nonce có bằng nonces(owner) không và deadline có còn ở tương lai không.",
    },
    {
      question: "USDC dùng version nào cho permit?",
      answer:
        "USDC trên Ethereum dùng name USD Coin và version 2. Với chain ID 1 và địa chỉ USDC, kết quả là domain separator 0x06c37168a7db5138defc7866392bb87a741f9b3d104deb5094588ce041cae335, đúng bằng giá trị mà DOMAIN_SEPARATOR() của USDC trả về.",
    },
    {
      question: "Công cụ này có cần private key của tôi không?",
      answer:
        "Không. Nó chỉ tạo typed data và digest. Owner ký trong ví của chính mình bằng eth_signTypedData_v4, và đoạn mã viem đi kèm cho thấy cách yêu cầu chữ ký đó rồi gửi permit().",
    },
    {
      question: "Tôi có thể dùng nó cho permit của DAI không?",
      answer:
        "Không dùng được cho DAI trên Ethereum mainnet. DAI dùng một kiểu permit cũ hơn với holder, spender, nonce, expiry và một giá trị boolean allowed, nên typed data và digest khác với EIP-2612.",
    },
  ],
};
