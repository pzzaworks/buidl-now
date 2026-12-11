import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { knownRoleIds } from "@/lib/web3/access-control";

// Role ids come from the tool's own constants. The analysis results quoted below
// are asserted in src/tools/__tests__/access-control-visualizer-guide.test.tsx.
const roleRows = Object.entries(knownRoleIds).map(([name, id]) => [
  <C key="n">{name}</C>,
  name === "DEFAULT_ADMIN_ROLE" ? "0x00 (bytes32 toàn số 0)" : <C key="d">{`keccak256("${name}")`}</C>,
  <C key="i">{id}</C>,
]);

export const guide: ToolGuide = {
  heading: "Trình trực quan hóa access control của smart contract",
  features: [
    "Phân loại ABI thành AccessControl, Ownable hoặc dựa trên vai trò từ tên các hàm",
    "Nhóm các hàm đặc quyền dưới OWNER, DEFAULT_ADMIN_ROLE và các vai trò theo quy ước",
    "Cảnh báo về chuyển quyền sở hữu một bước, renounceOwnership và các hàm không được bảo vệ",
    "Phân tích hợp đồng đã triển khai mà không cần ABI hay khóa API, đi theo proxy tới implementation",
    "Đọc owner, owner đang chờ, admin mặc định, trạng thái tạm dừng, admin của vai trò và thành viên vai trò on-chain",
  ],
  body: (
    <>
      <Section title="Phân tích ai đang kiểm soát một hợp đồng">
        <P>
          Công cụ có hai chế độ nhập. Ở <strong>ABI trực tiếp</strong>, hãy dán ABI của hợp đồng
          vào <strong>ABI hợp đồng (JSON)</strong>. Ở <strong>Địa chỉ hợp đồng</strong>, hãy nhập
          địa chỉ và giữ nguyên hoặc thay <strong>RPC URL</strong>. Sau đó nhấn{" "}
          <strong>Phân tích kiểm soát truy cập</strong>.
        </P>
        <P>Kết quả hiển thị:</P>
        <List>
          <Item>
            <strong>Loại kiểm soát truy cập</strong>: <C>AccessControl</C> khi các hàm có{" "}
            <C>hasRole</C> và <C>getRoleAdmin</C>, <C>Ownable</C> khi có <C>owner</C> và{" "}
            <C>transferOwnership</C>, <C>Roles</C> khi chỉ có <C>hasRole</C>, còn lại là{" "}
            <C>Unknown</C>;
          </Item>
          <Item><strong>Cảnh báo bảo mật</strong>, khi có cảnh báo nào áp dụng;</Item>
          <Item>
            <strong>Phân cấp vai trò</strong>, với mỗi vai trò được thụt lề dưới vai trò admin của
            nó;
          </Item>
          <Item>
            <strong>Vai trò và hàm</strong>, các hàm được nhóm dưới từng vai trò;
          </Item>
          <Item>
            <strong>Hàm thay đổi trạng thái</strong> có tên chứa <C>set</C>, <C>change</C>,{" "}
            <C>update</C>, <C>withdraw</C>, <C>transfer</C>, <C>grant</C> hoặc <C>revoke</C>, như
            một danh sách để bạn tự kiểm tra lại bằng tay.
          </Item>
        </List>
        <P>
          Chế độ ABI chạy hoàn toàn trong trình duyệt của bạn. Chế độ địa chỉ gửi các yêu cầu
          JSON-RPC chỉ đọc từ trình duyệt của bạn tới RPC URL trong ô, vốn mặc định là một endpoint
          Ethereum mainnet công khai (<C>https://ethereum-rpc.publicnode.com</C>), nên nhà cung cấp
          đó sẽ thấy địa chỉ. Với chuỗi EVM khác, hãy dán RPC URL của chuỗi đó.
        </P>
      </Section>

      <Section title="Đọc một ABI: ví dụ Ownable">
        <P>
          Việc phân tích ABI dựa trên tên hàm và tính khả biến (mutability), không dựa trên mã
          nguồn. Một ABI có <C>owner</C>, <C>transferOwnership</C>, <C>renounceOwnership</C>,{" "}
          <C>mint</C>, <C>setFee</C> và <C>withdraw</C> cho ra:
        </P>
        <Pre label="Kết quả">{`
Access Control Type   Ownable
Security Warnings     Single-step ownership transfer detected - consider using two-step transfer
                      renounceOwnership() present - ensure it's intentional to allow abandoning the contract
Roles and Functions   OWNER: transferOwnership(), renounceOwnership()
                      MINTER_ROLE: mint()
State-Changing        transferOwnership() setFee() withdraw()
`}</Pre>
        <P>
          <C>MINTER_ROLE</C> ở đây là một nhãn, không phải vai trò on-chain: các hàm có tên chứa{" "}
          <C>mint</C>, <C>pause</C>, <C>burn</C> hoặc <C>upgrade</C> được nhóm dưới tên vai trò
          theo quy ước tương ứng. Chỉ trong hợp đồng <C>AccessControl</C> thì các vai trò đó mới
          được giả định có admin là <C>DEFAULT_ADMIN_ROLE</C>, khiến chúng nằm thấp hơn nó một cấp
          trong phân cấp. Các hàm nhận một tham số có tên chứa <C>role</C> cũng được gom vào nhóm{" "}
          <C>ROLE_BASED_ACCESS</C>.
        </P>
        <P>
          Vì dựa trên tên, chế độ ABI không thể biết <C>setFee</C> có thực sự được bảo vệ bởi{" "}
          <C>onlyOwner</C> hay không, và các hàm bình thường như <C>transfer</C> của ERC-20 cũng
          xuất hiện trong danh sách thay đổi trạng thái. Hãy đọc mã nguồn để xác nhận từng hàm. ABI
          phải là một mảng JSON; cả một build artifact như <C>{`{"abi": [...]}`}</C> sẽ bị từ chối,
          nên chỉ dán giá trị <C>abi</C> của nó.
        </P>
      </Section>

      <Section title="Phân tích hợp đồng đã triển khai theo địa chỉ">
        <P>
          Chế độ địa chỉ không cần ABI và không cần khóa API của explorer. Trước tiên nó xác định
          địa chỉ có phải là proxy hay không (clone ERC-1167, slot implementation hoặc beacon
          EIP-1967, slot EIP-1822, hàm <C>implementation()</C>, hoặc slot OpenZeppelin cũ{" "}
          <C>org.zeppelinos.proxy.implementation</C>) rồi đọc mã của implementation. Bộ điều phối
          hàm của Solidity so sánh selector 4 byte của lời gọi với các hằng số được đẩy lên stack,
          nên công cụ quét bytecode để tìm selector của một danh sách cố định các hàm đã biết: các
          hàm Ownable và Ownable2Step, các hàm AccessControl cùng các getter enumerable,{" "}
          <C>defaultAdmin</C>, các getter <C>DEFAULT_ADMIN_ROLE</C>, <C>MINTER_ROLE</C>,{" "}
          <C>PAUSER_ROLE</C>, <C>BURNER_ROLE</C> và <C>UPGRADER_ROLE</C>, <C>paused</C>,{" "}
          <C>pause</C>, <C>unpause</C>, <C>mint</C>, <C>burn</C>, <C>burnFrom</C>,{" "}
          <C>upgradeTo</C> và <C>upgradeToAndCall</C>.
        </P>
        <P>
          Sau đó nó gọi các hàm đọc tìm được, thông qua proxy, và hiển thị chúng dưới{" "}
          <strong>Trạng thái on-chain</strong>: loại proxy và implementation, proxy admin, các địa
          chỉ <C>owner()</C>, <C>pendingOwner()</C> và <C>defaultAdmin()</C>, giá trị{" "}
          <C>paused()</C>, và với mỗi vai trò đã biết thì admin của nó từ <C>getRoleAdmin</C> cùng,
          trên hợp đồng AccessControlEnumerable, số thành viên với tối đa 10 thành viên. Admin đọc
          từ chuỗi sẽ thay thế admin được giả định trong phân cấp.
        </P>
        <P>
          Các hàm có tên khác, hoặc có kiểu tham số khác, không nằm trong danh sách và không được
          báo cáo, và các vai trò tùy chỉnh có tên khác cũng không được đọc. Để có bức tranh đầy
          đủ, hãy dán thêm ABI đã xác minh ở chế độ ABI trực tiếp.
        </P>
      </Section>

      <Section title="Định danh vai trò">
        <P>
          Trong{" "}
          <Ext href="https://docs.openzeppelin.com/contracts/5.x/access-control">
            OpenZeppelin AccessControl
          </Ext>
          , một vai trò là một giá trị <C>bytes32</C>, thường là hash keccak256 của tên nó. Mỗi vai
          trò có một vai trò admin mà người nắm giữ có thể cấp và thu hồi nó, và{" "}
          <C>DEFAULT_ADMIN_ROLE</C> là admin mặc định của mọi vai trò, kể cả chính nó. Đây là các
          id mà công cụ sử dụng:
        </P>
        <Table
          caption="Các id vai trò mà trình trực quan hóa sử dụng"
          head={["Vai trò", "Cách suy ra", "Id"]}
          rows={roleRows}
        />
        <P>
          Để tính id của bất kỳ tên vai trò nào khác, hãy hash nó bằng{" "}
          <ToolLink id="keccak-hash" locale="vi">
            công cụ Keccak-256
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Ý nghĩa của các cảnh báo">
        <List>
          <Item>
            <strong>Chuyển quyền sở hữu một bước</strong>: hợp đồng có{" "}
            <C>transferOwnership</C> nhưng không có <C>acceptOwnership</C>. Một lỗi gõ trong địa
            chỉ owner mới sẽ trao hợp đồng cho một địa chỉ không ai kiểm soát. Ownable2Step của
            OpenZeppelin bắt owner mới phải chấp nhận trước.
          </Item>
          <Item>
            <strong>renounceOwnership() hiện diện</strong>: owner có thể từ bỏ quyền sở hữu vĩnh
            viễn, điều này cũng vô hiệu hóa mọi hàm <C>onlyOwner</C>.
          </Item>
          <Item>
            <strong>Đã phát hiện các hàm đặc quyền nhưng không tìm thấy kiểm soát truy cập</strong>:
            có một hàm chứa <C>mint</C>, <C>burn</C>, <C>pause</C>, <C>upgrade</C> hoặc{" "}
            <C>withdraw</C> trong tên, nhưng không có gì bảo vệ nó: không có <C>owner</C>,{" "}
            <C>hasRole</C>, <C>getRoleAdmin</C> hay <C>defaultAdmin</C>, không có hàm nào nhận
            tham số vai trò, không có helper <C>onlyX</C> và không có hàm vai trò kiểu OpenZeppelin
            2.x như <C>isMinter</C>. Các nhóm vai trò theo quy ước (MINTER_ROLE cho <C>mint</C> và
            tương tự) chỉ là cách nhóm theo tên và không được tính là kiểm soát truy cập, nên một
            ABI chỉ có mỗi <C>mint</C> sẽ nhận cảnh báo này. Các hàm chuẩn <C>burn(uint256)</C> và{" "}
            <C>burnFrom(address,uint256)</C> của ERC20Burnable không được tính là đặc quyền, vì
            chúng chỉ đốt token của chính người gọi hoặc token đã được cho phép.
          </Item>
          <Item>
            <strong>Hàm thay đổi trạng thái</strong>: có hơn năm hàm chứa <C>set</C>,{" "}
            <C>change</C> hoặc <C>update</C> trong tên.
          </Item>
        </List>
        <P>
          Khi đã biết owner hoặc admin, hãy kiểm tra xem đó là gì. Một tài khoản thường nghĩa là
          một khóa duy nhất kiểm soát hợp đồng; multisig hoặc timelock thêm người ký hoặc thêm độ
          trễ. Với proxy,{" "}
          <ToolLink id="proxy-implementation-checker" locale="vi">
            trình kiểm tra implementation proxy
          </ToolLink>{" "}
          hiển thị các slot implementation và admin, còn{" "}
          <ToolLink id="timelock-transaction-builder" locale="vi">
            trình xây dựng giao dịch timelock
          </ToolLink>{" "}
          giúp chuẩn bị các lời gọi admin đi qua timelock.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm thế nào để biết ai sở hữu một smart contract?",
      answer:
        "Gọi hàm owner() của nó, hoặc dùng chế độ Địa chỉ hợp đồng của công cụ này: nó phát hiện owner(), pendingOwner() và defaultAdmin() trong bytecode, gọi chúng qua RPC URL bạn cung cấp và hiển thị các địa chỉ, sau khi đi theo proxy tới implementation của nó trước.",
    },
    {
      question: "DEFAULT_ADMIN_ROLE là gì?",
      answer:
        "Trong OpenZeppelin AccessControl, đó là vai trò có id 0x00. Nó là admin mặc định của mọi vai trò, kể cả chính nó, nên người nắm giữ nó có thể cấp và thu hồi mọi vai trò chưa được đặt admin khác.",
    },
    {
      question: "Tôi có cần ABI để phân tích hợp đồng đã triển khai không?",
      answer:
        "Không. Chế độ địa chỉ tìm selector của các hàm access control đã biết trong bytecode đã triển khai và đọc trạng thái on-chain. Các hàm có tên khác sẽ không được tìm thấy, nên dán ABI đã xác minh ở chế độ ABI trực tiếp sẽ cho danh sách đầy đủ hơn.",
    },
    {
      question: "Tại sao công cụ hiển thị các vai trò mà hợp đồng không có?",
      answer:
        "Ở chế độ ABI, vai trò được suy ra từ tên hàm: một hàm chứa mint được nhóm dưới MINTER_ROLE ngay cả trong hợp đồng Ownable không có vai trò nào. Hãy xem tên vai trò như các nhóm hàm đặc quyền và xác nhận các kiểm tra thật trong mã nguồn.",
    },
    {
      question: "Trình trực quan hóa có gửi dữ liệu của tôi đi đâu không?",
      answer:
        "Chế độ ABI trực tiếp chỉ chạy trong trình duyệt của bạn. Chế độ Địa chỉ hợp đồng gửi các yêu cầu JSON-RPC chỉ đọc từ trình duyệt của bạn tới RPC URL trong biểu mẫu, mặc định là một endpoint Ethereum mainnet công khai.",
    },
  ],
};
