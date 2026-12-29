(function(root){
 'use strict';const D=typeof module!=='undefined'&&module.exports?require('./level-data'):root.ForestLevelData;
 class Editor{
  constructor(level=D.expedition()){this.level=D.validate(level);this.undoStack=[];this.redoStack=[];this.selected=null;this.serial=1;}
  commit(change){const next=D.clone(this.level);change(next);const clean=D.validate(next);this.undoStack.push(this.level);if(this.undoStack.length>100)this.undoStack.shift();this.level=clean;this.redoStack=[];return this.level;}
  update(id,properties){return this.commit(l=>{const q=l.objects.find(q=>q.id===id);if(!q)throw Error('未选中对象');Object.assign(q,properties);});}
  add(type,x,y){if(['spawn','exit'].includes(type)){const q=this.level.objects.find(q=>q.type===type);this.update(q.id,{x,y});return this.selected=q.id;}let id;do{id=type+'-'+this.serial++;}while(this.level.objects.some(q=>q.id===id));const make=this.level.version===2?D.expeditionObject:D.object;const q=make(type,id,x,y);this.commit(l=>l.objects.push(q));return this.selected=id;}
  remove(){const q=this.level.objects.find(q=>q.id===this.selected);if(!q)return;if(['spawn','exit'].includes(q.type))throw Error('出生点和终点不可删除，可以移动');this.commit(l=>{l.objects=l.objects.filter(o=>o.id!==q.id);});this.selected=null;}
  undo(){if(!this.undoStack.length)return;this.redoStack.push(this.level);this.level=this.undoStack.pop();}
  redo(){if(!this.redoStack.length)return;this.undoStack.push(this.level);this.level=this.redoStack.pop();}
  import(text){const next=D.validate(JSON.parse(text));this.commit(l=>Object.assign(l,next));this.selected=null;}
  export(){return JSON.stringify(D.validate(this.level),null,2);}
 }
 const api={Editor};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ForestEditor=api;
})(typeof window!=='undefined'?window:globalThis);
