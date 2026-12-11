/* MesterWeb local QR encoder — QR Code Model 2, byte mode, UTF-8 ECI, ECC M.
   Encoding and rendering run entirely in the visitor's browser. No network calls. */
(function(global){
'use strict';
const RS_M=[[1,26,16],[1,44,28],[1,70,44],[2,50,32],[2,67,43],[4,43,27],[4,49,31],[2,60,38,2,61,39],[3,58,36,2,59,37],[4,69,43,1,70,44],[1,80,50,4,81,51],[6,58,36,2,59,37],[8,59,37,1,60,38],[4,64,40,5,65,41],[5,65,41,5,66,42],[7,73,45,3,74,46],[10,74,46,1,75,47],[9,69,43,4,70,44],[3,70,44,11,71,45],[3,67,41,13,68,42],[17,68,42],[17,74,46],[4,75,47,14,76,48],[6,73,45,14,74,46],[8,75,47,13,76,48],[19,74,46,4,75,47],[22,73,45,3,74,46],[3,73,45,23,74,46],[21,73,45,7,74,46],[19,75,47,10,76,48],[2,74,46,29,75,47],[10,74,46,23,75,47],[14,74,46,21,75,47],[14,74,46,23,75,47],[12,75,47,26,76,48],[6,75,47,34,76,48],[29,74,46,14,75,47],[13,74,46,32,75,47],[40,75,47,7,76,48],[18,75,47,31,76,48]];
const ALIGN=[[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50],[6,30,54],[6,32,58],[6,34,62],[6,26,46,66],[6,26,48,70],[6,26,50,74],[6,30,54,78],[6,30,56,82],[6,30,58,86],[6,34,62,90],[6,28,50,72,94],[6,26,50,74,98],[6,30,54,78,102],[6,28,54,80,106],[6,32,58,84,110],[6,30,58,86,114],[6,34,62,90,118],[6,26,50,74,98,122],[6,30,54,78,102,126],[6,26,52,78,104,130],[6,30,56,82,108,134],[6,34,60,86,112,138],[6,30,58,86,114,142],[6,34,62,90,118,146],[6,30,54,78,102,126,150],[6,24,50,76,102,128,154],[6,28,54,80,106,132,158],[6,32,58,84,110,136,162],[6,26,54,82,110,138,166],[6,30,58,86,114,142,170]];
const GF_EXP=new Array(512), GF_LOG=new Array(256);
let x=1;
for(let i=0;i<255;i++){GF_EXP[i]=x;GF_LOG[x]=i;x<<=1;if(x&0x100)x^=0x11d;}
for(let i=255;i<512;i++)GF_EXP[i]=GF_EXP[i-255];
function gfMul(a,b){return (!a||!b)?0:GF_EXP[GF_LOG[a]+GF_LOG[b]];}
function bchDigit(v){let n=0;while(v){n++;v>>>=1;}return n;}
function bchTypeInfo(data){const poly=0x537;let d=data<<10;while(bchDigit(d)-bchDigit(poly)>=0)d^=poly<<(bchDigit(d)-bchDigit(poly));return ((data<<10)|d)^0x5412;}
function bchTypeNumber(data){const poly=0x1f25;let d=data<<12;while(bchDigit(d)-bchDigit(poly)>=0)d^=poly<<(bchDigit(d)-bchDigit(poly));return (data<<12)|d;}
class Bits{constructor(){this.bytes=[];this.length=0;}put(num,len){for(let i=len-1;i>=0;i--)this.putBit(((num>>>i)&1)!==0);}putBit(bit){const p=this.length>>>3;if(this.bytes.length<=p)this.bytes.push(0);if(bit)this.bytes[p]|=0x80>>(this.length&7);this.length++;}}
function makePayloadBytes(text){return Array.from(new TextEncoder().encode(text));}
function getBlocks(version){const row=RS_M[version-1],out=[];for(let i=0;i<row.length;i+=3){for(let n=0;n<row[i];n++)out.push({total:row[i+1],data:row[i+2]});}return out;}
function buildData(version,bytes){const blocks=getBlocks(version),capacity=blocks.reduce((s,b)=>s+b.data,0)*8,b=new Bits();
  // ECI assignment 26 declares UTF-8 so accented text is decoded consistently.
  b.put(0x7,4);b.put(26,8);
  b.put(0x4,4);b.put(bytes.length,version<10?8:16);for(const v of bytes)b.put(v,8);
  if(b.length>capacity)throw new Error('QR_DATA_TOO_LONG');
  for(let i=0;i<Math.min(4,capacity-b.length);i++)b.putBit(false);
  while(b.length%8)b.putBit(false);
  let pad=0;while(b.length<capacity){b.put(pad++%2===0?0xec:0x11,8);}
  const dcList=[],ecList=[];let off=0,maxDc=0,maxEc=0;
  for(const block of blocks){const dc=b.bytes.slice(off,off+block.data);off+=block.data;const ecCount=block.total-block.data;maxDc=Math.max(maxDc,dc.length);maxEc=Math.max(maxEc,ecCount);
    let gen=[1];for(let i=0;i<ecCount;i++){const next=new Array(gen.length+1).fill(0);for(let j=0;j<gen.length;j++){next[j]^=gen[j];next[j+1]^=gfMul(gen[j],GF_EXP[i]);}gen=next;}
    const rem=dc.concat(new Array(ecCount).fill(0));for(let i=0;i<dc.length;i++){const coef=rem[i];if(coef)for(let j=0;j<gen.length;j++)rem[i+j]^=gfMul(gen[j],coef);}
    dcList.push(dc);ecList.push(rem.slice(dc.length));
  }
  const out=[];for(let i=0;i<maxDc;i++)for(const d of dcList)if(i<d.length)out.push(d[i]);for(let i=0;i<maxEc;i++)for(const e of ecList)if(i<e.length)out.push(e[i]);return out;
}
function maskAt(p,r,c){switch(p){case 0:return (r+c)%2===0;case 1:return r%2===0;case 2:return c%3===0;case 3:return (r+c)%3===0;case 4:return (Math.floor(r/2)+Math.floor(c/3))%2===0;case 5:return (r*c)%2+(r*c)%3===0;case 6:return ((r*c)%2+(r*c)%3)%2===0;case 7:return ((r*c)%3+(r+c)%2)%2===0;default:return false;}}
function finder(m,row,col){const n=m.length;for(let r=-1;r<=7;r++){for(let c=-1;c<=7;c++){const y=row+r,x=col+c;if(y<0||y>=n||x<0||x>=n)continue;m[y][x]=(r>=0&&r<=6&&(c===0||c===6))||(c>=0&&c<=6&&(r===0||r===6))||(r>=2&&r<=4&&c>=2&&c<=4);}}}
function setupTypeInfo(m,mask,test){const n=m.length,bits=bchTypeInfo(mask);for(let i=0;i<15;i++){const dark=!test&&(((bits>>>i)&1)===1);let r,c;if(i<6){r=i;c=8;}else if(i<8){r=i+1;c=8;}else{r=n-15+i;c=8;}m[r][c]=dark;}
  for(let i=0;i<15;i++){const dark=!test&&(((bits>>>i)&1)===1);let r=8,c;if(i<8)c=n-i-1;else if(i<9)c=15-i-1+1;else c=15-i-1;m[r][c]=dark;}
  m[n-8][8]=!test;
}
function setupVersion(m,version,test){const n=m.length,bits=bchTypeNumber(version);for(let i=0;i<18;i++){const dark=!test&&(((bits>>>i)&1)===1);m[Math.floor(i/3)][i%3+n-11]=dark;m[i%3+n-11][Math.floor(i/3)]=dark;}}
function buildMatrix(version,data,mask,test){const n=version*4+17,m=Array.from({length:n},()=>new Array(n).fill(null));
  finder(m,0,0);finder(m,n-7,0);finder(m,0,n-7);
  for(const row of ALIGN[version-1])for(const col of ALIGN[version-1]){if(m[row][col]!==null)continue;for(let r=-2;r<=2;r++)for(let c=-2;c<=2;c++)m[row+r][col+c]=(Math.abs(r)===2||Math.abs(c)===2||(r===0&&c===0));}
  for(let r=8;r<n-8;r++)if(m[r][6]===null)m[r][6]=r%2===0;
  for(let c=8;c<n-8;c++)if(m[6][c]===null)m[6][c]=c%2===0;
  setupTypeInfo(m,mask,test);if(version>=7)setupVersion(m,version,test);
  let row=n-1,inc=-1,bitIndex=7,byteIndex=0;
  for(let col=n-1;col>0;col-=2){const c0=col<=6?col-1:col;while(true){for(const c of [c0,c0-1])if(m[row][c]===null){let dark=false;if(byteIndex<data.length)dark=((data[byteIndex]>>>bitIndex)&1)===1;if(maskAt(mask,row,c))dark=!dark;m[row][c]=dark;bitIndex--;if(bitIndex<0){byteIndex++;bitIndex=7;}}
      row+=inc;if(row<0||row>=n){row-=inc;inc=-inc;break;}}
  }return m;
}
function penalty(m){const n=m.length;let score=0;
  for(let axis=0;axis<2;axis++){for(let a=0;a<n;a++){let runColor=null,run=0;for(let b=0;b<n;b++){const v=axis===0?m[a][b]:m[b][a];if(v===runColor)run++;else{if(run>=5)score+=3+(run-5);runColor=v;run=1;}}if(run>=5)score+=3+(run-5);}}
  for(let r=0;r<n-1;r++)for(let c=0;c<n-1;c++){const v=m[r][c];if(m[r][c+1]===v&&m[r+1][c]===v&&m[r+1][c+1]===v)score+=3;}
  const p1='10111010000',p2='00001011101';for(let axis=0;axis<2;axis++)for(let a=0;a<n;a++){let line='';for(let b=0;b<n;b++)line+=((axis===0?m[a][b]:m[b][a])?'1':'0');for(let i=0;i<=line.length-11;i++){const s=line.slice(i,i+11);if(s===p1||s===p2)score+=40;}}
  let dark=0;for(const row of m)for(const v of row)if(v)dark++;score+=Math.floor(Math.abs(dark*100/(n*n)-50)/5)*10;return score;
}
function generate(text){const bytes=makePayloadBytes(String(text));if(!bytes.length)throw new Error('QR_EMPTY');if(bytes.length>2900)throw new Error('QR_DATA_TOO_LONG');let version=0;for(let v=1;v<=40;v++){const bits=12+4+(v<10?8:16)+bytes.length*8;const cap=getBlocks(v).reduce((s,b)=>s+b.data,0)*8;if(bits<=cap){version=v;break;}}if(!version)throw new Error('QR_DATA_TOO_LONG');const data=buildData(version,bytes);let best=null,bestScore=Infinity,bestMask=0;for(let mask=0;mask<8;mask++){const candidate=buildMatrix(version,data,mask,true),s=penalty(candidate);if(s<bestScore){bestScore=s;best=candidate;bestMask=mask;}}const matrix=buildMatrix(version,data,bestMask,false);return {matrix,version,mask:bestMask,bytes:bytes.length};}
global.MesterWebQR={generate};
})(window);
