import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every generated value below is asserted in
// src/tools/__tests__/token-uri-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Trình tạo token URI cho NFT",
  features: [
    "CIDv1 IPFS được tính từ SHA-256 của metadata, kèm URL gateway",
    "Giá trị giữ chỗ ar:// theo định dạng Arweave và data URI Base64 (data:application/json;base64)",
    "Các nút Loại lưu trữ chuyển đổi giữa kết quả IPFS, Arweave và data URI",
    "Mã hóa UTF-8, nên chữ có dấu và emoji được giữ nguyên",
    "Kiểm tra JSON có phân tích được không và có name, description và image không",
    "Nút sao chép trên mọi kết quả",
  ],
  body: (
    <>
      <Section title="Trình tạo cho ra những gì">
        <P>
          Dán metadata của bạn vào <strong>JSON metadata NFT</strong> rồi nhấn{" "}
          <strong>Tạo URI</strong>. JSON phải phân tích được và chứa <C>name</C>,{" "}
          <C>description</C> và <C>image</C>, nếu không bạn sẽ nhận được &quot;Định dạng JSON
          không hợp lệ&quot; hoặc &quot;Metadata phải bao gồm ít nhất: name, description và
          image&quot;. Công cụ định dạng JSON với thụt lề 2 dấu cách, hiển thị nó trong{" "}
          <strong>Xem trước metadata</strong> và tính mọi kết quả từ chính xác các byte đó (UTF-8,
          không có ký tự xuống dòng ở cuối). Các nút <strong>Loại lưu trữ</strong> chọn kết quả
          nào được hiển thị:
        </P>
        <List>
          <Item>
            <strong>IPFS</strong>: URI <C>ipfs://</C>, CID và các URL gateway trên ipfs.io,
            dweb.link, Pinata và 4EVERLAND.
          </Item>
          <Item>
            <strong>Arweave</strong>: một URI <C>ar://</C> và URL <C>https://arweave.net/</C> của
            nó.
          </Item>
          <Item>
            <strong>Data URI</strong>: chính metadata dưới dạng <strong>Base64 Data URI</strong>.
          </Item>
        </List>
        <P>
          Chuyển đổi sau khi đã tạo không cần chạy lại. Mọi thứ được tính trong trình duyệt của
          bạn, và công cụ nói rõ điều đó: &quot;Được tính cục bộ trong trình duyệt của bạn: không
          có gì được tải lên hay ghim.&quot; Với metadata này:
        </P>
        <Pre label="Đầu vào">{`
{"name":"Example #1","description":"A sample token.","image":"ipfs://bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi/1.png"}
`}</Pre>
        <Pre label="Kết quả">{`
ipfs:// URI       ipfs://bafkreiacz6j2f3zr7m4y2q2pfqxzov5jhpbvveeop2ipb7i3zengg5z4o4
Base64 Data URI   data:application/json;base64,ewogICJuYW1lIjogIkV4YW1wbGUgIzEiLAo...
`}</Pre>
      </Section>

      <Section title="Các định danh được tính như thế nào">
        <P>
          CID là một CIDv1 với codec <C>raw</C> và multihash SHA-256, được viết ở dạng base32 (nó
          bắt đầu bằng <C>bafkrei</C>). Đó chính là thứ <C>ipfs add --cid-version=1</C> trả về cho
          một tệp có kích thước tối đa 256 KiB, đủ cho hầu hết mọi tệp metadata: công cụ cho ra{" "}
          <C>bafkreihdwdcefgh4dqkjv67uzcmw7ojee6xedzdetojuzjevtenxquvyku</C> với một tệp rỗng, cùng
          giá trị mà IPFS cho ra. Một dịch vụ pinning vẫn có thể trả về CID khác cho cùng một tệp
          khi nó dùng CIDv0 (<C>Qm...</C>), bọc tệp trong một node UnixFS hoặc chia khối theo cách
          khác, nên hãy đưa vào contract CID mà dịch vụ của bạn trả về. URL gateway chỉ hoạt động
          sau khi tệp đã được ghim ở đâu đó.
        </P>
        <P>
          Giá trị Arweave chỉ là một giá trị giữ chỗ đúng định dạng: 43 ký tự base64url của
          SHA-256 của metadata. ID giao dịch Arweave thật là hash của giao dịch tải lên đã ký, nên
          nó chỉ tồn tại sau khi bạn tải lên; hãy thay giá trị giữ chỗ bằng ID đó. Vì cả hai giá
          trị đều đến từ một hash thật, bất kỳ thay đổi nào đối với JSON, kể cả việc đổi thứ tự ký
          tự, đều cho ra các định danh khác.
        </P>
      </Section>

      <Section title="Các định dạng token URI">
        <P>
          Token URI là chuỗi mà <C>tokenURI(tokenId)</C> trả về trong{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-721">ERC-721</Ext> (hoặc <C>uri(id)</C>{" "}
          trong <Ext href="https://eips.ethereum.org/EIPS/eip-1155">ERC-1155</Ext>). Nó trỏ tới
          JSON metadata, và ví cùng các marketplace lấy dữ liệu từ đó.
        </P>
        <Table
          caption="Các scheme của token URI"
          head={["Scheme", "Dạng", "Định danh đến từ đâu"]}
          rows={[
            [
              "IPFS",
              <C key="f">ipfs://&lt;CID&gt;/&lt;path&gt;</C>,
              <>
                Hash của nội dung: CIDv0 bắt đầu bằng <C>Qm</C> (46 ký tự base58), CIDv1 bắt đầu
                bằng <C>bafy</C> với tệp hoặc thư mục UnixFS và <C>bafkrei</C> với một khối raw
              </>,
            ],
            [
              "IPFS gateway",
              <C key="f">https://ipfs.io/ipfs/&lt;CID&gt;</C>,
              "Bất kỳ HTTP gateway nào phục vụ cùng CID",
            ],
            [
              "Arweave",
              <C key="f">ar://&lt;transaction ID&gt;</C>,
              "ID 43 ký tự của giao dịch tải lên; được phục vụ tại https://arweave.net/<ID>",
            ],
            [
              "Data URI",
              <C key="f">data:application/json;base64,&lt;base64&gt;</C>,
              "Chính metadata, được mã hóa trong URI",
            ],
          ]}
        />
        <P>
          CID được tính từ các byte của tệp, nên thay đổi một byte của JSON cũng thay đổi nó; xem{" "}
          <Ext href="https://docs.ipfs.tech/concepts/content-addressing/">
            content addressing trong tài liệu IPFS
          </Ext>
          . Nội dung chỉ truy cập được sau khi bạn thêm nó bằng <C>ipfs add</C>, một node IPFS cục
          bộ hoặc một dịch vụ pinning. ID Arweave đến từ lần tải lên{" "}
          <Ext href="https://docs.arweave.org/developers">Arweave</Ext>. Data URI tuân theo{" "}
          <Ext href="https://datatracker.ietf.org/doc/html/rfc2397">RFC 2397</Ext>.
        </P>
      </Section>

      <Section title="Dùng data URI on-chain">
        <P>
          Data URI là base64 của JSON đúng như bản xem trước hiển thị, thụt lề 2 dấu cách. Một
          contract có thể trả về nó trực tiếp, giúp giữ metadata on-chain nhưng tốn gas lưu trữ.
          Hầu hết các bộ sưu tập on-chain dựng chuỗi bên trong <C>tokenURI</C> thay vì lưu trữ nó:
        </P>
        <Pre label="Solidity (OpenZeppelin)">{`
import {Base64} from "@openzeppelin/contracts/utils/Base64.sol";
import {Strings} from "@openzeppelin/contracts/utils/Strings.sol";

function tokenURI(uint256 tokenId) public view override returns (string memory) {
    _requireOwned(tokenId);
    bytes memory json = abi.encodePacked(
        '{"name":"Example #', Strings.toString(tokenId),
        '","description":"A sample token.","image":"ipfs://<CID>/', Strings.toString(tokenId), '.png"}'
    );
    return string.concat("data:application/json;base64,", Base64.encode(json));
}
`}</Pre>
        <P>
          Định dạng đẹp (pretty-print) thêm các byte mà bạn phải trả phí on-chain; hãy rút gọn JSON
          bằng{" "}
          <ToolLink id="json-formatter" locale="vi">
            trình định dạng JSON
          </ToolLink>{" "}
          nếu bạn lưu trữ nó. Với các tệp được lưu trên IPFS, cách thường dùng là một base URI như{" "}
          <C>ipfs://&lt;CID&gt;/</C> cộng với token ID, đó chính là điều <C>ERC721</C> của
          OpenZeppelin làm khi bạn override <C>_baseURI()</C>.
        </P>
      </Section>

      <Section title="Trường hợp đặc biệt">
        <List>
          <Item>
            <strong>Văn bản không phải ASCII.</strong> Data URI mã hóa JSON thành UTF-8 trước khi
            chuyển sang base64, nên một tên như <C>Café 🚀</C> giải mã lại vẫn nguyên vẹn. CID và
            giá trị giữ chỗ Arweave được tính từ cùng các byte UTF-8 đó.
          </Item>
          <Item>
            <strong>Giới hạn tần suất của gateway.</strong> Các gateway công cộng như ipfs.io và
            dweb.link hạn chế việc sử dụng nhiều và trả về HTTP 429. Các nhà cung cấp pinning có
            gateway chuyên dụng riêng.
          </Item>
          <Item>
            <strong>Gateway trong contract.</strong> Hãy lưu URI <C>ipfs://</C>, không phải URL
            gateway. Một gateway có thể biến mất, trong khi mọi client đều có thể phân giải URI{" "}
            <C>ipfs://</C> thông qua gateway mà nó tin tưởng.
          </Item>
          <Item>
            <strong>Ghim (pinning).</strong> Nội dung IPFS chỉ còn truy cập được khi còn một node nào
            đó giữ nó. Hãy ghim metadata và hình ảnh của bạn bằng một dịch vụ hoặc node của riêng
            bạn.
          </Item>
        </List>
      </Section>

      <Section title="Quyền riêng tư">
        <P>
          Mọi thứ chạy trong trình duyệt của bạn: công cụ mã hóa JSON cục bộ, không gửi yêu cầu
          mạng nào và không tải gì lên IPFS hay Arweave. Trước khi tải lên các tệp thật, hãy kiểm
          tra JSON bằng{" "}
          <ToolLink id="nft-metadata-validator" locale="vi">
            trình xác thực metadata NFT
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "CID từ công cụ này có phải là hash IPFS thật không?",
      answer:
        "Đó là một CIDv1 thật (codec raw, SHA-256) của metadata đúng như bản xem trước hiển thị, được tính trong trình duyệt của bạn, và khớp với kết quả ipfs add --cid-version=1 trả về cho một tệp có kích thước tối đa 256 KiB. Không có gì được tải lên hay ghim, và một dịch vụ pinning dùng CIDv0 hoặc cài đặt khác sẽ trả về CID khác cho cùng một tệp, nên hãy dùng CID mà dịch vụ của bạn cung cấp. Giá trị Arweave chỉ là một giá trị giữ chỗ đúng định dạng cho đến khi bạn tải lên.",
    },
    {
      question: "Token URI của NFT có định dạng như thế nào?",
      answer:
        "Thường là ipfs://<CID>/<file>, một URL https://, ar://<transaction ID> cho Arweave, hoặc data:application/json;base64,<base64 JSON> cho metadata lưu on-chain. Hàm tokenURI(tokenId) của contract trả về chuỗi đó và các client lấy JSON từ đó.",
    },
    {
      question: "Làm thế nào để lưu metadata NFT hoàn toàn on-chain?",
      answer:
        "Trả về một data URI từ tokenURI: mã hóa base64 JSON metadata và thêm tiền tố data:application/json;base64,. Các contract thường dựng JSON trong tokenURI và mã hóa nó bằng một thư viện Base64 như của OpenZeppelin, thay vì lưu một chuỗi cố định.",
    },
    {
      question: "Data URI có hỗ trợ chữ có dấu và emoji không?",
      answer:
        "Có. Công cụ mã hóa JSON thành các byte UTF-8 trước khi chuyển sang base64, nên mọi văn bản Unicode đều giải mã lại nguyên vẹn. Văn bản JSON theo định nghĩa là UTF-8 (RFC 8259), đó cũng là điều các client giải mã URI mong đợi.",
    },
  ],
};
