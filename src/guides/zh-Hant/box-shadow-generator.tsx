import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every box-shadow and Tailwind value below is asserted in
// src/tools/__tests__/box-shadow-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "支援多層陰影的 CSS box-shadow 產生器",
  features: [
    "最多 5 層疊加陰影",
    "每層陰影可分別設定水平與垂直位移、模糊、擴散、顏色與不透明度",
    "內陰影",
    "六種預設值：細微、中等、大、XL、內陰影與外框",
    "在你選擇的背景色上即時預覽",
    "複製為 CSS 或 Tailwind 任意值",
  ],
  body: (
    <>
      <Section title="設計 box shadow">
        <P>
          從某個預設值或預設的兩層陰影開始，然後在{" "}
          <strong>陰影</strong> 底下調整每一層陰影。每層陰影都有<strong>水平</strong>與
          <strong>垂直</strong>位移（-50 到 50px）、<strong>模糊</strong>（0 到 100px）以及
          <strong>擴散</strong>（-50 到 50px）滑桿，一個附文字欄位的<strong>顏色</strong>選擇器、
          一個<strong>不透明度</strong>滑桿和一個<strong>內陰影</strong>核取方塊。
          <strong>新增陰影</strong>會再加一層，最多五層；只要還剩不只一層，<strong>移除</strong>{" "}
          就能刪掉其中一層。
        </P>
        <P>
          <strong>預覽</strong>會在<strong>預覽背景</strong>所設定的顏色上顯示一個白色圓角方塊，讓你確認陰影在你的頁面底色上看起來如何。下方的
          <strong>CSS 程式碼</strong>放的是宣告，<strong>Tailwind 任意值</strong>則是同一個陰影的 Tailwind class：
        </P>
        <Pre label="預設陰影">{`
box-shadow: 0px 4px 6px -1px rgba(0, 0, 0, 0.1), 0px 2px 4px -2px rgba(0, 0, 0, 0.1);
shadow-[0px_4px_6px_-1px_rgba(0,_0,_0,_0.1),_0px_2px_4px_-2px_rgba(0,_0,_0,_0.1)]
`}</Pre>
      </Section>

      <Section title="預設值">
        <P>
          點選預設值會取代目前所有的陰影。高度類的預設值會疊加兩層柔和的黑色陰影，一層較大且較模糊，一層較緊密，看起來比單一陰影更自然。
        </P>
        <Table
          caption="box-shadow 預設值與對應的 CSS"
          head={["預設值", "box-shadow 值"]}
          rows={[
            ["細微", <C key="v">0px 1px 3px 0px rgba(0, 0, 0, 0.1), 0px 1px 2px -1px rgba(0, 0, 0, 0.1)</C>],
            ["中等", <C key="v">0px 4px 6px -1px rgba(0, 0, 0, 0.1), 0px 2px 4px -2px rgba(0, 0, 0, 0.1)</C>],
            ["大", <C key="v">0px 10px 15px -3px rgba(0, 0, 0, 0.1), 0px 4px 6px -4px rgba(0, 0, 0, 0.1)</C>],
            ["XL", <C key="v">0px 20px 25px -5px rgba(0, 0, 0, 0.1), 0px 8px 10px -6px rgba(0, 0, 0, 0.1)</C>],
            ["內陰影", <C key="v">inset 0px 2px 4px 0px rgba(0, 0, 0, 0.06)</C>],
            ["外框", <C key="v">0px 0px 0px 3px rgba(59, 130, 246, 0.5)</C>],
          ]}
        />
        <P>
          外框沒有位移也沒有模糊，只有擴散，所以會畫出一圈沿著元素圓角走的實心外環，因此常被當作焦點指示。與{" "}
          <C>border</C> 不同，陰影不會佔用版面空間，所以加上去也不會推動相鄰的元素。
        </P>
      </Section>

      <Section title="box-shadow 值的運作方式">
        <P>
          語法定義於{" "}
          <Ext href="https://www.w3.org/TR/css-backgrounds-3/#box-shadow">
            CSS Backgrounds and Borders Module Level 3
          </Ext>
          。每層陰影寫成{" "}
          <C>[inset] offset-x offset-y blur spread color</C>，多層陰影之間以逗號分隔。
        </P>
        <List>
          <Item>
            <strong>位移</strong>會把陰影往右、往下移動；負值則往左、往上移動。
          </Item>
          <Item>
            <strong>模糊</strong>會柔化邊緣。它不能是負值，所以滑桿停在 0。
          </Item>
          <Item>
            <strong>擴散</strong>會在模糊之前先放大陰影；負的擴散會縮小陰影，可以避免柔和的陰影從元素兩側露出來。
          </Item>
          <Item>
            <strong>內陰影</strong>會把陰影畫在邊框內側，讓元素看起來像被壓下去一樣。
          </Item>
          <Item>
            <strong>順序</strong>很重要：清單中的第一層陰影會畫在最上面。工具中的陰影 1 就是 CSS 中的第一層。
          </Item>
        </List>
        <P>
          顏色與不透明度會合併成一個 <C>rgba()</C> 值，所以不透明度 10% 的黑色陰影會變成 <C>rgba(0, 0, 0, 0.1)</C>。用新增陰影加入的新陰影，初始值為{" "}
          <C>0px 4px 8px 0px rgba(0, 0, 0, 0.15)</C>。
        </P>
      </Section>

      <Section title="色彩格式">
        <P>
          顏色欄位接受四種 CSS HEX 格式，開頭的 <C>#</C> 可有可無：<C>#rgb</C>、<C>#rgba</C>、<C>#rrggbb</C> 與 <C>#rrggbbaa</C>。短碼會被展開，所以在外框預設值上輸入 <C>#f00</C> 會得到{" "}
          <C>0px 0px 0px 3px rgba(255, 0, 0, 0.5)</C>，與 <C>#ff0000</C> 相同。色碼中的 alpha 會再乘上不透明度滑桿的值：<C>#ff000080</C>（約 50% alpha）在 50% 不透明度下會得到 <C>rgba(255, 0, 0, 0.251)</C>。
        </P>
        <P>
          其他任何格式，例如 <C>red</C> 這樣的色彩名稱或 <C>rgb()</C> 值，都會在欄位下方顯示錯誤，並讓 CSS 程式碼與 Tailwind 欄位保持空白，直到顏色修正為止，所以你絕不會複製到顏色錯誤的陰影。其他格式可以用
          <ToolLink id="color-converter" locale="zh-Hant">顏色轉換器</ToolLink>轉成 HEX。預覽背景欄位也接受同樣的格式。
        </P>
      </Section>

      <Section title="使用 Tailwind 值">
        <P>
          Tailwind 的 class 名稱不能包含空格，所以工具會把每個空格換成底線，Tailwind 在產生 CSS 時再把底線轉回空格。這就是{" "}
          <Ext href="https://tailwindcss.com/docs/adding-custom-styles#using-arbitrary-values">
            任意值
          </Ext>{" "}
          語法，所以不必在 Tailwind 主題中新增陰影，這個 class 就能運作。請直接原樣貼上這個 class：把底線換回空格會把它拆成好幾個無效的 class。
        </P>
      </Section>

      <Section title="常見錯誤">
        <List>
          <Item>
            <strong>陰影看起來很髒。</strong>高不透明度搭配大模糊會變成一片灰濛濛的霧。像預設值那樣用兩層低不透明度的陰影，通常會比一層濃重的陰影看起來更乾淨。
          </Item>
          <Item>
            <strong>陰影被裁切。</strong>設有 <C>overflow: hidden</C> 的父元素會把陰影超出它範圍的部分切掉。請替父元素加上 padding，或把陰影移到父元素上。
          </Item>
          <Item>
            <strong>想替文字加陰影。</strong><C>box-shadow</C> 跟隨的是元素的方框，而不是文字的字形。文字需要使用 <C>text-shadow</C>。
          </Item>
        </List>
      </Section>

      <Section title="相關工具">
        <P>
          陰影會跟隨 <C>border-radius</C>，所以請先用
          <ToolLink id="border-radius-generator" locale="zh-Hant">Border Radius 產生器</ToolLink>調整圓角。再用
          <ToolLink id="gradient-generator" locale="zh-Hant">漸層產生器</ToolLink>替卡片搭配背景，用
          <ToolLink id="color-palette-generator" locale="zh-Hant">調色盤產生器</ToolLink>挑選品牌色來做彩色外環，最後用
          <ToolLink id="css-formatter" locale="zh-Hant">CSS 格式化／壓縮工具</ToolLink>整理完成的樣式表。
        </P>
      </Section>

      <Section title="預設即保護隱私">
        <P>
          陰影字串在你的瀏覽器中產生與預覽。這個工具不會發出任何網路請求，也不會儲存任何東西；重新載入頁面就會回到預設陰影。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何加入多層 box shadow？",
      answer:
        "按下「新增陰影」即可再加一層，最多五層。工具會把它們寫成一個以逗號分隔的 box-shadow 值，清單中的第一層陰影會畫在最上面。",
    },
    {
      question: "box-shadow 中的 spread（擴散）有甚麼作用？",
      answer:
        "擴散會在模糊之前把陰影往四周放大，負的擴散則會縮小陰影。在沒有位移也沒有模糊的情況下，單靠擴散就能畫出一圈實心外環，就像外框預設值那樣。",
    },
    {
      question: "如何在 Tailwind CSS 中使用這個陰影？",
      answer:
        "複製「Tailwind 任意值」欄位，例如外框預設值對應的是 shadow-[0px_0px_0px_3px_rgba(59,_130,_246,_0.5)]。底線代表空格，Tailwind 在產生 CSS 時會把它們轉回空格。",
    },
    {
      question: "陰影可以輸入哪些色彩格式？",
      answer:
        "任何 CSS HEX 格式：#rgb、#rgba、#rrggbb 或 #rrggbbaa，# 可有可無。色碼中的 alpha 會再乘上不透明度滑桿的值。色彩名稱與 rgb() 值會顯示錯誤，CSS 欄位也會保持空白，直到你輸入 HEX 色碼為止。",
    },
  ],
};
