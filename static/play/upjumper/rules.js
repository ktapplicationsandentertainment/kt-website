// UpJumper rules, ported from the Android game. No drawing here, so levels can be tested on their own.
const GW=40,GH=22;
class UpJumper{
 constructor(sound=()=>{}){this.sound=sound;this.keys={l:false,r:false,u:false};this.level=1;this.score=0;this.lives=3;this.over=false;this.load()}
 load(){this.g=Array.from({length:GH},()=>Array(GW).fill(' '));this.b=[];this.p=[];this.t=0;this.j=0;this.x=5;this.y=18;
  const d=LEVELS[(this.level-1)%LEVELS.length];
  d.forEach((row,y)=>{for(let x=0;x<Math.min(GW,row.length);){const c=row[x];
   if(c==='h'){this.x=x;this.y=y;x++}
   else if(c==='_'){const s=x;while(row[x]==='_')this.g[y][x++]='_';let a=s,z=x-1;while(a>0&&row[a-1]==='.')a--;while(z<GW-1&&row[z+1]==='.')z++;this.p.push({x:s,y,w:x-s,d:1,a,z})}
   else{if(c!=='.')this.g[y][x]=c;x++}}});
  this.collect()}
 collect(){const s=[];for(let y=0;y<GH-1;y++)for(let x=0;x<GW;x++)if(this.g[y][x]===' '&&this.floor(x,y))s.push([x,y]);
  const put=c=>{if(!s.length)return;const[x,y]=s.splice(Math.floor(Math.random()*s.length),1)[0];this.g[y][x]=c};put('*');if(Math.random()<.1)put('+')}
 floor(x,y){return y+1>=GH||'=I~_^'.includes(this.g[y+1][x])}
 free(x,y){return x>=0&&x<GW&&y>=0&&y<GH&&!'=~_^'.includes(this.g[y][x])}
 tick(){if(this.over)return;this.t++;const px=this.x,py=this.y,g=this.g,k=this.keys;
  if(k.l&&this.free(this.x-1,this.y))this.x--;
  if(k.r&&this.free(this.x+1,this.y))this.x++;
  if(k.u){if(g[this.y][this.x]==='I'){if(this.free(this.x,this.y-1))this.y--}else if(this.floor(this.x,this.y)&&!this.j){this.j=3;this.sound('jump')}}
  if(this.j>0){if(this.free(this.x,this.y-1)){this.y--;this.j--}else this.j=0}
  else if(!this.floor(this.x,this.y)&&g[this.y][this.x]!=='I'&&this.free(this.x,this.y+1))this.y++;
  if(this.t%2===0)for(const p of this.p){for(let i=0;i<p.w;i++)if(g[p.y][p.x+i]==='_')g[p.y][p.x+i]=' ';
   let n=p.x+p.d;if(n<p.a||n+p.w-1>p.z){p.d*=-1;n=p.x+p.d}
   if(this.y===p.y-1&&this.x>=p.x&&this.x<p.x+p.w&&this.free(this.x+p.d,this.y))this.x+=p.d;
   p.x=n;for(let i=0;i<p.w;i++)g[p.y][p.x+i]='_'}
  if((px!==this.x||py!==this.y)&&py+1<GH&&g[py+1][px]==='~')g[py+1][px]=' ';
  this.boulders();this.hits()}
 boulders(){if(this.t%Math.max(5,30-this.level*3)===0)this.b.push({x:10,y:2,d:1,s:false,f:this.level>7&&Math.random()<.3});
  for(const b of this.b){if(!b.s&&b.x===this.x&&this.y<b.y){this.score+=100;b.s=true;this.sound('score')}
   if(this.free(b.x,b.y+1)&&!this.floor(b.x,b.y))b.y++;
   else for(let i=0;i<(b.f?2:1);i++)if(this.free(b.x+b.d,b.y)&&this.g[b.y][b.x+b.d]!=='I')b.x+=b.d;else b.d*=-1}
  this.b=this.b.filter(b=>b.y<GH-1)}
 hits(){const c=this.g[this.y][this.x];
  if(c==='*'){this.score+=500;this.g[this.y][this.x]=' ';this.sound('score')}else if(c==='+'){this.lives++;this.g[this.y][this.x]=' ';this.sound('jump')}
  if(c==='$'){this.score+=1000;this.level++;this.sound('win');this.load();return}
  if(this.y>=GH-1||this.g[this.y+1][this.x]==='^'||this.b.some(b=>b.x===this.x&&b.y===this.y)){this.sound('die');this.keys={l:false,r:false,u:false};if(--this.lives>0)this.load();else this.over=true}}
}
