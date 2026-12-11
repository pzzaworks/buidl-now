import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every signature, component and message below is asserted in
// src/tools/__tests__/ecdsa-signature-guide.test.tsx against the tool and viem. The
// example is "Hello World!" signed with personal_sign by the demo private key 1, a
// trivially guessable key that must never hold funds.
const demoKey = "0x0000000000000000000000000000000000000000000000000000000000000001";
const demoAddress = "0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf";
const r = "0x7b994b87f3ce1d0be4082d5303642836b33df8ffcd3e112342792f99a1dd05c4";
const s = "0x56bd61e2fd85d656c73505a737e01fe2d3c66c93253f91bf125f5db051f18157";
const signature = `${r}${s.slice(2)}1c`;
const compactS = "0xd6bd61e2fd85d656c73505a737e01fe2d3c66c93253f91bf125f5db051f18157";
const highS = `${r}a9429e1d027a29a938cafa58c81fe01be6e870538a090e7cad7300dc7e44bfea1b`;

const vRows = [
  ["1b / 1c", "27 / 28", "0 (chẵn) / 1 (lẻ)", "personal_sign, EIP-712 và giá trị mà ecrecover của Solidity mong đợi"],
  ["00 / 01", "0 / 1", "0 (chẵn) / 1 (lẻ)", "Y parity thô, như trong các giao dịch có kiểu (EIP-2930, EIP-1559)"],
  ["25 / 26", "37 / 38", "0 (Chain ID: 1) / 1 (Chain ID: 1)", "Giao dịch legacy EIP-155 trên chain 1"],
].map((row) => row.map((cell, index) => (index === 0 ? <C key="v">{cell}</C> : cell)));

export const guide: ToolGuide = {
  heading: "Trình phân tích chữ ký ECDSA: tách r, s và v",
  features: [
    "Tách chữ ký Ethereum 65 byte thành r, s và v",
    "Hiển thị y parity cho v bằng 27/28 và 0/1, và chain id cho các giá trị v EIP-155 từ 35 trở lên",
    "Đánh dấu mọi giá trị v khác là không hợp lệ thay vì đoán chain id",
    "Giải mã chữ ký rút gọn EIP-2098 64 byte thành r, s, v và y parity",
    "Cảnh báo về chữ ký high-s (EIP-2) và hiển thị chữ ký low-s tương đương",
    "Tiền tố 0x là tùy chọn, khoảng trắng xung quanh được bỏ qua",
    "Phân tích ngay khi bạn gõ, không cần yêu cầu mạng",
  ],
  body: (
    <>
      <Section title="Tách chữ ký thành r, s và v">
        <P>
          Dán chữ ký vào <strong>Chữ ký (chuỗi hex)</strong>. Công cụ phân tích nó ngay khi bạn
          gõ (nút <strong>Phân tích</strong> chạy lại đúng bước đó) và hiển thị bốn trường:{" "}
          <strong>Thành phần: r</strong>, <strong>Thành phần: s</strong> và{" "}
          <strong>Thành phần: v</strong>, mỗi trường ở dạng hex, cùng <strong>Parity Y</strong>.{" "}
          <strong>Đặt lại</strong> xóa mọi thứ.
        </P>
        <P>
          Đây là <C>Hello World!</C> được ký bằng <C>personal_sign</C> với khóa riêng demo{" "}
          <C>{demoKey}</C> (địa chỉ <C>{demoAddress}</C>). Những khóa như thế này là khóa demo dễ
          đoán: ai cũng có thể ký bằng chúng, nên đừng bao giờ gửi tiền tới địa chỉ của chúng.
        </P>
        <Pre label="Đầu vào">{signature}</Pre>
        <Pre label="Kết quả">{`
Component: r  ${r}
Component: s  ${s}
Component: v  0x1c (28)
Y Parity      1 (odd)
`}</Pre>
        <P>
          Tiền tố <C>0x</C> là tùy chọn, và dấu cách cùng ngắt dòng xung quanh đều được bỏ qua.
          Chữ hoa <C>0X</C> hoặc bất kỳ ký tự không phải hex nào sẽ cho ra{" "}
          <C>Chuỗi hex không hợp lệ</C>; mọi độ dài khác 128 hoặc 130 ký tự hex sẽ cho ra{" "}
          <C>Chữ ký phải là 64 hoặc 65 byte (128 hoặc 130 ký tự hex)</C>. Công cụ kiểm tra rằng r
          và s nằm trong khoảng từ 1 đến n - 1 và đánh dấu s cao, nhưng không kiểm tra chữ ký có
          thuộc về thông điệp nào hay không.
        </P>
      </Section>

      <Section title="r, s và v là gì">
        <P>
          Ethereum ký bằng ECDSA trên đường cong{" "}
          <Ext href="https://www.secg.org/sec2-v2.pdf">secp256k1</Ext>. Người ký chọn một số dùng
          một lần k, tính điểm k·G, và lấy tọa độ x của nó (mod n) làm <strong>r</strong>.{" "}
          <strong>s</strong> gắn r với hash của thông điệp và khóa riêng. Mỗi giá trị dài 32 byte.
          Nếu chỉ có r và s, có tới hai khóa công khai có thể đã tạo ra chữ ký;{" "}
          <strong>v</strong> cho biết là khóa nào, bằng cách ghi lại tọa độ y của k·G là chẵn hay
          lẻ (y parity). Đó là điều cho phép <C>ecrecover</C> trả về một địa chỉ từ một hash và một
          chữ ký.
        </P>
        <P>Dạng 65 byte gồm r, rồi s, rồi một byte v. Byte v có ba kiểu:</P>
        <Table
          head={["Byte v", "Thập phân", "Parity Y hiển thị", "Bạn gặp nó ở đâu"]}
          rows={vRows}
        />
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-155">EIP-155</Ext> đặt{" "}
          <C>v = chainId × 2 + 35 + yParity</C> cho các giao dịch legacy, nên chỉ v từ 35 trở lên
          mới mang chain id: <C>chainId = (v - 35) &gt;&gt; 1</C> và y parity là bit thấp nhất của{" "}
          <C>v - 35</C>. Một byte đơn chỉ chứa được chain id tối đa 110 (v = 255), nên giá trị
          EIP-155 của hầu hết các mạng không bao giờ xuất hiện trong chữ ký 65 byte. Mọi v khác (2
          đến 26 và 29 đến 34) đều không phải giá trị khôi phục hợp lệ. Công cụ hiển thị Parity Y
          là <C>Không xác định (v không hợp lệ)</C> và cảnh báo, với v = 29:{" "}
          <C>
            v = 29 không phải giá trị khôi phục hợp lệ. Giá trị mong đợi là 27 hoặc 28, 0 hoặc 1,
            hoặc giá trị EIP-155 từ 35 trở lên (chainId × 2 + 35 + parity Y).
          </C>{" "}
          Một v như vậy trong chữ ký thông điệp thường có nghĩa là chữ ký bị hỏng hoặc bị ghép sai.
        </P>
      </Section>

      <Section title="Chữ ký rút gọn 64 byte (EIP-2098)">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-2098">EIP-2098</Ext> bỏ byte v bằng cách
          lưu y parity vào bit cao nhất của s, bit này luôn bằng 0 trong một chữ ký chuẩn tắc
          (low-s). Khi đó 32 byte thứ hai được gọi là <C>yParityAndS</C>. Đừng nhầm điều này với v
          bằng 0 hoặc 1: đó là chữ ký 65 byte mang y parity thô, không phải chữ ký rút gọn. Dạng
          rút gọn của chữ ký ví dụ là r theo sau bởi:
        </P>
        <Pre label="yParityAndS">{compactS}</Pre>
        <P>
          Công cụ giải mã đầu vào 64 byte theo EIP-2098. Bit cao nhất của từ thứ hai là y parity,
          và xóa nó đi sẽ được s: ở đây chữ số hex đầu tiên <C>d</C> trở thành <C>5</C>, nên{" "}
          <strong>Thành phần: s</strong> hiển thị <C>{s}</C>, <strong>Thành phần: v</strong> hiển
          thị <C>0x1c (28)</C> (27 + y parity, vì chữ ký rút gọn không lưu v) và{" "}
          <strong>Parity Y</strong> hiển thị <C>1 (lẻ)</C>: cùng các giá trị như chữ ký 65 byte.
          Một ghi chú phía trên các trường nhắc lại từ <C>yParityAndS</C> thô.
        </P>
        <Pre label="TypeScript (viem)">{`
import {
  compactSignatureToSignature,
  parseCompactSignature,
  parseSignature,
  serializeSignature,
} from "viem";

const { r, s, v, yParity } = parseSignature(signature65);
const signature65again = serializeSignature(
  compactSignatureToSignature(parseCompactSignature(compact64)),
);
`}</Pre>
      </Section>

      <Section title="Low s và tính dễ biến đổi (malleability)">
        <P>
          Với mỗi chữ ký hợp lệ (r, s) luôn có một chữ ký thứ hai, (r, n − s) với parity ngược lại,
          khôi phục ra cùng một địa chỉ. Kể từ{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-2">EIP-2</Ext>, giao dịch phải dùng giá
          trị thấp, s ≤ n/2 ={" "}
          <C>0x7fffffffffffffffffffffffffffffff5d576e7357a4501ddfe92f46681b20a0</C>, và các thư viện
          như <C>ECDSA</C> của OpenZeppelin từ chối s cao. <C>ecrecover</C> thuần thì không.
        </P>
        <P>
          Công cụ đánh dấu s cao. Bản sinh đôi bị lật của chữ ký ví dụ, <C>{highS}</C>, hiển thị s
          là <C>0xa9429e1d027a29a938cafa58c81fe01be6e870538a090e7cad7300dc7e44bfea</C>, v là{" "}
          <C>0x1b (27)</C> và Parity Y là <C>0 (chẵn)</C>, kèm cảnh báo{" "}
          <C>
            s cao: s lớn hơn n/2. EIP-2 từ chối dạng này trong giao dịch, và các thư viện như ECDSA
            của OpenZeppelin cũng từ chối. Bản sinh đôi với s thấp (n - s với parity Y ngược lại)
            khôi phục cùng người ký.
          </C>{" "}
          Bên dưới các trường, <strong>Chữ ký s thấp đã chuẩn hóa</strong> hiển thị bản sinh đôi
          theo cùng định dạng với đầu vào, mà ở đây lại chính là chữ ký gốc. Byte v được lật trong
          phạm vi kiểu của nó: 27 và 28 đổi chỗ cho nhau, 0 và 1 đổi chỗ cho nhau, còn v EIP-155
          dịch đi một đơn vị. Với v không hợp lệ thì parity không xác định, nên chỉ có cảnh báo
          xuất hiện.
        </P>
      </Section>

      <Section title="Lỗi thường gặp và công cụ liên quan">
        <List>
          <Item>
            <strong>Truyền 0/1 vào ecrecover.</strong> <C>ecrecover</C> của Solidity mong đợi 27
            hoặc 28; hãy cộng 27 vào y parity thô trước.
          </Item>
          <Item>
            <strong>Sai thứ tự byte.</strong> Bố cục 65 byte của Ethereum là r, s, v. Một số API
            trả về ba giá trị dưới dạng các trường riêng, và chữ ký thông điệp kiểu Bitcoin đặt
            byte khôi phục ở đầu; hãy dựng lại các byte theo thứ tự r, s, v trước khi dán.
          </Item>
          <Item>
            <strong>Tách sai chỗ.</strong> r là các ký tự hex từ 1 đến 64 sau <C>0x</C>, s là từ 65
            đến 128 và v là từ 129 đến 130. Một byte thừa ở bất kỳ đâu sẽ làm lệch mọi trường, đó
            là lý do công cụ từ chối các độ dài khác.
          </Item>
          <Item>
            <strong>Mong trình phân tích xác minh chữ ký.</strong> Việc phân tích chỉ tách byte. Để
            kiểm tra ai đã ký một thông điệp, hãy dùng{" "}
            <ToolLink id="signature-verifier" locale="vi">
              trình xác minh chữ ký
            </ToolLink>
            ; để tính digest EIP-712, hãy dùng{" "}
            <ToolLink id="eip712-hasher" locale="vi">
              công cụ tính hash EIP-712
            </ToolLink>
            .
          </Item>
        </List>
        <P>
          Công cụ chạy trong trình duyệt của bạn và không gửi yêu cầu mạng nào. Chữ ký là dữ liệu
          công khai, không làm lộ khóa riêng, nên phân tích chữ ký ở đây là an toàn.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm thế nào để tách chữ ký Ethereum thành r, s và v?",
      answer:
        "Lấy chữ ký hex 65 byte: r là 32 byte đầu, s là 32 byte tiếp theo và v là byte cuối cùng. Dán nó vào công cụ và công cụ sẽ hiển thị ba phần cùng y parity. Trong viem, parseSignature làm điều tương tự.",
    },
    {
      question: "v = 27/28 và v = 0/1 khác nhau thế nào?",
      answer:
        "Cả hai đều mã hóa cùng một bit y parity. 27 và 28 là quy ước cho personal_sign, EIP-712 và ecrecover của Solidity; 0 và 1 là parity thô dùng trong các giao dịch có kiểu. Cộng hoặc trừ 27 để chuyển đổi.",
    },
    {
      question: "Chữ ký rút gọn EIP-2098 là gì?",
      answer:
        "Là chữ ký 64 byte lưu y parity trong bit cao nhất của s thay vì một byte v riêng. Công cụ giải mã nó: bit cao nhất cho ra y parity, xóa bit đó cho ra s, và v được hiển thị là 27 cộng parity. v bằng 0 hoặc 1 trong chữ ký 65 byte là y parity thô, không phải EIP-2098.",
    },
    {
      question: "Công cụ có kiểm tra chữ ký high-s hoặc không hợp lệ không?",
      answer:
        "Một phần. Nó cảnh báo khi s lớn hơn n/2 (bị EIP-2 cấm) và hiển thị chữ ký low-s tương đương, đánh dấu r hoặc s nằm ngoài khoảng 1 đến n - 1, và đánh dấu v không phải 0, 1, 27, 28 hoặc từ 35 trở lên. Nó không kiểm tra chữ ký có khớp với thông điệp nào hay không; hãy dùng trình xác minh chữ ký cho việc đó.",
    },
  ],
};
