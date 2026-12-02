// Browser check for the interactive-report runtime (needs google-chrome + Node >= 22 for built-in WebSocket).
// Build the examples first, then:
//   node tests/browser_check.mjs "file:///abs/out/analysis.html#deg" analysis
//   node tests/browser_check.mjs "file:///abs/out/literature.html" literature
import { spawn } from "node:child_process";
const [, , url, which] = process.argv;
const port = 9300 + Math.floor(Math.random() * 500);
const chrome = spawn("google-chrome", ["--headless=new", "--no-sandbox", "--disable-gpu", `--remote-debugging-port=${port}`,
  `--user-data-dir=${process.env.TMPDIR || "/tmp"}/ir-cdp-${port}`, "about:blank"], {stdio: "ignore"});
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws, id = 0; const pending = new Map(); const errors = [];
for (let k = 0; k < 50; k++) { try { const r = await fetch(`http://127.0.0.1:${port}/json`); const t = (await r.json()).find(x => x.type === "page"); if (t) { ws = new WebSocket(t.webSocketDebuggerUrl); break; } } catch {} await sleep(200); }
await new Promise(r => ws.addEventListener("open", r));
ws.addEventListener("message", e => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
  if (m.method === "Runtime.exceptionThrown") errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
  if (m.method === "Runtime.consoleAPICalled" && m.params.type === "error") errors.push(m.params.args.map(a => a.value).join(" ")); });
const send = (method, params = {}) => new Promise(r => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({id: i, method, params})); });
const ev = async (expr) => { const r = await send("Runtime.evaluate", {expression: `(async()=>{${expr}})()`, awaitPromise: true, returnByValue: true}); if (r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description); return r.result.result.value; };
await send("Runtime.enable"); await send("Page.enable");
await send("Page.navigate", {url}); await sleep(3500);
const H = `const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],w=ms=>new Promise(r=>setTimeout(r,ms));
const fire=(el,t)=>el.dispatchEvent(new Event(t,{bubbles:true}));const cnt=el=>el.closest('.tblock').querySelector('.cnt').textContent;`;
const checks = [];
const ok = (name, cond, info) => { checks.push([cond ? "PASS" : "FAIL", name, info]); };
if (which === "analysis") {
  let w0 = await ev(H + `$$('#ir-nav button').find(b=>b.textContent==='요약').click();await w(200);const blk=$('#sec-summary .blk.prose');
    const W=$('main').clientWidth-48,r={blk:blk.clientWidth,li:blk.querySelector('li').getBoundingClientRect().width,callout:$('#sec-summary .callout li').getBoundingClientRect().width,W};
    $$('#ir-nav button').find(b=>b.textContent==='분석 환경·기타').click();await w(200);r.kv=$('#sec-env table.kv').getBoundingClientRect().width;
    $$('#ir-nav button').find(b=>b.textContent==='차등발현').click();await w(300);return r;`);
  ok("text uses full width (prose, callout, kv) like tables", w0.li >= 0.9 * w0.blk && w0.callout >= 0.85 * w0.W && w0.kv >= 0.98 * w0.W, JSON.stringify(w0));
  await send("Page.setDownloadBehavior", {behavior: "deny"});  // the save click below must not write into ~/Downloads
  const fs = await ev(H + `$$('#ir-nav button').find(b=>b.textContent==='요약').click();await w(200);const d=[...$$('#sec-summary details')].pop();d.open=true;await w(200);
    const b=d.querySelector('.figsave'),t=b?b.textContent:'';if(b)b.click();await w(100);
    $$('#ir-nav button').find(b=>b.textContent==='차등발현').click();await w(300);return {t,after:b?b.textContent:'',img:!!d.querySelector('figure img')};`);
  ok("summary ends with a folded PNG copy of the method diagram and a working save button", fs.img && fs.t === "PNG 저장" && fs.after === "저장됨", JSON.stringify(fs));
  let r = await ev(H + `const sec=$('#sec-deg'),pad=sec.querySelectorAll('.cf')[2];pad.value='<0.01';fire(pad,'input');await w(400);
    const c1=cnt(pad);const dir=sec.querySelector('.cs');dir.value='up';fire(dir,'change');await w(400);
    const pills=[...sec.querySelectorAll('tbody tr td:nth-child(6) .pill')].map(p=>p.textContent);
    const gd=sec.querySelector('.chart');await w(400);const npts=gd.data?gd.data.reduce((s,t)=>s+(t.name==='선택됨'?0:t.x.length),0):-1;
    return {c1,c2:cnt(pad),pills:[...new Set(pills)],npts};`);
  const n2 = +r.c2.match(/필터 결과 (\d+)/)[1];
  ok("padj<0.01 filter narrows rows", /필터 결과 (\d+)/.exec(r.c1)[1] < 400, r.c1);
  ok("direction=up dropdown keeps only up", r.pills.length === 1 && r.pills[0] === "up", r.pills.join(","));
  ok("volcano redraws with table filter", r.npts === n2, `points=${r.npts} rows=${n2}`);
  r = await ev(H + `const sec=$('#sec-deg');sec.querySelector('[data-a="add"]').click();await w(300);
    return {bk:$('#ir-bkn').textContent,sel:sec.querySelectorAll('tbody tr.sel').length,shown:sec.querySelectorAll('tbody tr').length};`);
  ok("'보이는 행 담기' fills basket", +r.bk === n2 && r.sel === r.shown, JSON.stringify(r));
  r = await ev(H + `const sec=$('#sec-deg');sec.querySelector('[data-a="reset"]').click();await w(300);const c0=cnt(sec.querySelector('.cf'));
    const s=sec.querySelectorAll('.rmin')[0];s.value=2;fire(s,'input');await w(400);const vals=[...sec.querySelectorAll('tbody tr td:nth-child(2)')].map(t=>parseFloat(t.textContent));
    return {c0,c1:cnt(s),min:Math.min(...vals)};`);
  ok("reset restores 400 rows", / \/ 400행/.test(r.c0) && /필터 결과 400/.test(r.c0), r.c0);
  ok("log2FC slider min=2 filters", r.min >= 2, `min shown=${r.min} ${r.c1}`);
  r = await ev(H + `const sec=$('#sec-deg');sec.querySelector('[data-a="reset"]').click();await w(300);const th=sec.querySelectorAll('tr.hrow th')[1];th.querySelector('.sortb').click();await w(200);th.querySelector('.sortb').click();await w(300);
    const v=[...sec.querySelectorAll('tbody tr td:nth-child(2)')].slice(0,5).map(t=>parseFloat(t.textContent));const as=th.getAttribute('aria-sort'),nas=sec.querySelectorAll('th[aria-sort]').length;
    const e=sec.querySelectorAll('.cf')[1];e.value='abs>=3';fire(e,'input');await w(400);
    const a=[...sec.querySelectorAll('tbody tr td:nth-child(2)')].map(t=>Math.abs(parseFloat(t.textContent)));return {v,as,nas,amin:Math.min(...a),n:a.length};`);
  ok("header sort button sorts descending, aria-sort on that header only", r.v.every((x, i, A) => i === 0 || A[i - 1] >= x) && r.as === "descending" && r.nas === 1, `${r.v.join(",")} ${r.as} ${r.nas}`);
  ok("expression abs>=3 works", r.amin >= 3 && r.n > 0, `n=${r.n} min|x|=${r.amin}`);
  r = await ev(H + `$$('#ir-nav button').find(b=>b.textContent==='다음 단계').click();await w(300);const sec=$('#sec-next');
    sec.querySelector('input[type=radio][value=top10]').click();const ta=sec.querySelector('.rv-f textarea');ta.value='GAPDH 대신 ACTB';fire(ta,'input');
    sec.querySelector('input[type=checkbox][value=tf]').click();await w(400);sec.querySelector('[data-a="gen"]').click();await w(100);
    const md=sec.querySelector('.rv-out textarea').value;return {md,hash:location.hash,stored:Object.keys(localStorage).filter(k=>k.includes('review')).length};`);
  ok("review markdown has choice + desc", r.md.includes("**선정 방식**: padj 상위 10개 (효과가 가장 확실한 것부터)"), r.md.split("\n").slice(0, 12).join(" | "));
  ok("review markdown has textarea quote", r.md.includes("  > GAPDH 대신 ACTB"));
  ok("review markdown has multi option", r.md.includes("전사인자 활성 (decoupleR)"));
  ok("review markdown includes basket table", /## 관심 항목 \(선택 바구니 \d+행\)/.test(r.md) && r.md.includes("| gene | log2FC |"));
  ok("unanswered field marked 미정", r.md.includes("**중심 축**: (미정)"));
  ok("tab switch updates hash", r.hash === "#next", r.hash);
  ok("review state autosaved", r.stored >= 1, `keys=${r.stored}`);
  r = await ev(H + `$$('#ir-nav button').find(b=>b.textContent==='기능 분석').click();await w(800);const gd=$('#sec-function .chart');
    return {bars:gd.data?gd.data[0].y.length:-1,textpos:gd.data?gd.data[0].textposition:null,lazy:$$('#sec-function .chart').map(c=>!!c.data)};`);
  ok("bar chart drawn lazily on tab show, top 15", r.bars === 15, JSON.stringify(r));
  ok("chart inside closed <details> not drawn yet", r.lazy[1] === false, JSON.stringify(r.lazy));
  r = await ev(H + `$$('#ir-nav button').find(b=>b.textContent==='기준 탐색').click();await w(700);const wg=$('#wg-deg-threshold');
    const deg=()=>+wg.querySelector('.wg-cards .card b').textContent;const d0=deg();const npts0=wg.querySelectorAll('.wg-plot')[0].data.reduce((s,t)=>s+t.x.length,0);
    const fc=wg.querySelector('input[data-c="fc"]');fc.value=2;fire(fc,'input');await w(250);const d1=deg(),lab=wg.querySelector('#wg-deg-threshold-fc-o').textContent;
    const ns=wg.querySelector('input[data-c="show_ns"]');ns.click();await w(250);const npts1=wg.querySelectorAll('.wg-plot')[0].data.reduce((s,t)=>s+t.x.length,0);
    const pd=wg.querySelector('input[data-c="padj"]');pd.value=-3;fire(pd,'input');await w(250);const d2=deg(),plab=wg.querySelector('#wg-deg-threshold-padj-o').textContent;
    $('#ir-basket [data-a="clear"]').click();await w(50);$('#ir-basket [data-a="clear"]').click();await w(100);
    const take=wg.querySelector('[data-a="take"]');const tl=take.textContent;take.click();await w(250);
    return {d0,d1,d2,lab,plab,npts0,npts1,tl,bk:+$('#ir-bkn').textContent,err:[...document.querySelectorAll('.wg-err')].some(e=>!e.hidden),saved:!!localStorage.getItem(Object.keys(localStorage).find(k=>k.includes('widget:deg-threshold')))};`);
  ok("widget: initial DEG count matches spec criteria (119)", r.d0 === 119, `d0=${r.d0}`);
  ok("widget: |log2FC| slider recomputes live", r.d1 < r.d0 && r.lab === "2.0", `d1=${r.d1} label=${r.lab}`);
  ok("widget: volcano shows all 400 points, toggle hides ns", r.npts0 === 400 && r.npts1 === r.d1, `npts0=${r.npts0} npts1=${r.npts1}`);
  ok("widget: log-scale padj slider", r.d2 <= r.d1 && /^1\.00e-3$|^0\.001$/.test(r.plab), `d2=${r.d2} label=${r.plab}`);
  ok("widget: result -> basket button", r.bk === r.d2 && r.tl.includes(String(r.d2)), `${r.tl} basket=${r.bk}`);
  ok("widget: no script errors, values saved", !r.err && r.saved, JSON.stringify({err: r.err, saved: r.saved}));
  r = await ev(H + `$$('#ir-nav button').find(b=>b.textContent==='다음 단계').click();await w(700);const wg=$('#wg-power');
    const n=wg.querySelector('input[data-c="n"]');n.value=16;fire(n,'input');await w(250);const card=wg.querySelector('.wg-cards .card b').textContent;
    const al=wg.querySelector('select[data-c="alpha"]');al.value='0.01';fire(al,'input');await w(250);const card2=wg.querySelector('.wg-cards .card b').textContent;
    const sec=$('#sec-next');sec.querySelector('[data-a="gen"]').click();await w(100);const md=sec.querySelector('.rv-out textarea').value;
    return {card,card2,md};`);
  ok("simulation widget: n=16, d=1 -> 81% power", r.card === "81%", r.card);
  ok("simulation widget: select alpha=0.01 lowers power", parseInt(r.card2) < 81, r.card2);
  ok("review markdown includes widget conditions", r.md.includes("## 탐색 조건") && r.md.includes("- **padj <**: ") && r.md.includes("- 결과: DEG") && r.md.includes("- **유의수준 α**: 0.01"), r.md.split("## 탐색 조건")[1]?.slice(0, 300).replace(/\n/g, " | "));
  r = await ev(H + `$('#ir-basket [data-a="clear"]').click();await w(100);$('#ir-basket [data-a="clear"]').click();await w(300);return $('#ir-bkn').textContent;`);
  ok("basket clear needs two clicks and empties", r === "0", r);
  // v0.5 view features: Plotly 4.3 + PNG button, native lightbox dialog, theme toggle, presentation mode, back-to-top
  r = await ev(H + `$$('#ir-nav button').find(b=>b.textContent==='차등발현').click();await w(700);const sec=$('#sec-deg');
    const btns=[...sec.querySelectorAll('.modebar-btn')].map(b=>b.getAttribute('data-title')||'');
    let made=null;const o=URL.createObjectURL;URL.createObjectURL=b=>{made={type:b.type,size:b.size};return o.call(URL,b);};
    sec.querySelector('.modebar-btn[data-title="PNG 로 저장"]').click();await w(2500);URL.createObjectURL=o;
    return {v:Plotly.version,save:btns.filter(t=>t==='PNG 로 저장').length,other:btns.filter(t=>/cloud|studio|share|download plot/i.test(t)).length,made};`);
  ok("plotly 4.3.0: each chart has a PNG button that builds a PNG, no cloud or built-in download buttons", r.v === "4.3.0" && r.save >= 1 && r.other === 0 && r.made && r.made.type === "image/png" && r.made.size > 1000, JSON.stringify(r));
  r = await ev(H + `$$('#ir-nav button').find(b=>b.textContent==='요약').click();await w(300);const lb=$('#ir-lb');$('#sec-summary figure img').click();await w(200);
    const o=[lb.open,lb.matches(':modal')];lb.querySelector('.lb-x').click();await w(200);return {o,closed:!lb.open};`);
  ok("figure opens in a native modal dialog and closes", r.o[0] && r.o[1] && r.closed, JSON.stringify(r));
  r = await ev(H + `const root=document.documentElement,sys=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light',get=()=>{try{return localStorage.getItem('ir:theme')}catch(e){return 'ERR'}};
    $('#ir-theme').click();await w(200);const a=root.dataset.theme||'',s1=get();$('#ir-theme').click();await w(200);return {sys,a,s1,b:root.dataset.theme||'',s2:get()};`);
  ok("theme toggle pins the opposite of the system, then clears the override", r.a && r.a !== r.sys && r.s1 === r.a && r.b === "" && r.s2 === null, JSON.stringify(r));
  r = await ev(H + `const root=document.documentElement,k=key=>document.dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true}));$('#ir-present').click();await w(400);
    const on=[root.dataset.mode||'',parseFloat(getComputedStyle(root).fontSize),getComputedStyle($('#ir-basket')).display];k('ArrowRight');await w(300);
    const next=$('#ir-nav button[aria-current="page"]').textContent;k('Escape');await w(600);return {on,next,off:root.dataset.mode||''};`);
  ok("presentation mode: larger type, basket hidden, → moves to the next tab, Esc leaves", r.on[0] === "present" && r.on[1] > 16 && r.on[2] === "none" && r.next !== "요약" && r.off === "", JSON.stringify(r));
  r = await ev(H + `$$('#ir-nav button').find(b=>b.textContent==='차등발현').click();await w(400);window.scrollTo(0,0);await w(300);const b=$('#ir-top');const v0=getComputedStyle(b).visibility;
    window.scrollTo(0,1200);await w(400);const v1=getComputedStyle(b).visibility;b.click();await w(1500);return {v0,v1,y:Math.round(scrollY),f:document.activeElement.id};`);
  ok("back-to-top: hidden at the top, shown after scrolling, returns and focuses the title", r.v0 === "hidden" && r.v1 === "visible" && r.y === 0 && r.f === "ir-title", JSON.stringify(r));
} else if (which === "trimmed") {
  // analysis example built with --artifact and tables.deg.artifact.top = 150
  const r = await ev(H + `const sec=$('#sec-deg');const note=(sec.querySelector('.trimnote')||{}).textContent||'';const c=sec.querySelector('.cnt').textContent;
    $$('#ir-nav button').find(b=>b.textContent==='기준 탐색').click();await w(700);const wt=$('#wg-deg-threshold .wg-trim');const wtShown=!!(wt&&wt.offsetParent);
    $$('#ir-nav button').find(b=>b.textContent==='분석 환경·기타').click();await w(300);const env=$('#sec-env').innerText;
    return {note,c,wt:wt?wt.textContent:'',wtShown,env:env.includes('Artifact 판')&&env.includes('400행 → 150행')};`);
  ok("trimmed: table notice names original size", r.note.includes("원본 400행") && r.note.includes("150행"), r.note);
  ok("trimmed: count shows original rows", r.c.includes("(원본 400행에서 줄임)"), r.c);
  ok("trimmed: widget warns it computes on the cut table", r.wtShown && r.wt.includes("400행 중 150행"), r.wt);
  ok("trimmed: environment tab lists the cut", r.env);
} else if (which === "explainer") {
  const r = await ev(H + `$$('#ir-nav button').find(b=>b.textContent==='GBDT 원리').click();await w(900);const wg=$('#wg-gbdt');
    const card=k=>wg.querySelectorAll('.wg-cards .card b')[k].textContent;const plots=()=>wg.querySelectorAll('.wg-plot');
    const rabs=()=>{const t=plots()[1].data[0].y;return t.reduce((a,v)=>a+Math.abs(v),0)/t.length;};
    const set=async(id,v,ev='input')=>{const e=wg.querySelector('[data-c="'+id+'"]');e.value=v;fire(e,ev);await w(300);};
    const m0=card(0),r10=rabs(),te10=+card(2);await set('M',80);const r80=rabs();
    await set('depth','3');await set('eta',1);const te1=+card(2),best=card(3),key=wg.querySelector('.wg-note').textContent;const minTe=Math.min(...plots()[2].data[1].y);await set('depth','1');const te3=+card(2);
    return {m0,n:plots().length,r10,r80,te10,te1,best,te3,key,minTe,err:!wg.querySelector('.wg-err').hidden};`);
  ok("explainer: widget draws 3 plots, M=10 card", r.n === 3 && r.m0 === "10", JSON.stringify({n: r.n, m0: r.m0}));
  ok("explainer: residuals shrink as M grows", r.r80 < r.r10 * 0.8, `mean|r| M=10 ${r.r10.toFixed(3)} → M=80 ${r.r80.toFixed(3)}`);
  ok("explainer: depth 3 + eta 1 overfits early (val MSE above its minimum at M=80)", +r.best.slice(4) <= 5 && r.te1 > r.minTe * 1.2, `best=${r.best} val@80=${r.te1} min=${r.minTe.toFixed(3)}`);
  ok("explainer: note explains deep+large-eta overfit; depth change retrains", r.key.includes("다시 오른다") && r.te3 !== r.te1, `depth3=${r.te1} depth1=${r.te3}`);
  ok("explainer: no widget error", !r.err);
} else {
  const r = await ev(H + `$$('#ir-nav button').find(b=>b.textContent==='근거 표').click();await w(300);const sec=$('#sec-evidence');
    const sels=sec.querySelectorAll('.cs');const kw=sels[sels.length-1];kw.value='count';fire(kw,'change');await w(300);
    const tools=[...sec.querySelectorAll('tbody tr td:first-child')].map(t=>t.textContent);
    const links=[...sec.querySelectorAll('tbody a')].map(a=>a.href);sec.querySelector('tbody tr').click();await w(200);
    return {tools,links,bk:$('#ir-bkn').textContent,year:sec.querySelector('tbody tr td:nth-child(3)').textContent};`);
  ok("multi-value keyword dropdown (sep) filters", JSON.stringify(r.tools.sort()) === JSON.stringify(["DESeq2", "edgeR"]), r.tools.join(","));
  ok("PMID/DOI link templates", r.links.some(h => h === "https://pubmed.ncbi.nlm.nih.gov/25516281/") && r.links.some(h => h === "https://doi.org/10.1186/s13059-014-0550-8"), r.links.slice(0, 4).join(" "));
  ok("row click adds to basket", r.bk === "1", r.bk);
  ok("year renders without separator", /^\d{4}$/.test(r.year), r.year);
}
ok("no page JS errors", errors.length === 0, errors.join(" || "));
checks.forEach(c => console.log(c[0], c[1], c[2] ? "— " + c[2] : ""));
ws.close(); chrome.kill(); process.exit(checks.some(c => c[0] === "FAIL") ? 1 : 0);
