'use strict';
// Only known slots and raster data URLs enter the UI. No remote resources.
let art={},slot='face1',diyStatus='',dbReady;
const slots=Object.fromEntries([...ARCHIVE.map(r=>['face'+r.id,r.name]),...ARCHIVE.map(r=>['body'+r.id,r.name]),['face23','隐藏牌背'],['back','密信牌背'],['scene','牌桌背景'],...names.slice(1).map((n,i)=>['icon'+(i+1),n])]);
const customArt=k=>pref.useCustom&&!peek&&art[k];
function syncBackdrop(){ $('scene').style.backgroundImage=customArt('scene')?'var(--custom-scene)':'' }
const validArt=s=>typeof s==='string'&&s.length<11200000&&/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/.test(s);
function applyArt(){
 for(let k in slots){
  if(art[k])$('game').style.setProperty('--custom-'+k,'url("'+art[k]+'")');
  else $('game').style.removeProperty('--custom-'+k)
 }
 syncBackdrop();
 if(!peek){if(stageName)lobby();else if(g)render()}
}
function readArt(){
 dbReady=new Promise(resolve=>{
  try{
   const req=indexedDB.open('fengsheng-v2-art',1);
   req.onupgradeneeded=()=>req.result.createObjectStore('design');
   req.onerror=()=>resolve(null);
   req.onsuccess=()=>{
    const db=req.result,get=db.transaction('design').objectStore('design').get('active');
    get.onsuccess=()=>{for(let [k,v] of Object.entries(get.result||{}))if(Object.hasOwn(slots,k)&&validArt(v))art[k]=v;
     if(Object.keys(art).length){applyArt();if(panel==='diy')showPanel('diy')}resolve(db)};
    get.onerror=()=>resolve(null)
   }
  }catch{resolve(null)}
 })
}
async function persistArt(){
 applyArt();
 const db=await dbReady;
 try{
  await new Promise((resolve,reject)=>{const tx=db.transaction('design','readwrite');tx.oncomplete=resolve;tx.onabort=reject;tx.onerror=reject;tx.objectStore('design').put(art,'active')});
  diyStatus='已保存在本机浏览器 · '+Object.keys(art).length+' 项自定义'
 }catch{diyStatus='浏览器未能保存，当前可用。请导出方案备份。'}
 if(panel==='diy')showPanel('diy')
}
function diyBody(){
 let face=slot.startsWith('face'),half=slot.startsWith('body'),id=+slot.slice(4),ico=slot.startsWith('icon');
 return (Object.keys(art).length?'<div class="option">'+btn('customToggle',pref.useCustom?'停用自定义图片':'启用自定义图片','btn-sec')+'<span>'+(pref.useCustom?'正在使用本机图片':'已保留本机图片，当前显示已装配外观')+'</span></div>':'')+'<div class="workshop"><div>'+[['肖像与隐藏角色','face'],['功能牌插图','icon'],['桌面与牌背','other']].map(([label,prefix])=>'<h3>'+label+'</h3><div class="slots">'+Object.keys(slots).filter(k=>prefix==='other'?['back','scene'].includes(k):k.startsWith(prefix)).map(k=>btn('slot:'+k,slots[k]+(art[k]?' •':''),(slot===k||half&&k==='face'+id)?'active':'')).join('')+'</div>').join('')+'</div><aside>'+((face||half)&&id<=22?'<div class="toggle">'+btn('slot:body'+id,'半身',half?'active':'')+btn('slot:face'+id,'近景',face?'active':'')+'</div>':'')+'<div class="sample '+(half?'sampleHalf':face?'vertical':ico?'square':'wide')+'">'+(half?bodyCard(id):face?FACE(id):ico?ART(+slot.slice(4)):customArt(slot)?'<div class="wall" style="background-image:var(--custom-'+slot+')"></div>':slot==='scene'?'<div class="wall scene"></div>':originalSlot('fly')?airBack(1):+$('game').dataset.fly===1?'<span class="seal-label">机 密</span>':+$('game').dataset.fly===2?icon('mail',38):'<img src="assets/seal.webp" alt="">')+'</div><h2>'+slots[slot]+'</h2><p>建议比例 '+(half?'3∶5':face?'3∶4':ico?'1∶1':slot==='scene'?'16∶9':'3∶2')+'</p>'+primary('importImage','替换图片')+(art[slot]?btn('undoImage','恢复默认','secondary'):'')+'</aside></div>'+
 '<p class="note">支持 PNG、JPG、WebP，每张最多 8 MB。只存本机。启用后自定义图片优先，导入后自动启用。</p><p id="diyStatus">'+diyStatus+'</p>'
}
function pickFile(accept,done){
 const input=document.createElement('input');input.type='file';input.accept=accept;
 input.onchange=async()=>{try{await dbReady;let f=input.files[0];if(f)await done(f)}catch(e){diyStatus='读取失败，请检查文件类型、大小和内容。';if(panel==='diy')showPanel('diy')}};
 input.click()
}
async function validateImage(s){
 if(!validArt(s))throw Error('format');
 let img=new Image();img.src=s;await img.decode();if(img.width*img.height>25000000)throw Error('size')
}
function diyAction(s,i,v){
 if(s==='customToggle'){pref.useCustom=!pref.useCustom;save();applyArt();showPanel('diy')}
 else if(s==='slot'){slot=v;diyStatus='';showPanel('diy')}
 else if(s==='undoImage'){delete art[slot];persistArt()}
 else if(s==='importImage'){
  const k=slot;
  pickFile('image/png,image/jpeg,image/webp',async f=>{
   if(f.size>8388608)throw Error('size');
   let data=await new Promise((resolve,reject)=>{let r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(f)});
   await validateImage(data);art[k]=data;pref.useCustom=true;save();await persistArt()
  })
 }else if(s==='export'){
  let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({version:2,art})],{type:'application/json'}));
  a.download='风声-DIY方案.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
 }else if(s==='import'){
  pickFile('.json',async f=>{
   if(f.size>441000000)throw Error('size');let d=JSON.parse(await f.text());
   if(d.version!==2||!d.art||typeof d.art!=='object'||Array.isArray(d.art))throw Error('schema');
   for(let [k,data] of Object.entries(d.art)){if(!Object.hasOwn(slots,k))throw Error('slot');await validateImage(data)}
   art={...art,...d.art};pref.useCustom=true;save();await persistArt()
  })
 }else return false;
 return true
}
