import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every topic below is asserted in src/tools/__tests__/event-topic-guide.test.tsx,
// by typing the signature into the real EventTopicTool component.

export const guide: ToolGuide = {
  heading: "Trình tính Event Topic (topic0)",
  features: [
    "Hash topic0 đầy đủ 32 byte từ chữ ký event hoặc từ một khai báo Solidity đầy đủ",
    "Hiển thị chữ ký chuẩn đã được băm",
    "Cập nhật ngay khi bạn gõ, kèm nút Tính toán để tính lại",
    "Hoạt động với mọi event, kể cả tham số tuple và mảng",
    "Sao chép topic chỉ với một cú nhấp",
  ],
  body: (
    <>
      <Section title="Tính event topic">
        <P>
          Gõ chữ ký event, ví dụ <C>Transfer(address,address,uint256)</C>, hoặc dán khai báo từ
          hợp đồng, chẳng hạn{" "}
          <C>event Transfer(address indexed from, address indexed to, uint256 value)</C>, vào
          trường <strong>Chữ ký event</strong>. Khi bạn gõ, trường{" "}
          <strong>Chữ ký chuẩn</strong> hiển thị chuỗi được băm và trường{" "}
          <strong>Event Topic (Topic0 - 32 byte)</strong> hiển thị topic, mỗi trường đều có nút
          sao chép. <strong>Tính toán</strong> tính lại và <strong>Đặt lại</strong> xóa mọi thứ.
        </P>
        <P>
          Đầu vào không phân tích được sẽ hiển thị lỗi thay vì topic. Một tên trơn như{" "}
          <C>Transfer</C> cho ra{" "}
          <em>
            Chữ ký event không hợp lệ. Hãy dùng dạng như Transfer(address,address,uint256) hoặc
            event Transfer(address indexed from, address indexed to, uint256 value).
          </em>{" "}
          Chữ ký được phân tích bằng{" "}
          <Ext href="https://viem.sh/docs/abi/parseAbiItem">parseAbiItem của viem</Ext> và băm bằng{" "}
          <Ext href="https://viem.sh/docs/utilities/keccak256">keccak256</Ext> ngay trong trình
          duyệt của bạn. Không có yêu cầu mạng nào được gửi đi.
        </P>
      </Section>

      <Section title="topic0 là gì">
        <P>
          Mỗi log mà một hợp đồng EVM phát ra mang tối đa bốn <strong>topic</strong> 32 byte và một
          trường <strong>data</strong>. Với một event Solidity thông thường (không anonymous),{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/abi-spec.html#events">
            đặc tả ABI
          </Ext>{" "}
          đặt hash Keccak-256 của chữ ký event vào topic0, các tham số <C>indexed</C> vào topic 1
          đến 3, và các tham số còn lại được mã hóa ABI trong data. Một giao dịch chuyển ERC-20 gồm
          10^18 đơn vị cơ sở từ <C>0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045</C> đến{" "}
          <C>0x1111111111111111111111111111111111111111</C> trông như sau:
        </P>
        <Pre label="Log Transfer của ERC-20">{`
topics[0]  0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef   Transfer(address,address,uint256)
topics[1]  0x000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045   from (indexed)
topics[2]  0x0000000000000000000000001111111111111111111111111111111111111111   to (indexed)
data       0x0000000000000000000000000000000000000000000000000de0b6b3a7640000   value = 10^18
`}</Pre>
        <P>
          Node đánh chỉ mục các topic, nên topic0 là cách để bạn yêu cầu “mọi event Transfer” mà
          không phải đọc từng log. Khác với function selector chỉ giữ 4 byte đầu tiên, topic là
          toàn bộ hash 32 byte.
        </P>
        <SubSection title="Tham số indexed và event anonymous">
          <List>
            <Item>
              Một event không anonymous có thể có tối đa ba tham số <C>indexed</C>. Một event{" "}
              <C>anonymous</C> hoàn toàn không có topic0 và có thể đánh chỉ mục bốn tham số, điều đó
              cũng có nghĩa là nó không thể được lọc theo chữ ký.
            </Item>
            <Item>
              Một kiểu giá trị được đánh chỉ mục (<C>address</C>, <C>uint256</C>, <C>bool</C>,{" "}
              <C>bytes32</C>...) được lưu với phần đệm bên trái thành 32 byte, như ở topics[1] phía
              trên.
            </Item>
            <Item>
              Một kiểu tham chiếu được đánh chỉ mục (<C>string</C>, <C>bytes</C>, mảng, struct) được
              lưu dưới dạng hash Keccak-256 của giá trị, nên không thể đọc lại giá trị gốc từ log.
              Một <C>string</C> indexed chứa <C>hello</C> là topic{" "}
              <C>0x1c8aff950685c2ed4bc3174f3472287b56d9517b9c948127319a09a7a36deac8</C>, đúng như
              kết quả mà{" "}
              <ToolLink id="keccak-hash" locale="vi">
                công cụ Keccak-256
              </ToolLink>{" "}
              cho ra với văn bản đó.
            </Item>
          </List>
        </SubSection>
      </Section>

      <Section title="Topic của các event token phổ biến">
        <Table
          caption="topic0 của các event ERC-20, ERC-721 và ERC-1155"
          head={["Chữ ký event", "Tiêu chuẩn", "topic0"]}
          rows={[
            [<C key="s">Transfer(address,address,uint256)</C>, "ERC-20, ERC-721", <C key="t">0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef</C>],
            [<C key="s">Approval(address,address,uint256)</C>, "ERC-20, ERC-721", <C key="t">0x8c5be1e5ebec7d5bd14f71427d1e84f3dd0314c0f7b2291e5b200ac8c7c3b925</C>],
            [<C key="s">ApprovalForAll(address,address,bool)</C>, "ERC-721, ERC-1155", <C key="t">0x17307eab39ab6107e8899845ad3d59bd9653f200f220920489ca2b5937696c31</C>],
            [<C key="s">TransferSingle(address,address,address,uint256,uint256)</C>, "ERC-1155", <C key="t">0xc3d58168c5ae7397731d063d5bbf3d657854427343f4c083240f7aacaa2d0f62</C>],
            [<C key="s">TransferBatch(address,address,address,uint256[],uint256[])</C>, "ERC-1155", <C key="t">0x4a39dc06d4c0dbc64b70af90fd698a233a518aa5d07e595d983b8c0526c8f7fb</C>],
          ]}
        />
        <P>
          <C>Transfer</C> của ERC-20 và ERC-721 có cùng chữ ký và do đó có cùng topic0. Sự khác biệt
          nằm ở những gì được đánh chỉ mục: ERC-721 đánh chỉ mục token id, nên log Transfer của nó
          có bốn topic và data rỗng, còn log của ERC-20 có ba topic và số lượng nằm trong data. Hãy
          kiểm tra số lượng topic trước khi giải mã một log chỉ được khớp theo topic0.
        </P>
      </Section>

      <Section title="Chữ ký chuẩn mà ABI băm">
        <P>
          topic0 là hash của chữ ký chuẩn: tên event và các kiểu tham số phân tách bằng dấu phẩy,
          không có từ khóa <C>event</C>, không có <C>indexed</C>, không có tên tham số và không có
          khoảng trắng. Băm nguyên văn bản khai báo sẽ cho ra một hash khác và vô dụng; văn bản{" "}
          <C>event Transfer(address indexed from, address indexed to, uint256 value)</C> băm thành{" "}
          <C>0x51036773fe28481fc6d2fd8a5227384f27d6d77b80d2e3187bdb59f1d6b9b9fe</C>. Vì vậy công cụ
          phân tích đầu vào và dựng lại chữ ký chuẩn trước, nên tất cả các dạng sau đều cho ra{" "}
          <C>Transfer(address,address,uint256)</C> và topic đúng <C>0xddf252ad...523b3ef</C>:
        </P>
        <List>
          <Item>
            <C>event Transfer(address indexed from, address indexed to, uint256 value);</C>
          </Item>
          <Item>
            <C>Transfer(address indexed,address indexed,uint256)</C>
          </Item>
          <Item>
            <C>Transfer(address, address, uint256)</C>
          </Item>
          <Item>
            <C>Transfer(address,address,uint)</C>, vì <C>uint</C> được mở rộng thành{" "}
            <C>uint256</C>
          </Item>
        </List>
        <P>
          Tuple viết trực tiếp cũng được mở rộng: <C>
            event OrderFilled((address maker, uint256 amount)[] orders, bytes32 indexed id)
          </C>{" "}
          trở thành <C>OrderFilled((address,uint256)[],bytes32)</C>, topic{" "}
          <C>0xb60e574d3cdf02eef2658e9ba10302f18281272417b3915f554f04936b293e5d</C>.
        </P>
        <P>
          Công cụ không thấy được các định nghĩa kiểu của bạn, nên một struct được viết bằng tên,
          như trong <C>event Deposited(Order order)</C>, sẽ cho ra{" "}
          <em>
            Kiểu không xác định &quot;Order&quot;. Hãy viết struct dưới dạng tuple gồm các kiểu
            thành viên, ví dụ (address,uint256), và enum dưới dạng uint8.
          </em>{" "}
          Kiểu hợp đồng cũng phải viết là <C>address</C>. Một khai báo <C>function</C> hoặc{" "}
          <C>error</C> sẽ bị từ chối kèm hướng dẫn chuyển sang công cụ function selector. Tên vẫn
          phân biệt chữ hoa chữ thường.
        </P>
      </Section>

      <Section title="Lọc log theo topic">
        <P>
          Với JSON-RPC thô, hãy truyền các topic cho{" "}
          <Ext href="https://ethereum.org/en/developers/docs/apis/json-rpc/#eth_getlogs">
            eth_getLogs
          </Ext>{" "}
          theo vị trí. <C>null</C> khớp với mọi giá trị, và một topic địa chỉ là địa chỉ được đệm
          thành 32 byte. Bộ lọc này trả về các log Transfer có người gửi là <C>0xd8dA...6045</C>:
        </P>
        <Pre label="Tham số eth_getLogs">{`
{
  "fromBlock": "0x1",
  "toBlock": "latest",
  "topics": [
    "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef",
    "0x000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045"
  ]
}
`}</Pre>
        <P>
          viem tự tính topic cho bạn, và <C>toEventSelector</C> của nó cũng nhận một khai báo đầy
          đủ, rồi chuẩn hóa trước khi băm:
        </P>
        <Pre label="TypeScript (viem)">{`
import { parseAbiItem, toEventSelector } from "viem";

toEventSelector("event Transfer(address indexed from, address indexed to, uint256 value)");
// 0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef

const logs = await client.getLogs({
  event: parseAbiItem("event Transfer(address indexed from, address indexed to, uint256 value)"),
  args: { from: "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045" },
});
`}</Pre>
        <P>
          Trong Solidity, một event không anonymous cung cấp topic của nó qua{" "}
          <C>Transfer.selector</C>, một giá trị <C>bytes32</C>. Trong ethers v6,{" "}
          <C>id(&quot;Transfer(address,address,uint256)&quot;)</C> trả về cùng hash nhưng băm văn
          bản đúng như nó được viết, nên cần dạng chuẩn; hãy sao chép nó từ trường{" "}
          <strong>Chữ ký chuẩn</strong>.
        </P>
        <P>
          Để giải mã các giá trị không indexed trong data của một log, hãy dán nó vào{" "}
          <ToolLink id="abi-encoder" locale="vi">
            trình giải mã ABI
          </ToolLink>{" "}
          cùng các kiểu của chúng. Với selector 4 byte của hàm và lỗi, hãy dùng{" "}
          <ToolLink id="function-selector" locale="vi">
            trình tính function selector
          </ToolLink>
          . Có thêm nhiều công cụ trong{" "}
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
      question: "topic0 trong một log Ethereum là gì?",
      answer:
        "Với một event Solidity không anonymous, topic0 là hash Keccak-256 của chữ ký chuẩn của event, chẳng hạn Transfer(address,address,uint256). Nó cho biết log thuộc event nào, nên bạn có thể lọc log theo nó. Các tham số indexed nằm tiếp theo ở topic 1 đến 3.",
    },
    {
      question: "Topic của event Transfer ERC-20 là gì?",
      answer:
        "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef, hash keccak256 của Transfer(address,address,uint256). Transfer của ERC-721 có cùng chữ ký và cùng topic0, nhưng đánh chỉ mục token id, nên log của nó có bốn topic thay vì ba.",
    },
    {
      question: "Tại sao event topic của tôi không khớp với log?",
      answer:
        "Hãy kiểm tra chữ ký chuẩn mà công cụ hiển thị. Nếu nó khác với event trong hợp đồng thì có một kiểu bị sai: struct phải được viết dưới dạng tuple gồm các kiểu thành viên và kiểu hợp đồng phải viết là address. Nếu code của bạn tự tính topic, nó phải băm đúng chuỗi chuẩn đó; từ khóa event, indexed, tên tham số và khoảng trắng đều làm thay đổi hash.",
    },
    {
      question: "Tại sao tôi không đọc được một string indexed từ log?",
      answer:
        "Các kiểu tham chiếu được đánh chỉ mục, như string, bytes, mảng và struct, được lưu dưới dạng hash Keccak-256 của giá trị, vì một topic chỉ có 32 byte. Bạn có thể kiểm tra một log có khớp với một giá trị đã biết hay không bằng cách băm giá trị đó, nhưng không thể khôi phục giá trị từ topic.",
    },
    {
      question: "Event anonymous có topic0 không?",
      answer:
        "Không. Một event anonymous không lưu hash chữ ký của nó, nên mọi topic của nó đều là tham số indexed và nó có thể đánh chỉ mục bốn tham số thay vì ba. Nó không thể được lọc theo chữ ký event.",
    },
  ],
};
