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

// Every address and hash below is asserted in src/lib/__tests__/create2-guide.test.ts
// (EIP-1014 test vectors, https://eips.ethereum.org/EIPS/eip-1014#examples).
const vectorRows = [
  [
    "0",
    "0x0000000000000000000000000000000000000000",
    "0x00...00 (32 zero bytes)",
    "0x00",
    "0x4D1A2e2bB4F88F0250f26Ffff098B0b30B26BF38",
  ],
  [
    "1",
    "0xdeadbeef00000000000000000000000000000000",
    "0x00...00 (32 zero bytes)",
    "0x00",
    "0xB928f69Bb1D91Cd65274e3c79d8986362984fDA3",
  ],
  [
    "2",
    "0xdeadbeef00000000000000000000000000000000",
    "0x000000000000000000000000feed000000000000000000000000000000000000",
    "0x00",
    "0xD04116cDd17beBE565EB2422F2497E06cC1C9833",
  ],
].map((row) => row.map((cell, index) => (index === 0 ? cell : <C key={index}>{cell}</C>)));

export const guide: ToolGuide = {
  heading: "Trình tính địa chỉ CREATE2",
  features: [
    "Địa chỉ contract CREATE2 từ deployer, salt và init code (EIP-1014)",
    "Init code hoặc init code hash đã tính sẵn",
    "Salt dạng hex 32 byte hoặc số thập phân được đệm thành 32 byte",
    "Các bước tính được đánh số: init code hash, đầu vào đóng gói 85 byte, keccak256 và 20 byte cuối",
    "Kết quả có checksum EIP-55",
    "Tìm prefix vanity qua các salt từ 0 đến 99.999",
  ],
  body: (
    <>
      <Section title="Tính một địa chỉ CREATE2">
        <P>
          Nhập ba giá trị rồi nhấn <strong>Tính địa chỉ</strong>. <strong>Deployer</strong> là
          contract thực thi <C>CREATE2</C>, thường là một factory, chứ không phải ví gửi giao dịch.{" "}
          <strong>Salt</strong> là 32 byte hex (<C>0x</C> cộng 64 chữ số) hoặc một số thập phân,
          được công cụ đệm bên trái thành 32 byte, giống như <C>bytes32(uint256(n))</C>. Đầu vào
          thứ ba là <strong>init code</strong> (bytecode khởi tạo), hoặc, nếu bạn đánh dấu{" "}
          <strong>Tôi đã có init code hash</strong>, là hash keccak256 của nó.
        </P>
        <P>
          Kết quả là địa chỉ dự đoán ở định dạng{" "}
          <ToolLink id="address-checksum" locale="vi">
            checksum địa chỉ EIP-55
          </ToolLink>
          , theo sau là danh sách đánh số mọi giá trị trung gian: init code hash, deployer, salt
          đã đệm, đầu vào đóng gói 85 byte, hash keccak256 của nó và 20 byte cuối. Bạn có thể tự
          kiểm tra từng bước bằng{" "}
          <ToolLink id="keccak-hash" locale="vi">
            công cụ tính hash Keccak-256
          </ToolLink>
          . Phép tính chạy trong trình duyệt của bạn mà không gọi mạng; công cụ không gửi đi và
          không lưu trữ dữ liệu bạn nhập.
        </P>
      </Section>

      <Section title="Địa chỉ CREATE2 được tính như thế nào">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-1014">EIP-1014</Ext> định nghĩa địa chỉ
          là:
        </P>
        <Pre label="EIP-1014">{`keccak256(0xff ++ address ++ salt ++ keccak256(init_code))[12:]`}</Pre>
        <SubSection title="Công thức, từng byte một">
          <Table
            head={["Phần", "Số byte", "Nó là gì"]}
            rows={[
              [<C key="c">0xff</C>, "1", "Một tiền tố cố định"],
              ["address", "20", "Deployer (contract chạy CREATE2)"],
              ["salt", "32", "Bất kỳ giá trị 32 byte nào do deployer chọn"],
              [<C key="c">keccak256(init_code)</C>, "32", "Hash của bytecode khởi tạo"],
              ["Tổng số được băm", "85", "keccak256 cho ra 32 byte; địa chỉ là 20 byte cuối"],
            ]}
          />
          <P>
            Ví dụ 4 của EIP, với deployer <C>0x00000000000000000000000000000000deadbeef</C>, salt{" "}
            <C>3405691582</C> (nhập dưới dạng số thập phân, nó trở thành <C>0x...cafebabe</C>) và
            init code <C>0xdeadbeef</C>, cho thấy mọi bước mà công cụ in ra:
          </P>
          <Pre label="Các bước tính toán">{`
Init code hash  0xd4fd4e189132273036449fc9e11198c739161b4c0116a9a2dccdfa1c492006f1
Salt            0x00000000000000000000000000000000000000000000000000000000cafebabe
Packed (85 B)   0xff 00000000000000000000000000000000deadbeef
                   00000000000000000000000000000000000000000000000000000000cafebabe
                   d4fd4e189132273036449fc9e11198c739161b4c0116a9a2dccdfa1c492006f1
keccak256       0xe9d4e29feca240e42ed1d3d360f3f640a8508fc6a86d45df051962668e1e8ac7
Last 20 bytes   0x60f3f640a8508fC6a86d45DF051962668E1e8AC7
`}</Pre>
        </SubSection>
        <SubSection title="Init code và init code hash">
          <P>
            Init code là bytecode khởi tạo: logic constructor cộng với runtime code mà nó trả về,
            kèm các đối số constructor đã mã hóa ABI được nối vào cuối. Nó không phải runtime
            bytecode mà bạn thấy trên block explorer sau khi triển khai. Nếu một script hay thư
            viện đã cho bạn sẵn <C>keccak256(initCode)</C>, hãy dán hash đó thay vào; kết quả giống
            hệt, và bạn khỏi phải dán một chuỗi bytecode dài.
          </P>
        </SubSection>
        <SubSection title="Tại sao lại là 0xff">
          <P>
            CREATE băm bản mã hóa RLP của <C>[sender, nonce]</C>. EIP-1014 giải thích rằng{" "}
            <C>0xff</C> chỉ có thể mở đầu bản mã hóa RLP của dữ liệu dài nhiều petabyte, nên đầu
            vào của CREATE2 không bao giờ trùng với đầu vào của CREATE, và hai cơ chế không thể
            tạo ra cùng một địa chỉ.
          </P>
        </SubSection>
      </Section>

      <Section title="Ví dụ thực hành: kiểm tra các test vector của EIP-1014">
        <P>
          Dán bất kỳ hàng nào vào công cụ và so sánh. Đây là các ví dụ 0, 1 và 2 của EIP, và công
          cụ trả về đúng các địa chỉ này:
        </P>
        <Table head={["#", "Deployer", "Salt", "Init code", "Địa chỉ"]} rows={vectorRows} />
        <P>
          Mỗi đầu vào tự nó đã làm thay đổi kết quả. Hàng 0 và 1 chỉ khác nhau ở deployer, hàng 1
          và 2 chỉ khác nhau ở salt. Ví dụ 3 của EIP giữ deployer và salt của hàng 0 nhưng dùng
          init code <C>0xdeadbeef</C>, và địa chỉ trở thành{" "}
          <C>0x70f2b2914A2a4b783FaEFb75f459A580616Fcb5e</C>.
        </P>
      </Section>

      <Section title="CREATE và CREATE2">
        <Table
          head={["", "CREATE", "CREATE2"]}
          rows={[
            [
              "Địa chỉ được tính từ",
              <>
                <C>keccak256(rlp([sender, nonce]))</C>, 20 byte cuối
              </>,
              <>
                <C>0xff</C>, deployer, salt và <C>keccak256(init_code)</C>
              </>,
            ],
            ["Phụ thuộc vào thứ tự triển khai", "Có, thông qua nonce", "Không"],
            [
              "Biết trước khi triển khai",
              "Chỉ khi bạn biết nonce tương lai",
              "Có, chỉ từ các đầu vào",
            ],
            [
              "Cùng đầu vào, cùng địa chỉ",
              "Không, nonce chỉ tăng lên",
              "Có; việc triển khai thất bại khi đã có code ở đó",
            ],
          ]}
        />
        <P>
          Trang này chỉ tính địa chỉ CREATE2; nó không tính địa chỉ CREATE dựa trên nonce.
        </P>
      </Section>

      <Section title="Những lỗi thường gặp khiến địa chỉ bị sai">
        <List>
          <Item>
            <strong>Dùng ví của bạn làm deployer.</strong> Khi một factory triển khai, địa chỉ của
            factory mới là thứ đi vào hash, không phải địa chỉ đã ký giao dịch.
          </Item>
          <Item>
            <strong>Dùng runtime bytecode thay vì creation code.</strong> Hãy dùng đầu ra{" "}
            <C>bytecode</C> của trình biên dịch, không phải <C>deployedBytecode</C> hay code đọc từ
            chain.
          </Item>
          <Item>
            <strong>Thiếu đối số constructor.</strong> Chúng là một phần của init code, nên hãy{" "}
            <ToolLink id="abi-encoder" locale="vi">
              mã hóa ABI các đối số constructor
            </ToolLink>{" "}
            và nối chúng vào bytecode. Đối số khác nhau cho ra địa chỉ khác nhau.
          </Item>
          <Item>
            <strong>Salt không đủ 32 byte.</strong> <C>0x1234</C> bị từ chối; hãy nhập số ở dạng
            thập phân hoặc tự đệm nó thành 64 chữ số hex. Lưu ý rằng <C>0x00...01</C> (đệm bên
            trái) và <C>0x01...00</C> là hai salt khác nhau.
          </Item>
          <Item>
            <strong>Cho rằng địa chỉ giống nhau trên mọi chain.</strong> Nó chỉ giống nhau ở những
            nơi có cùng factory tại cùng địa chỉ và init code giống hệt nhau đến từng byte (cùng
            cài đặt trình biên dịch, cùng đối số constructor).
          </Item>
          <Item>
            <strong>Các chain có VM riêng.</strong> Trên ZKsync Era, contract được biên dịch cho
            EraVM nhận địa chỉ từ một công thức khác (nó còn băm thêm tiền tố{" "}
            <C>zksyncCreate2</C> và đầu vào constructor), theo{" "}
            <Ext href="https://docs.zksync.io/zksync-protocol/differences/evm-instructions">
              tài liệu ZKsync
            </Ext>
            . Công cụ này chỉ triển khai công thức của Ethereum.
          </Item>
        </List>
        <P>
          Một init code quá lớn cũng có thể hoàn toàn không triển khai được; bạn có thể{" "}
          <ToolLink id="contract-size-calculator" locale="vi">
            kiểm tra kích thước contract so với giới hạn 24 KB
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Factory triển khai tất định">
        <P>
          Vì deployer là một phần của hash, để có cùng một địa chỉ trên nhiều chain thì cần cùng
          một factory ở cùng địa chỉ trên từng chain đó. Có hai factory phổ biến:
        </P>
        <List>
          <Item>
            <Ext href="https://github.com/Arachnid/deterministic-deployment-proxy">
              Deterministic deployment proxy
            </Ext>{" "}
            tại <C>0x4e59b44847b379578588920cA78FbF26c0B4956C</C>. Calldata của nó là salt 32 byte
            theo sau là init code. Đây là <C>create2_deployer</C> mặc định của Foundry: một{" "}
            <C>forge script</C> ở chế độ broadcast sẽ chuyển{" "}
            <C>new Contract{"{salt: ...}"}()</C> qua nó, và <C>cast create2</C> dùng nó khi bạn
            không truyền <C>--deployer</C>.
          </Item>
          <Item>
            Singleton factory của{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-2470">EIP-2470</Ext> tại{" "}
            <C>0xce0042B868300000d44A59004Da54A005ffdcf9f</C>, với{" "}
            <C>deploy(bytes _initCode, bytes32 _salt)</C>. Trạng thái của EIP này là Stagnant.
          </Item>
        </List>
        <P>
          Trước khi dựa vào một trong hai, hãy kiểm tra rằng nó có code tại địa chỉ đó trên chain
          đích của bạn. Công cụ này không kiểm tra chain và không triển khai gì cả.
        </P>
      </Section>

      <Section title="Tìm địa chỉ vanity bằng cách dò salt">
        <P>
          Chuyển sang <strong>Chế độ vanity</strong>, nhập deployer, init code (hoặc hash của nó)
          và một prefix hex, rồi nhấn <strong>Tìm salt vanity</strong>. Công cụ thử các salt 0, 1,
          2 và cứ thế đến 99.999 trong trình duyệt của bạn và dừng lại ở địa chỉ đầu tiên bắt đầu
          bằng prefix (không phân biệt chữ hoa/thường). Salt khớp được hiển thị và sao chép vào ô
          salt, để bạn có thể chuyển về và xem toàn bộ phép tính. Với deterministic deployment
          proxy làm deployer, init code <C>0x00</C> và prefix <C>cafe</C>, công cụ tìm ra salt
          22486 (<C>0x...57d6</C>) và <C>0xcAFee44C28E4a940bB43f9C707f0CA7AED013215</C>.
        </P>
        <P>
          Mỗi ký tự hex thêm vào khiến kết quả khớp hiếm hơn 16 lần: prefix 4 ký tự cần trung bình
          65.536 lần thử và prefix 5 ký tự cần 1.048.576. Với 100.000 salt, prefix 3 ký tự gần như
          chắc chắn tìm được, prefix 4 ký tự xuất hiện khoảng 78% số lần và prefix 5 ký tự khoảng
          9%. Chỉ prefix mới được so khớp. Với các mẫu dài hơn hoặc hậu tố, hãy dùng một công cụ
          dò salt chuyên dụng chạy đa luồng hoặc trên GPU, chẳng hạn <C>cast create2</C> bên dưới.
        </P>
      </Section>

      <Section title="Tính trong code">
        <P>
          Trong Solidity, một factory có thể dự đoán các lần triển khai của chính nó (cùng đoạn
          code mà công cụ hiển thị):
        </P>
        <Pre label="Solidity">{`
function getAddress(bytes32 salt, bytes memory bytecode) external view returns (address) {
    bytes32 hash = keccak256(
        abi.encodePacked(bytes1(0xff), address(this), salt, keccak256(bytecode))
    );
    return address(uint160(uint256(hash)));
}
`}</Pre>
        <P>
          Với <Ext href="https://viem.sh/docs/utilities/getContractAddress">viem</Ext>, hãy truyền{" "}
          <C>bytecode</C> hoặc <C>bytecodeHash</C>:
        </P>
        <Pre label="TypeScript (viem)">{`
import { getContractAddress } from "viem";

const address = getContractAddress({
  opcode: "CREATE2",
  from: "0x00000000000000000000000000000000deadbeef",
  salt: "0x00000000000000000000000000000000000000000000000000000000cafebabe",
  bytecode: "0xdeadbeef", // creation code with constructor arguments appended
});
// 0x60f3f640a8508fC6a86d45DF051962668E1e8AC7
`}</Pre>
        <P>
          Với Foundry, <C>cast compute-address</C> nhận <C>--salt</C> cộng với{" "}
          <C>--init-code</C> hoặc <C>--init-code-hash</C>, và <C>cast create2</C> dò salt với{" "}
          <C>--starts-with</C>, <C>--ends-with</C> hoặc <C>--matching</C>:
        </P>
        <Pre label="Shell (Foundry)">{`
cast compute-address 0x00000000000000000000000000000000deadbeef \\
  --salt 0x00000000000000000000000000000000000000000000000000000000cafebabe \\
  --init-code 0xdeadbeef

cast create2 --starts-with cafe --init-code-hash <hash>
`}</Pre>
        <P>
          Để xem thêm các công cụ tính toán như thế này, hãy xem{" "}
          <PageLink href="/?category=web3" locale="vi">
            tất cả công cụ lập trình Web3
          </PageLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm thế nào để tính địa chỉ contract CREATE2?",
      answer:
        "Băm 0xff, địa chỉ deployer 20 byte, salt 32 byte và keccak256 của init code ghép lại với nhau (85 byte) bằng keccak256, rồi giữ lại 20 byte cuối. Công cụ ở trên làm điều này từ deployer, salt và init code (hoặc hash của nó) và liệt kê mọi giá trị trung gian.",
    },
    {
      question: "CREATE và CREATE2 khác nhau thế nào?",
      answer:
        "CREATE suy ra địa chỉ từ người gửi và nonce của nó, nên nó phụ thuộc vào số contract đã được triển khai trước đó. CREATE2 dùng deployer, một salt và init code hash, nên địa chỉ được biết trước khi triển khai và giống nhau mỗi lần dùng cùng các đầu vào.",
    },
    {
      question: "Đối số constructor có làm thay đổi địa chỉ CREATE2 không?",
      answer:
        "Có. Các đối số constructor đã mã hóa ABI được nối vào bytecode khởi tạo, và toàn bộ init code đó được băm. Đổi một đối số thì init code hash, và cùng với nó là địa chỉ, sẽ thay đổi.",
    },
    {
      question: "Địa chỉ CREATE2 có giống nhau trên mọi chain không?",
      answer:
        "Chỉ khi cùng một factory được triển khai ở cùng địa chỉ trên từng chain và init code giống hệt nhau đến từng byte. Các chain có VM riêng, chẳng hạn ZKsync Era với contract EraVM, dùng cách suy ra khác, nên địa chỉ ở đó sẽ khác.",
    },
    {
      question: "Salt trong CREATE2 là gì và phải dài bao nhiêu?",
      answer:
        "Salt là một giá trị 32 byte do deployer chọn, nhờ đó một factory có thể đặt cùng một đoạn code ở nhiều địa chỉ khác nhau. Nó phải dài đúng 32 byte; công cụ này cũng chấp nhận số thập phân và đệm nó bên trái, nên 1 trở thành 0x00...01.",
    },
    {
      question: "Tôi có thể có địa chỉ contract vanity bằng CREATE2 không?",
      answer:
        "Có, bằng cách thử các salt cho đến khi địa chỉ có mẫu bạn muốn. Chế độ vanity của công cụ thử các salt từ 0 đến 99.999 cho một prefix hex, đủ cho 3 ký tự và thường đủ cho 4. Mỗi ký tự thêm vào cần số lần thử gấp 16 lần, nên prefix dài hơn cần một công cụ dò salt chuyên dụng.",
    },
  ],
};
