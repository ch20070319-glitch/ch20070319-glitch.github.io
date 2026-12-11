import { bookData } from './books.js';
import './personal.js';
import './album.js';
import './music.js';

const grid=document.querySelector('#books'),dialog=document.querySelector('#detail');
function showBooks(kind){grid.replaceChildren();bookData.filter(b=>b.kind===kind).forEach((b,i)=>{const el=document.createElement('button');el.className='book';el.style.animationDelay=i*45+'ms';el.setAttribute('aria-label','阅读《'+b.title+'》的感想');const cover=document.createElement('div');cover.className='cover';const img=document.createElement('img');img.src=b.cover;img.alt=b.title+'封面';img.loading='lazy';cover.append(img);const num=document.createElement('span');num.className='mono num';num.textContent='NO. '+String(i+1).padStart(2,'0')+' / '+(kind==='comic'?'MANGA':'NOVEL');const title=document.createElement('h3');title.textContent=b.title;el.append(cover,num,title);el.onclick=()=>{document.querySelector('#detail-cover').src=b.cover;document.querySelector('#detail-cover').alt=b.title+'封面';document.querySelector('#detail-title').textContent=b.title;document.querySelector('#detail-review').textContent=b.review;dialog.showModal()};grid.append(el)})}
document.querySelectorAll('[data-kind]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-kind]').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b))});showBooks(b.dataset.kind)});
document.querySelectorAll('[data-image]').forEach(b=>b.onclick=()=>{document.querySelector('#hero-image').src='assets/'+b.dataset.image;document.querySelectorAll('[data-image]').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b))});document.querySelector('.art-label').textContent='VISUAL COLLECTION / '+(b.textContent==='01'?'001':'002')});document.querySelector('.theme').onclick=()=>document.body.classList.toggle('night');document.querySelector('.close').onclick=()=>dialog.close();dialog.onclick=e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}};showBooks('comic');

const pageNames={home:'首页',collection:'兴趣收藏',fragments:'生活切片',games:'游戏推荐',music:'音乐歌单',future:'探索计划',contact:'Contact me'};
function routePage(moveFocus=false){
  const requested=location.hash.slice(1)||'home';
  const current=Object.hasOwn(pageNames,requested)?requested:'home';
  if(requested!==current)history.replaceState(null,'','#'+current);
  document.querySelectorAll('[data-page]').forEach(page=>{page.hidden=page.dataset.page!==current});
  document.querySelectorAll('.top nav a').forEach(link=>{if(link.getAttribute('href')==='#'+current)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current')});
  document.title='Asker — '+pageNames[current]+' / 2.0 概念 A';
  if(dialog.open)dialog.close();
  window.scrollTo({top:0,left:0,behavior:'instant'});
  if(moveFocus){const title=document.querySelector('[data-page="'+current+'"] h1, [data-page="'+current+'"] h2');title.setAttribute('tabindex','-1');title.focus({preventScroll:true})}
}
window.addEventListener('hashchange',()=>routePage(true));
routePage();
