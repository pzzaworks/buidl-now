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

// The input handling and messages below are asserted in
// src/tools/__tests__/ens-resolver-guide.test.tsx. The vitalik.eth address is the
// name's live ENS record, read through the tool's /api/ens route.

export const guide: ToolGuide = {
  heading: "Trình phân giải tên ENS",
  features: [
    "Phân giải tên .eth hoặc tên con thành địa chỉ Ethereum trên mainnet",
    "Chuẩn hóa tên theo ENSIP-15 trước khi kiểm tra đuôi .eth và tra cứu",
    "Báo lỗi rõ ràng, kèm lý do, cho các tên không vượt qua chuẩn hóa",
    "Tra cứu qua Universal Resolver, vốn xử lý được cả tên con wildcard",
    "Tự động dự phòng qua ba RPC endpoint Ethereum công khai",
    "RPC URL tùy chỉnh (không bắt buộc), được truy vấn thẳng từ trình duyệt với CCIP-Read được bật",
    "Kết quả có checksum EIP-55 kèm nút sao chép",
  ],
  body: (
    <>
      <Section title="Phân giải tên ENS thành địa chỉ">
        <P>
          Nhập một tên như <C>vitalik.eth</C> vào ô <strong>Tên ENS</strong> và nhấn{" "}
          <strong>Phân giải địa chỉ</strong>. Công cụ đọc bản ghi địa chỉ Ethereum của tên đó trên
          mainnet và hiển thị nó dưới <strong>Địa chỉ Ethereum đã phân giải</strong>, ở dạng có
          checksum EIP-55, sẵn sàng để sao chép. Với <C>vitalik.eth</C>, đó là{" "}
          <C>0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045</C>.
        </P>
        <P>
          Kết quả là dữ liệu trực tiếp: đó là địa chỉ mà chủ sở hữu tên đang đặt trong resolver
          ngay lúc này, và chủ sở hữu có thể thay đổi nó bất cứ lúc nào. Hãy phân giải lại tên
          ngay trước khi gửi tiền, và so sánh toàn bộ địa chỉ thay vì chỉ vài ký tự đầu và cuối.
        </P>
        <P>
          Công cụ chỉ làm phân giải xuôi: từ tên sang địa chỉ Ethereum. Nó không tra cứu tên chính
          của một địa chỉ (phân giải ngược), avatar, bản ghi văn bản hay địa chỉ trên các chuỗi
          khác.
        </P>
      </Section>

      <Section title="Phân giải ENS hoạt động như thế nào">
        <P>
          <Ext href="https://docs.ens.domains/">Ethereum Name Service</Ext> lưu tên trong một hợp
          đồng registry trên Ethereum mainnet. Mỗi tên trỏ tới một hợp đồng resolver, và resolver
          giữ các bản ghi: địa chỉ Ethereum, địa chỉ trên các chuỗi khác, bản ghi văn bản, v.v.
          Trên chuỗi, một tên được nhận diện bằng namehash, tức keccak256 đệ quy của các nhãn
          trong tên, nên cách viết chính xác của từng nhãn đều quan trọng.
        </P>
        <P>
          Công cụ dùng <C>getEnsAddress</C> của viem, hàm này gửi một lời gọi duy nhất tới{" "}
          <Ext href="https://docs.ens.domains/resolvers/universal">ENS Universal Resolver</Ext>.
          Hợp đồng đó tìm resolver phù hợp cho tên, kể cả wildcard resolver của tên cha (
          <Ext href="https://docs.ens.domains/ensip/10">ENSIP-10</Ext>) cho những tên con không có
          mục riêng, rồi trả về bản ghi địa chỉ.
        </P>
        <SubSection title="Chuẩn hóa tên (ENSIP-15)">
          <P>
            Trước khi tra cứu, tên được chuẩn hóa theo{" "}
            <Ext href="https://docs.ens.domains/ensip/15">ENSIP-15</Ext>, cùng bộ quy tắc mà ứng
            dụng ENS và các ví áp dụng. Chuẩn hóa chuyển chữ cái thành chữ thường và ánh xạ các
            ký tự tương đương về một dạng, nên <C>Vitalik.eth</C> và <C> vitalik.eth </C> đều được
            phân giải thành <C>vitalik.eth</C>, còn <C>nick.ETH</C> thành <C>nick.eth</C>: đuôi{" "}
            <C>.eth</C> được kiểm tra sau khi chuẩn hóa. Những tên không thể chuẩn hóa thì không
            bao giờ đăng ký được, nên công cụ từ chối chúng mà không gửi yêu cầu mạng nào và cho
            biết lý do, ví dụ{" "}
            <C>Tên ENS không hợp lệ, không vượt qua chuẩn hóa ENSIP-15: Invalid label &quot;a_b&quot;: underscore allowed only at start</C>
            :
          </P>
          <Table
            head={["Đầu vào", "Sau chuẩn hóa", "Lý do"]}
            rows={[
              [<C key="i">Vitalik.eth</C>, <C key="n">vitalik.eth</C>, "Chữ cái được chuyển thành chữ thường"],
              [<C key="i">nick.ETH</C>, <C key="n">nick.eth</C>, "Đuôi tên cũng được chuyển thành chữ thường"],
              [<C key="i">_ab.eth</C>, <C key="n">_ab.eth</C>, "Dấu gạch dưới được phép ở đầu một nhãn"],
              [<C key="i">a_b.eth</C>, "Không hợp lệ", <>Ở bất kỳ vị trí nào khác thì không: <C key="r">underscore allowed only at start</C></>],
              [<C key="i">vitalik..eth</C>, "Không hợp lệ", <>Nhãn rỗng: <C key="r">empty label</C></>],
              [<C key="i">abc def.eth</C>, "Không hợp lệ", <>Không được phép có khoảng trắng: <C key="r">disallowed character: &quot; &quot; {"{20}"}</C></>],
            ]}
          />
        </SubSection>
        <SubSection title="Tên offchain (CCIP-Read)">
          <P>
            Một số tên lưu bản ghi bên ngoài mainnet: resolver trả lời bằng lỗi{" "}
            <C>OffchainLookup</C> theo{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-3668">EIP-3668 (CCIP-Read)</Ext>, cho
            client biết cần hỏi gateway URL nào. Chẳng hạn, các tên thuộc <C>base.eth</C> hoạt
            động theo cách này. Tra cứu mặc định chạy trên máy chủ và không đi theo các gateway URL
            đó, nên những tên như vậy thất bại với <strong>Không thể phân giải tên ENS</strong>.
            Hãy thêm một RPC URL tùy chỉnh (xem bên dưới) để phân giải chúng: tra cứu đó chạy
            trong trình duyệt của bạn với CCIP-Read được bật.
          </P>
        </SubSection>
      </Section>

      <Section title="Dùng RPC endpoint của riêng bạn">
        <P>
          Mở <strong>Cài đặt nâng cao</strong> và dán một endpoint Ethereum mainnet vào{" "}
          <strong>RPC URL tùy chỉnh (tùy chọn)</strong>, ví dụ endpoint từ nhà cung cấp node của
          bạn kèm API key. Khi có URL tùy chỉnh, công cụ hoàn toàn không dùng route máy chủ của
          nó: trình duyệt gửi yêu cầu thẳng tới endpoint của bạn, đi theo các lượt tra cứu gateway
          CCIP-Read, và bỏ cuộc sau thời gian chờ 10 giây cùng một lần thử lại. Endpoint phải là
          RPC Ethereum mainnet, vì tên ENS nằm trên mainnet; endpoint testnet hay L2 sẽ không phân
          giải được chúng. Trình duyệt của bạn phải được phép gọi endpoint đó, nên một endpoint
          chặn yêu cầu cross-origin sẽ hiển thị <strong>Không thể phân giải tên ENS</strong>.
        </P>
      </Section>

      <Section title="Các thông báo lỗi và ý nghĩa">
        <Table
          head={["Thông báo", "Nguyên nhân"]}
          rows={[
            ["Vui lòng nhập tên ENS", "Ô nhập đang trống."],
            [
              "Tên ENS phải kết thúc bằng .eth",
              <>
                Tên sau chuẩn hóa không kết thúc bằng <C>.eth</C>, ví dụ <C>vitalik.com</C> hoặc
                chỉ <C>vitalik</C>. Tên DNS như <C>.com</C> hay <C>.xyz</C> không được hỗ trợ.
                Chữ hoa hay chữ thường không quan trọng: <C>nick.ETH</C> vẫn được chấp nhận.
              </>,
            ],
            [
              "Tên ENS không hợp lệ, không vượt qua chuẩn hóa ENSIP-15: ...",
              "Tên chứa một ký tự hoặc nhãn mà ENSIP-15 không cho phép; lý do nằm sau dấu hai chấm. Không có yêu cầu nào được gửi đi.",
            ],
            [
              "Tên ENS quá dài (tối đa 253 ký tự)",
              "Tên dài hơn mức cho phép của một tên DNS. Không có yêu cầu nào được gửi đi.",
            ],
            [
              "Không tìm thấy hoặc chưa đăng ký tên ENS",
              "Tên không có bản ghi địa chỉ Ethereum hoặc chưa được đăng ký.",
            ],
            [
              "Không thể phân giải tên ENS",
              "Mọi RPC endpoint đều lỗi hoặc hết thời gian chờ, không kết nối được tới RPC tùy chỉnh, hoặc tên cần tra cứu offchain (CCIP-Read) mà chưa đặt RPC tùy chỉnh.",
            ],
          ]}
        />
      </Section>

      <Section title="Lỗi thường gặp">
        <List>
          <Item>
            <strong>Tin vào một tên trông giống hệt.</strong> Chuẩn hóa có ánh xạ các ký tự tương
            đương, nhưng không thể cho bạn biết tên được gửi tới có đúng là tên bạn muốn hay
            không. Hãy kiểm tra chính tả, và đối chiếu địa chỉ đã phân giải với một nguồn bạn tin
            cậy.
          </Item>
          <Item>
            <strong>Cho rằng địa chỉ là vĩnh viễn.</strong> Chủ sở hữu của tên, hoặc của tên cha,
            có thể trỏ nó sang chỗ khác, và một tên đã hết hạn có thể bị người khác đăng ký.
          </Item>
          <Item>
            <strong>Nhầm bản ghi địa chỉ với chủ sở hữu.</strong> Địa chỉ mà tên phân giải tới là
            một bản ghi do chủ sở hữu đặt; nó không nhất thiết là ví của chính chủ sở hữu.
          </Item>
          <Item>
            <strong>Mong đợi phân giải ngược.</strong> Một tên phân giải tới một địa chỉ không có
            nghĩa là địa chỉ đó đã đặt tên này làm tên chính.
          </Item>
        </List>
      </Section>

      <Section title="Quyền riêng tư: công cụ này gửi yêu cầu mạng">
        <P>
          Phân giải tên cần dữ liệu từ Ethereum, nên khác với hầu hết các công cụ của Buidl Now!,
          công cụ này không chỉ chạy trong trình duyệt của bạn:
        </P>
        <List>
          <Item>
            <strong>Khi không có RPC tùy chỉnh</strong>, trình duyệt gửi tên tới một route máy
            chủ của Buidl Now!, route này truy vấn các RPC endpoint Ethereum công khai (PublicNode,
            1RPC và dRPC, theo thứ tự đó) cho đến khi có endpoint trả lời. Các nhà cung cấp đó
            thấy tên như một phần của lời gọi <C>eth_call</C>. Route không bao giờ nhận RPC URL từ
            yêu cầu, và không đi theo các gateway CCIP-Read.
          </Item>
          <Item>
            <strong>Khi có RPC tùy chỉnh</strong>, không có gì đi qua máy chủ Buidl Now!: trình
            duyệt gọi thẳng endpoint của bạn, và với tên offchain thì gọi cả gateway URL mà
            resolver của tên trỏ tới. API key của bạn chỉ nằm trong trình duyệt.
          </Item>
        </List>
      </Section>

      <Section title="Phân giải tên ENS trong code">
        <P>Lượt tra cứu của công cụ chính là lời gọi viem tiêu chuẩn:</P>
        <Pre label="TypeScript (viem)">{`
import { createPublicClient, http } from "viem";
import { mainnet } from "viem/chains";
import { normalize } from "viem/ens";

const client = createPublicClient({ chain: mainnet, transport: http() });
const address = await client.getEnsAddress({ name: normalize("vitalik.eth") });
// 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045, or null when there is no record
`}</Pre>
        <P>
          Trong ethers v6, <C>provider.resolveName(&quot;vitalik.eth&quot;)</C> trả về cùng địa
          chỉ đó. Luôn chuẩn hóa đầu vào của người dùng trước khi băm hoặc phân giải một tên,
          nếu không namehash sẽ không khớp với tên đã đăng ký.
        </P>
        <P>
          Để kiểm tra một địa chỉ được dán vào, hãy dùng{" "}
          <ToolLink id="address-checksum" locale="vi">công cụ checksum địa chỉ</ToolLink>. Để xác
          minh một thông điệp đã ký đến từ địa chỉ đã phân giải, hãy dùng{" "}
          <ToolLink id="signature-verifier" locale="vi">trình xác minh chữ ký</ToolLink>. Bạn có
          thể tìm thêm công cụ trong{" "}
          <PageLink href="/?category=web3" locale="vi">công cụ dành cho lập trình viên Web3</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm sao tìm địa chỉ Ethereum của một tên ENS?",
      answer:
        "Nhập tên .eth vào trình phân giải và nhấn Phân giải địa chỉ. Công cụ chuẩn hóa tên theo ENSIP-15, hỏi ENS Universal Resolver trên Ethereum mainnet về bản ghi địa chỉ Ethereum của tên và hiển thị địa chỉ có checksum. Với vitalik.eth, đó là 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045.",
    },
    {
      question: "Tại sao tên ENS của tôi báo không tìm thấy?",
      answer:
        "Tên không có bản ghi địa chỉ Ethereum hoặc chưa được đăng ký. Một tên đã đăng ký nhưng chủ sở hữu chưa từng đặt bản ghi địa chỉ cũng trả về không tìm thấy. Tên có ký tự không vượt qua chuẩn hóa ENSIP-15, chẳng hạn khoảng trắng hoặc dấu gạch dưới không nằm ở đầu nhãn, sẽ nhận một lỗi riêng là Tên ENS không hợp lệ kèm lý do.",
    },
    {
      question: "Tại sao base.eth và các tên offchain khác không phân giải được?",
      answer:
        "Bản ghi của chúng nằm ngoài mainnet và được lấy qua một gateway CCIP-Read theo EIP-3668. Tra cứu mặc định trên máy chủ của công cụ không đi theo gateway URL, nên hãy thêm một RPC URL Ethereum mainnet trong Cài đặt nâng cao: tra cứu đó chạy trong trình duyệt của bạn với CCIP-Read được bật.",
    },
    {
      question: "Trình phân giải ENS có gửi truy vấn của tôi tới máy chủ không?",
      answer:
        "Khi không có RPC tùy chỉnh thì có: tên được gửi tới một route máy chủ của Buidl Now!, route này truy vấn các nhà cung cấp RPC Ethereum công khai. Khi có RPC URL tùy chỉnh, trình duyệt truy vấn thẳng endpoint đó và không có gì đi qua máy chủ Buidl Now!.",
    },
    {
      question: "Địa chỉ của một tên ENS có thể thay đổi không?",
      answer:
        "Có. Địa chỉ là một bản ghi mà chủ sở hữu tên có thể cập nhật bất cứ lúc nào, và một tên đã hết hạn có thể bị người khác đăng ký. Hãy phân giải lại tên ngay trước khi gửi tiền.",
    },
  ],
};
