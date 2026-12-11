import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";
import { adminSlot, beaconSlot, implementationSlot, proxiableSlot } from "@/lib/web3/proxy-detection";

// Slot values come from the tool's own constants; the guide test
// (src/lib/__tests__/proxy-detection-guide.test.ts) checks them against EIP-1967 and EIP-1822.
const slotRows = [
  ["Implementation", "bytes32(uint256(keccak256('eip1967.proxy.implementation')) - 1)", implementationSlot],
  ["Admin", "bytes32(uint256(keccak256('eip1967.proxy.admin')) - 1)", adminSlot],
  ["Beacon", "bytes32(uint256(keccak256('eip1967.proxy.beacon')) - 1)", beaconSlot],
  ["Logic EIP-1822 (PROXIABLE)", "keccak256('PROXIABLE')", proxiableSlot],
].map(([name, derivation, slot]) => [name, <C key="d">{derivation}</C>, <C key="s">{slot}</C>]);

export const guide: ToolGuide = {
  heading: "Trình kiểm tra địa chỉ Implementation của Proxy",
  features: [
    "Đọc các slot implementation, admin và beacon theo EIP-1967 qua bất kỳ RPC EVM nào",
    "Lần theo beacon proxy đến implementation của nó",
    "Phát hiện minimal proxy ERC-1167 từ bytecode",
    "Dự phòng bằng slot PROXIABLE cũ của EIP-1822 và hàm implementation()",
    "Hiển thị mọi storage slot đã đọc cùng giá trị thô của nó",
    "Liên kết explorer cho Ethereum, Sepolia, OP Mainnet, Base, Arbitrum One, Polygon và BNB Smart Chain",
  ],
  body: (
    <>
      <Section title="Kiểm tra implementation của một proxy">
        <P>
          Dán địa chỉ proxy, giữ nguyên hoặc thay URL RPC rồi nhấn <strong>Kiểm tra proxy</strong>.
          Trường RPC mặc định là <C>https://eth.llamarpc.com</C>, một endpoint Ethereum mainnet
          công khai không cần khóa. Với các chuỗi EVM khác, hãy dán URL RPC của chuỗi đó. Các lần
          đọc đi thẳng từ trình duyệt của bạn đến URL đó, nên nhà cung cấp RPC sẽ thấy địa chỉ bạn
          kiểm tra.
        </P>
        <P>Kết quả hiển thị:</P>
        <List>
          <Item>loại proxy mà công cụ phát hiện và chain ID mà RPC báo về;</Item>
          <Item>địa chỉ implementation, cùng admin và beacon nếu các slot đó đã được đặt;</Item>
          <Item>mọi storage slot đã đọc, với giá trị thô 32 byte;</Item>
          <Item>
            liên kết explorer cho Ethereum, Sepolia, OP Mainnet, Base, Arbitrum One, Polygon và BNB
            Smart Chain, được chọn theo chain ID (các chuỗi khác không có liên kết);
          </Item>
          <Item>một đoạn mã viem đọc slot implementation của proxy này.</Item>
        </List>
        <P>
          Để dùng các công cụ hợp đồng khác, chẳng hạn{" "}
          <ToolLink id="contract-storage-slot" locale="vi">
            trình tính storage slot
          </ToolLink>
          , hãy xem danh mục{" "}
          <PageLink href="/?category=web3" locale="vi">
            công cụ Web3
          </PageLink>
          .
        </P>
      </Section>

      <Section title="Các storage slot của EIP-1967">
        <P>
          Một proxy giữ trạng thái của mình và chuyển tiếp mọi lời gọi bằng <C>delegatecall</C>{" "}
          đến một hợp đồng implementation. Địa chỉ implementation phải nằm trong chính storage của
          proxy, ở một slot mà các biến của implementation không bao giờ dùng tới.{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-1967">EIP-1967</Ext> cố định các slot đó,
          để công cụ nào cũng tìm được chúng:
        </P>
        <Table
          caption="Các storage slot proxy của EIP-1967 và EIP-1822"
          head={["Slot", "Cách tính", "Giá trị"]}
          rows={slotRows}
        />
        <P>
          Phần <C>- 1</C> có mặt để hash không có tiền ảnh (preimage) đã biết: với một{" "}
          <C>keccak256(&quot;eip1967.proxy.implementation&quot;)</C> thuần, vốn kết thúc bằng{" "}
          <C>...bbd</C> thay vì <C>...bbc</C>, về lý thuyết một khóa mapping được dựng có chủ đích
          có thể rơi trúng slot này. Mỗi slot chứa một địa chỉ được đệm trái thành 32 byte, nên địa
          chỉ là 20 byte cuối. Slot beacon chỉ được dùng khi slot implementation trống.
        </P>
        <P>
          EIP-1967 cũng định nghĩa các event ghi lại thay đổi: <C>Upgraded(address indexed
          implementation)</C>, <C>BeaconUpgraded(address indexed beacon)</C> và{" "}
          <C>AdminChanged(address previousAdmin, address newAdmin)</C>. Trình kiểm tra chỉ đọc
          trạng thái hiện tại; để xem lịch sử nâng cấp, hãy truy vấn các log <C>Upgraded</C> của
          proxy (topic <C>0xbc7cd75a20ee27fd9adebab32041f755214dbc6bffa90cc0225b39da2e5c2d3b</C>)
          bằng <C>eth_getLogs</C> hoặc một block explorer.
        </P>
      </Section>

      <Section title="Các mẫu proxy và cách phát hiện từng loại">
        <P>Trình kiểm tra chạy các bước sau theo thứ tự và dừng lại ở kết quả khớp đầu tiên:</P>
        <List ordered>
          <Item>
            <C>eth_getCode</C>: không có mã nghĩa là địa chỉ không phải hợp đồng trên chuỗi này. Mã
            đúng y như minimal proxy ERC-1167 sẽ trả về implementation lấy từ bytecode.
          </Item>
          <Item>Các slot implementation và admin của EIP-1967.</Item>
          <Item>
            Slot beacon của EIP-1967, sau đó là một lời gọi <C>implementation()</C> trên beacon.
          </Item>
          <Item>Slot <C>PROXIABLE</C> của EIP-1822.</Item>
          <Item>
            Một lời gọi <C>implementation()</C> trên chính hợp đồng, dành cho các proxy tùy chỉnh
            có cung cấp hàm này.
          </Item>
        </List>
        <P>
          Nếu không bước nào tìm ra địa chỉ, công cụ sẽ báo hợp đồng không giống một proxy.
        </P>
        <SubSection title="Transparent proxy">
          <P>
            <C>TransparentUpgradeableProxy</C> của OpenZeppelin lưu implementation trong slot
            EIP-1967 và một admin trong slot admin. Chỉ admin mới nâng cấp được, và các lời gọi từ
            admin không được chuyển tiếp đến implementation. Trong OpenZeppelin Contracts 5.x, proxy
            tự triển khai hợp đồng <C>ProxyAdmin</C> riêng, nên slot admin chứa hợp đồng đó và{" "}
            <C>owner()</C> của nó là người có quyền nâng cấp.
          </P>
        </SubSection>
        <SubSection title="UUPS (slot ERC-1967, slot cũ ERC-1822)">
          <P>
            Ở proxy UUPS, hàm nâng cấp nằm trong implementation chứ không nằm trong proxy.{" "}
            <C>UUPSUpgradeable</C> của OpenZeppelin lưu địa chỉ trong slot implementation của
            EIP-1967 và chỉ dùng <C>proxiableUUID()</C> của ERC-1822 làm phép kiểm tra tương thích
            khi nâng cấp, nên công cụ tìm thấy nó ở bước 2. Các proxy cũ hơn xây dựng trên bản
            nháp gốc{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-1822">EIP-1822</Ext> (trạng thái:
            Stagnant) giữ địa chỉ tại <C>keccak256(&quot;PROXIABLE&quot;)</C>, và bước 4 sẽ đọc
            slot này.
          </P>
          <P>
            Với proxy EIP-1967, công cụ thêm một gợi ý dựa trên slot admin: đã đặt thường nghĩa là
            transparent proxy, còn trống là đặc trưng của UUPS. Đây là suy đoán theo kinh nghiệm,
            không phải bằng chứng; hãy đọc mã của implementation để xác nhận việc nâng cấp được cấp
            quyền như thế nào.
          </P>
        </SubSection>
        <SubSection title="Beacon proxy">
          <P>
            Một <C>BeaconProxy</C> lưu địa chỉ của một hợp đồng beacon và hỏi beacon đó về
            implementation trong mỗi lời gọi. Một lần nâng cấp beacon sẽ chuyển mọi proxy trỏ tới
            nó. Công cụ hiển thị địa chỉ beacon và implementation mà hàm{" "}
            <C>implementation()</C> của nó trả về.
          </P>
        </SubSection>
        <SubSection title="Minimal proxy (clone ERC-1167): không nâng cấp được, implementation nằm trong bytecode">
          <P>
            Một clone <Ext href="https://eips.ethereum.org/EIPS/eip-1167">ERC-1167</Ext> là 45 byte
            mã có ghi sẵn địa chỉ implementation bên trong:
          </P>
          <Pre label="Mã runtime ERC-1167">{`
363d3d373d3d3d363d73 bebebebebebebebebebebebebebebebebebebebe 5af43d82803e903d91602b57fd5bf3
`}</Pre>
          <P>
            20 byte ở giữa (<C>bebebebe...</C> trong chuẩn) là implementation. Không gì có thể thay
            đổi chúng, nên clone không nâng cấp được, và công cụ không đọc storage nào cho nó. Chỉ
            đúng dạng 45 byte đó được nhận diện; biến thể ngắn hơn dành cho địa chỉ vanity được mô
            tả trong ERC-1167 sẽ rơi xuống các bước kiểm tra khác.
          </P>
        </SubSection>
        <SubSection title="Những gì trình kiểm tra không phát hiện">
          <List>
            <Item>Diamond (EIP-2535), vốn định tuyến mỗi hàm đến một facet khác nhau.</Item>
            <Item>
              Proxy Safe, vốn giữ địa chỉ singleton trong storage slot 0. Hãy tự đọc nó bằng{" "}
              <C>cast storage $PROXY 0</C>.
            </Item>
            <Item>Các proxy OpenZeppelin cũ có trước EIP-1967 và dùng slot riêng.</Item>
            <Item>Lịch sử nâng cấp và việc xác minh mã nguồn của implementation.</Item>
          </List>
        </SubSection>
      </Section>

      <Section title="Tự đọc slot">
        <P>
          Mọi node đều trả lời <C>eth_getStorageAt</C> với địa chỉ proxy, slot và một block tag.
          Trước tiên hãy đặt <C>PROXY</C> bằng địa chỉ proxy:
        </P>
        <Pre label="Shell (JSON-RPC)">{`
curl -s https://eth.llamarpc.com \\
  -H 'Content-Type: application/json' \\
  -d '{"jsonrpc":"2.0","id":1,"method":"eth_getStorageAt",
       "params":["'"$PROXY"'","0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc","latest"]}'
`}</Pre>
        <P>
          Câu trả lời là một word 32 byte. Kết quả{" "}
          <C>0x0000000000000000000000001234567890abcdef1234567890abcdef12345678</C> nghĩa là
          implementation là <C>0x1234567890AbcdEF1234567890aBcdef12345678</C>: bỏ 12 byte 0 rồi
          tính checksum cho phần còn lại. Một word toàn số 0 nghĩa là slot trống. Trong viem:
        </P>
        <Pre label="TypeScript (viem)">{`
import { createPublicClient, getAddress, http } from 'viem';

const client = createPublicClient({ transport: http('https://eth.llamarpc.com') });

const word = await client.getStorageAt({
  address: proxy,
  slot: '0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc',
});
const implementation = word && BigInt(word) !== 0n ? getAddress('0x' + word.slice(-40)) : undefined;
`}</Pre>
        <P>
          <Ext href="https://getfoundry.sh/cast/overview">Foundry</Ext> có các lệnh tắt:{" "}
          <C>cast implementation</C> đọc slot implementation của EIP-1967 (<C>--beacon</C> đọc
          slot beacon thay thế), <C>cast admin</C> đọc slot admin, và <C>cast storage</C> đọc bất
          kỳ slot nào:
        </P>
        <Pre label="Shell (Foundry)">{`
cast implementation $PROXY --rpc-url $RPC_URL
cast admin $PROXY --rpc-url $RPC_URL
cast storage $PROXY 0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc --rpc-url $RPC_URL
`}</Pre>
        <P>
          Trong một dự án Hardhat có{" "}
          <Ext href="https://docs.openzeppelin.com/upgrades-plugins/api-hardhat-upgrades">
            plugin OpenZeppelin Upgrades
          </Ext>
          , <C>upgrades.erc1967.getImplementationAddress(proxy)</C>,{" "}
          <C>getAdminAddress</C> và <C>getBeaconAddress</C> làm điều tương tự, còn{" "}
          <C>upgrades.beacon.getImplementationAddress(beacon)</C> lần theo một beacon.
        </P>
      </Section>

      <Section title="Vì sao điều này quan trọng: rủi ro nâng cấp">
        <P>
          Ai kiểm soát việc nâng cấp thì có thể thay mã phía sau địa chỉ, kể cả phần logic di
          chuyển token của bạn. Trước khi tích hợp hoặc approve một proxy, hãy tìm ra người đó là
          ai:
        </P>
        <List>
          <Item>
            <strong>Transparent</strong>: slot admin. Nếu đó là một hợp đồng <C>ProxyAdmin</C>,
            hãy lần theo <C>owner()</C> của nó.
          </Item>
          <Item>
            <strong>UUPS</strong>: phép kiểm tra trong hàm nâng cấp của implementation, thường là{" "}
            <C>owner()</C> hoặc một vai trò. Bạn có thể{" "}
            <ToolLink id="access-control-visualizer" locale="vi">
              xem ai có quyền nâng cấp
            </ToolLink>{" "}
            từ các hàm vai trò và owner.
          </Item>
          <Item>
            <strong>Beacon</strong>: bất kỳ ai có thể thay đổi beacon, thường là <C>owner()</C> của
            nó.
          </Item>
        </List>
        <P>
          Sau đó hãy xem địa chỉ đó là gì. Một tài khoản sở hữu bên ngoài (EOA, không có mã) nghĩa
          là một khóa duy nhất có thể nâng cấp bất cứ lúc nào. Một multisig cần nhiều người ký, còn
          timelock thêm độ trễ để người dùng kịp phản ứng trước khi thay đổi có hiệu lực. Khi chính
          bạn là người nâng cấp, bạn có thể{" "}
          <ToolLink id="timelock-transaction-builder" locale="vi">
            tạo một bản nâng cấp qua timelock
          </ToolLink>{" "}
          hoặc gộp lời gọi cho multisig bằng{" "}
          <ToolLink id="safe-batch-builder" locale="vi">
            trình tạo batch Safe
          </ToolLink>
          .
        </P>
        <P>
          Trước khi trỏ proxy sang mã mới, hãy{" "}
          <ToolLink id="delegatecall-analyzer" locale="vi">
            kiểm tra bố cục storage trước khi nâng cấp
          </ToolLink>
          : implementation mới phải giữ các biến hiện có ở đúng slot của chúng. Sau khi nâng cấp,
          hãy đọc lại implementation bằng trình kiểm tra này và{" "}
          <ToolLink id="bytecode-differ" locale="vi">
            so sánh bytecode của implementation
          </ToolLink>{" "}
          giữa địa chỉ cũ và địa chỉ mới.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm sao tìm địa chỉ implementation của một hợp đồng proxy?",
      answer:
        "Đọc slot implementation của EIP-1967 0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc bằng eth_getStorageAt và lấy 20 byte cuối. Trình kiểm tra ở trên làm việc này, đồng thời xử lý beacon proxy, clone ERC-1167, slot cũ của EIP-1822 và các hợp đồng có hàm implementation().",
    },
    {
      question: "Slot implementation của EIP-1967 là gì?",
      answer:
        "Đó là storage slot bytes32(uint256(keccak256('eip1967.proxy.implementation')) - 1), tức 0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc. Các proxy chuẩn lưu địa chỉ hợp đồng logic của chúng ở đây, được đệm trái thành 32 byte.",
    },
    {
      question: "Transparent proxy, UUPS proxy và beacon proxy khác nhau thế nào?",
      answer:
        "Transparent proxy có hàm nâng cấp nằm ngay trong proxy, chỉ admin mới gọi được. UUPS proxy đặt hàm nâng cấp trong implementation. Beacon proxy hỏi một hợp đồng beacon riêng về implementation, nên một lần nâng cấp beacon sẽ chuyển nhiều proxy cùng lúc.",
    },
    {
      question: "Làm sao biết ai có quyền nâng cấp một proxy?",
      answer:
        "Với transparent proxy, hãy đọc slot admin; nếu nó chứa một hợp đồng ProxyAdmin, hãy kiểm tra owner() của hợp đồng đó. Với UUPS, hãy kiểm tra cơ chế kiểm soát truy cập trên hàm nâng cấp của implementation, thường là owner() hoặc một vai trò. Với beacon proxy, hãy kiểm tra ai sở hữu beacon. Sau đó tìm hiểu xem địa chỉ đó là một khóa đơn, một multisig hay một timelock.",
    },
    {
      question: "Vì sao trình kiểm tra báo hợp đồng của tôi không phải là proxy?",
      answer:
        "Không bước kiểm tra nào tìm ra địa chỉ: các slot implementation và beacon của EIP-1967 cùng slot EIP-1822 đều trống, mã không phải clone ERC-1167, và hợp đồng không có hàm implementation(). Đó có thể là một hợp đồng thông thường, hoặc một mẫu mà công cụ không đọc, chẳng hạn Diamond, proxy Safe hay một proxy tùy chỉnh đời cũ. Hãy kiểm tra thêm rằng URL RPC thuộc đúng chuỗi mà hợp đồng đang nằm trên đó.",
    },
    {
      question: "Công cụ này có dùng được trên các chuỗi khác ngoài Ethereum không?",
      answer:
        "Có, trên mọi chuỗi EVM: hãy thay URL RPC Ethereum mainnet mặc định bằng một URL RPC của chuỗi đó. Các slot ở đâu cũng giống nhau. Liên kết explorer xuất hiện cho Ethereum, Sepolia, OP Mainnet, Base, Arbitrum One, Polygon và BNB Smart Chain; trên các chuỗi khác bạn nhận được địa chỉ mà không có liên kết.",
    },
  ],
};
