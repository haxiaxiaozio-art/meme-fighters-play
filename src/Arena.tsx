import './arena-cover.css';
import {apiFetch} from "./api";
import {track} from "./tracking";
import {useEffect,useRef,useState,type FormEvent} from "react";
import {ArrowDown,ArrowUpRight,ArrowRight,Gamepad2,Maximize,MessageCircle,Star,Keyboard,RefreshCw,Send,ChevronDown,Swords,Volume2} from "lucide-react";
import {categories,type Category,type PlayerComment} from "./feedback-model";
type Summary={total:number;averageRating:number|null;ratings:number;bugs:number};
type Page={comments:PlayerComment[];nextCursor:number|null;summary:Summary};
const ratingLabels=["给这局打个分","还需打磨","有点意思","玩得不错","相当上头","再来一局！"];
function when(t:number){return new Intl.DateTimeFormat("zh-CN",{month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hour12:false}).format(t);}
export function Comment({comment:c}:{comment:PlayerComment}){return <article className="comment"><div className={"avatar tone-"+(c.id%4)} aria-hidden="true">{[...c.nickname][0]}</div><div className="comment-main"><div className="comment-meta"><strong>{c.nickname}</strong><span className={"category category-"+c.category}>{categories[c.category]}</span><time dateTime={new Date(c.createdAt).toISOString()}>{when(c.createdAt)}</time></div>{c.rating!==null&&<div className="comment-stars" aria-label={c.rating+"星"}>{"★".repeat(c.rating)}<span>{"★".repeat(5-c.rating)}</span></div>}<p>{c.body}</p></div></article>;}
const gameVersion="0.95";
const gameUrl="./game/index.html?v="+gameVersion;
export default function Arena(){
 const [started,setStarted]=useState(false),[gameLoaded,setGameLoaded]=useState(false),[gameError,setGameError]=useState("");
 const game=useRef<HTMLIFrameElement>(null);
 useEffect(()=>{
  track("pageview");
  const section=document.getElementById(location.hash.slice(1));
  section?.scrollIntoView();
 },[]);
 const [data,setData]=useState<Page|null>(null),[filter,setFilter]=useState("all"),[refresh,setRefresh]=useState(0),[loading,setLoading]=useState(true),[listError,setListError]=useState(""),[moreBusy,setMoreBusy]=useState(false);
 const [nickname,setNickname]=useState(""),[body,setBody]=useState(""),[category,setCategory]=useState<Category>("experience"),[rating,setRating]=useState(0),[website,setWebsite]=useState("");
 const [sending,setSending]=useState(false),[formMessage,setFormMessage]=useState(""),[formError,setFormError]=useState(false);
 const requestRef=useRef<{key:string;signature:string}|null>(null);
 useEffect(()=>{try{setNickname(localStorage.getItem("meme-nickname")||"");}catch{}},[]);
 useEffect(()=>{const controller=new AbortController();setLoading(true);setListError("");apiFetch("/api/comments?category="+filter,{signal:controller.signal}).then(async r=>{const j=await r.json() as Page & {error?:string};if(!r.ok)throw new Error(j.error);return j;}).then(setData).catch(e=>{if(e.name!=="AbortError")setListError(e.message||"暂时没能加载评论。");}).finally(()=>{if(!controller.signal.aborted)setLoading(false);});return()=>controller.abort();},[filter,refresh]);
 async function more(){if(!data?.nextCursor||moreBusy)return;setMoreBusy(true);try{const r=await apiFetch("/api/comments?category="+filter+"&cursor="+data.nextCursor),j=await r.json() as Page & {error?:string};if(!r.ok)throw new Error(j.error);setData(old=>old?{...j,comments:[...old.comments,...j.comments]}:j);}catch(e){setListError(e instanceof Error?e.message:"加载失败，请重试。");}finally{setMoreBusy(false);}}
 async function submit(e:FormEvent){e.preventDefault();if(sending)return;setSending(true);setFormMessage("");setFormError(false);try{
  const payload={nickname:nickname.trim(),body:body.trim(),category,rating:rating||null,website},signature=JSON.stringify(payload);
  if(!requestRef.current||requestRef.current.signature!==signature)requestRef.current={signature,key:crypto.randomUUID()};
  const sr=await apiFetch("/api/session",{method:"POST"}),session=await sr.json() as {token:string;error?:string};if(!sr.ok)throw new Error(session.error);
  const r=await apiFetch("/api/comments",{method:"POST",headers:{"Content-Type":"application/json","X-Feedback-Token":session.token},body:JSON.stringify({...payload,requestKey:requestRef.current.key})}),j=await r.json() as Page & {error?:string};if(!r.ok)throw new Error(j.error);
  try{localStorage.setItem("meme-nickname",nickname.trim());}catch{}setBody("");setRating(0);requestRef.current=null;setFormMessage("收到！你的玩后感已经出现在评论区。 ");setFilter("all");setRefresh(n=>n+1);
 }catch(e){setFormError(true);setFormMessage(e instanceof Error?e.message:"暂时没能提交，内容已保留。");}finally{setSending(false);}}
 function enterGame(){
  track("game_enter");
  // An embedded 4:3 viewport leaves too little room for a phone's touch controls.
  if(window.matchMedia("(pointer: coarse)").matches){
   window.location.assign(gameUrl);
   return;
  }
  setStarted(true);
 }
 async function fullscreen(){setGameError("");try{if(game.current?.requestFullscreen){await game.current.requestFullscreen();game.current.focus();}else setGameError("这个浏览器暂不支持全屏，可以用右侧的独立窗口打开。");}catch{setGameError("未能进入全屏，可以用右侧的独立窗口打开。");}}
 return <><header className="site-header"><a href="./" className="brand" aria-label="返回游戏选择"><span className="brand-mark">M</span><span>MEME<span className="brand-sub">大乱斗</span></span></a><nav aria-label="主导航"><a href="#arena">试玩</a><a href="#comments">玩家留言</a><a href="#controls">操作说明</a></nav><a className="header-cta" href="#feedback">写玩后感 <ArrowUpRight size={17}/></a></header>
 <main><section className="intro" id="arena"><div><p className="eyebrow"><span className="live-dot"/> 梗王集结 · 试玩开放中</p><h1>先打一架，<span>再聊两句。</span></h1><p className="intro-copy">八名角色、三十二套外观、五座擂台。卡皮巴拉来泡汤，打工马楼赶下班。</p></div><span className="version-label">BROWSER GAME<span>v{gameVersion}</span></span></section>
 <section className="arena-shell" aria-label="游戏试玩"><div className="arena-toolbar"><span><Swords size={17}/> MEME 大乱斗 <i>2–4 角色同场</i></span><span className="arena-actions">{started&&<button onClick={fullscreen}><Maximize size={15}/> 全屏</button>}<a href={gameUrl} target="_blank" rel="noopener" onClick={()=>track("game_enter")}>独立窗口 <ArrowUpRight size={15}/></a></span></div>
 <div className="game-viewport">{!started?<div className="game-poster"><img src="./arena-cover.webp" alt="梗斗：卡皮巴拉乘木桶掀起水花，打工马楼坐着滑椅迎面冲来" fetchPriority="high"/><div className="play-panel"><button className="play-button" onClick={enterGame}><Gamepad2 size={24}/> 进入擂台 <ArrowRight size={22}/></button><p>无需安装 · 点击加载游戏</p></div></div>:<><iframe ref={game} src={gameUrl} title="MEME大乱斗在线游戏" allow="autoplay; fullscreen; gamepad" allowFullScreen onLoad={()=>setGameLoaded(true)}/>{!gameLoaded&&<div className="game-loading"><span className="spinner"/>梗王正在入场…</div>}</>}</div>
 <div className="arena-bottom"><span><Keyboard size={16}/> 电脑键盘 / 手机触控</span><span><Gamepad2 size={16}/> 亲自上场 / 全员 AI 观战</span><span><Volume2 size={16}/> 游戏内可调音量</span></div>{gameError&&<p className="inline-error" role="alert">{gameError}</p>}</section>
 <details id="controls" className="controls"><summary><span><Keyboard size={18}/> 第一次上场？先认几个按键</span><ChevronDown size={18}/></summary><div className="control-grid">{[["A D / ← →","左右移动"],["Space","跳跃 / 二段跳"],["J","普通攻击"],["K / 方向 + K","特殊招式 / 回场"],["L","防御 / 闪避"],["U","抓取 / 拾道具"],["I","终极技能"],["Esc","暂停 / 继续"]].map(([key,label])=><div key={key}><kbd>{key}</kbd><span>{label}</span></div>)}</div><p>百分比越高，越容易被打飞。掉出画面还有机会回场，掉出场外才扣命。想先看热闹，可以在游戏里选「全 AI 观战」。手机横屏时，左侧摇杆移动，右侧点「攻」出拳，点「跳」起跳。暂停后可调整按键位置、大小和透明度。</p></details>
 <section id="comments" className="community"><div className="section-heading"><div><p className="eyebrow">AFTER THE MATCH</p><h2>打完这局，<span>你怎么说？</span></h2><p>哪个角色太强？哪招最上头？哪里还不够顺手？都可以聊。</p></div><a href="#feedback" className="text-link">留下一条 <ArrowDown size={18}/></a></div>
 <div className="feedback-layout"><aside className="feedback-panel" id="feedback"><div className="form-title"><span className="mini-icon"><MessageCircle size={21}/></span><div><h3>你的玩后感</h3><p>不用注册，填个昵称就能聊。</p></div></div><form onSubmit={submit}><label htmlFor="nickname">昵称 <span>20 字以内</span></label><input id="nickname" value={nickname} onChange={e=>setNickname(e.target.value)} maxLength={20} placeholder="怎么称呼这位高手？" required autoComplete="nickname"/>
 <div className="rating-label">这局玩得怎么样？ <small>选填</small></div><div className="rating-picker" role="group" aria-label="游戏评分">{[1,2,3,4,5].map(n=><button key={n} type="button" aria-label={"给"+n+"星"} aria-pressed={rating===n} className={rating>=n?"chosen":""} onClick={()=>setRating(rating===n?0:n)}><Star size={26} fill={rating>=n?"currentColor":"none"}/></button>)}<span>{ratingLabels[rating]}</span></div>
 <label htmlFor="category">想聊哪方面？</label><select id="category" value={category} onChange={e=>setCategory(e.target.value as Category)}>{Object.entries(categories).map(([key,label])=><option value={key} key={key}>{label}</option>)}</select>
 <label htmlFor="feedback-body">说说真实体验 <span>{body.length}/600</span></label><textarea id="feedback-body" value={body} onChange={e=>setBody(e.target.value)} minLength={2} maxLength={600} rows={5} required placeholder="比如：我用了哪个角色，哪一刻最好玩，有什么想改的…"/>
 <div className="honey" aria-hidden="true"><label>Website<input name="website" value={website} onChange={e=>setWebsite(e.target.value)} tabIndex={-1} autoComplete="off"/></label></div>
 <p className="form-note">昵称与评论会公开展示，请不要填写联系方式。</p><button className="submit-button" disabled={sending}>{sending?<><span className="spinner"/>正在提交…</>:<>发布玩后感 <Send size={17}/></>}</button>{formMessage&&<p className={formError?"form-message error":"form-message success"} role={formError?"alert":"status"}>{formMessage}</p>}</form></aside>
 <div className="discussion"><div className="discussion-top"><h3>玩家留言 <span>{data?.summary.total??"—"}</span></h3><button className="refresh-button" onClick={()=>setRefresh(n=>n+1)} disabled={loading} aria-label="刷新评论"><RefreshCw size={16}/></button></div><div className="discussion-stats"><Star size={17} fill="currentColor"/>{data?.summary.averageRating?<><strong>{data.summary.averageRating.toFixed(1)}</strong><span>/ 5 · {data.summary.ratings} 人评分</span></>:<span>首个评分，等你来打</span>}</div><div className="filters" aria-label="评论分类">{[["all","全部"],...Object.entries(categories)].map(([key,label])=><button key={key} className={filter===key?"active":""} onClick={()=>setFilter(key)} aria-pressed={filter===key}>{label}</button>)}</div>
 {listError?<div className="load-error" role="alert"><p>{listError}</p><button onClick={()=>setRefresh(n=>n+1)}>重新加载</button></div>:loading?<div className="empty-state"><span className="spinner"/><p>正在搬来玩家的小板凳…</p></div>:data?.comments.length?<div className="comments-list">{data.comments.map(c=><Comment key={c.id} comment={c}/>)}{data.nextCursor&&<button className="load-more" disabled={moreBusy} onClick={more}>{moreBusy?"正在加载…":"再看一些留言"}<ChevronDown size={16}/></button>}</div>:<div className="empty-state"><MessageCircle size={36} strokeWidth={1.5}/><h4>{filter==="all"?"第一条留言，等你来开场。":"这一类反馈，还没人先开口。"}</h4><p>不用写长评，哪怕一句「刚才那局太离谱了」也欢迎。</p><a href="#feedback">我来说两句 <ArrowRight size={16}/></a></div>}</div></div></section>
 </main><footer><a href="#" className="footer-brand">MEME 大乱斗<span>一局尽兴，真话留下。</span></a><div><span>同人平台格斗试玩 · v{gameVersion}</span><a href="?admin=1">管理后台 <ArrowUpRight size={13}/></a></div></footer><p className="analytics-public-note">本站使用随机浏览器标识统计访问与进入游戏次数，不记录姓名或原始 IP；开启浏览器 Do Not Track 可停止统计。</p></>;
}
