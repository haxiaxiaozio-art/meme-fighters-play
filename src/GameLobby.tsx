import {ArrowUpRight} from 'lucide-react';
import './lobby.css';

export default function GameLobby(){
 return <main className="lobby">
  <header className="lobby-heading">
   <div>
    <p className="lobby-kicker">FUUHAKU.CC <span>／</span> GAMES</p>
    <h1>今天玩哪一款？</h1>
   </div>
   <div className="lobby-curation">
    <p><strong>06</strong> 款可玩原型</p>
    <p>浏览器即点即玩 · 无需下载</p>
   </div>
  </header>
  <nav className="lobby-games" aria-label="选择游戏">
   <a className="lobby-game lobby-meme" href="./?game=meme">
    <div className="lobby-art">
     <img className="lobby-cover" src="./arena-cover.webp" alt="" />
     <span className="lobby-number" aria-hidden="true">01</span>
    </div>
    <div className="lobby-card">
     <div><p className="lobby-tag">同屏格斗</p><h2>梗斗</h2><p className="lobby-description">选个梗王上场，和朋友同屏对战。</p></div>
     <div className="lobby-card-bottom">
      <p className="lobby-meta"><span>2P 键盘同屏</span><span>3–5 分钟一局</span></p>
      <span className="lobby-action">玩梗斗 <ArrowUpRight aria-hidden="true" size={18}/></span>
     </div>
    </div>
   </a>
   <a className="lobby-game lobby-forest" href="./forest/campaign.html">
    <div className="lobby-art">
     <img className="lobby-cover" src="./forest/assets/pixel-world/forest.png" alt="" />
     <img className="lobby-character" src="./forest/assets/alice-pixel/model.png" alt="" />
     <span className="lobby-number" aria-hidden="true">02</span>
    </div>
    <div className="lobby-card">
     <div><p className="lobby-tag">横版探索</p><h2>森境</h2><p className="lobby-description">跟随白狼穿过森林，赴爱丽丝的茶会。</p></div>
     <div className="lobby-card-bottom">
      <p className="lobby-meta"><span>键盘移动探索</span><span>约 10 分钟</span></p>
      <span className="lobby-action">玩森境 <ArrowUpRight aria-hidden="true" size={18}/></span>
     </div>
    </div>
   </a>
   <a className="lobby-game lobby-undertaker" href="./demos/undertaker/">
    <div className="lobby-art">
     <img className="lobby-cover" src="./demos/undertaker/cover.webp" alt="" />
     <span className="lobby-number" aria-hidden="true">03</span>
    </div>
    <div className="lobby-card">
     <div>
      <div className="lobby-card-heading"><p className="lobby-tag">剧情任务 · 可玩 Demo</p><span className="lobby-version">NEW · v2.1</span></div>
      <h2>送葬者</h2>
      <p className="lobby-description">护送宿敌的灰棺穿过雨城，在人情与遗物之间，拼合一封未寄出的罪书。</p>
      <ul className="lobby-features" aria-label="Demo 特性"><li>8 组物件特写</li><li>掩体弹反</li><li>3 种结局</li></ul>
     </div>
     <div className="lobby-card-bottom">
      <p className="lobby-meta"><span>键鼠交互 · 6–10 分钟</span><span>含导演注释模式</span></p>
      <span className="lobby-action">开始送葬 <ArrowUpRight aria-hidden="true" size={18}/></span>
     </div>
    </div>
   </a>
   <a className="lobby-game lobby-undertaker lobby-look-here" href="./demos/look-here/">
    <div className="lobby-art">
     <img className="lobby-cover" src="./demos/look-here/art/cover.webp" alt="" loading="lazy" />
     <span className="lobby-number" aria-hidden="true">04</span>
    </div>
    <div className="lobby-card">
     <div>
      <div className="lobby-card-heading"><p className="lobby-tag">剧情任务 · 最后一次庆典</p><span className="lobby-version">NEW · v1.0</span></div>
      <h2>都看我这儿</h2>
      <p className="lobby-description">镇上最后一晚鱼灯会。妈的相机里，还剩三张底片。有位客人，指名要你拍。</p>
      <ul className="lobby-features" aria-label="Demo 特性"><li>自由取景</li><li>鱼灯行礼</li><li>相片留存</li></ul>
     </div>
     <div className="lobby-card-bottom">
      <p className="lobby-meta"><span>键鼠 / 触屏 · 5–8 分钟</span><span>附任务设计与分支台本</span></p>
      <span className="lobby-action">去拍照 <ArrowUpRight aria-hidden="true" size={18}/></span>
     </div>
    </div>
   </a>
   <a className="lobby-game lobby-undertaker lobby-taideng" href="./demos/taideng/">
    <div className="lobby-art">
     <img className="lobby-cover" src="./demos/taideng/art/estate-4.webp" alt="" loading="lazy" />
     <span className="lobby-number" aria-hidden="true">05</span>
    </div>
    <div className="lobby-card">
     <div>
      <div className="lobby-card-heading"><p className="lobby-tag">放置经营 · 河谷重建</p><span className="lobby-version">NEW</span></div>
      <h2>苔灯工社</h2>
      <p className="lobby-description">山洪过后，从零拾掇河谷。伐木采石、修渡搭桥，雇帮手把山坡庄园建起来。</p>
      <ul className="lobby-features" aria-label="游戏特色"><li>白手起家</li><li>亲手加工</li><li>招工排班</li></ul>
     </div>
     <div className="lobby-card-bottom">
      <p className="lobby-meta"><span>鼠标 / 触屏 · 随时续玩</span><span>进度保存在当前浏览器</span></p>
      <span className="lobby-action">重建工社 <ArrowUpRight aria-hidden="true" size={18}/></span>
     </div>
    </div>
   </a>
   <a className="lobby-game lobby-undertaker lobby-fengsheng" href="./demos/fengsheng/">
    <div className="lobby-art">
     <img className="lobby-cover" src="./demos/fengsheng/cover.webp" alt="" loading="lazy" />
     <span className="lobby-number" aria-hidden="true">06</span>
    </div>
    <div className="lobby-card">
     <div>
      <div className="lobby-card-heading"><p className="lobby-tag">谍战卡牌 · 八人身份局</p><span className="lobby-version">NEW</span></div>
      <h2>风声</h2>
      <p className="lobby-description">一封密电递到你面前。破译、转移，还是冒险收下？在真假情报中找出同伴，完成秘密任务。</p>
      <ul className="lobby-features" aria-label="游戏特色"><li>22 名角色</li><li>三档难度</li><li>自定义牌桌</li></ul>
     </div>
     <div className="lobby-card-bottom">
      <p className="lobby-meta"><span>单人对战 7 名电脑玩家</span><span>电脑 / 手机横屏</span></p>
      <span className="lobby-action">进入牌局 <ArrowUpRight aria-hidden="true" size={18}/></span>
     </div>
    </div>
   </a>
  </nav>
  <footer className="lobby-colophon">
   <p><strong>FUUHAKU.CC</strong><span>独立游戏与交互任务原型馆</span></p>
   <p>推荐桌面端 Chrome / Edge，体验完整键鼠与音效表现。</p>
  </footer>
 </main>;
}
