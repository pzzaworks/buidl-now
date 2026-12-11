import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every message, signature, hash and address below is asserted in
// src/tools/__tests__/signature-verifier-guide.test.tsx against the tool and viem.
// The signatures come from the demo private key 1, a trivially guessable key that
// must never hold funds.
const signature =
  "0x354908c96f41d48ce7dfd52a7befccd1e9ec675d68c8ca07e0dd0f682d698b3227e14e5f33acdd60c6862f9a939209250ce07a010b6f1b18ec290741a74380261b";
const signer = "0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf";

export const guide: ToolGuide = {
  heading: "Trình xác minh chữ ký Ethereum (personal_sign)",
  features: [
    "Khôi phục địa chỉ người ký của chữ ký thông điệp personal_sign theo EIP-191",
    "Tùy chọn so sánh với một địa chỉ người ký mong đợi",
    "Chấp nhận chữ ký 65 byte với v là 27/28 hoặc 0/1, và chữ ký rút gọn EIP-2098 64 byte",
    "Thông báo lỗi rõ ràng cho chữ ký sai định dạng và địa chỉ mong đợi không hợp lệ",
    "Hỗ trợ thông điệp nhiều dòng, chẳng hạn văn bản Sign-In with Ethereum",
    "Chạy trong trình duyệt bằng recoverMessageAddress của viem, không có yêu cầu mạng nào",
  ],
  body: (
    <>
      <Section title="Xác minh một thông điệp đã ký">
        <P>
          Dán chính xác văn bản đã được ký vào <strong>Thông điệp gốc</strong> và chữ ký vào{" "}
          <strong>Chữ ký (65 hoặc 64 byte hex)</strong>, rồi nhấn{" "}
          <strong>Xác minh chữ ký</strong>. Công cụ khôi phục địa chỉ đã tạo ra chữ ký và hiển thị
          nó trong <strong>Địa chỉ người ký được khôi phục</strong>.
        </P>
        <P>
          Nếu bạn điền thêm <strong>Địa chỉ người ký mong đợi (Tùy chọn)</strong>, công cụ sẽ kiểm
          tra đó có phải là địa chỉ hợp lệ không, so sánh hai địa chỉ mà không phân biệt chữ hoa
          chữ thường, và hiển thị <strong>Chữ ký khớp với địa chỉ mong đợi</strong> hoặc{" "}
          <strong>Chữ ký không khớp với địa chỉ mong đợi</strong>. Kết quả chỉ thay đổi khi bạn
          nhấn nút lại; <strong>Đặt lại</strong> xóa tất cả các trường.
        </P>
        <P>
          Hãy thử với một chữ ký được tạo bởi private key demo{" "}
          <C>0x0000000000000000000000000000000000000000000000000000000000000001</C>. Đây là một
          khóa demo dễ đoán đến mức ai cũng có thể ký bằng nó, nên địa chỉ của nó tuyệt đối không
          bao giờ được giữ tiền:
        </P>
        <Pre label="Ví dụ">{`
Message    Hello, Ethereum!
Signature  ${signature}
Recovered  ${signer}
`}</Pre>
      </Section>

      <Section title="Thứ được ký: personal_sign theo EIP-191">
        <P>
          Công cụ kiểm tra các chữ ký được tạo bằng <C>personal_sign</C> (trong viem là{" "}
          <C>signMessage</C>; trong ethers là <C>signer.signMessage</C>). Các chữ ký này tuân theo
          phiên bản <C>0x45</C> của{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-191">EIP-191</Ext>: ví không ký trực tiếp
          văn bản của bạn mà ký hash Keccak-256 của một phiên bản có thêm tiền tố.
        </P>
        <Pre label="EIP-191 phiên bản 0x45">{`
hash = keccak256("\\x19Ethereum Signed Message:\\n" + len(message) + message)

"Hello, Ethereum!" is 16 bytes, so the wallet hashes
"\\x19Ethereum Signed Message:\\n16Hello, Ethereum!"
= 0x5b001f2ad81fe86899545b51f8ecd1ca08674437d5c4748e1b70ba5dcf85ed86
`}</Pre>
        <P>
          Độ dài là số byte UTF-8, viết ở dạng thập phân. Tiền tố này đảm bảo một thông điệp đã ký
          không bao giờ có thể là một giao dịch hợp lệ. Từ hash và chữ ký, phép khôi phục ECDSA
          trên <Ext href="https://www.secg.org/sec2-v2.pdf">secp256k1</Ext> cho ra public key, và
          từ đó ra địa chỉ.
        </P>
        <SubSection title="Phép khôi phục luôn trả về một địa chỉ">
          <P>
            Phép khôi phục ECDSA không thất bại khi thông điệp sai; nó trả về một địa chỉ khác. Chỉ
            một dấu cách ở cuối hay một chữ cái viết thường là đủ:
          </P>
          <Table
            head={["Thông điệp", "Địa chỉ được khôi phục"]}
            rows={[
              [<C key="m">Hello, Ethereum!</C>, <C key="a">{signer}</C>],
              [
                <span key="m">
                  <C>Hello, Ethereum! </C> (có dấu cách ở cuối)
                </span>,
                <C key="a">0x25C6C2A50462F648F52bc009474461E52426076c</C>,
              ],
              [<C key="m">Hello, ethereum!</C>, <C key="a">0x569947D1d6f2EF93fEb899AcF9EC4FBf27e3d41e</C>],
            ]}
          />
          <P>
            Vì vậy, chỉ riêng một địa chỉ được khôi phục thì không chứng minh được điều gì. Hãy
            luôn điền địa chỉ mong đợi, hoặc tự so sánh kết quả với tài khoản mà bạn mong đợi.
          </P>
        </SubSection>
      </Section>

      <Section title="Định dạng được chấp nhận và thông báo lỗi">
        <List>
          <Item>
            <strong>Chữ ký:</strong> 65 byte dưới dạng 130 ký tự hex, gồm r, rồi s, rồi v. v có
            thể là 27/28 (<C>1b</C>/<C>1c</C>) hoặc 0/1. Chữ ký high-s vẫn được chấp nhận và khôi
            phục ra cùng người ký, dù nhiều hợp đồng từ chối loại này. Tiền tố <C>0x</C> là tùy
            chọn, và dấu cách hay ngắt dòng quanh chữ ký sẽ được bỏ qua.
          </Item>
          <Item>
            <strong>Chữ ký rút gọn:</strong> 64 byte (128 ký tự hex) được đọc như một chữ ký rút
            gọn <Ext href="https://eips.ethereum.org/EIPS/eip-2098">EIP-2098</Ext>, gồm r theo sau
            là <C>yParityAndS</C>, trong đó bit cao nhất của word thứ hai là y parity. Bên dưới địa
            chỉ được khôi phục, công cụ ghi chú{" "}
            <C>
              Được đọc như chữ ký rút gọn EIP-2098 64 byte: parity Y lấy từ bit cao nhất của 32
              byte thứ hai.
            </C>{" "}
            <C>Hello World!</C> được ký bởi khóa demo có dạng rút gọn{" "}
            <C>0x7b994b87f3ce1d0be4082d5303642836b33df8ffcd3e112342792f99a1dd05c4d6bd61e2fd85d656c73505a737e01fe2d3c66c93253f91bf125f5db051f18157</C>{" "}
            và khôi phục ra <C>{signer}</C>.
          </Item>
          <Item>
            <strong>Địa chỉ mong đợi:</strong> phải là một địa chỉ hợp lệ. Chữ thường đều được,
            nhưng một địa chỉ có cả chữ hoa lẫn chữ thường với checksum EIP-55 sai, hoặc bất kỳ
            văn bản không hợp lệ nào khác, sẽ bị từ chối với thông báo{" "}
            <C>
              Địa chỉ người ký mong đợi không phải địa chỉ hợp lệ. Dùng 0x cùng 40 ký tự hex; nếu
              chữ hoa và chữ thường lẫn lộn thì checksum EIP-55 phải đúng.
            </C>
          </Item>
        </List>
        <P>Mọi trường hợp khác đều hiển thị lỗi thay cho kết quả:</P>
        <Table
          head={["Đầu vào", "Lỗi"]}
          rows={[
            ["Thông điệp trống", <C key="e">Nhập thông điệp đã được ký.</C>],
            ["Chữ ký trống", <C key="e">Nhập chữ ký.</C>],
            [<C key="i">0x1234zz</C>, <C key="e">Chữ ký không phải chuỗi hex.</C>],
            [
              <C key="i">0x1234</C>,
              <C key="e">
                Chữ ký phải dài 65 byte (130 ký tự hex) hoặc là chữ ký rút gọn EIP-2098 64 byte (128
                ký tự hex), nhưng hiện có 4 ký tự hex.
              </C>,
            ],
            [
              "v = 37 (một giá trị của giao dịch EIP-155)",
              <C key="e">
                Giá trị v không được hỗ trợ 37: chữ ký thông điệp dùng 27 hoặc 28 (hoặc 0 hoặc 1).
              </C>,
            ],
            [
              "r hoặc s nằm ngoài bậc của đường cong",
              <span key="e">
                <C>Không thể khôi phục người ký:</C> kèm theo lý do
              </span>,
            ],
          ]}
        />
        <P>
          Để xem các thành phần của một chữ ký,{" "}
          <ToolLink id="ecdsa-signature" locale="vi">
            trình phân tích chữ ký ECDSA
          </ToolLink>{" "}
          tách nó thành r, s và v.
        </P>
        <SubSection title="Thông điệp luôn là văn bản">
          <P>
            Trường thông điệp được băm dưới dạng văn bản UTF-8, từng byte một, kể cả ngắt dòng.
            Một thông điệp như <C>0x1234</C> là sáu ký tự, không phải hai byte. Nếu ứng dụng đã ký
            byte thô (<C>signMessage({"{ message: { raw } }"})</C> của viem), công cụ sẽ khôi phục
            ra một địa chỉ khác: với các byte <C>0x1234</C> được ký bởi khóa demo, nó hiển thị{" "}
            <C>0x5D745e956Aa13B04AFdF1C385d720dBC0363AEde</C>.
          </P>
        </SubSection>
      </Section>

      <Section title="Những gì công cụ này không xác minh">
        <List>
          <Item>
            <strong>Dữ liệu có kiểu EIP-712</strong> (<C>eth_signTypedData_v4</C>, permit, lệnh
            giao dịch). Hash được tạo theo cách khác; hãy tính nó bằng{" "}
            <ToolLink id="eip712-hasher" locale="vi">
              công cụ tính hash EIP-712
            </ToolLink>
            .
          </Item>
          <Item>
            <strong>Chữ ký trên một hash 32 byte thô</strong> không có tiền tố EIP-191.
          </Item>
          <Item>
            <strong>Ví hợp đồng thông minh</strong> như Safe. Chúng được kiểm tra trên chuỗi bằng{" "}
            <C>isValidSignature</C> của{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-1271">EIP-1271</Ext>, việc này cần một
            lệnh gọi RPC. Công cụ này hoạt động ngoại tuyến, nên chữ ký của ví hợp đồng sẽ không
            khôi phục ra địa chỉ của ví.
          </Item>
          <Item>
            <strong>Các quy tắc của Sign-In with Ethereum.</strong> Một thông điệp SIWE là văn bản{" "}
            <C>personal_sign</C> thông thường, nên công cụ có thể khôi phục người ký nếu bạn dán
            toàn bộ thông điệp cùng các ngắt dòng của nó, nhưng nó không kiểm tra domain, nonce
            hay thời hạn hết hiệu lực.
          </Item>
        </List>
        <Pre label="TypeScript (viem)">{`
import { recoverMessageAddress, verifyMessage } from "viem";

const signer = await recoverMessageAddress({ message, signature });
const ok = await verifyMessage({ address, message, signature }); // EOA only
`}</Pre>
      </Section>

      <Section title="Quyền riêng tư">
        <P>
          Phép khôi phục chạy trong trình duyệt của bạn bằng <C>recoverMessageAddress</C> của
          viem. Công cụ không gửi yêu cầu mạng nào và không lưu trữ gì. Một chữ ký để lộ public
          key của người ký nhưng không để lộ private key, nên việc kiểm tra chữ ký tại đây không
          làm lộ bất kỳ bí mật nào.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm thế nào để xác minh một thông điệp Ethereum đã ký?",
      answer:
        "Dán chính xác thông điệp và chữ ký 65 byte (hoặc chữ ký rút gọn EIP-2098 64 byte), thêm địa chỉ bạn mong đợi rồi nhấn Xác minh chữ ký. Công cụ khôi phục người ký từ hash personal_sign theo EIP-191 và cho bạn biết nó có khớp với địa chỉ mong đợi hay không.",
    },
    {
      question: "Tại sao địa chỉ được khôi phục không khớp?",
      answer:
        "Thường gặp nhất là thông điệp khác đi một ký tự, một dấu cách hoặc một ngắt dòng, khiến phép khôi phục trả về một địa chỉ khác. Các nguyên nhân khác là chữ ký trên dữ liệu có kiểu EIP-712 hoặc byte thô, hoặc ví hợp đồng thông minh, và công cụ này không xác minh trường hợp nào trong số đó.",
    },
    {
      question: "Trình xác minh chấp nhận những định dạng chữ ký nào?",
      answer:
        "Chữ ký r, s, v 65 byte với v là 27, 28, 0 hoặc 1, hoặc chữ ký rút gọn EIP-2098 64 byte. Tiền tố 0x là tùy chọn và khoảng trắng xung quanh được bỏ qua. Mọi độ dài khác, ký tự không phải hex hay giá trị v khác đều hiển thị lỗi nêu rõ điều gì sai.",
    },
    {
      question: "Công cụ này có xác minh được chữ ký EIP-712 hoặc chữ ký của ví hợp đồng thông minh không?",
      answer:
        "Không. Nó chỉ xử lý chữ ký personal_sign (EIP-191) từ tài khoản thông thường. Dữ liệu có kiểu dùng một hash khác, còn ví hợp đồng được xác minh trên chuỗi thông qua EIP-1271.",
    },
  ],
};
