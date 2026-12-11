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

// Every slot below is asserted in src/lib/__tests__/storage-slot-guide.test.ts, with
// the formulas of https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html.
// The WETH9 values were also checked against mainnet storage.

export const guide: ToolGuide = {
  heading: "Trình tính Storage Slot trong Solidity",
  features: [
    "Storage slot của một giá trị mapping: keccak256(h(k) . p)",
    "Khóa mapping: address, uintN, intN, bytes1 đến bytes32, bool, string và bytes",
    "Mapping lồng nhau với số khóa tùy ý, hiển thị slot sau từng khóa",
    "Phần tử của mảng động, có đóng gói (packing) cho phần tử từ 32 byte trở xuống",
    "Phần tử mảng chiếm nhiều slot (64 hoặc 96 byte)",
    "Slot gốc dưới dạng số thập phân hoặc một kết quả 0x từ lần tính trước",
  ],
  body: (
    <>
      <Section title="Tính storage slot của một mapping">
        <P>
          Ở chế độ <strong>Mapping</strong>, nhập số slot của chính mapping, chọn kiểu khóa và
          nhập khóa, rồi nhấn <strong>Tính toán</strong>. Kết quả là slot 32 byte chứa giá trị. Với
          mapping lồng nhau, nhấn <strong>Thêm khóa lồng</strong> một lần cho mỗi cấp thêm vào;
          công cụ hiển thị slot sau từng khóa và slot cuối cùng ở dưới cùng. Ở chế độ{" "}
          <strong>Mảng động</strong>, nhập slot của mảng, chỉ số phần tử và kích thước phần tử
          tính bằng byte để có slot của phần tử cùng độ lệch byte của nó bên trong slot đó.
        </P>
        <P>
          Phép tính chạy trong trình duyệt của bạn mà không gọi mạng, và công cụ không gửi đi hay
          lưu trữ dữ liệu bạn nhập. Nó cũng không đọc dữ liệu on-chain: để xem giá trị tại slot,
          hãy dùng <C>eth_getStorageAt</C> như hướng dẫn bên dưới.
        </P>
      </Section>

      <Section title="Solidity bố trí storage như thế nào">
        <P>
          Storage của hợp đồng là một ánh xạ từ số slot 32 byte sang các word 32 byte. Biến trạng
          thái nhận slot theo thứ tự khai báo, bắt đầu từ 0 (các hợp đồng được kế thừa đứng
          trước). Các quy tắc theo{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html">
            tài liệu bố cục storage của Solidity
          </Ext>
          :
        </P>
        <List>
          <Item>Mục đầu tiên trong một slot được lưu căn theo bậc thấp (ở đầu bên phải).</Item>
          <Item>Kiểu giá trị chỉ dùng đúng số byte chúng cần.</Item>
          <Item>Nếu một giá trị không vừa phần còn lại của slot, nó chuyển sang slot kế tiếp.</Item>
          <Item>Struct và dữ liệu mảng luôn bắt đầu một slot mới, và mục đứng sau chúng cũng vậy.</Item>
          <Item>
            Mapping và mảng động chiếm một slot tại vị trí của chúng, nhưng nội dung của chúng nằm
            ở các slot được băm tính từ slot đó.
          </Item>
        </List>
        <SubSection title="Tìm slot gốc của một biến">
          <P>
            Đừng đếm thủ công nếu có thể tránh được. Với Foundry,{" "}
            <C>forge inspect MyContract storageLayout</C> in ra mọi biến cùng slot, độ lệch byte và
            kiểu của nó. Với solc, hãy yêu cầu <C>storageLayout</C> trong{" "}
            <C>outputSelection</C> của standard JSON. Cả hai đều đọc cùng một đầu ra của trình biên
            dịch, vốn bao gồm cả các biến được kế thừa.
          </P>
        </SubSection>
        <SubSection title="Đóng gói các giá trị nhỏ">
          <P>
            WETH9 khai báo <C>string name</C>, <C>string symbol</C>, <C>uint8 decimals</C>, rồi đến{" "}
            <C>mapping balanceOf</C> và <C>mapping allowance</C>. Mỗi string chiếm trọn một slot,
            nên <C>decimals</C> nằm một mình ở slot 2 (word kết thúc bằng <C>0x12</C>, tức 18), và{" "}
            <C>balanceOf</C> là slot 3. Hai biến <C>uint128</C> khai báo cạnh nhau sẽ dùng chung
            một slot, biến đầu tiên nằm ở 16 byte thấp.
          </P>
        </SubSection>
      </Section>

      <Section title="Công thức slot của mapping">
        <P>
          Với một mapping ở slot <C>p</C>, tài liệu cho biết giá trị của khóa <C>k</C> nằm tại:
        </P>
        <Pre label="Tài liệu Solidity">{`keccak256(h(k) . p)`}</Pre>
        <P>
          Ở đây <C>.</C> là phép nối và <C>p</C> được viết thành 32 byte. Với kiểu giá trị,{" "}
          <C>h</C> đệm khóa thành 32 byte giống cách nó được lưu trong memory: address và số
          nguyên không dấu được đệm số 0 bên trái, số nguyên âm được mở rộng dấu,{" "}
          <C>bytesN</C> được đệm bên phải, <C>bool</C> là 0 hoặc 1. Trong Solidity, đó là{" "}
          <C>keccak256(abi.encode(key, slot))</C>. Đừng dùng <C>abi.encodePacked</C> cho khóa kiểu
          giá trị: nó không đệm, nên sẽ băm ra các byte khác.
        </P>
        <SubSection title="Khóa address và uint">
          <P>
            Với <C>mapping(address =&gt; uint256) balances</C> ở slot 0 và khóa{" "}
            <C>0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045</C>, slot là{" "}
            <C>0xfca351f4d96129454cfc8ef7930b638ac71fea35eb69ee3b8d959496beb04a33</C>. Cùng khóa đó
            trong <C>balanceOf</C> của WETH9 (slot 3) nằm tại{" "}
            <C>0x3a988d762a24303c37d08f1543db6143453b579691d5c20fed39629ff1334cca</C>. Khóa{" "}
            <C>uint</C> có thể nhập ở dạng thập phân hoặc hex; <C>0x01</C> và <C>1</C> cho cùng một
            slot.
          </P>
        </SubSection>
        <SubSection title="Khóa string và bytes (không đệm)">
          <P>
            Với khóa <C>string</C> và <C>bytes</C>, <C>h(k)</C> là dữ liệu thô, không đệm và không
            kèm độ dài, nên đầu vào của hàm băm là các byte của khóa theo sau là slot 32 byte. Với{" "}
            <C>mapping(string =&gt; uint256)</C> ở slot 1, khóa <C>alice</C> nằm tại{" "}
            <C>0x1281c7c53ff683b605f21e9cb43dbe317bea1fc3ff47f34d3ab5cfdc47c2424f</C>. Chọn kiểu khóa{" "}
            <C>string</C> và gõ nguyên văn bản; chọn <C>bytes</C> cho dữ liệu hex 0x.
          </P>
        </SubSection>
      </Section>

      <Section title="Mapping lồng nhau">
        <P>
          Mapping lồng nhau áp dụng công thức một lần cho mỗi khóa, bắt đầu từ khóa ngoài cùng:
          slot tìm được cho khóa thứ nhất trở thành <C>p</C> cho khóa thứ hai. Ví dụ trong tài liệu
          khai báo <C>uint x</C> ở slot 0 và{" "}
          <C>mapping(uint =&gt; mapping(uint =&gt; S)) data</C> ở slot 1, trong đó{" "}
          <C>struct S {"{ uint16 a; uint16 b; uint256 c; }"}</C>. Đặt slot là 1, khóa thứ nhất là{" "}
          <C>uint</C> 4, thêm một khóa lồng <C>uint</C> là 9, và công cụ hiển thị:
        </P>
        <Table
          head={["Bước", "Slot"]}
          rows={[
            [<>Sau khóa 1: <C>keccak256(4 . 1)</C></>, <C key="s">0xedc95719e9a3b28dd8e80877cb5880a9be7de1a13fc8b05e7999683b6b567643</C>],
            [<>Sau khóa 2: <C>data[4][9]</C></>, <C key="s">0x27a93c3e7d03e75f149a36691115f591e714097122c43aa51fa243e8f7faf082</C>],
            [<><C>data[4][9].c</C> (+1)</>, <C key="s">0x27a93c3e7d03e75f149a36691115f591e714097122c43aa51fa243e8f7faf083</C>],
          ]}
        />
        <P>
          Công cụ trả về slot đầu tiên của struct. Từ đó, các thành viên của struct tuân theo quy
          tắc đóng gói: <C>a</C> và <C>b</C> dùng chung slot đầu tiên, nên <C>c</C> nằm ở slot kế
          tiếp. Bạn tự cộng thêm độ lệch slot của thành viên. Một <C>mapping(address =&gt;
          mapping(address =&gt; uint256)) allowance</C> hoạt động theo cùng cách với hai khóa
          address: owner trước, rồi đến spender.
        </P>
      </Section>

      <Section title="Mảng động, bytes và string">
        <P>
          Một mảng động ở slot <C>p</C> lưu độ dài của nó tại <C>p</C>. Dữ liệu bắt đầu tại{" "}
          <C>keccak256(p)</C> và được bố trí như một mảng tĩnh: phần tử này nối tiếp phần tử kia,
          dùng chung slot khi phần tử có kích thước từ 16 byte trở xuống. Với <C>uint256[]</C> ở
          slot 2, dữ liệu bắt đầu tại{" "}
          <C>0x405787fa12a823e0f2b7631cc41b3ba8828b3321ca811111fa75cd3aa3bb5ace</C> và phần tử 5
          nằm tại <C>...5ad3</C> (điểm bắt đầu + 5).
        </P>
        <Table
          head={["Kích thước phần tử", "Số phần tử mỗi slot", "Ví dụ: chỉ số 40 trong mảng ở slot 2"]}
          rows={[
            ["32 byte (uint256, bytes32)", "1", "điểm bắt đầu + 40, độ lệch 0"],
            ["20 byte (address)", "1", "điểm bắt đầu + 40, độ lệch 0"],
            ["16 byte (uint128)", "2", "điểm bắt đầu + 20, độ lệch 0"],
            ["1 byte (uint8, bool)", "32", "điểm bắt đầu + 1, độ lệch 8"],
            ["64 byte (struct 2 slot)", "1 phần tử mỗi 2 slot", "điểm bắt đầu + 80, độ lệch 0"],
          ]}
        />
        <P>
          Độ lệch được tính bằng byte từ đầu bên phải (bậc thấp) của slot, nên một{" "}
          <C>uint8</C> ở độ lệch 8 là byte thứ chín tính từ phải. Chọn kích thước phần tử trong công
          cụ; với struct, dùng 64 hoặc 96 cho các struct chiếm trọn hai hoặc ba slot.
        </P>
        <P>
          Biến trạng thái <C>bytes</C> và <C>string</C> được giải thích ở đây nhưng công cụ không
          tính chúng. Đến 31 byte, dữ liệu nằm căn trái trong chính slot của biến và byte thấp nhất
          chứa <C>length * 2</C>. Slot 0 của WETH9 chứa{" "}
          <C>0x577261707065642045746865720000000000000000000000000000000000001a</C>: văn bản{" "}
          <C>Wrapped Ether</C> và <C>0x1a</C> (13 * 2). Từ 32 byte trở lên, slot chứa{" "}
          <C>length * 2 + 1</C> và dữ liệu bắt đầu tại <C>keccak256(p)</C>, nên bit thấp nhất phân
          biệt dạng ngắn với dạng dài.
        </P>
      </Section>

      <Section title="Đọc giá trị bằng eth_getStorageAt">
        <P>
          Khi đã có slot, bất kỳ node nào cũng trả về word 32 byte thô. Với viem (đoạn mã công cụ
          tạo ra):
        </P>
        <Pre label="TypeScript (viem)">{`
const value = await client.getStorageAt({
  address: "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2", // WETH9
  slot: "0x3a988d762a24303c37d08f1543db6143453b579691d5c20fed39629ff1334cca",
});
`}</Pre>
        <Pre label="JSON-RPC">{`
{"jsonrpc": "2.0", "id": 1, "method": "eth_getStorageAt",
 "params": ["0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2",
            "0x3a988d762a24303c37d08f1543db6143453b579691d5c20fed39629ff1334cca",
            "latest"]}
`}</Pre>
        <P>
          Foundry có các bước tương tự trên dòng lệnh: <C>cast index</C> tính slot của mapping và{" "}
          <C>cast storage</C> đọc nó. Trong test, <C>vm.store(target, slot, value)</C>{" "}
          ghi trực tiếp vào một slot, chẳng hạn để cấp cho một tài khoản số dư token; bạn có thể{" "}
          <ToolLink id="foundry-cheatcode-generator" locale="vi">
            tạo cheatcode vm.store
          </ToolLink>
          .
        </P>
        <Pre label="Shell (Foundry)">{`
cast index address 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045 3
cast storage 0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2 <slot> --rpc-url <url>
`}</Pre>
        <P>
          Để kiểm tra thủ công một bước băm, hãy dùng công cụ{" "}
          <ToolLink id="keccak-hash" locale="vi">
            hash Keccak-256
          </ToolLink>{" "}
          trên các byte của khóa theo sau là slot 32 byte.
        </P>
      </Section>

      <Section title="Hợp đồng có thể nâng cấp: slot cố định và slot theo namespace">
        <P>
          Proxy và implementation dùng chung một không gian storage, nên proxy giữ dữ liệu riêng
          của nó ở các slot được băm, nằm xa slot 0.{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-1967">EIP-1967</Ext> đặt địa chỉ
          implementation tại{" "}
          <C>0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc</C>, tức là{" "}
          <C>keccak256(&quot;eip1967.proxy.implementation&quot;) - 1</C>. Bạn có thể{" "}
          <ToolLink id="proxy-implementation-checker" locale="vi">
            đọc các slot proxy EIP-1967
          </ToolLink>{" "}
          của một proxy đã triển khai, và{" "}
          <ToolLink id="delegatecall-analyzer" locale="vi">
            kiểm tra tính tương thích bố cục storage
          </ToolLink>{" "}
          trước khi nâng cấp.
        </P>
        <P>
          Các mẫu mới hơn dời cả nhóm biến ra xa slot 0: storage theo namespace ERC-7201 (
          <C>cast index-erc7201 &lt;id&gt;</C> tính slot gốc của nó), và bộ chỉ định{" "}
          <C>layout at</C> của Solidity, như trong <C>contract C is A, B layout at 42</C>, giúp dịch
          chuyển slot của các biến trạng thái trong một hợp đồng. Công cụ này không tính slot
          ERC-7201; khi đã có slot gốc, bạn có thể nhập nó ở dạng hex tại đây và tính slot của
          mapping và mảng từ đó. Để xem thêm công cụ, hãy ghé{" "}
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
      question: "Làm sao tính storage slot của một mapping trong Solidity?",
      answer:
        "Lấy slot p của chính mapping và khóa k, đệm khóa thành 32 byte (trừ khi đó là khóa string hoặc bytes), rồi băm: keccak256(abi.encode(k, p)). Với mapping(address => uint256) ở slot 0 và khóa 0xd8dA...6045, kết quả là 0xfca351f4...4a33. Trình tính ở trên làm việc này cho mọi kiểu khóa.",
    },
    {
      question: "Mapping lồng nhau được lưu như thế nào?",
      answer:
        "Mỗi cấp áp dụng công thức mapping lên slot của cấp phía trên, bắt đầu từ khóa ngoài cùng: data[a][b] nằm tại keccak256(b . keccak256(a . p)). Thêm một khóa lồng cho mỗi cấp trong công cụ và nó sẽ hiển thị slot sau từng khóa.",
    },
    {
      question: "Phần tử của mảng động được lưu ở đâu?",
      answer:
        "Slot p của mảng chứa độ dài, và các phần tử bắt đầu tại keccak256(p). Phần tử i của một uint256[] nằm tại keccak256(p) + i; phần tử nhỏ hơn thì dùng chung slot, nên 32 giá trị uint8 vừa trong một slot. Chế độ Mảng động trả về slot và độ lệch byte.",
    },
    {
      question: "Làm sao biết một biến trạng thái dùng slot nào?",
      answer:
        "Hãy hỏi trình biên dịch: forge inspect MyContract storageLayout, hoặc đầu ra storageLayout trong standard JSON của solc, liệt kê mọi biến cùng slot và độ lệch. Đếm thủ công vẫn được với hợp đồng đơn giản nhưng rất dễ sai khi có kế thừa và đóng gói.",
    },
    {
      question: "Làm sao đọc giá trị mapping bằng eth_getStorageAt?",
      answer:
        "Tính slot, rồi gọi eth_getStorageAt với địa chỉ hợp đồng, slot và một block tag, hoặc dùng getStorageAt của viem hay cast storage. Kết quả là word 32 byte thô, nên các giá trị được đóng gói phải được cắt ra theo độ lệch và kích thước.",
    },
    {
      question: "Tại sao storage slot tôi tính ra lại sai?",
      answer:
        "Nguyên nhân thường gặp là slot gốc sai (do kế thừa hoặc đóng gói), dùng abi.encodePacked thay vì abi.encode cho khóa kiểu giá trị, chọn sai kiểu khóa, hoặc đọc implementation thay vì đọc proxy. Cũng hãy kiểm tra xem bạn đã cộng độ lệch của thành viên struct chưa nếu giá trị nằm trong một struct.",
    },
  ],
};
