/* 차곡차곡 한국어 노트 · 문법 연습 웹앱 공통 코드
   사용법: 문법 폴더의 index.html에서 <script src="../app/app.js" data-grammar="폴더이름"></script>
   문법 내용은 <폴더>/data.json, 공통 화면 문구 번역은 app/ui.json 에 있어요. */
(()=>{
const ME=document.currentScript, ROOT=new URL('../',ME.src), SLUG=ME.dataset.grammar, HOME=new URL('./',ROOT).href;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
Promise.all([fetch(new URL(SLUG+'/data.json',ROOT)).then(r=>r.json()),fetch(new URL('app/ui.json',ROOT)).then(r=>r.json())]).then(([D,UI])=>{
const I18N={langs:UI.langs,t:Object.fromEntries(UI.langs.map(l=>[l,Object.assign({},UI.t[l],(D.tr||{})[l])]))};
const G=D.meta.grammar, PART=D.meta.part_ko||'이유';
const WA=(()=>{const h=[...PART].reverse().find(c=>/[가-힣]/.test(c));return h&&((h.charCodeAt(0)-0xAC00)%28)?'과':'와'})();
if(!window.YS_KEEP_TITLE)document.title=(D.meta.title_ko||G+' 연습')+' · 차곡차곡 한국어 노트';
document.body.insertAdjacentHTML('afterbegin',`<header><div class="in">
<a class="home" href="${HOME}">← 차곡차곡 연습실 · <span id="hhome"></span></a>
<div class="brand">차곡차곡 한국어 노트 · Tutor YS</div>
<h1>${esc(D.meta.title_ko||G+' 연습')}</h1>
<p>${esc(D.meta.level_ko||'')}<br><span class="de" id="hsub"></span></p>
<label class="langsel">🌐 <select id="lang" aria-label="Language · 언어"></select></label>
${D.meta.workbook_pdf?`<a class="wbdl" id="wbdl" target="_blank" rel="noopener">📄 <span>워크북 PDF</span> · <span id="wbdlt"></span></a>`:''}
${D.meta.scene_url?`<a class="wbdl scene" id="scenebtn">🎬 <span>${esc(D.meta.scene_ko||'명대사로 연습하기')}</span> · <span id="scenet"></span></a>`:''}
</div></header>
<nav aria-label="단계"><div class="in" id="nav"></div></nav>
<main id="app"></main>
<button id="tbtn" aria-haspopup="dialog">🤖 AI 튜터 YS</button>
<section id="tpanel" role="dialog" aria-label="AI 튜터 YS">
 <div class="hd"><div><b>AI 튜터 YS</b><div class="tip">AI가 답해요 · <span id="tsub"></span></div></div><button class="btn ghost" id="tclose">닫기</button></div>
 <div id="tlog"><div class="m a">안녕하세요! AI 튜터 YS예요. ${esc(G)}나 지금 푸는 문제에 대해 무엇이든 물어보세요. 모국어로 물어봐도 돼요.
(<span id="thello"></span>)</div></div>
 <div class="quick">${(D.meta.quick||[]).map(q=>`<button data-q="${esc(q.q)}">${esc(q.label)}</button>`).join('')}<button data-q="지금 문제의 힌트를 주세요. 정답은 아직 말하지 마세요.">힌트 · <span id="qtip"></span></button><button id="qrule" data-q="">?</button></div>
 <form id="tform"><input id="tin" autocomplete="off" placeholder="질문을 쓰세요" aria-label="질문"><button class="btn" type="submit">보내기</button></form>
</section>`);

const V=D.vocab.filter(v=>!v.is_example), S=D.sentences, R=D.grammar.rules;

const KEY=D.meta.storage_key||('ys-'+D.meta.slug+'-v1');
const W3F_KEY='2af93d2d-e0e2-450e-9d96-04b6a16cd7e2'; // Web3Forms 접근 키 (공개해도 안전한 키)
let st={view:0,vi:0,res:{},inp:{},att:{}};
try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.res)st=Object.assign(st,s)}catch(e){}
try{const q=new URLSearchParams(location.search).get('satz');const i=q?S.findIndex(x=>x.id===q):-1;if(i>=0)st.view=i+1}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
const norm=s=>String(s||'').trim().replace(/\s+/g,' ').replace(/[.!?。]+$/,'').replace(/므로,/g,'므로');
const tight=s=>norm(s).replace(/[\s,‘’'"“”]/g,'');
const views=['어휘',...S.map((_,i)=>String(i+1)),'결과'];
const fbBox=(lv,ko,de)=>`<div class="fb ${lv}" role="status">${esc(ko)}${de?`<span class="de">${esc(de)}</span>`:''}</div>`;
const ruleFb=r=>[R[r].ko,T('r.'+r)];
const FL=D.feedback_levels;
const LANGS=I18N.langs;
const T=(k,x)=>{let v=(I18N.t[LANG]||{})[k]??I18N.t.de[k]??'';v=v.split('{g}').join(G);return x!=null?v.split('{x}').join(x):v};
let LANG=(()=>{const h=location.hash.slice(1);if(LANGS.includes(h))return h;if(LANGS.includes(window.YS_PAGE_LANG))return window.YS_PAGE_LANG;try{const s=localStorage.getItem('ys-lang');if(LANGS.includes(s))return s}catch(e){}
  const n=(navigator.language||'').slice(0,2).toLowerCase();return LANGS.includes(n)?n:'de'})();
function setLang(l){if(!LANGS.includes(l))return;LANG=l;try{localStorage.setItem('ys-lang',l)}catch(e){};if(location.hash.slice(1)!==l)location.hash=l;render()}
function applyStatic(){const q=id=>document.getElementById(id);q('hhome').textContent=T('home');const qr=q('qrule');if(!T('q_rule'))qr.hidden=true;
  q('hsub').textContent=(()=>{const s=T('sub'),M={de:'Mittelstufe',en:'Intermediate',uz:'O‘rta daraja',ru:'Средний уровень',vi:'Trung cấp',zh:'中级',ky:'Орто деңгээл'};return (D.meta.level_ko||'').startsWith('중급')&&s.includes(' · ')?(M[LANG]||M.de)+s.slice(s.indexOf(' · ')):s})();q('tsub').textContent=T('tutor_sub');q('thello').textContent=T('tutor_hello');q('qtip').textContent=T('tip');
  q('qrule').textContent=T('q_rule_label');q('qrule').dataset.q=T('q_rule');q('tin').placeholder='질문을 쓰세요 · '+T('ask_ph');
  const sel=q('lang');if(!sel.options.length)sel.innerHTML=LANGS.map(l=>`<option value="${l}">${esc(I18N.t[l]._name)}</option>`).join('');sel.value=LANG;document.documentElement.setAttribute('data-lang',LANG);const wb=q('wbdl');if(wb){wb.href=new URL(`${SLUG}/workbook-${LANG}.pdf`,ROOT).href;wb.setAttribute('download',`YS_Workbook_${D.meta.slug}_KR-${LANG.toUpperCase()}.pdf`);q('wbdlt').textContent=T('wb_dl')}const sb=q('scenebtn');if(sb){sb.href=new URL(`${SLUG}/${D.meta.scene_url}`,ROOT).href+`#${LANG}`;q('scenet').textContent=T('scene_btn')}}
document.getElementById('lang').addEventListener('change',e=>setLang(e.target.value));
window.addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(LANGS.includes(h)&&h!==LANG)setLang(h)});
const qko=s=>s.stage3.question.ko.replace(/독일/g,T('_country_q'));
let sample=null;
function remoteSample(){
  const post=async msgs=>{const r=await fetch('/api/ai',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({messages:msgs})});
    if(r.status===429)throw {code:'rate_limited'};if(!r.ok)throw {code:'error'};return r.json()};
  const f=async(input,opts)=>{const msgs=typeof input==='string'?[{role:'user',content:input}]:input;const {text}=await post(msgs);if(opts&&opts.onText)opts.onText({text});return {text}};
  f.json=async p=>{const {text}=await post([{role:'user',content:p}]);const m=String(text).match(/\{[\s\S]*\}/);return JSON.parse(m?m[0]:text)};
  return f}
const enableAI=x=>{sample=x;if(x)document.getElementById('tbtn').style.display='block';render()};
if(window.claude&&claude.use)claude.use('sample').then(enableAI).catch(()=>{});
else fetch('/api/ai').then(r=>r.ok?r.json():null).then(j=>{if(j&&j.ok)enableAI(remoteSample())}).catch(()=>{});
const askBtn=n=>sample?`<button class="btn ghost ask" data-act="ask" data-st="${n}">🤖 AI 튜터 YS에게 물어보기 · ${esc(T('ask_tutor'))}</button>`:'';
const persona=()=>`당신은 "AI 튜터 YS"입니다. "차곡차곡 한국어 노트"의 튜터 YS 스타일로, 외국인 한국어 학습자(${D.meta.level_ai}, 모국어: ${T('_langko')})에게 '${G}' 문법을 가르칩니다. 따뜻하고 짧게, 쉬운 한국어로 답하고 각 문장 뒤에 ${T('_langko')} 번역을 괄호로 붙이세요. 학습자가 ${T('_langko')}로 물으면 ${T('_langko')}로 설명하고 한국어 예문을 주세요. 5문장 이내로 답하세요. 연습 문제의 정답은 바로 말하지 말고 먼저 힌트를 주세요. 학습자가 두 번 이상 요청하면 정답을 알려 줘도 됩니다. 이 워크북 범위('${G}', 문장 확장, 한국 문화)를 벗어난 질문에는 짧게 답하고 학습으로 돌아오게 하세요. 마크다운 기호(*, #)는 쓰지 마세요.`;
function ctx(){
  const v=st.view;
  if(v===0){const w=V[st.vi];return `어휘 바꾸기. 단어 '${w.word}'를 ${G} 형태로 바꾸기 (정답: ${w.answer}). 학습자 입력: '${st.inp[w.id]||''}'.`}
  if(v<=S.length){const s=S[v-1];return `문장 확장 ${v}번. 원래 문장: '${s.source.join(' + ')}'. 1단계(단어 타일 배열) 정답: '${s.stage1.answer}', 틀린 형태 타일: ${s.stage1.tiles.distractors.join(', ')}. 2단계 단어 카드: ${s.stage2.chips.map(c=>c.text).join(', ')}, 2단계 정답: '${s.stage2.answer}' (선택 카드 '${s.stage2.optional_chip?s.stage2.optional_chip.text:''}' 포함 예: '${(s.stage2.accepted_with_optional||[''])[0]}'). 3단계 질문: '${qko(s)}' (${PART} '${s.stage3.base}' + 나의 생각, 정답 없음). 학습자 입력 - 1단계: '${st.inp[s.id+'-1']||''}', 2단계: '${st.inp[s.id+'-2']||''}', 3단계: '${st.inp[s.id+'-3']||''}'.`}
  return '결과 페이지.'}


function nav(){
  const done=i=>i===0?V.every(v=>st.res[v.id]):i<=S.length?['1','2','3'].every(k=>st.res[S[i-1].id+'-'+k]):false;
  document.getElementById('nav').innerHTML=views.map((v,i)=>`<button data-go="${i}" class="${i===st.view?'on':''} ${done(i)?'done':''}" aria-label="${i===0?'어휘':i<=S.length?'문장 '+v:'결과'}">${i===0?'A 어휘':i<=S.length?'문장 '+v:'결과'}</button>`).join('');
  const on=document.querySelector('nav .on');if(on)on.scrollIntoView({inline:'center',block:'nearest'});
}

function vocabView(){
  const v=V[st.vi], r=st.res[v.id], fb=st.inp['fb_'+v.id]||'';
  const n=V.filter(x=>st.res[x.id]).length;
  return `<div class="card"><div class="kick">A · 어휘 바꾸기 · ${esc(T('vocab_kick'))}</div>
  <div class="tip">${(()=>{const ex=D.vocab.find(v=>v.is_example);return ex?`예: ${esc(ex.word)} → ${esc(ex.answer)} · `:''})()}${n} / ${V.length} 완료</div>
  <div class="prog"><i style="width:${n/V.length*100}%"></i></div>
  <div class="word">${esc(v.word)}</div><div class="de">${esc(T('v.'+v.id))}</div>
  <div style="margin-top:12px"><label for="vin" class="ins">${G} 형태로 바꾸세요 · <span class="de">${esc(T('vocab_ins'))}</span></label>
  <input type="text" id="vin" autocomplete="off" value="${esc(st.inp[v.id]||'')}" placeholder="${esc(v.word.replace(/다$/,''))}…"></div>
  <div class="row"><button class="btn" data-act="vcheck">${D.ui.check.ko} · ${esc(T('check'))}</button>
  ${(st.att[v.id]||0)>=2&&!r?`<button class="btn ghost" data-act="vshow">정답 보기 · ${esc(T('solution'))}</button>`:''}</div>
  ${fb}
  <div class="foot" style="margin-top:16px"><button class="btn ghost" data-act="vprev" ${st.vi===0?'disabled':''}>← 이전</button>
  <button class="btn coral" data-act="vnext">${st.vi===V.length-1?'문장 확장으로 →':'다음 →'}</button></div></div>`;
}

function hash(t){let h=7;for(const c of t)h=(h*31+c.charCodeAt(0))>>>0;return h}
function pool(s){const id=s.id+'-1';st.pool=st.pool||{};st.placed=st.placed||{};
  if(!st.pool[id]){const a=[...s.stage1.tiles.tokens,...s.stage1.tiles.distractors];let h=hash(id);
    for(let i=a.length-1;i>0;i--){h=(h*1103515245+12345)>>>0;const j=h%(i+1);[a[i],a[j]]=[a[j],a[i]]}
    st.pool[id]=a}
  if(!st.placed[id])st.placed[id]=[];return [st.pool[id],st.placed[id]]}
function tileUI(s){const id=s.id+'-1',[p,pl]=pool(s),done=st.res[id];
  return `<div class="build ${st.res[id]==='ok'?'ok':''}" aria-label="내 문장">${pl.length?pl.map((k,n)=>`<button class="tile" data-rm="${n}" aria-label="${esc(p[k])} (←/→ 키로 이동)" ${done?'disabled':''}>${esc(p[k])}</button>`).join(''):'<span class="ph">아래 단어를 순서대로 누르세요 · '+esc(T('tiles_ph'))+'</span>'}</div>
  ${done?'':`<div class="pool">${p.map((w,k)=>`<button class="tile ${pl.includes(k)?'gone':''}" data-tile="${k}" ${done?'disabled':''}>${esc(w)}</button>`).join('')}</div>`}`}
function sentView(i){
  const s=S[i], id=s.id, r1=st.res[id+'-1'], r2=st.res[id+'-2'], r3=st.res[id+'-3'];
  st.open=st.open||{}; const u1=r1||st.open[id+'-2'], u2=r2||st.open[id+'-3'];
  const st2=s.stage2, st3=s.stage3;
  const i2=st.inp[id+'-2']??(r1?s.stage1.answer:'');
  const used=c=>tight(i2).includes(tight(c));
  return `<div class="card"><div class="kick">문장 확장 ${i+1} / ${S.length}</div>
  <div class="src">${esc(s.source[0])}${s.source[1]?'<span class="plus">+</span>'+esc(s.source[1]):''}</div><div class="de">${esc(T('s.'+s.id))}</div></div>

  <div class="card stage"><div><span class="tag">1단계</span><b>${s.source.length>1?'두 문장 잇기':'문장 만들기'}</b></div>
  <p class="ins">${esc(s.stage1.instruction.ko)} <span class="de">${esc(T('s1_ins'))}</span><br><span class="tip">놓은 단어를 누르면 되돌아가고, 끌면 자리를 옮길 수 있어요.</span></p>
  ${tileUI(s)}
  <div class="row"><button class="btn" data-act="c1">${D.ui.check.ko}</button><button class="btn ghost" data-act="clr1">다시 · ${esc(T('reset1'))}</button>${(st.att[id+'-1']||0)>=2&&!r1?`<button class="btn ghost" data-act="s1">정답 보기</button>`:''}</div>
  ${st.inp['fb_'+id+'-1']||''}</div>

  <div class="card stage s2 ${u1?'':'lock'}"><div><span class="tag">2단계</span><b>단어 카드 넣기</b></div>
  <p class="ins">${esc(st2.instruction.ko)} 카드를 문장 안으로 끌어 넣거나, 카드를 누른 뒤 넣을 자리의 ＋를 누르세요. <span class="de">${esc(T('s2_ins'))}</span></p>
  ${b2UI(s,u1)}
  <div class="row"><button class="btn" data-act="c2" ${u1?'':'disabled'}>${D.ui.check.ko}</button><button class="btn ghost" data-act="clr2" ${u1?'':'disabled'}>다시 · ${esc(T('reset1'))}</button>${(st.att[id+'-2']||0)>=2&&!r2?`<button class="btn ghost" data-act="s2">정답 보기</button>`:''}</div>
  ${st.inp['fb_'+id+'-2']||''}</div>

  <div class="card stage s3 ${u2?'':'lock'}"><div><span class="tag">3단계</span><b>${esc(D.meta.s3_title_ko||PART+' + 나의 생각')}</b></div>
  <p class="ins">${esc(st3.instruction.ko)} <span class="de">${esc(T('s3_ins'))}</span></p>
  <div class="q">💭 ${esc(qko(s))}</div><div class="de">${esc(T('q.'+s.id))}</div>
  ${st3.culture_note?`<div class="cult">🇰🇷 ${esc(st3.culture_note.ko)}<br><span class="de">${esc(T('c.'+s.id))}</span></div>`:''}
  <div class="fix3"><span class="pre">${esc(pre3(s))}</span>
  <textarea id="t3" aria-label="3단계 나의 생각" ${u2?'':'disabled'} placeholder="나의 생각을 이어 쓰세요 …">${esc(st.inp[id+'-3']||'')}</textarea></div>
  <div class="row"><button class="btn" data-act="c3" ${u2?'':'disabled'}>${D.ui.check.ko}</button><button class="btn ghost" data-act="ex3" ${u2?'':'disabled'}>${D.ui.show_sample.ko} · ${esc(T('show_sample'))}</button><button class="btn ghost" data-act="clr3" ${u2?'':'disabled'}>다시 · ${esc(T('reset1'))}</button></div>
  ${st.inp['fb_'+id+'-3']||''}${st.inp['ex_'+id]?`<div class="ans">예시 · ${esc(T('example'))}:<br>${st3.samples.map(x=>esc(x.replace(/독일/g,T('_country_s')))).join('<br>')}</div>`:''}</div>

  <div class="foot"><button class="btn ghost" data-go="${i}">← 이전</button><button class="btn coral" data-go="${i+2}">${i===S.length-1?'결과 보기 →':'다음 문장 →'}</button></div>`;
}

function doneView(){
  const c=(ids)=>ids.filter(x=>st.res[x]==='ok').length;
  const rows=[['A 어휘 바꾸기',T('vocab_kick'),c(V.map(v=>v.id)),V.length],
   ['1단계 두 문장 잇기',T('row_s1'),c(S.map(s=>s.id+'-1')),S.length],
   ['2단계 단어 카드 넣기',T('row_s2'),c(S.map(s=>s.id+'-2')),S.length],
   ['3단계 나의 생각 쓰기 (AI 확인)',T('row_s3'),c(S.map(s=>s.id+'-3')),S.length]];
  return `<div class="card"><div class="kick">결과 · ${esc(T('result'))}</div><h2 class="title">오늘의 연습 결과</h2>
  <p class="tip">‘정답 보기’로 확인한 문제는 점수에 들어가지 않아요. · ${esc(T('shown_note'))}</p>
  <div class="bars">${rows.map(r=>`<div><div class="lab"><span>${r[0]} <span class="de">${esc(r[1])}</span></span><b>${r[2]} / ${r[3]}</b></div><div class="prog"><i style="width:${r[2]/r[3]*100}%"></i></div></div>`).join('')}</div></div>
  <div class="card"><h3 class="title" style="font-size:20px">스스로 점검 · ${esc(T('selfcheck'))}</h3><ul class="check">
  <li>□ ${esc(D.meta.selfcheck_form_ko||'받침에 맞게 '+G+' 형태를 쓸 수 있다')}</li><li>□ 두 문장을 한 문장으로 이을 수 있다</li><li>□ 단어 카드로 언제·어디·얼마나를 더할 수 있다</li><li>□ ${esc(PART)} 뒤에 나의 생각을 쓸 수 있다</li></ul></div>
  ${fbCard()}
  <div id="ml-sub"></div>
  <div class="card"><h3 class="title" style="font-size:20px">이어서 읽기 · ${esc(T('further'))}</h3>
  <p>${/^https:/.test(D.meta.links.grammar_post||'')?`<a href="${esc(D.meta.links.grammar_post)}" target="_blank" rel="noopener">${esc(D.meta.blog_label||('블로그 문법 글: '+G))}</a><br>`:''}
  ${/^https:/.test(D.meta.links.culture_post||'')?`<a href="${esc(D.meta.links.culture_post)}" target="_blank" rel="noopener">${esc(D.meta.culture_label||'한국문화 읽기')}</a>`:''}</p>
  <div class="row"><button class="btn ghost" data-act="reset">처음부터 다시 · ${esc(T('restart'))}</button></div></div>`;
}

function fbCard(){
  const sent=st.fbSent, r=st.fbRate||0;
  if(sent)return `<div class="card"><h3 class="title" style="font-size:20px">고마워요! 💛</h3><p>보내 주신 의견은 다음 자료를 만드는 데 꼭 참고할게요.<br><span class="de">${esc(T('fb_thanks'))}</span></p></div>`;
  return `<div class="card"><h3 class="title" style="font-size:20px">전체적으로 어땠어요? · ${esc(T('fb_title'))}</h3>
  <p class="tip">짧은 한 줄도 큰 도움이 돼요. · ${esc(T('fb_tip'))}</p>
  <div class="stars" role="radiogroup" aria-label="별점">${[1,2,3,4,5].map(n=>`<button data-rate="${n}" class="${n<=r?'on':''}" aria-label="${n}점">${n<=r?'★':'☆'}</button>`).join('')}</div>
  <textarea id="fbtxt" aria-label="의견" placeholder="느낀 점, 어려웠던 점, 바라는 점… · ${esc(T('fb_ph'))}">${esc(st.fbTxt||'')}</textarea>
  <input class="hp" type="checkbox" id="fbbot" tabindex="-1" autocomplete="off" aria-hidden="true">
  <div class="row"><button class="btn coral" data-act="fbsend" ${st.fbBusy?'disabled':''}>${st.fbBusy?'보내는 중… · '+esc(T('fb_sending')):'의견 보내기 · '+esc(T('fb_send'))}</button></div>
  ${st.fbErr?fbBox('retry',st.fbErr,T('fb_err')):''}</div>`}
async function sendFeedback(){
  const txt=(document.getElementById('fbtxt').value||'').trim(), r=st.fbRate||0;
  st.fbTxt=txt;
  if(!txt&&!r){st.fbErr='별점이나 의견을 하나라도 남겨 주세요. ('+T('fb_empty')+')';render();return}
  if(document.getElementById('fbbot').checked)return;
  const c=ids=>ids.filter(x=>st.res[x]==='ok').length;
  const score=`어휘 ${c(V.map(v=>v.id))}/${V.length} · 1단계 ${c(S.map(s=>s.id+'-1'))}/${S.length} · 2단계 ${c(S.map(s=>s.id+'-2'))}/${S.length} · 3단계 ${c(S.map(s=>s.id+'-3'))}/${S.length}`;
  st.fbBusy=true;st.fbErr='';render();
  try{
    const res=await fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},
      body:JSON.stringify({access_key:W3F_KEY,subject:`[${G} 웹앱] 학습자 의견 ${r?'★'.repeat(r):''}`,from_name:'차곡차곡 한국어 노트 웹앱',
        별점:r?`${r} / 5`:'-',의견:txt||'-',연습결과:score,botcheck:false})});
    const j=await res.json().catch(()=>({}));
    if(!res.ok||j.success===false)throw 0;
    st.fbSent=true;
  }catch(e){st.fbErr='지금은 보낼 수 없어요. 잠시 후 다시 시도해 주세요.'}
  st.fbBusy=false;render();
}
let drag=null,dragJustEnded=false;
let drag2=null;
function dropIdx2(x,y){
  const tiles=[...document.querySelectorAll('.b2 .tile')].filter(el=>!drag2||el!==drag2.el);
  tiles.forEach(el=>el.classList.remove('ins-before','ins-after'));
  const box=document.querySelector('.b2');if(!box)return null;const br=box.getBoundingClientRect();
  if(x<br.left-30||x>br.right+30||y<br.top-40||y>br.bottom+40)return null;
  let idx=tiles.length,mark=null,after=false;
  for(let i=0;i<tiles.length;i++){const r=tiles[i].getBoundingClientRect();
    if(y<r.top-4){idx=i;mark=tiles[i];break}
    if(y<=r.bottom+4&&x<r.left+r.width/2){idx=i;mark=tiles[i];break}}
  if(!mark&&tiles.length){mark=tiles[tiles.length-1];after=true}
  if(mark)mark.classList.add(after?'ins-after':'ins-before');
  // map index among visible tiles (excluding dragged) back to units index
  if(drag2&&drag2.from!=null&&idx>drag2.from)idx++;
  return idx}
document.addEventListener('pointerdown',e=>{
  const el=e.target.closest('.s2 .chip[data-chip], .b2 .tile.ch2');if(!el||el.disabled)return;
  drag2={el,k:el.dataset.chip!=null?+el.dataset.chip:null,from:el.dataset.in2!=null?+el.dataset.in2:null,x:e.clientX,y:e.clientY,moved:false,to:null};
  try{el.setPointerCapture(e.pointerId)}catch(_){}});
document.addEventListener('pointermove',e=>{
  if(!drag2)return;const dx=e.clientX-drag2.x,dy=e.clientY-drag2.y;
  if(!drag2.moved&&Math.hypot(dx,dy)<6)return;
  drag2.moved=true;drag2.el.classList.add('drag');drag2.el.style.transform=`translate(${dx}px,${dy}px)`;
  drag2.to=dropIdx2(e.clientX,e.clientY)});
document.addEventListener('pointerup',()=>{
  if(!drag2)return;const d=drag2;drag2=null;if(!d.moved)return;
  dragJustEnded=true;setTimeout(()=>{dragJustEnded=false},300);
  const s=S[st.view-1];
  if(d.to==null){if(d.from!=null){units2(s).splice(d.from,1);sync2(s)}render();return}
  const k=d.k!=null?d.k:units2(s)[d.from].c; put2(s,k,d.to)});
document.addEventListener('pointercancel',()=>{if(drag2){drag2.el.style.transform='';drag2.el.classList.remove('drag');drag2=null;render()}});

function moveTile(s,from,to){const [p,pl]=pool(s);if(to<0||to>=pl.length||from===to)return;const [k]=pl.splice(from,1);pl.splice(to,0,k);st.inp[s.id+'-1']=pl.map(x=>p[x]).join(' ');delete st.inp['fb_'+s.id+'-1'];render()}
function dropIndex(x,y){
  const tiles=[...document.querySelectorAll('.build .tile')].filter(el=>el!==drag.el);
  tiles.forEach(el=>el.classList.remove('ins-before','ins-after'));
  let idx=tiles.length,mark=null,after=false;
  for(let i=0;i<tiles.length;i++){const r=tiles[i].getBoundingClientRect();
    if(y<r.top-4){idx=i;mark=tiles[i];break}
    if(y<=r.bottom+4&&x<r.left+r.width/2){idx=i;mark=tiles[i];break}}
  if(!mark&&tiles.length){mark=tiles[tiles.length-1];after=true}
  if(mark)mark.classList.add(after?'ins-after':'ins-before');
  return idx}
document.addEventListener('pointerdown',e=>{
  const el=e.target.closest('.build .tile');if(!el||el.disabled)return;
  drag={el,from:+el.dataset.rm,x:e.clientX,y:e.clientY,moved:false,to:null};el.setPointerCapture(e.pointerId)});
document.addEventListener('pointermove',e=>{
  if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.moved&&Math.hypot(dx,dy)<6)return;
  drag.moved=true;drag.el.classList.add('drag');drag.el.style.transform=`translate(${dx}px,${dy}px)`;
  drag.to=dropIndex(e.clientX,e.clientY)});
function endDrag(){
  if(!drag)return;const d=drag;drag=null;
  if(!d.moved)return;
  dragJustEnded=true;setTimeout(()=>{dragJustEnded=false},300);
  const s=S[st.view-1];moveTile(s,d.from,d.to==null?d.from:d.to)}
document.addEventListener('pointerup',endDrag);
document.addEventListener('pointercancel',()=>{if(drag){drag.el.style.transform='';drag.el.classList.remove('drag');drag=null;render()}});
document.addEventListener('keydown',e=>{const el=e.target.closest&&e.target.closest('.build .tile');if(!el||(e.key!=='ArrowLeft'&&e.key!=='ArrowRight'))return;
  e.preventDefault();const s=S[st.view-1],n=+el.dataset.rm,to=n+(e.key==='ArrowLeft'?-1:1);moveTile(s,n,to);
  const t=document.querySelector(`.build .tile[data-rm="${Math.max(0,to)}"]`);if(t)t.focus()});
function render(){
  applyStatic();
  nav();
  requestAnimationFrame(indent3);
  const v=st.view, app=document.getElementById('app');
  app.innerHTML=v===0?vocabView():v<=S.length?sentView(v-1):doneView();
  if(window.YSsub)YSsub.mount(document.getElementById('ml-sub'));
  save();
}

function attempt(id){st.att[id]=(st.att[id]||0)+1}

const preCE=val=>(D.connector_errors||[]).find(e=>e.strict&&new RegExp(e.pattern).test(norm(val)));
const preFb=(id,val)=>{const e=preCE(val);if(!e)return '';attempt(id);return fbBox('almost',e.ko,T('ce.'+D.connector_errors.indexOf(e)))};
function checkVocab(){
  const v=V[st.vi], val=document.getElementById('vin').value; st.inp[v.id]=val;
  let html;
  const pf=preFb(v.id,val);if(pf){st.inp['fb_'+v.id]=pf;render();document.getElementById('vin').focus();return}
  if(v.accepted.some(a=>tight(a)===tight(val))){st.res[v.id]='ok';html=fbBox('ok',FL.correct.ko,T('correct'))}
  else{attempt(v.id);const [ko,de]=ruleFb(v.rule);
    const known=(v.common_errors||[]).some(e=>tight(e.input)===tight(val));
    const vce=(D.connector_errors||[]).find(e=>new RegExp(e.pattern).test(norm(val)));
    if(vce){html=fbBox('almost',vce.ko,T('ce.'+D.connector_errors.indexOf(vce)));st.inp['fb_'+v.id]=html;render();document.getElementById('vin').focus();return}
    html=fbBox(known?'almost':'retry',(known?'자주 하는 실수예요. ':'')+ko,de)}
  st.inp['fb_'+v.id]=html; render(); document.getElementById('vin').focus();
}

function check1(s){
  const id=s.id+'-1', c=s.stage1, [p,pl]=pool(s), built=pl.map(k=>p[k]), val=built.join(' '); st.inp[id]=val;
  let html;
  if(!built.length)html=fbBox('retry','단어를 눌러 문장을 만들어 보세요.',T('s1_empty'));
  else if(c.accepted.some(a=>tight(a)===tight(val))){st.res[id]='ok';html=fbBox('ok',FL.correct.ko,T('correct'))}
  else{attempt(id);
    const bad=built.find(w=>c.tiles.distractors.includes(w));
    if(bad){const ce=D.connector_errors.find(e=>new RegExp(e.pattern).test(bad));
      if(ce)html=fbBox('retry',`‘${bad}’ → `+ce.ko,T('ce.'+D.connector_errors.indexOf(ce)));
      else{const [ko,de]=ruleFb(c.rule);html=fbBox('retry',`‘${bad}’는 틀린 형태예요. `+ko,T('s1_bad',bad)+' '+de)}}
    else if(built.length<c.tiles.tokens.length)html=fbBox('almost','좋아요! 아직 남은 단어가 있어요.',T('s1_missing'));
    else html=fbBox('almost',G+' 형태는 맞아요! 단어 순서를 다시 확인해 보세요.',T('s1_order'));
    html+=askBtn(1)}
  st.inp['fb_'+id]=html; render();
}


function flex2(s,val){
  const c=s.stage2, toks=s.stage1.tiles.tokens, cl=x=>tight(x).replace(/[.?!。]/g,'');
  const opt=c.optional_chip?c.optional_chip.text:'';
  const chips=c.chips.map(x=>x.text).concat(opt&&cl(val).includes(cl(opt))?[opt]:[]);
  const acc=(c.accepted||[]).concat(c.accepted_with_optional||[]);
  const glue=[];for(let i=0;i<toks.length-1;i++){const pr=cl(toks[i])+cl(toks[i+1]);if(acc.length&&acc.every(a=>cl(a).includes(pr)))glue.push(i)}
  const v=cl(val);
  function go(pos,ti,used,seq){
    if(pos===v.length)return ti===toks.length&&used.every(Boolean)&&seq[seq.length-1]==='t'+(toks.length-1)&&glue.every(g=>{const k=seq.indexOf('t'+g);return seq[k+1]==='t'+(g+1)});
    if(ti<toks.length){const t=cl(toks[ti]);if(t&&v.startsWith(t,pos)&&go(pos+t.length,ti+1,used,seq.concat('t'+ti)))return true}
    for(let k=0;k<chips.length;k++){if(used[k])continue;const t=cl(chips[k]);if(t&&v.startsWith(t,pos)){const u=used.slice();u[k]=true;if(go(pos+t.length,ti,u,seq.concat('c'+k)))return true}}
    return false}
  return go(0,0,chips.map(()=>false),[])?(chips.length>c.chips.length?'opt':'ok'):''
}

function allChips(s){return [...s.stage2.chips,...(s.stage2.optional_chip?[s.stage2.optional_chip]:[])]}
function seq2(s,val){ // split a sentence into stage1 tokens / chips; null if not possible
  const toks=s.stage1.tiles.tokens, ch=allChips(s), cl=x=>tight(x).replace(/[.?!。]/g,''), v=cl(val);
  function go(pos,ti,used,out){
    if(pos===v.length)return ti===toks.length?out:null;
    if(ti<toks.length){const t=cl(toks[ti]);if(t&&v.startsWith(t,pos)){const r=go(pos+t.length,ti+1,used,out.concat({t:toks[ti],c:-1}));if(r)return r}}
    for(let k=0;k<ch.length;k++){if(used.includes(k))continue;const t=cl(ch[k].text);if(t&&v.startsWith(t,pos)){const r=go(pos+t.length,ti,used.concat(k),out.concat({t:ch[k].text,c:k}));if(r)return r}}
    return null}
  return go(0,0,[],[])}
function units2(s){const id=s.id+'-2';st.b2=st.b2||{};
  if(!st.b2[id]){const prev=st.inp[id];st.b2[id]=(prev&&seq2(s,prev))||s.stage1.tiles.tokens.map(t=>({t,c:-1}))}
  return st.b2[id]}
function sync2(s){const id=s.id+'-2';st.inp[id]=units2(s).map(x=>x.t).join(' ');delete st.inp['fb_'+id]}
function b2UI(s,u1){const id=s.id+'-2',un=units2(s),done=st.res[id]==='ok'||st.res[id]==='shown',sel=st.sel2==null?null:st.sel2,ch=allChips(s);
  const inSent=un.filter(x=>x.c>=0).map(x=>x.c);
  const slot=i=>sel!=null&&!done?`<button class="slot2" data-slot="${i}" aria-label="여기에 넣기">＋</button>`:'';
  let h=`<div class="build b2 ${st.res[id]==='ok'?'ok':''} ${sel!=null?'selecting':''}" aria-label="2단계 문장">`;
  un.forEach((x,i)=>{h+=slot(i)+(x.c>=0?`<button class="tile ch2" data-in2="${i}" ${done||!u1?'disabled':''} aria-label="${esc(x.t)} (누르면 빼기)"><b>${esc(ch[x.c].type_ko)}</b>${esc(x.t)}</button>`:`<span class="tile w2">${esc(x.t)}</span>`)});
  h+=slot(un.length)+'</div>';
  if(!done)h+=`<div class="row" style="margin:10px 0 0">${ch.map((c,k)=>`<button class="chip ${c.optional?'opt':''} ${inSent.includes(k)?'gone':''} ${sel===k?'sel':''}" data-chip="${k}" ${u1?'':'disabled'}><b>${esc(c.type_ko)}${c.optional?' · 선택':''}</b>${esc(c.text)}</button>`).join('')}</div>`;
  if(sel!=null&&!done)h+=`<p class="tip">＋를 눌러 ‘${esc(ch[sel].text)}’ 카드를 넣을 자리를 고르세요.</p>`;
  return h}
function put2(s,k,i){const un=units2(s);const old=un.findIndex(x=>x.c===k);let at=i;if(old>=0){un.splice(old,1);if(old<at)at--}un.splice(Math.max(0,Math.min(un.length,at)),0,{t:allChips(s)[k].text,c:k});st.sel2=null;sync2(s);render()}
function check2(s){
  const id=s.id+'-2'; sync2(s); const val=st.inp[id]; const c=s.stage2;
  let html;
  const pf2=preFb(id,val);if(pf2){st.inp['fb_'+id]=pf2+askBtn(2);render();return}
  const opt=c.optional_chip?c.optional_chip.text:'';
  const bestMsg=(b)=>tight(b)===tight(val)?'':' 💡 가장 자연스러운 순서는 이거예요: '+b, bestDe=(b)=>tight(b)===tight(val)?'':' '+T('s2_best')+' '+b;
  if((c.accepted_with_optional||[]).some(a=>tight(a)===tight(val))){st.res[id]='ok';const b=c.accepted_with_optional[0];html=fbBox('ok','정답이에요! ‘어떻게’ 카드까지 넣어서 문장이 더 풍부해졌어요. 👏'+bestMsg(b),T('s2_opt_ok')+bestDe(b))}
  else if(c.accepted.some(a=>tight(a)===tight(val))){st.res[id]='ok';html=fbBox('ok',FL.correct.ko+bestMsg(c.answer)+(opt?` 다음에는 ‘${opt}’ 카드도 넣어 보세요.`:''),T('correct')+bestDe(c.answer)+(opt?' '+T('s2_try_opt',opt):''))}
  else if(flex2(s,val)){const f=flex2(s,val);st.res[id]='ok';const b=f==='opt'&&(c.accepted_with_optional||[])[0]?c.accepted_with_optional[0]:c.answer;html=fbBox('ok',FL.correct.ko+bestMsg(b),T('correct')+bestDe(b))}
  else{attempt(id);
    const miss=c.chips.map(x=>x.text).filter(t=>!tight(val).includes(tight(t)));
    if(miss.length)html=fbBox('retry',c.feedback.missing_chip.ko.replace('{chip}',miss[0]),T('s2_missing_chip',miss[0]));
    else if(!tight(val).includes(tight(s.stage1.target_form)))html=fbBox('retry',c.feedback.missing_form.ko.replace('{form}',s.stage1.target_form),T('s2_missing_form',s.stage1.target_form));
    else if(opt&&tight(val).includes(tight(opt)))html=fbBox('almost',`필수 카드는 다 넣었어요! ‘${opt}’ 카드의 위치를 다시 확인해 보세요. 보통 꾸며 주는 말(동사) 바로 앞에 와요.`,T('s2_opt_pos',opt));
    else html=fbBox('almost','카드는 다 넣었어요! 카드의 위치를 다시 확인해 보세요.',T('s2_pos'));html+=askBtn(2)}
  st.inp['fb_'+id]=html; render();
}

function indent3(){const p=document.querySelector('.fix3 .pre'),ta=document.getElementById('t3');if(p&&ta)ta.style.textIndent=(p.offsetWidth+6)+'px'}
if(document.fonts)document.fonts.ready.then(()=>indent3());window.addEventListener('resize',()=>indent3());
function pre3(s){const c=s.stage3.check;return c.must_start_with+(c.sep!=null?c.sep:',')}
function stripPre(val,base){const b=tight(base);let n=0,i=0;const v=norm(val);if(!tight(v).startsWith(b))return v;for(;i<v.length&&n<b.length;i++){if(!/[\s,]/.test(v[i]))n++}return v.slice(i).replace(/^[,\s]+/,'')}
function check3(s){
  const id=s.id+'-3'; let val=document.getElementById('t3').value; st.inp[id]=val;
  const base=s.stage3.check.must_start_with;
  if(tight(val).startsWith(tight(base))){val=stripPre(val,base);st.inp[id]=val}
  let html; const t=tight(val);
  if(t.length<4)html=fbBox('retry',PART+' 뒤에 이어질 나의 생각을 써 보세요. (예: …고 싶어요 / …고 싶습니다)',T('s3_empty'));
  else{aiCheck3(s,pre3(s)+' '+norm(val));return}
  st.inp['fb_'+id]=html; render();
}
const LV={good:['잘했어요','#2f7d5b'],almost:['거의 다 왔어요','#b07a10'],retry:['다시 생각해 봐요','#b3452c']};
function mine3(full,used){
  const rg=[];(Array.isArray(used)?used:[]).forEach(u=>{u=String(u||'').trim();if(!u||u.length>24)return;let k=full.indexOf(u);while(k>=0){rg.push([k,k+u.length]);k=full.indexOf(u,k+u.length)}});
  if(!rg.length)return '';rg.sort((a,b)=>a[0]-b[0]);let out='',p=0;
  rg.forEach(([a,b])=>{if(a<p)return;out+=esc(full.slice(p,a))+'<mark class="hl3">'+esc(full.slice(a,b))+'</mark>';p=b});out+=esc(full.slice(p));
  return `<div class="mine3"><span class="lab">✍️ 내 문장 · ${esc(T('my_sentence'))} <b>${esc(G)} ✓</b></span><p>${out}</p></div>`;
}
async function aiCheck3(s,val){
  const id=s.id+'-3', tok=st.cancel3||0;
  if(!sample){st.res[id]='form';st.inp['fb_'+id]=fbBox('almost','좋아요! '+PART+WA+' 나의 생각이 자연스럽게 이어지는지 예시와 비교해 보세요.',T('s3_noai'));render();return}
  st.inp['fb_'+id]=`<div class="aifb"><div class="who">🤖 AI 튜터 YS</div>문장을 읽고 있어요… · ${esc(T('ai_reading'))}</div>`;render();
  const prompt=persona()+`

학습자의 3단계 문장을 평가하세요.
과제: 고정으로 주어진 ${PART} '${pre3(s)}' 뒤에 학습자가 나의 생각·의견·계획을 이어 쓰기 (${PART} 부분은 학습자가 쓴 것이 아니므로 평가하지 말 것). '저는'이 없어도 되고, 해요체(-아요/어요)와 합니다체(-습니다) 모두 정답입니다. 이 두 가지는 고칠 점으로 지적하지 마세요. 생각할 질문: '${qko(s)}'.
평가 기준:
1) 뒤의 생각이 앞의 ${PART}${WA} 논리적으로 자연스럽게 이어지는가? ${D.meta.s3_rule_ko||''} (가장 중요. 예: '${D.meta.s3_bad_example||'지하철이 편리하므로 저는 매일 자고 싶습니다'}'는 ${PART}${WA} 생각이 이어지지 않으므로 retry)
2) 한국어 문법과 어휘가 맞는가?
생각의 내용(취향, 계획)이 무엇인지는 평가하지 말고, ${PART}${WA} 자연스럽게 연결되는지만 보세요.
verdict: good = ${PART}${WA} 자연스럽게 연결되고 문법이 맞음 / almost = 연결은 되지만 작은 문법·표현 문제 / retry = ${PART}${WA} 생각이 이어지지 않거나 큰 오류.
학습자 문장 (JSON 문자열): ${JSON.stringify(val)}
JSON만 출력: {"verdict":"good|almost|retry","praise":{"ko":"칭찬 1문장","de":"${T('_langko')} 번역"},"fix":{"ko":"고칠 점 1문장 (없으면 빈 문자열)","de":"${T('_langko')} 번역"},"better":{"ko":"학습자 생각을 살린 더 자연스러운 문장 1개","de":"${T('_langko')} 번역"},"used":["학습자 문장에서 ${G} 문형이 쓰인 부분을 문장에 나온 글자 그대로 (짧게, 문형 부분만). 제대로 쓰지 않았으면 빈 배열"]}`;
  try{
    const r=await sample.json(prompt);if(tok!==(st.cancel3||0))return;
    const lv=LV[r&&r.verdict]?r.verdict:'almost';
    if(lv==='good')st.res[id]='ok';else if(st.res[id]!=='ok')delete st.res[id];
    const P=(o,icon)=>o&&o.ko?`<p>${icon}${esc(o.ko)}<span class="de">${esc(o.de||'')}</span></p>`:'';
    st.inp['fb_'+id]=`<div class="aifb"><div class="who">🤖 AI 튜터 YS<span class="lv" style="background:${LV[lv][1]}">${LV[lv][0]}</span></div>${lv!=='retry'?mine3(val,r.used):''}${P(r.praise,'')}${P(r.fix,'✏️ ')}${P(r.better,'💡 ')}</div>${lv!=='good'?askBtn(3):''}`;
  }catch(e){if(tok!==(st.cancel3||0))return;
    const rl=e&&e.code==='rate_limited';
    st.inp['fb_'+id]=fbBox('almost',rl?'AI 튜터가 잠시 바빠요. 조금 뒤에 다시 확인해 주세요.':'좋아요! 지금은 AI 피드백을 받을 수 없으니 예시와 비교해 보세요.',rl?T('ai_busy'):T('ai_unavail'));
  }
  render();
}
let chat=[];let busy=false;
const tlog=()=>document.getElementById('tlog');
function addMsg(role,text){const d=document.createElement('div');d.className='m '+(role==='user'?'u':'a');d.textContent=text;tlog().appendChild(d);tlog().scrollTop=1e9;return d}
async function askTutor(q){
  if(!sample||busy||!q.trim())return;
  busy=true;addMsg('user',q);const out=addMsg('assistant','…');
  const head=persona()+'\n\n[현재 화면] '+ctx()+'\n\n학습자 질문: ';
  const msgs=chat.length?[{role:'user',content:head+chat[0].content},...chat.slice(1),{role:'user',content:'[현재 화면] '+ctx()+'\n'+q}]:[{role:'user',content:head+q}];
  try{const r=await sample(msgs,{cache:false,onText:({text})=>{out.textContent=text;tlog().scrollTop=1e9}});
    out.textContent=r.text;chat.push({role:'user',content:q},{role:'assistant',content:r.text});
    while(chat.length>16)chat=chat.slice(2);
  }catch(e){out.textContent=e&&e.code==='rate_limited'?'잠시 후 다시 물어봐 주세요. ('+T('chat_busy')+')':'지금은 답할 수 없어요. ('+T('chat_err')+')'}
  busy=false;
}
function openTutor(q){document.getElementById('tpanel').classList.add('open');if(q)askTutor(q);else document.getElementById('tin').focus()}
document.getElementById('tbtn').addEventListener('click',()=>openTutor());
document.getElementById('tclose').addEventListener('click',()=>document.getElementById('tpanel').classList.remove('open'));
document.getElementById('tform').addEventListener('submit',e=>{e.preventDefault();const i=document.getElementById('tin');const q=i.value;i.value='';askTutor(q)});
document.querySelector('#tpanel .quick').addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(b)askTutor(b.dataset.q)});

document.addEventListener('click',e=>{
  const g=e.target.closest('[data-go]');
  if(g){st.sel2=null;st.view=Math.max(0,Math.min(views.length-1,+g.dataset.go));render();window.scrollTo({top:0});return}
  const rt=e.target.closest('[data-rate]');
  if(rt){st.fbTxt=(document.getElementById('fbtxt')||{}).value||st.fbTxt;st.fbRate=+rt.dataset.rate;st.fbErr='';render();return}
  const ch=e.target.closest('[data-chip]');
  if(ch){if(dragJustEnded){dragJustEnded=false;return}const k=+ch.dataset.chip;st.sel2=st.sel2===k?null:k;render();return}
  const sl=e.target.closest('[data-slot]');
  if(sl){const s=S[st.view-1];if(st.sel2!=null)put2(s,st.sel2,+sl.dataset.slot);return}
  const in2=e.target.closest('[data-in2]');
  if(in2){if(dragJustEnded){dragJustEnded=false;return}const s=S[st.view-1];units2(s).splice(+in2.dataset.in2,1);st.sel2=null;sync2(s);render();return}
  const tl=e.target.closest('[data-tile]');
  if(tl){const s=S[st.view-1],[p,pl]=pool(s),k=+tl.dataset.tile;if(!pl.includes(k)){pl.push(k);st.inp[s.id+'-1']=pl.map(x=>p[x]).join(' ');delete st.inp['fb_'+s.id+'-1']}render();return}
  if(dragJustEnded){dragJustEnded=false;return}
  const rm=e.target.closest('[data-rm]');
  if(rm){const s=S[st.view-1],[p,pl]=pool(s);pl.splice(+rm.dataset.rm,1);st.inp[s.id+'-1']=pl.map(x=>p[x]).join(' ');delete st.inp['fb_'+s.id+'-1'];render();return}
  const a=e.target.closest('[data-act]'); if(!a)return; const act=a.dataset.act, s=S[st.view-1];
  if(act==='vcheck')checkVocab();
  else if(act==='vshow'){const v=V[st.vi];st.res[v.id]='shown';st.inp[v.id]=v.answer;st.inp['fb_'+v.id]=fbBox('almost','정답: '+v.answer,T('r.'+v.rule));render()}
  else if(act==='vprev'){st.vi=Math.max(0,st.vi-1);render()}
  else if(act==='vnext'){if(st.vi<V.length-1)st.vi++;else st.view=1;render();window.scrollTo({top:0})}
  else if(act==='c1')check1(s);
  else if(act==='clr1'){const id1=s.id+'-1';st.open=st.open||{};
    if(st.res[id1]){st.open[s.id+'-2']=true;if(st.res[s.id+'-2'])st.open[s.id+'-3']=true}
    delete st.res[id1];st.placed[id1]=[];st.inp[id1]='';delete st.inp['fb_'+id1];render()}
  else if(act==='c2')check2(s);
  else if(act==='clr2'){const id2=s.id+'-2';st.open=st.open||{};if(st.res[id2])st.open[s.id+'-3']=true;delete st.res[id2];st.b2=st.b2||{};delete st.b2[id2];st.sel2=null;delete st.inp[id2];units2(s);sync2(s);render()}
  else if(act==='c3')check3(s);
  else if(act==='clr3'){const id3=s.id+'-3';st.cancel3=(st.cancel3||0)+1;delete st.res[id3];delete st.inp[id3];delete st.inp['fb_'+id3];render();const t=document.getElementById('t3');if(t)t.focus()}
  else if(act==='s1'){const [p]=pool(s),used=[];st.placed[s.id+'-1']=s.stage1.tiles.tokens.map(t=>{const k=p.findIndex((w,i)=>w===t&&!used.includes(i));used.push(k);return k});st.res[s.id+'-1']='shown';st.inp[s.id+'-1']=s.stage1.answer;st.inp['fb_'+s.id+'-1']=fbBox('almost','정답: '+s.stage1.answer,T('s1_shown'));render()}
  else if(act==='s2'){st.res[s.id+'-2']='shown';st.inp[s.id+'-2']=s.stage2.answer;st.b2=st.b2||{};st.b2[s.id+'-2']=seq2(s,s.stage2.answer)||st.b2[s.id+'-2'];st.sel2=null;st.inp['fb_'+s.id+'-2']=fbBox('almost','정답: '+s.stage2.answer+((s.stage2.accepted_with_optional||[])[0]?' / 어떻게 카드까지: '+s.stage2.accepted_with_optional[0]:''),T('s2_shown'));render()}
  else if(act==='ask'){const n=a.dataset.st;const mine=s?st.inp[s.id+'-'+n]||'':'';openTutor(`${n}단계 제 답은 '${mine}'이에요. 어디를 고치면 좋을까요? 정답은 말하지 말고 힌트를 주세요.`)}
  else if(act==='fbsend')sendFeedback();
  else if(act==='ex3'){st.inp['ex_'+s.id]=1;render()}
  else if(act==='reset'){st={view:0,vi:0,res:{},inp:{},att:{},pool:{},placed:{},open:{}};render()}
});
document.addEventListener('input',e=>{
  if(e.target.id==='fbtxt'){st.fbTxt=e.target.value;save();return}
  const s=S[st.view-1];
  if(e.target.id==='vin')st.inp[V[st.vi].id]=e.target.value;
  if(s&&/^t[123]$/.test(e.target.id)){st.inp[s.id+'-'+e.target.id[1]]=e.target.value;if(e.target.id==='t2'){e.target.dataset.pos=e.target.selectionStart;const v=tight(e.target.value);document.querySelectorAll('.s2 [data-chip]').forEach(b=>{const x=[...s.stage2.chips,...(s.stage2.optional_chip?[s.stage2.optional_chip]:[])][+b.dataset.chip];if(x)b.classList.toggle('used',v.includes(tight(x.text)))})}}
  save();
});
document.addEventListener('keyup',e=>{if(e.target.id==='t2')e.target.dataset.pos=e.target.selectionStart});
document.addEventListener('mouseup',e=>{if(e.target.id==='t2')e.target.dataset.pos=e.target.selectionStart});
document.addEventListener('keydown',e=>{if(e.target.id==='vin'&&e.key==='Enter'&&!e.isComposing){e.preventDefault();checkVocab()}});
render();

}).catch(e=>{document.body.innerHTML='<p style="padding:24px">문제를 불러오지 못했어요. 새로고침해 주세요. · Could not load the exercise. Please reload.</p>';console.error(e)});
})();
