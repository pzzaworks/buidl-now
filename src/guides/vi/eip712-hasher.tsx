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

// Every hash below is asserted in src/lib/__tests__/eip712-guide.test.ts: the Mail
// values against the EIP-712 reference implementation (assets/eip-712/Example.js),
// the USDC domain separator against DOMAIN_SEPARATOR() read from mainnet.

export const guide: ToolGuide = {
  heading: "Công cụ tính hash dữ liệu có kiểu EIP-712",
  features: [
    "Domain separator, struct hash và digest cuối cùng 0x1901 theo EIP-712",
    "Hiển thị chuỗi kiểu của domain, chuỗi kiểu của primary type và type hash của nó",
    "Tự suy ra EIP712Domain từ các trường domain khi phần types không khai báo nó",
    "Hỗ trợ struct lồng nhau, mảng, string, bytes, bytesN, số nguyên, address và bool",
    "Thông báo lỗi nêu rõ tên trường bị thiếu hoặc sai kiểu",
    "Ví dụ Mail EIP-712 từ đặc tả, tải chỉ với một cú nhấp",
  ],
  body: (
    <>
      <Section title="Băm dữ liệu có kiểu EIP-712">
        <P>
          Dán bốn phần của một payload <C>signTypedData</C>: JSON <strong>Domain (JSON)</strong>,
          JSON <strong>Types (JSON)</strong>, JSON <strong>Message (JSON)</strong> và{" "}
          <strong>Primary Type</strong> (struct được ký, chẳng hạn <C>Permit</C> hoặc{" "}
          <C>Mail</C>). Nhấn <strong>Tính hash</strong> để nhận domain separator (bước 1), struct
          hash của message (bước 2) và digest cuối cùng mà ví sẽ ký (bước 3), cùng với chuỗi kiểu
          của domain, chuỗi kiểu của primary type và type hash của nó. Hãy so sánh từng giá trị
          với giá trị mà hợp đồng của bạn tính ra để tìm chỗ chữ ký bị sai.
        </P>
        <P>
          Bạn có thể bỏ <C>EIP712Domain</C> ra khỏi phần types; khi đó công cụ sẽ tự dựng nó từ
          các trường domain bạn đã điền. Số nguyên có thể là số JSON, chuỗi thập phân hoặc chuỗi
          hex 0x (hãy dùng chuỗi cho giá trị lớn hơn 2^53). Việc băm diễn ra ngay trong trình
          duyệt của bạn bằng{" "}
          <Ext href="https://viem.sh/docs/utilities/hashTypedData">viem</Ext>, không có lệnh gọi
          mạng nào; công cụ không gửi đi hay lưu trữ dữ liệu của bạn. Nó chỉ băm: nó không ký và
          không khôi phục người ký.
        </P>
      </Section>

      <Section title="Digest EIP-712 được tạo ra như thế nào">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-712">Đặc tả EIP-712</Ext> định nghĩa ba
          bước lồng nhau:
        </P>
        <Pre label="EIP-712">{`
digest          = keccak256("\\x19\\x01" ‖ domainSeparator ‖ hashStruct(message))
domainSeparator = hashStruct(eip712Domain)
hashStruct(s)   = keccak256(typeHash ‖ encodeData(s))
typeHash        = keccak256(encodeType(typeOf(s)))
`}</Pre>
        <SubSection title="Bước 1: domain separator">
          <P>
            Bản thân domain cũng là một struct, <C>EIP712Domain</C>, được băm bằng{" "}
            <C>hashStruct</C>. Nó gắn một chữ ký với một ứng dụng, một phiên bản, một chain và một
            hợp đồng duy nhất, nên chữ ký dành cho testnet hoặc cho một hợp đồng khác không thể bị
            phát lại (replay).
          </P>
        </SubSection>
        <SubSection title="Bước 2: typeHash và encodeData">
          <P>
            Type hash là keccak256 của chuỗi kiểu, ví dụ{" "}
            <C>Permit(address owner,address spender,uint256 value,uint256 nonce,uint256 deadline)</C>.
            Sau đó encodeData ghi mỗi trường thành một word 32 byte theo đúng thứ tự mà kiểu liệt
            kê, và keccak256 của type hash cộng với các word đó chính là struct hash.
          </P>
        </SubSection>
        <SubSection title="Bước 3: tiền tố 0x1901 và digest cuối cùng">
          <P>
            EIP-712 là một phiên bản của chuẩn dữ liệu được ký{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-191">ERC-191</Ext>: <C>0x19</C> đánh dấu
            dữ liệu được ký không thể là một giao dịch RLP hợp lệ, và byte phiên bản <C>0x01</C>{" "}
            cho biết 32 byte tiếp theo là một domain separator. Digest là keccak256 của 66 byte đó
            cộng với struct hash 32 byte.
          </P>
        </SubSection>
      </Section>

      <Section title="Các trường của EIP712Domain (và những trường có thể bỏ qua)">
        <Table
          head={["Trường", "Kiểu", "Ý nghĩa"]}
          rows={[
            [<C key="c">name</C>, "string", "Tên của ứng dụng hoặc giao thức"],
            [<C key="c">version</C>, "string", "Phiên bản chính hiện tại của signing domain"],
            [<C key="c">chainId</C>, "uint256", "Chain id theo EIP-155"],
            [<C key="c">verifyingContract</C>, "address", "Hợp đồng xác minh chữ ký"],
            [<C key="c">salt</C>, "bytes32", "Một giá trị salt để phân biệt, dùng như phương án cuối cùng"],
          ]}
        />
        <P>
          Cả năm trường đều là tùy chọn: đặc tả nói rằng người thiết kế giao thức chỉ cần đưa vào
          những trường có ý nghĩa với domain của họ. Kiểu domain phải liệt kê đúng những trường
          mà hợp đồng băm, vì <C>EIP712Domain(string name,string version,uint256 chainId)</C> và
          phiên bản bốn trường cho ra các separator khác nhau với cùng một bộ giá trị. Khi công cụ
          tự suy ra kiểu domain, nó dùng các trường có trong JSON domain của bạn theo thứ tự ở
          bảng trên; nếu hợp đồng của bạn dùng thứ tự khác, hãy khai báo rõ <C>EIP712Domain</C>{" "}
          trong JSON types. Công cụ hiển thị kiểu domain mà nó đã dùng để bạn so sánh.
        </P>
        <P>
          Để xem hợp đồng dùng gì, hãy gọi hàm view <C>DOMAIN_SEPARATOR()</C> của nó và so sánh
          với bước 1, hoặc, nếu hợp đồng triển khai{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-5267">ERC-5267</Ext>, hãy đọc các trường
          từ <C>eip712Domain()</C>. Không phải hợp đồng nào cũng có hàm này: USDC trên mainnet bị
          revert khi gọi <C>eip712Domain()</C> nhưng có cung cấp <C>DOMAIN_SEPARATOR()</C>.
        </P>
      </Section>

      <Section title="Các quy tắc mã hóa làm hỏng chữ ký">
        <SubSection title="Struct lồng nhau và chuỗi kiểu">
          <P>
            Một struct tham chiếu tới các struct khác sẽ nối định nghĩa của chúng vào chuỗi kiểu
            của mình, sắp xếp theo tên. Nhấp <strong>Tải ví dụ EIP-712</strong> để tải ví dụ Mail
            của đặc tả, trong đó <C>Mail</C> có hai trường <C>Person</C>. Công cụ hiển thị:
          </P>
          <Pre label="Ví dụ Mail (EIP-712)">{`
Type string       Mail(Person from,Person to,string contents)Person(string name,address wallet)
Type hash         0xa0cedeb2dc280ba39b857546d74f5549c3a1d7bdc2dd96bf881f76108e23dac2
Domain separator  0xf2cee375fa42b42143804025fc449deafd50cc031ca257e0b194a650a912090f
Struct hash       0xc52c0ee5d84264471806290a3f2c4cecfc5490626bf912d01f240d7a274b371e
Digest            0xbe609aee343fb3c4b28e1df9e632fca64fcfaede20f02e86244efddf30957bd2
`}</Pre>
          <P>
            Các giá trị này khớp với bản triển khai tham chiếu đi kèm EIP. Giá trị của một struct
            lồng nhau được mã hóa thành <C>hashStruct</C> của chính nó, nên chỉ một trường sai nằm
            sâu bên trong cũng làm thay đổi mọi hash ở phía trên.
          </P>
        </SubSection>
        <SubSection title="string, bytes và mảng">
          <P>
            Giá trị <C>string</C> và <C>bytes</C> được mã hóa thành keccak256 của nội dung, không
            phải dưới dạng dữ liệu mã hóa ABI. Một mảng được mã hóa thành keccak256 của phần nối
            liền các kết quả encodeData của từng phần tử, mà với mảng struct thì đó là các struct
            hash của chúng. Mảng có kích thước cố định như <C>uint256[3]</C> phải có đúng chừng ấy
            phần tử.
          </P>
        </SubSection>
        <SubSection title="Số nguyên, địa chỉ và boolean">
          <P>
            Số nguyên được mở rộng dấu (sign-extend) lên 256 bit, địa chỉ được mã hóa thành{" "}
            <C>uint160</C> và boolean thành 0 hoặc 1, mỗi giá trị nằm trong một word 32 byte. Một
            trường có kiểu trong JSON là <C>uint256</C> trong khi struct Solidity ghi{" "}
            <C>uint64</C> sẽ làm thay đổi chuỗi kiểu và do đó cả type hash, kể cả khi giá trị
            giống nhau.
          </P>
        </SubSection>
      </Section>

      <Section title="Ví dụ thực tế: permit ERC-2612">
        <P>
          Domain dưới đây là USDC trên mainnet (<C>0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48</C>)
          như đọc được từ hợp đồng: <C>name()</C> trả về <C>USD Coin</C> và <C>version()</C> trả
          về <C>2</C>. Owner, spender, value, nonce và deadline chỉ mang tính minh họa: 1 USDC (6
          chữ số thập phân), nonce 0 và deadline là 2027-01-01 00:00 UTC.
        </P>
        <Pre label="Đầu vào">{`
Domain   {"name": "USD Coin", "version": "2", "chainId": 1,
          "verifyingContract": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48"}
Types    {"Permit": [{"name": "owner", "type": "address"},
                     {"name": "spender", "type": "address"},
                     {"name": "value", "type": "uint256"},
                     {"name": "nonce", "type": "uint256"},
                     {"name": "deadline", "type": "uint256"}]}
Message  {"owner": "0x1111111111111111111111111111111111111111",
          "spender": "0x2222222222222222222222222222222222222222",
          "value": "1000000", "nonce": 0, "deadline": 1798761600}
Primary type  Permit
`}</Pre>
        <Pre label="Đầu ra">{`
Domain separator  0x06c37168a7db5138defc7866392bb87a741f9b3d104deb5094588ce041cae335
Type hash         0x6e71edae12b1b97f4d1f60370fef10105fa2faae0126114a169c64845d6126c9
Struct hash       0x20e1c7850a9e91d327ad5dc58748f4f67480e873f3e4f227d024a2c3ac8b884a
Digest            0xa63a97a7ede854c8fe9a0ab478abcb2f60c3ed8517b2991ee3712f3864d39b62
`}</Pre>
        <P>
          Domain separator bằng đúng giá trị hợp đồng trả về từ <C>DOMAIN_SEPARATOR()</C>, và type
          hash bằng <C>PERMIT_TYPEHASH()</C> của nó, nên domain là chính xác. Nếu đặt{" "}
          <C>version</C> thành <C>1</C> hoặc <C>chainId</C> thành một testnet, struct hash vẫn giữ
          nguyên nhưng domain separator và digest thay đổi, và token sẽ từ chối chữ ký. Với một
          permit thật, hãy đọc nonce hiện tại của owner từ <C>nonces(owner)</C>. Để thiết lập các
          trường Permit, hãy xem{" "}
          <ToolLink id="erc20-permit-generator" locale="vi">
            trình tạo permit ERC-20 (EIP-2612)
          </ToolLink>
          , rồi dán domain và message vào đây để kiểm tra các hash.
        </P>
      </Section>

      <Section title="Gỡ lỗi chữ ký không xác minh được">
        <P>
          Hãy duyệt các hash từ ngoài vào trong: nếu domain separator khác, vấn đề nằm ở domain;
          nếu chỉ struct hash khác, vấn đề nằm ở types hoặc message.
        </P>
        <List>
          <Item>
            <strong>Sai chainId.</strong> Chữ ký tạo trên testnet không xác minh được trên
            mainnet, và một ví kết nối nhầm mạng sẽ ký sai domain.
          </Item>
          <Item>
            <strong>Sai verifyingContract.</strong> Khi có proxy, hãy dùng địa chỉ proxy (địa chỉ
            mà người dùng gọi tới), không phải địa chỉ implementation.
          </Item>
          <Item>
            <strong>Không khớp version hoặc name.</strong> Hãy dùng đúng các chuỗi mà hợp đồng
            băm; USDC trên mainnet là <C>USD Coin</C> và <C>2</C>, không phải <C>USDC</C> và{" "}
            <C>1</C>.
          </Item>
          <Item>
            <strong>Thiếu hoặc thừa trường domain.</strong> Một domain có <C>salt</C>, hoặc không
            có <C>verifyingContract</C>, sẽ có chuỗi kiểu domain khác.
          </Item>
          <Item>
            <strong>Thứ tự hoặc kiểu của trường khác với struct Solidity.</strong> Chuỗi kiểu phải
            khớp với type hash của hợp đồng đến từng ký tự.
          </Item>
          <Item>
            <strong>Nonce đã được dùng hoặc deadline đã qua.</strong> Các hash có thể đúng mà lệnh
            gọi vẫn bị revert.
          </Item>
        </List>
        <P>
          Khi digest đã khớp, vấn đề còn lại nằm ở chính chữ ký. Bạn có thể{" "}
          <ToolLink id="ecdsa-signature" locale="vi">
            tách chữ ký thành r, s, v
          </ToolLink>{" "}
          để kiểm tra từng phần, hoặc tính riêng một type hash bằng công cụ{" "}
          <ToolLink id="keccak-hash" locale="vi">
            hash Keccak-256
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Tính toán bằng code">
        <P>viem nhận đúng bốn phần giống như công cụ:</P>
        <Pre label="TypeScript (viem)">{`
import { hashTypedData } from "viem";

const digest = hashTypedData({ domain, types, primaryType: "Permit", message });
`}</Pre>
        <P>
          Trong ethers v6, <C>TypedDataEncoder.hash(domain, types, value)</C> trả về digest. Hãy
          truyền types mà không có <C>EIP712Domain</C>: ethers tự dựng kiểu domain từ đối tượng
          domain và tự xác định primary type.
        </P>
        <Pre label="TypeScript (ethers v6)">{`
import { TypedDataEncoder } from "ethers";

const digest = TypedDataEncoder.hash(domain, { Permit: types.Permit }, message);
`}</Pre>
        <P>
          Trên chuỗi, hợp đồng <C>EIP712</C> của OpenZeppelin dựng domain từ <C>name</C>,{" "}
          <C>version</C>, chain id hiện tại và <C>address(this)</C>, và{" "}
          <C>_hashTypedDataV4(structHash)</C> trả về digest:
        </P>
        <Pre label="Solidity (OpenZeppelin)">{`
bytes32 digest = _hashTypedDataV4(keccak256(abi.encode(
    keccak256("Mail(address to,string contents)"),
    mailTo,
    keccak256(bytes(mailContents))
)));
address signer = ECDSA.recover(digest, signature);
`}</Pre>
        <P>
          Bạn có thể tìm thêm công cụ cho việc ký và làm việc với hợp đồng trong{" "}
          <PageLink href="/?category=web3" locale="vi">
            bộ công cụ dành cho nhà phát triển Web3
          </PageLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm thế nào để tính digest EIP-712 cho signTypedData?",
      answer:
        "Dán domain, types, message và primary type của payload signTypedData vào công cụ tính ở trên rồi nhấn Tính hash. Digest là keccak256 của 0x1901, domain separator và struct hash của message; trong code, hashTypedData của viem hoặc TypedDataEncoder.hash của ethers trả về cùng giá trị đó.",
    },
    {
      question: "Domain separator EIP-712 là gì?",
      answer:
        "Đó là hashStruct của struct EIP712Domain: tên ứng dụng, phiên bản, chain id, hợp đồng xác minh và salt tùy chọn. Nó gắn một chữ ký với một hợp đồng trên một chain, nên chữ ký không thể bị phát lại ở nơi khác. Các hợp đồng thường cung cấp nó qua DOMAIN_SEPARATOR().",
    },
    {
      question: "Tại sao chữ ký EIP-712 của tôi không xác minh được trên chuỗi?",
      answer:
        "Thường là do domain khác với domain của hợp đồng: sai chainId, dùng địa chỉ implementation thay vì proxy, chuỗi name hoặc version khác, hoặc thừa hay thiếu một trường domain. Nếu domain separator đã khớp, hãy so sánh chuỗi kiểu và struct hash, rồi kiểm tra nonce và deadline.",
    },
    {
      question: "Tiền tố 0x1901 có nghĩa là gì?",
      answer:
        "0x19 là tiền tố ERC-191 giúp dữ liệu được ký không thể là một giao dịch Ethereum hợp lệ, còn 0x01 là byte phiên bản dành cho dữ liệu có cấu trúc, nghĩa là 32 byte tiếp theo là domain separator. Theo sau là struct hash của message.",
    },
    {
      question: "Những trường nào của EIP712Domain là bắt buộc?",
      answer:
        "Không trường nào bắt buộc riêng lẻ: đặc tả cho phép mỗi giao thức chỉ đưa vào những trường có ý nghĩa với nó, trong số name, version, chainId, verifyingContract và salt. Điều quan trọng là người ký và hợp đồng dùng chính xác cùng một tập trường, theo cùng một thứ tự.",
    },
    {
      question: "Struct lồng nhau và mảng được băm như thế nào trong EIP-712?",
      answer:
        "Một trường struct lồng nhau được mã hóa thành hashStruct của struct đó, và định nghĩa của nó được nối vào chuỗi kiểu của struct cha, sắp xếp theo tên. Một mảng được mã hóa thành keccak256 của phần nối liền các kết quả mã hóa của từng phần tử, còn giá trị string và bytes thành keccak256 của nội dung.",
    },
  ],
};
