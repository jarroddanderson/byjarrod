
function toggleMenu(){
  const hamburger=document.getElementById('hamburger');
  const navDropdown=document.getElementById('nav-dropdown');
  const isOpen=hamburger.classList.toggle('open');
  navDropdown.classList.toggle('open',isOpen);
  document.body.style.overflow=isOpen?'hidden':'';
}
function closeMenu(){
  document.getElementById('hamburger').classList.remove('open');
  document.getElementById('nav-dropdown').classList.remove('open');
  document.body.style.overflow='';
}

// Wire up all interactions (export-safe: no inline onclick)
document.addEventListener('DOMContentLoaded',()=>{
  // Nav
  const ham=document.getElementById('hamburger');
  if(ham) ham.addEventListener('click',toggleMenu);
  document.querySelectorAll('#nav-dropdown a').forEach(a=>a.addEventListener('click',closeMenu));

  // Portfolio filter
  document.querySelectorAll('.fbtn').forEach(btn=>{
    btn.addEventListener('click',()=>fw(btn.dataset.cat||'all',btn));
  });

  // Lightbox
  document.querySelectorAll('.pi').forEach((el,i)=>{
    el.addEventListener('click',()=>openLB(i));
  });
  document.getElementById('lb-close')?.addEventListener('click',closeLB);
  document.getElementById('lightbox')?.addEventListener('click',closeLBOut);
  document.getElementById('lb-prev')?.addEventListener('click',(e)=>navLB(-1,e));
  document.getElementById('lb-next')?.addEventListener('click',(e)=>navLB(1,e));

  // FAQ
  document.querySelectorAll('.faq-q').forEach(q=>q.addEventListener('click',()=>toggleFaq(q)));

  // Calculator
  document.querySelectorAll('.scard').forEach(b=>b.addEventListener('click',()=>pickSess(b)));
  document.querySelectorAll('.co').forEach(b=>b.addEventListener('click',()=>pickDur(b)));
  document.querySelectorAll('.ltog').forEach(b=>b.addEventListener('click',()=>pickLoc(b)));
  document.querySelectorAll('.ca').forEach(b=>{
    if(b.id==='rush-ca') b.addEventListener('click',togRush);
    else if(b.id==='video-ca') b.addEventListener('click',togVideo);
    else b.addEventListener('click',()=>togA(b));
  });
  document.querySelectorAll('#rush-opts .vopt').forEach(b=>b.addEventListener('click',()=>togRopt(b)));
  document.querySelectorAll('#video-opts .vopt').forEach(b=>b.addEventListener('click',()=>togVopt(b)));
  document.querySelectorAll('.edits-btn').forEach(btn=>{
    btn.addEventListener('click',()=>{
      const dir=btn.textContent.includes('−')||btn.innerHTML.includes('8722')?-1:1;
      changeEdits(dir);
    });
  });
  document.getElementById('edits-input')?.addEventListener('input',(e)=>setEdits(e.target.value));

  document.getElementById('submitBtn')?.addEventListener('click',(e)=>{e.preventDefault();submitForm();});

  // Ensure calculator labels are correct on load
  updateDurSubs();
  recalcBase();
  render();
});

window.addEventListener('scroll',()=>{
  document.getElementById('nav').classList.toggle('scrolled',window.scrollY>60);
  const ids=['home','portfolio','about','faq','contact'];
  let cur='';
  ids.forEach(id=>{const el=document.getElementById(id);if(el&&window.scrollY>=el.offsetTop-140)cur=id;});
  document.querySelectorAll('.nav-links a').forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+cur));
});

function fw(cat,btn){
  document.querySelectorAll('.fbtn').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
  document.querySelectorAll('.pi').forEach(item=>{
    const show=cat==='all'||item.dataset.cat===cat;
    item.style.opacity=show?'1':'0.1';
    item.style.pointerEvents=show?'auto':'none';
  });
}

const lbData=[];
document.querySelectorAll('.pi').forEach(el=>{
  lbData.push({src:el.querySelector('img').src,title:el.querySelector('h3').textContent,sub:el.querySelector('span').textContent});
});
let lbCur=0;
function openLB(i){lbCur=i;showLB();document.getElementById('lightbox').classList.add('open');document.body.style.overflow='hidden';}
function showLB(){document.getElementById('lb-img').src=lbData[lbCur].src;document.getElementById('lb-ttl').textContent=lbData[lbCur].title;document.getElementById('lb-sub').textContent=lbData[lbCur].sub;}
function closeLB(){document.getElementById('lightbox').classList.remove('open');document.body.style.overflow='';}
function closeLBOut(e){if(e.target===document.getElementById('lightbox'))closeLB();}
function navLB(dir,e){e.stopPropagation();lbCur=(lbCur+dir+lbData.length)%lbData.length;showLB();}
document.addEventListener('keydown',e=>{
  const lb=document.getElementById('lightbox');
  if(!lb.classList.contains('open'))return;
  if(e.key==='Escape')closeLB();
  if(e.key==='ArrowRight'){lbCur=(lbCur+1)%lbData.length;showLB();}
  if(e.key==='ArrowLeft'){lbCur=(lbCur-1+lbData.length)%lbData.length;showLB();}
});

function toggleFaq(el){el.parentElement.classList.toggle('open');}

// CALCULATOR
const RATES={
  editorial:{hrRate:300,fullDay:2200,halfDay:1200,imgPerHr:8},
  events:{hrRate:300,fullDay:2200,halfDay:1200,imgPerHr:62},
  headshots:{hrRate:300,fullDay:2200,halfDay:1200,imgPerHr:8}
};

const st={
  type:'editorial',typeLabel:'Fashion & Editorial',
  hrs:1,durLabel:'1 hr',isFullDay:false,basePrice:300,
  locFee:0,locLabel:'On Location',
  addons:[],hasSecond:false,
  extraEditPacks:0,
  videoOn:false,videoPicks:[],rushOn:false,rushPick:0
};

function videoScale(){
  // modest scaling with duration, capped
  const scale=1 + 0.07*Math.max(0,st.hrs-1);
  return Math.min(1.3, Math.round(scale*100)/100);
}

function pickSess(btn){
  document.querySelectorAll('.scard').forEach(b=>b.classList.remove('sel'));
  btn.classList.add('sel');
  st.type=btn.dataset.type;
  st.typeLabel=btn.querySelector('.scard-n').textContent;
  updateDurSubs();
  recalcBase();
  render();
}

function updateDurSubs(){
  const r=RATES[st.type];
  const imgLabel=(hrs)=>`~${Math.round(r.imgPerHr*hrs*0.8)}–${r.imgPerHr*hrs} images`;
  document.getElementById('sub-1hr').textContent=`$${r.hrRate} · ${imgLabel(1)}`;
  document.getElementById('sub-2hr').textContent=`$${r.hrRate*2} · ${imgLabel(2)}`;
  document.getElementById('sub-hd').textContent=`5 hrs · $${r.halfDay.toLocaleString()} · ${imgLabel(5)}`;
  document.getElementById('sub-fd').textContent=`10 hrs · $${r.fullDay.toLocaleString()} · ${imgLabel(10)}`;
}

function recalcBase(){
  const r=RATES[st.type];
  if(st.isFullDay){st.basePrice=r.fullDay;}
  else if(st.hrs===5){st.basePrice=r.halfDay;}
  else{st.basePrice=r.hrRate*st.hrs;}
}
  else if(st.hrs===5){st.basePrice=r.isEvent?1100:1200;}
  else{st.basePrice=r.hrRate*st.hrs;}
}

function pickDur(btn){
  document.querySelectorAll('.co').forEach(b=>b.classList.remove('sel'));
  btn.classList.add('sel');
  st.hrs=parseInt(btn.dataset.hrs);
  st.durLabel=btn.dataset.label;
  st.isFullDay=btn.dataset.fd==='true';
  recalcBase();
  render();
}

function pickLoc(btn){
  document.querySelectorAll('.ltog').forEach(b=>b.classList.remove('sel'));
  btn.classList.add('sel');
  st.locFee=parseInt(btn.dataset.fee);
  st.locLabel=btn.querySelector('.ltog-n').textContent;
  render();
}

function togA(btn){
  const type=btn.dataset.type;
  btn.classList.toggle('sel');
  const on=btn.classList.contains('sel');
  if(type==='second'){st.hasSecond=on;}
  else{const val=parseInt(btn.dataset.val);if(on){st.addons.push(val);}else{const i=st.addons.indexOf(val);if(i>-1)st.addons.splice(i,1);}}
  render();
}

function changeEdits(dir){const inp=document.getElementById('edits-input');const v=Math.max(0,Math.min(20,parseInt(inp.value||0)+dir));inp.value=v;st.extraEditPacks=v;render();}
function setEdits(val){st.extraEditPacks=Math.max(0,Math.min(20,parseInt(val)||0));render();}

function togRush(){
  st.rushOn=!st.rushOn;
  document.getElementById('rush-ca').classList.toggle('sel',st.rushOn);
  document.getElementById('rush-opts').style.display=st.rushOn?'grid':'none';
  if(!st.rushOn){st.rushPick=0;document.querySelectorAll('#rush-opts .vopt').forEach(b=>b.classList.remove('sel'));}
  render();
}

function togRopt(btn){
  // Only one rush option at a time
  document.querySelectorAll('#rush-opts .vopt').forEach(b=>b.classList.remove('sel'));
  const val=parseInt(btn.dataset.val);
  if(st.rushPick===val){st.rushPick=0;}else{btn.classList.add('sel');st.rushPick=val;}
  render();
}

function togVideo(){
  st.videoOn=!st.videoOn;
  document.getElementById('video-ca').classList.toggle('sel',st.videoOn);
  document.getElementById('video-opts').style.display=st.videoOn?'grid':'none';
  if(!st.videoOn){st.videoPicks=[];document.querySelectorAll('.vopt').forEach(b=>b.classList.remove('sel'));}
  render();
}

function togVopt(btn){
  const val=parseInt(btn.dataset.val);
  btn.classList.toggle('sel');
  if(btn.classList.contains('sel')){st.videoPicks.push(val);}else{const i=st.videoPicks.indexOf(val);if(i>-1)st.videoPicks.splice(i,1);}
  render();
}

function render(){
  const base=st.basePrice;
  const studio=st.locFee>0?st.locFee*st.hrs:0;
  const second=st.hasSecond?250*st.hrs:0;
  const extraEdits=st.extraEditPacks*200;
  const addonSum=st.addons.reduce((a,b)=>a+b,0);
  const vScale=videoScale();
  const videoSum=st.videoOn?st.videoPicks.reduce((a,b)=>a+Math.round(b*vScale),0):0;
  const total=base+studio+second+extraEdits+addonSum+videoSum+st.rushPick;
  document.getElementById('tot').textContent=total.toLocaleString();
  document.getElementById('bl-main').textContent=st.typeLabel+' · '+st.durLabel+' · '+st.locLabel;
  document.getElementById('bl-base').textContent='$'+base.toLocaleString();
  const bkdn=document.getElementById('bkdn');
  bkdn.querySelectorAll('.dyn').forEach(e=>e.remove());
  const addLine=(lbl,val)=>{const d=document.createElement('div');d.className='bl dyn';d.innerHTML='<span>'+lbl+'</span><span>+$'+val.toLocaleString()+'</span>';bkdn.appendChild(d);};
  if(studio>0)addLine('Studio (+$125/hr × '+st.hrs+' hrs)',studio);
  if(second>0)addLine('Second Shooter (+$250/hr × '+st.hrs+' hrs)',second);
  if(extraEdits>0)addLine('Extra Edits ('+st.extraEditPacks*8+' images)',extraEdits);
  if(addonSum>0)addLine('Add-ons',addonSum);
  if(videoSum>0)addLine('Video (scaled)',videoSum);
  if(st.rushPick>0)addLine('Rush Delivery',st.rushPick);
}

// FORM SUBMIT — opens mailto with full summary
function submitForm(){
  const name=document.getElementById('f-name').value.trim();
  const email=document.getElementById('f-email').value.trim();
  const phone=(document.getElementById('f-phone')?.value||'').trim();
  if(!name||!email){
    alert('Please fill in your name and email before submitting.');
    return;
  }

  // Build summary
  const base=st.basePrice;
  const studio=st.locFee>0?st.locFee*st.hrs:0;
  const second=st.hasSecond?250*st.hrs:0;
  const extraEdits=st.extraEditPacks*200;
  const addonSum=st.addons.reduce((a,b)=>a+b,0);
  const vScale=videoScale();
  const videoSum=st.videoOn?st.videoPicks.reduce((a,b)=>a+Math.round(b*vScale),0):0;
  const total=base+studio+second+extraEdits+addonSum+videoSum+st.rushPick;

  const date=document.getElementById('f-date').value.trim()||'Not specified';
  const notes=document.getElementById('f-notes').value.trim()||'None';

  const videoTypes=st.videoOn?[...document.querySelectorAll('#video-opts .vopt.sel')].map(b=>b.textContent.replace(/\+\$\d+/,'')).join(', ')||'None selected':'None';
  const rushLabel=st.rushPick===300?'3 Business Days':st.rushPick===500?'2 Business Days':st.rushPick===750?'Next Business Day':'';

  var body = 'New Session Inquiry \u2014 byjarrod.com\n\n';
  body += 'CLIENT DETAILS\n';
  body += 'Name: ' + name + '\n';
  body += 'Email: ' + email + '\n';
  if(phone) body += 'Phone: ' + phone + '\n';
  body += 'Preferred Date: ' + date + '\n\n';
  body += 'SESSION ESTIMATE\n';
  body += 'Type: ' + st.typeLabel + '\n';
  body += 'Duration: ' + st.durLabel + '\n';
  body += 'Location: ' + st.locLabel + '\n';
  body += 'Base Rate: $' + base.toLocaleString() + '\n';
  if(studio>0) body += 'Studio Fee: +$' + studio.toLocaleString() + '\n';
  if(second>0) body += 'Second Shooter: +$' + second.toLocaleString() + '\n';
  if(extraEdits>0) body += 'Extra Edits (' + (st.extraEditPacks*8) + ' images): +$' + extraEdits.toLocaleString() + '\n';
  if(addonSum>0) body += 'Add-ons: +$' + addonSum.toLocaleString() + '\n';
  if(videoSum>0) body += 'Video (' + videoTypes + '): +$' + videoSum.toLocaleString() + '\n';
  if(st.rushPick>0) body += 'Rush Delivery (' + rushLabel + '): +$' + st.rushPick.toLocaleString() + '\n';
  body += '\nESTIMATED TOTAL: $' + total.toLocaleString() + '\n\n';
  body += 'NOTES FROM CLIENT\n' + notes;

  window.location.href='mailto:jarroddanderson@gmail.com?subject=Session%20Inquiry%20%E2%80%94%20byjarrod&body='+encodeURIComponent(body);

  const btn=document.getElementById('submitBtn');
  btn.disabled=true;
  btn.textContent='Inquiry Sent ✓';
  document.getElementById('form-success').style.display='block';
}

