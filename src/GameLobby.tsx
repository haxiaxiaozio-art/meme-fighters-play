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
    <p><strong>03</strong> 款可玩原型</p>
    <p>浏览器即点即玩 · 无需下载</p>
   </div>
  </header>
  <nav className="lobby-games" aria-label="选择游戏">
   <a className="lobby-game lobby-meme" href="./?game=meme">
    <div className="lobby-art">
     <img className="lobby-cover" src="./arena-cover.png" alt="" />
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
  </nav>
  <footer className="lobby-colophon">
   <p><strong>FUUHAKU.CC</strong><span>独立游戏与交互任务原型馆</span></p>
   <p>推荐桌面端 Chrome / Edge，体验完整键鼠与音效表现。</p>
  </footer>
 </main>;
}
