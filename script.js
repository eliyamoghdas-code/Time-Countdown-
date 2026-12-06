
const cities=[
 {name:"London",country:"United Kingdom",flag:"🇬🇧",tz:"Europe/London"},
 {name:"Berlin",country:"Germany",flag:"🇩🇪",tz:"Europe/Berlin"},
 {name:"Paris",country:"France",flag:"🇫🇷",tz:"Europe/Paris"},
 {name:"Tokyo",country:"Japan",flag:"🇯🇵",tz:"Asia/Tokyo"},
 {name:"Washington, D.C.",country:"United States",flag:"🇺🇸",tz:"America/New_York"},
 {name:"Ottawa",country:"Canada",flag:"🇨🇦",tz:"America/Toronto"},
 {name:"Canberra",country:"Australia",flag:"🇦🇺",tz:"Australia/Sydney"},
 {name:"Rome",country:"Italy",flag:"🇮🇹",tz:"Europe/Rome"},
 {name:"Madrid",country:"Spain",flag:"🇪🇸",tz:"Europe/Madrid"},
 {name:"Abu Dhabi",country:"United Arab Emirates",flag:"🇦🇪",tz:"Asia/Dubai"},
 {name:"Riyadh",country:"Saudi Arabia",flag:"🇸🇦",tz:"Asia/Riyadh"},
 {name:"Beijing",country:"China",flag:"🇨🇳",tz:"Asia/Shanghai"},
 {name:"Moscow",country:"Russia",flag:"🇷🇺",tz:"Europe/Moscow"},
 {name:"Brasília",country:"Brazil",flag:"🇧🇷",tz:"America/Sao_Paulo"},
 {name:"New Delhi",country:"India",flag:"🇮🇳",tz:"Asia/Kolkata"},
 {name:"Seoul",country:"South Korea",flag:"🇰🇷",tz:"Asia/Seoul"}
];

const pad=n=>String(n).padStart(2,"0");

function partsAt(date,tz){
 const p=new Intl.DateTimeFormat("en-CA",{
  timeZone:tz,year:"numeric",month:"2-digit",day:"2-digit",
  hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"
 }).formatToParts(date);
 return Object.fromEntries(p.filter(x=>x.type!=="literal").map(x=>[x.type,Number(x.value)]));
}

function zonedDateToUtc(y,m,d,tz){
 let guess=Date.UTC(y,m-1,d,0,0,0);
 for(let i=0;i<3;i++){
  const p=partsAt(new Date(guess),tz);
  const asUTC=Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute,p.second);
  guess+=Date.UTC(y,m-1,d,0,0,0)-asUTC;
 }
 return guess;
}

function nextChristmas(tz,now){
 const p=partsAt(now,tz);
 let y=p.year;
 let target=zonedDateToUtc(y,12,25,tz);
 if(now.getTime()>=target)target=zonedDateToUtc(y+1,12,25,tz);
 return target;
}

function formatRemaining(ms){
 let s=Math.max(0,Math.floor(ms/1000));
 let d=Math.floor(s/86400);s%=86400;
 let h=Math.floor(s/3600);s%=3600;
 let m=Math.floor(s/60);s%=60;
 return {d,h,m,s};
}

function render(){
 const now=new Date();
 let localYear=now.getFullYear();
 let christmasTarget=new Date(localYear,11,25,0,0,0);
 if(now.getTime()>=christmasTarget.getTime()){
  localYear+=1;
  christmasTarget=new Date(localYear,11,25,0,0,0);
 }
 const x=formatRemaining(christmasTarget-now);
 document.getElementById("days").textContent=String(x.d).padStart(3,"0");
 document.getElementById("hours").textContent=pad(x.h);
 document.getElementById("minutes").textContent=pad(x.m);
 document.getElementById("seconds").textContent=pad(x.s);

 const ny=formatRemaining(new Date(localYear+1,0,1,0,0,0)-now);
 document.getElementById("newYear").textContent=
  `${ny.d}d ${pad(ny.h)}h ${pad(ny.m)}m ${pad(ny.s)}s`;

 const data=cities.map(c=>{
  const p=partsAt(now,c.tz);
  return {...c,p,target:nextChristmas(c.tz,now)};
 }).sort((a,b)=>a.target-b.target);

 const grid=document.getElementById("cityGrid");

 if(!grid.dataset.built){
  grid.innerHTML=data.map(c=>`
   <article class="city" data-city="${c.tz}">
    <div class="city-top">
     <span class="flag">${c.flag}</span>
     <span class="live">● LIVE</span>
    </div>
    <h3>${c.name.toUpperCase()}</h3>
    <div class="country">${c.country}</div>
    <div class="time" data-time="${c.tz}">--:--:--</div>
    <div class="date" data-date="${c.tz}">Loading local date…</div>
    <div class="christmas-status" data-status="${c.tz}">CHRISTMAS COUNTDOWN</div>
   </article>
  `).join("");
  grid.dataset.built="1";
 }

 data.forEach(c=>{
  const timeEl=grid.querySelector(`[data-time="${c.tz}"]`);
  const dateEl=grid.querySelector(`[data-date="${c.tz}"]`);
  const statusEl=grid.querySelector(`[data-status="${c.tz}"]`);

  timeEl.textContent=new Intl.DateTimeFormat("en-GB",{
   timeZone:c.tz,hour:"2-digit",minute:"2-digit",
   second:"2-digit",hour12:false
  }).format(now);

  dateEl.textContent=new Intl.DateTimeFormat("en-GB",{
   timeZone:c.tz,weekday:"short",day:"numeric",
   month:"short",year:"numeric"
  }).format(now);

  const rem=formatRemaining(c.target-now.getTime());
  const isChristmas=c.p.month===12&&c.p.day===25;

  statusEl.textContent=isChristmas
   ?"✦ CHRISTMAS IS HERE"
   :`CHRISTMAS IN ${rem.d}D ${pad(rem.h)}H ${pad(rem.m)}M`;

  statusEl.style.color=isChristmas?"#f0d99c":"#d5bd83";
 });
}

render();
setInterval(render,1000);

// Snow particles
let snowOn=true;

function makeSnow(){
 if(!snowOn)return;
 const flake=document.createElement("span");
 flake.className="snow";
 flake.textContent=Math.random()>.7?"✧":"•";
 flake.style.left=Math.random()*100+"vw";
 flake.style.opacity=(.25+Math.random()*.65).toFixed(2);
 flake.style.fontSize=(5+Math.random()*9)+"px";
 flake.style.animationDuration=(7+Math.random()*12)+"s";
 document.body.appendChild(flake);
 setTimeout(()=>flake.remove(),20000);
}

let snowTimer=setInterval(makeSnow,180);

document.getElementById("snowBtn").addEventListener("click",e=>{
 snowOn=!snowOn;
 e.currentTarget.textContent=snowOn?"❄ SNOW ON":"❄ SNOW OFF";
 if(snowOn)snowTimer=setInterval(makeSnow,180);
 else{
  clearInterval(snowTimer);
  document.querySelectorAll(".snow").forEach(n=>n.remove());
 }
});

// Original soft bell-like ambient notes
let audioCtx=null,musicOn=false,musicTimer=null,noteIndex=0;
const notes=[659.25,783.99,987.77,783.99,698.46,880,1046.5,880];

function playBell(freq){
 if(!audioCtx)return;
 const osc=audioCtx.createOscillator();
 const gain=audioCtx.createGain();
 osc.type="sine";
 osc.frequency.value=freq;
 gain.gain.setValueAtTime(.0001,audioCtx.currentTime);
 gain.gain.exponentialRampToValueAtTime(.055,audioCtx.currentTime+.03);
 gain.gain.exponentialRampToValueAtTime(.0001,audioCtx.currentTime+1.15);
 osc.connect(gain);
 gain.connect(audioCtx.destination);
 osc.start();
 osc.stop(audioCtx.currentTime+1.2);
}

document.getElementById("musicBtn").addEventListener("click",async e=>{
 musicOn=!musicOn;
 e.currentTarget.textContent=musicOn?"♫ MUSIC ON":"♫ MUSIC OFF";

 if(musicOn){
  const AC=window.AudioContext||window.webkitAudioContext;
  if(!AC){
   musicOn=false;
   e.currentTarget.textContent="♫ MUSIC UNAVAILABLE";
   return;
  }
  audioCtx=audioCtx||new AC();
  await audioCtx.resume();
  playBell(notes[noteIndex++%notes.length]);
  musicTimer=setInterval(()=>playBell(notes[noteIndex++%notes.length]),850);
 }else{
  clearInterval(musicTimer);
  if(audioCtx)await audioCtx.suspend();
 }
});
