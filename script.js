const PP={"ox": 48.02798982188295, "oy": 52.17136150234742, "s": 0.803265306122449, "dx": 2.544529262086514, "inside": 10.97417840375587, "out": -11.091549295774648};
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait=ms=>new Promise(r=>setTimeout(r,calm?0:ms));
const anim=(el,frames,ms,easing='ease-in-out')=>el.animate(frames,{duration:calm?1:ms,easing,fill:'forwards'}).finished;

// 1. amplop diambil dari kotak surat lalu berubah jadi rapi
// titik: kiri-atas, kanan-atas, kanan-bawah, kiri-bawah, lipatan tengah, ujung tutup
const FROM=[[7,455],[208,414],[235,529],[40,587],[116,498],[119,507]];
// tinggi amplop saat menunggu segel dibuka. makin besar angkanya, makin ke atas (0 = posisi lama)
const NAIK=110;
document.body.style.setProperty('--naik',NAIK/8.52+'%');
const BAWAH=[[52,442],[341,442],[341,632],[52,632],[196.5,546],[196.5,558]];
const TO=BAWAH.map(([x,y])=>[x,y-NAIK]);
const mix=(a,b,t)=>a+(b-a)*t, ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
let P=FROM;
const d=(...p)=>'M'+p.map(q=>q[0].toFixed(2)+' '+q[1].toFixed(2)).join('L')+'Z';
function draw(tipY){
  const [a,b,c,e,m,t]=P;
  $('#pback').setAttribute('d',d(a,b,c,e));
  $('#pleft').setAttribute('d',d(a,m,e));
  $('#pright').setAttribute('d',d(b,c,m));
  $('#pbot').setAttribute('d',d(e,m,c));
  $('#pflap').setAttribute('d',d(a,b,[t[0],tipY??t[1]]));
}
const tween=(ms,fn)=>new Promise(done=>{if(calm){fn(1);return done()}let t0;const step=now=>{t0??=now;const k=Math.min(1,(now-t0)/ms);fn(ease(k));k<1?requestAnimationFrame(step):done()};requestAnimationFrame(step)});

// amplop sudah tampil sejak awal
draw();$$('.ev').forEach(v=>v.style.visibility='visible');

$('#take').onclick=async()=>{
  $('#take').hidden=true;
  // angkat keluar dari kotak surat
  await tween(800,k=>{P=FROM.map(([x,y])=>[x+70*k,y-92*k]);draw()});
  const UP=P;
  $('#title1').style.transition='opacity .9s';$('#title1').classList.add('off');$('#title2').classList.remove('off');
  anim($('#box'),[{transform:'none'},{transform:'translateY(85%)'}],1500,'cubic-bezier(.5,0,.75,.4)');
  // terbang ke tengah sambil merapikan bentuk
  await tween(1500,k=>{P=UP.map((q,i)=>[mix(q[0],TO[i][0],k),mix(q[1],TO[i][1],k)]);draw()});
  $('#box').style.visibility='hidden';
  $('#seal').classList.add('on');
  $('#sealhint').classList.remove('off');$('#breakseal').hidden=false;
};

// 2. buka segel, surat ditarik pelan, 3. diketik
const at=(x,y,s,r=0)=>({transform:`translate(${x}%,${y}%) rotate(${r}deg) scale(${s})`,opacity:1});
$('#breakseal').onclick=async()=>{
  $('#breakseal').hidden=true;$('#sealhint').classList.add('off');
  $('#title2').classList.add('off');
  $('#seal').classList.add('gone');await wait(300);
  await tween(1100,k=>{
    const y=mix(TO[5][1],350-NAIK,k);draw(y);
    const open=y<TO[0][1];
    $('#eflap').style.zIndex=open?4:7;
    $('#pflap').setAttribute('fill',open?'url(#gin)':'url(#gflap)');
  });
  const p=$('#paperbox');
  const awal=at(PP.dx,PP.inside-NAIK/8.52,PP.s);
  await anim(p,[awal,awal],1);
  // tarikan pertama: surat ditarik sambil amplopnya turun
  await Promise.all([
    anim(p,[awal,at(PP.dx,PP.inside-9,PP.s,-1)],1300),
    tween(1300,k=>{P=TO.map(([x,y])=>[x,y+NAIK*k]);draw(350-NAIK+NAIK*k)})
  ]);
  await wait(350);
  await anim(p,[at(PP.dx,PP.inside-9,PP.s,-1),at(PP.dx,PP.out,PP.s,1)],1900);
  await wait(300);
  $$('.ev').forEach(v=>v.classList.add('away'));
  await anim(p,[at(PP.dx,PP.out,PP.s,1),at(0,0,1)],1600);
  await type();
  $('#bow').classList.add('on');await wait(600);
  $('#rest').hidden=false;$('#next').hidden=false;watch();idle();
};
async function type(){
  for(const g of $$('.g')){
    g.classList.add('on');
    if(!calm)await wait(g.textContent===' '?150:g.dataset.akhir?400:85);
  }
}

// panah hanya muncul kalau diam lebih dari 5 detik
let idleT;
function idle(){
  clearTimeout(idleT);$$('.down').forEach(a=>a.classList.remove('show'));
  if($('#rest').hidden)return;
  idleT=setTimeout(()=>{
    const mid=innerHeight/2;
    const sec=$$('section').find(s=>{const r=s.getBoundingClientRect();return r.top<=mid&&r.bottom>mid});
    sec?.querySelector('.down')?.classList.add('show');
  },5000);
}
['scroll','touchstart','pointerdown','wheel','keydown'].forEach(ev=>addEventListener(ev,idle,{passive:true}));
$$('[data-to]').forEach(b=>b.onclick=()=>$('#'+b.dataset.to).scrollIntoView({behavior:calm?'auto':'smooth'}));

// piringan: sekali tap langsung putar, tap lagi jeda
const musik=$('#musik');
let raf;
const jam=s=>[s/60,s%60].map(n=>String(Math.floor(n||0)).padStart(2,'0')).join(':');
musik.onloadedmetadata=()=>$('#total').textContent=jam(musik.duration);
if(musik.readyState)musik.onloadedmetadata();
function loop(){
  $('#knob').setAttribute('cx',62+270*(musik.currentTime/musik.duration||0));
  $('#now').textContent=jam(musik.currentTime);
  raf=requestAnimationFrame(loop);
}
function ui(on){
  $('#deck').classList.toggle('playing',on);
  salju(on);
  if(on){$('#taphint').classList.add('off');['#bar','#song','#time'].forEach(s=>$(s).classList.remove('off'))}
}
$('#disc').onclick=()=>{
  if(musik.paused){musik.play();ui(true);loop()}
  else{musik.pause();ui(false);cancelAnimationFrame(raf)}
};

// aset muncul satu per satu, dari yang paling atas
function watch(){
  for(const sec of ['#memori','#pohon']){
    const items=$$(sec+' .rv');let want=0,shown=0;
    let busy=false;
    const run=()=>{if(busy)return;busy=true;(function s(){if(shown>=want){busy=false;return}items[shown++].classList.add('in');setTimeout(s,calm?0:300)})()};
    const io=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){want=Math.max(want,items.indexOf(e.target)+1);io.unobserve(e.target)}});run()},{threshold:.1});
    items.forEach(e=>io.observe(e));
  }
}
$$('.face').forEach(f=>f.onclick=()=>{f.classList.remove('hop');void f.offsetWidth;f.classList.add('hop')});

// parallax halus
let tick=false;
function move(){tick=false;if(calm)return;$$('#rest section').forEach(s=>{const d=Math.max(-300,Math.min(300,s.getBoundingClientRect().top));s.querySelectorAll('.a').forEach(e=>e.style.setProperty('--py',d*e.dataset.s+'px'))})}
addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(move)}},{passive:true});

// salju
const c=$('#snow'),g=c.getContext('2d');
const size=()=>{c.width=innerWidth;c.height=innerHeight};size();addEventListener('resize',size);
const fl=Array.from({length:35},()=>({x:Math.random(),y:Math.random(),r:.8+Math.random()*1.8,v:.001+Math.random()*.0015}));
(function draw(){g.clearRect(0,0,c.width,c.height);g.fillStyle='#F5F3DCcc';
  for(const f of fl){if(!calm)if(c.classList.contains("on")){f.y+=f.v;if(f.y>1)f.y-=1};g.beginPath();g.arc(f.x*c.width+Math.sin(f.y*14+f.r)*9,f.y*c.height,f.r,0,7);g.fill()}
  if(!calm)requestAnimationFrame(draw)})();

// pecah tiap baris surat jadi per huruf untuk efek ketik
$$('.surat p').forEach(p=>{
  const huruf=[...p.textContent].map(h=>{const s=document.createElement('span');s.textContent=h;s.className='g';return s});
  huruf.at(-1).dataset.akhir=1;
  p.replaceChildren(...huruf);
});

// salju turun dari atas setiap lagu mulai
function salju(nyala){
  if(nyala)fl.forEach(f=>f.y=-Math.random()*.35);
  c.classList.toggle('on',nyala);
}