'use strict';
const $ = selector => document.querySelector(selector);
const root = document.documentElement;
const invitation = $('#invitation');
const cover = $('#cover');
const audio = $('#sound');
const music = $('.music');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
history.scrollRestoration = 'manual';
window.scrollTo({top:0,behavior:'instant'});

function audioState(){
  const on = !audio.paused && !audio.ended;
  music.setAttribute('aria-pressed',String(on));
  music.setAttribute('aria-label',on?'Выключить музыку':'Включить музыку');
  music.hidden = !cover.hidden || !!audio.error;
}
['play','pause','ended','error'].forEach(event => audio.addEventListener(event,audioState));
function toggleMusic(){
  if(!audio.paused) audio.pause();
  else audio.play().catch(audioState);
}
music.addEventListener('click',toggleMusic);
$('#open').addEventListener('click', async event => {
  event.currentTarget.disabled = true;
  toggleMusic();
  if(!reduce.matches){
    root.classList.add('entering');
    cover.classList.add('go');
    const transition = cover.getAnimations().map(anim => anim.finished);
    await Promise.race([Promise.allSettled(transition),new Promise(resolve=>setTimeout(resolve,1800))]);
  }
  cover.hidden = true;
  invitation.inert = false;
  root.classList.add('entering');
  root.classList.replace('closed','playing');
  invitation.focus({preventScroll:true});
  audioState();
  if(location.hash==='#date') $('#date').scrollIntoView({behavior:'instant'});
},{once:true});

// Short gleams move inside the beam of sunlight. No animation loop in JS.
if(!reduce.matches){
  const dust=$('.sun-dust');
  for(let n=0;n<21;n++){
    const spark=document.createElement('i');
    spark.style.cssText='left:'+((n*43)%97)+'%;top:'+(18+n*31%78)+'%;--size:'+(2+n%4)+'px;animation-delay:-'+(n*.71)+'s;animation-duration:'+(4+n%5)+'s';
    dust.append(spark);
  }
}
document.querySelectorAll('.program svg *').forEach(part=>part.setAttribute('pathLength', '1'));
if('IntersectionObserver' in window){
  const observer = new IntersectionObserver(entries=>{
    for(const entry of entries) if(entry.isIntersecting){
      entry.target.classList.add('in');
      observer.unobserve(entry.target);
    }
  },{rootMargin:'0px 0px -4% 0px'});
  document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));
}else document.querySelectorAll('.reveal').forEach(el=>el.classList.add('in'));

function setChat(link){
  if(!link) return;
  let url;
  try {url=new URL(link)}catch{return}
  if(url.protocol!=='https:' || url.username || url.password || !/^(?:[a-z0-9-]+\.)*max\.(ru|com)$/i.test(url.hostname) || url.pathname==='/') return;
  $('#max').href=url.href;
  $('#chat').hidden=false;
}
setChat(window.MAX_CHAT_URL?.trim());

const target=Date.parse('2027-07-17T10:00:00+03:00');
const digits=document.querySelectorAll('.clock b');
const units=[['день','дня','дней'],['час','часа','часов'],['минута','минуты','минут'],['секунда','секунды','секунд']];
const plural=new Intl.PluralRules('ru');
function tick(){
  const t=Math.ceil((target-Date.now())/1000);
  if(t<=0){$('#count').hidden=true;return}
  const v=[Math.floor(t/86400),Math.floor(t/3600)%24,Math.floor(t/60)%60,t%60];
  digits.forEach((element,i)=>{
    const value=String(v[i]).padStart(2,'0');
    if(element.textContent===value) return;
    element.textContent=value;
    if(!reduce.matches && element.animate && element.closest('.in')){
      element.animate([{opacity:.55,transform:'translateY(-.1em)'},{opacity:1,transform:'translateY(0)'}],{duration:245,easing:'ease-out'});
    }
    const ending=plural.select(v[i]);
    element.nextElementSibling.textContent=units[i][ending==='one'?0:ending==='few'?1:2];
  });
  setTimeout(tick,1000-Date.now()%1000);
}
tick();
