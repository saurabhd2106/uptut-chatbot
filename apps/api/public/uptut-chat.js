"use strict";var UptutChat=(()=>{var B=Object.defineProperty;var N=Object.getOwnPropertyDescriptor;var R=Object.getOwnPropertyNames;var P=Object.prototype.hasOwnProperty;var U=(t,a)=>{for(var n in a)B(t,n,{get:a[n],enumerable:!0})},j=(t,a,n,r)=>{if(a&&typeof a=="object"||typeof a=="function")for(let e of R(a))!P.call(t,e)&&e!==n&&B(t,e,{get:()=>a[e],enumerable:!(r=N(a,e))||r.enumerable});return t};var z=t=>j(B({},"__esModule",{value:!0}),t);var st={};U(st,{init:()=>O});var S="uptut_chat_session_id",L="uptut_chat_first_seen";function G(){try{let t=localStorage.getItem(S);return t||(t="sess_"+Math.random().toString(36).slice(2,14)+Date.now().toString(36),localStorage.setItem(S,t)),t}catch{return"sess_"+Math.random().toString(36).slice(2,14)+Date.now().toString(36)}}function Y(){try{let t=localStorage.getItem(L);return t||(t=new Date().toISOString(),localStorage.setItem(L,t)),t}catch{return new Date().toISOString()}}function K(){if(typeof window>"u")return{};let t=new URLSearchParams(window.location.search),a={};return["utm_source","utm_medium","utm_campaign","utm_term","utm_content"].forEach(n=>{let r=t.get(n);r&&(a[n]=r)}),a}var q=[{pattern:/\/training\b/i,category:"training"},{pattern:/\/consulting\b/i,category:"consulting"},{pattern:/\/blog\b|\/article\b|\/articles\b/i,category:"article"},{pattern:/\/bootcamp\b/i,category:"bootcamp"},{pattern:/\/assessment\b/i,category:"assessment"},{pattern:/\/roadmap\b/i,category:"roadmap"},{pattern:/\/project\b|\/projects\b/i,category:"project"},{pattern:/\/tutorial\b|\/tutorials\b/i,category:"tutorial"}];function V(t,a){if(a){let n=t.toLowerCase();for(let[r,e]of Object.entries(a))if(n.includes(r.toLowerCase()))return e}for(let{pattern:n,category:r}of q)if(n.test(t))return r;return"unknown"}function _(t){let a=G(),n=Y(),r=typeof window<"u"?window.location.pathname:"",e=K();return{sessionId:a,url:typeof window<"u"?window.location.href:"",title:typeof document<"u"?document.title:void 0,referrer:typeof document<"u"&&document.referrer||void 0,utmSource:e.utm_source,utmMedium:e.utm_medium,utmCampaign:e.utm_campaign,utmTerm:e.utm_term,utmContent:e.utm_content,pathCategory:V(r,t),landingPath:r||void 0,firstSeenAt:n}}var Q=`
.uptut-chat-launcher {
  position: fixed;
  bottom: 24px;
  right: 24px;
  width: 60px;
  height: 60px;
  border-radius: 999px;
  border: none;
  cursor: pointer;
  box-shadow: 0 14px 30px rgba(17, 17, 17, 0.25);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2147483646;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.uptut-chat-launcher:hover {
  transform: translateY(-2px);
  box-shadow: 0 18px 34px rgba(17, 17, 17, 0.28);
}
.uptut-chat-launcher svg { width: 30px; height: 30px; }
.uptut-chat-panel {
  position: fixed;
  bottom: 96px;
  right: 24px;
  width: 390px;
  max-width: calc(100vw - 36px);
  height: 560px;
  max-height: calc(100vh - 120px);
  border-radius: 12px;
  border: 1px solid #ececec;
  box-shadow: 0 22px 52px rgba(17, 17, 17, 0.2);
  display: flex;
  flex-direction: column;
  z-index: 2147483645;
  overflow: hidden;
  font-family: Inter, system-ui, -apple-system, sans-serif;
}
.uptut-chat-panel.hidden { display: none !important; }
.uptut-chat-header {
  padding: 14px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
}
.uptut-chat-header-left {
  display: flex;
  align-items: center;
  gap: 10px;
}
.uptut-chat-avatar {
  width: 34px;
  height: 34px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 14px;
}
.uptut-chat-header-meta {
  display: flex;
  flex-direction: column;
  line-height: 1.2;
}
.uptut-chat-header-title {
  font-size: 15px;
  font-weight: 700;
}
.uptut-chat-header-subtitle {
  font-size: 12px;
  opacity: 0.9;
}
.uptut-chat-status-dot {
  display: inline-block;
  width: 7px;
  height: 7px;
  border-radius: 999px;
  background: #22c55e;
  margin-right: 5px;
}
.uptut-chat-close {
  width: 28px;
  height: 28px;
  border: none;
  border-radius: 999px;
  background: transparent;
  color: inherit;
  cursor: pointer;
  font-size: 18px;
  line-height: 1;
}
.uptut-chat-close:hover {
  background: rgba(255, 255, 255, 0.14);
}
.uptut-chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.uptut-chat-msg { max-width: 85%; }
.uptut-chat-msg.user { align-self: flex-end; }
.uptut-chat-msg.assistant { align-self: flex-start; }
.uptut-chat-msg-bubble {
  padding: 10px 14px;
  border-radius: 14px;
  font-size: 14px;
  line-height: 1.45;
  word-break: break-word;
}
.uptut-chat-msg.user .uptut-chat-msg-bubble { border-bottom-right-radius: 4px; }
.uptut-chat-msg.assistant .uptut-chat-msg-bubble { border-bottom-left-radius: 4px; }
.uptut-chat-input-row {
  padding: 12px 12px 14px;
  flex-shrink: 0;
  display: flex;
  gap: 8px;
  align-items: flex-end;
  border-top: 1px solid #efefef;
}
.uptut-chat-input-row textarea {
  flex: 1;
  min-height: 44px;
  max-height: 124px;
  padding: 11px 14px;
  border-radius: 12px;
  border: 1px solid #e2e2e2;
  font-size: 14px;
  line-height: 1.35;
  font-family: inherit;
  resize: none;
}
.uptut-chat-input-row textarea:focus { outline: none; }
.uptut-chat-send {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.uptut-chat-send svg { width: 20px; height: 20px; }
.uptut-chat-typing {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: #636363;
  margin-top: 2px;
}
.uptut-chat-typing-dots {
  display: inline-flex;
  gap: 4px;
}
.uptut-chat-typing-dots span {
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: #9ca3af;
  animation: uptut-dot-bounce 1.1s infinite ease-in-out;
}
.uptut-chat-typing-dots span:nth-child(2) { animation-delay: 0.12s; }
.uptut-chat-typing-dots span:nth-child(3) { animation-delay: 0.24s; }
.uptut-chat-booking-link {
  color: inherit;
  font-weight: 600;
  text-decoration: none;
}
.uptut-chat-booking-link:hover {
  text-decoration: underline;
}
@keyframes uptut-dot-bounce {
  0%, 80%, 100% { transform: translateY(0); opacity: 0.45; }
  40% { transform: translateY(-4px); opacity: 1; }
}
`,X='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H5.17L4 17.17V4h16v12z"/></svg>',W='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>',J={launcherBg:"#C88889",headerBg:"#5D6E5C",headerText:"#FFFFFF",avatarBg:"#C88889",avatarText:"#FFFFFF",panelBg:"#FFFFFF",userBubble:"#C88889",userText:"#FFFFFF",assistantBubble:"#EFF3EF",assistantText:"#2A312A",inputBg:"#FFFFFF",inputBorder:"#C9D2C8",inputFocus:"#5D6E5C",sendBg:"#C88889",sendIcon:"#FFFFFF",typingDot:"#5D6E5C"},Z={launcherBg:"#C88889",headerBg:"#C88889",headerText:"#FFFFFF",avatarBg:"#5D6E5C",avatarText:"#FFFFFF",panelBg:"#121212",userBubble:"#C88889",userText:"#FFFFFF",assistantBubble:"#2F3A2F",assistantText:"#F3F4F6",inputBg:"#1C1C1C",inputBorder:"#465446",inputFocus:"#5D6E5C",sendBg:"#C88889",sendIcon:"#FFFFFF",typingDot:"#5D6E5C"},tt=/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;function et(t){if(typeof t!="string"||!t.trim())return;let a=t.trim();if(tt.test(a))return a}function nt(t,a){let n=t.replace("#",""),r=n.length===3?n.split("").map(s=>s+s).join(""):n,e=parseInt(r.slice(0,2),16),c=parseInt(r.slice(2,4),16),u=parseInt(r.slice(4,6),16);return`rgba(${e}, ${c}, ${u}, ${a})`}function D(t,a){if(typeof document>"u")return;let n="uptut-chat-styles";if(document.getElementById(n))return;let r=et(a),e=t==="dark"?Z:{...J,...r?{launcherBg:r,avatarBg:r,userBubble:r,sendBg:r}:{}},c=nt(e.inputFocus,.2),u=document.createElement("style");u.id=n,u.textContent=Q+`
  .uptut-chat-launcher { background: ${e.launcherBg}; color: #fff; }
  .uptut-chat-panel { background: ${e.panelBg}; }
  .uptut-chat-header { background: ${e.headerBg}; color: ${e.headerText}; }
  .uptut-chat-avatar { background: ${e.avatarBg}; color: ${e.avatarText}; }
  .uptut-chat-msg.user .uptut-chat-msg-bubble { background: ${e.userBubble}; color: ${e.userText}; }
  .uptut-chat-msg.assistant .uptut-chat-msg-bubble { background: ${e.assistantBubble}; color: ${e.assistantText}; }
  .uptut-chat-input-row textarea { background: ${e.inputBg}; border-color: ${e.inputBorder}; }
  .uptut-chat-input-row textarea:focus { border-color: ${e.inputFocus}; box-shadow: 0 0 0 2px ${c}; }
  .uptut-chat-send { background: ${e.sendBg}; color: ${e.sendIcon}; }
  .uptut-chat-typing-dots span { background: ${e.typingDot}; }
  `,document.head.appendChild(u)}function M(t,a){let n=document.createElement("button");return n.className="uptut-chat-launcher",n.setAttribute("aria-label","Open chat"),n.innerHTML=X,a==="bottom-left"&&(n.style.left="24px",n.style.right="auto"),n.addEventListener("click",t),n}function A(t,a,n,r){let e=document.createElement("div");e.className="uptut-chat-panel hidden",n==="bottom-left"&&(e.style.left="24px",e.style.right="auto");let c=document.createElement("div");c.className="uptut-chat-header";let u=document.createElement("div");u.className="uptut-chat-header-left";let s=document.createElement("div");s.className="uptut-chat-avatar",s.textContent="S";let i=document.createElement("div");i.className="uptut-chat-header-meta";let F=document.createElement("div");F.className="uptut-chat-header-title",F.textContent=t;let l=document.createElement("div");l.className="uptut-chat-header-subtitle",l.innerHTML='<span class="uptut-chat-status-dot"></span>Uptut Team',i.appendChild(F),i.appendChild(l),u.appendChild(s),u.appendChild(i);let d=document.createElement("button");d.className="uptut-chat-close",d.setAttribute("type","button"),d.setAttribute("aria-label","Close chat"),d.textContent="\xD7",d.addEventListener("click",r),c.appendChild(u),c.appendChild(d);let p=document.createElement("div");p.className="uptut-chat-messages";let h=document.createElement("div");h.className="uptut-chat-input-row";let m=document.createElement("textarea");m.placeholder="Type your message...",m.rows=1;let g=document.createElement("button");g.className="uptut-chat-send",g.setAttribute("aria-label","Send"),g.innerHTML=W;function y(){let x=m.value.trim();x&&(a(x),m.value="")}return g.addEventListener("click",y),m.addEventListener("keydown",x=>{x.key==="Enter"&&!x.shiftKey&&(x.preventDefault(),y())}),h.appendChild(m),h.appendChild(g),e.appendChild(c),e.appendChild(p),e.appendChild(h),{root:e,messagesEl:p,inputEl:m}}function E(t,a,n){let r=document.createElement("div");r.className=`uptut-chat-msg ${a}`;let e=document.createElement("div");e.className="uptut-chat-msg-bubble",e.textContent=n,r.appendChild(e),t.appendChild(r),t.scrollTop=t.scrollHeight}function v(t,a){let n=t.querySelector(".uptut-chat-typing");a?(n||(n=document.createElement("div"),n.className="uptut-chat-typing",n.innerHTML='Somya is typing <span class="uptut-chat-typing-dots"><span></span><span></span><span></span></span>',t.appendChild(n)),t.scrollTop=t.scrollHeight):n&&n.remove()}function at(t){try{return new URL(t,"https://dummy.invalid").protocol==="https:"}catch{return!1}}function I(t,a){if(!at(a))return;let n=document.createElement("div");n.className="uptut-chat-msg assistant";let r=document.createElement("div");r.className="uptut-chat-msg-bubble";let e=document.createElement("a");e.href=a,e.target="_blank",e.rel="noopener noreferrer",e.textContent="Book a call",e.className="uptut-chat-booking-link",r.appendChild(e),n.appendChild(r),t.appendChild(n),t.scrollTop=t.scrollHeight}var rt="",ot=4*60*1e3;function O(t={}){let a=(t.apiBase??rt).replace(/\/$/,""),n=t.theme??"light",r=t.position??"bottom-right",e=t.primaryColor,c=typeof t.autoOpenDelayMs=="string"?Number(t.autoOpenDelayMs):t.autoOpenDelayMs,u=typeof c=="number"&&Number.isFinite(c)?Math.max(0,Math.floor(c)):null;D(n,e);let s,i,F,l=!1,d=!1,p=null,h=null,m=0,g=[];function y(){return _(t.pathCategoryMap)}async function x(){let b=Date.now();if(!h||b-m>ot)try{let o=await fetch(`${a}/api/widget-token`,{method:"GET",credentials:"same-origin"});if(o.ok){let C=await o.json();C.token&&(h=C.token,m=b)}}catch{}let w=y(),f={"Content-Type":"application/json"};return h&&(f["X-Uptut-Widget-Token"]=h),w.sessionId&&(f["X-Uptut-Session-Id"]=w.sessionId),f}async function $(b){if(i){E(i,"user",b),t.onMessage?.("user",b),g.push({role:"user",content:b}),v(i,!0);try{let w=await x(),f=await fetch(`${a}/api/chat`,{method:"POST",headers:w,body:JSON.stringify({message:b,context:y(),history:g.slice(0,-1)})});if(f.status===401&&(h=null),!f.ok)throw await f.text(),new Error("REQUEST_FAILED");let o=await f.json();if(o.error)throw new Error(o.error);v(i,!1),o.reply&&(E(i,"assistant",o.reply),g.push({role:"assistant",content:o.reply}),t.onMessage?.("assistant",o.reply)),o.bookingUrl&&I(i,o.bookingUrl),o.qualified&&o.lead&&t.onQualifiedLead&&t.onQualifiedLead(o.lead)}catch{v(i,!1),E(i,"assistant","Sorry, I couldn't get a response. Please try again.")}}}let T=A("Somya",$,r,()=>{l=!1,s.classList.add("hidden")});s=T.root,i=T.messagesEl,F=T.inputEl;async function k(){if(!(g.length>0))try{let b=await x(),w=y(),f=new URLSearchParams({pathCategory:w.pathCategory??"unknown",sessionId:w.sessionId??""}),o=await fetch(`${a}/api/chat/opening?${f}`,{method:"GET",headers:b});if(o.status===401&&(h=null),o.ok){let C=await o.json();C.message&&(E(i,"assistant",C.message),g.push({role:"assistant",content:C.message}))}}catch{}}let H=M(()=>{if(l){l=!1,s.classList.add("hidden");return}l=!0,d=!0,p!==null&&(window.clearTimeout(p),p=null),s.classList.remove("hidden"),k(),t.onOpen?.()},r);return document.body.appendChild(s),document.body.appendChild(H),u!==null&&u>0&&(p=window.setTimeout(()=>{p=null,!(l||d)&&(l=!0,d=!0,s.classList.remove("hidden"),k(),t.onOpen?.())},u)),{open:()=>{d=!0,p!==null&&(window.clearTimeout(p),p=null),l=!0,s.classList.remove("hidden"),k(),t.onOpen?.()},close:()=>{l=!1,s.classList.add("hidden")},getContext:y}}typeof window<"u"&&(window.UptutChat={init:O});return z(st);})();
