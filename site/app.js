(() => {

const cfg=window.APP_CONFIG||{},$=id=>document.getElementById(id);
const missing=!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(String(cfg.SUPABASE_URL||""))||!cfg.SUPABASE_ANON_KEY||/INCOLLA_QUI|CONFIGURARE_PROGETTO_DEMO/.test(cfg.SUPABASE_URL+cfg.SUPABASE_ANON_KEY);
let sb,user,alliance,role,memberRank="R1",inviteCode,lang="it",toastTimer,currentPage="home",previousPage="home",returnToApp=false;
let membersCache=[],currentPlayerName="",membersRequest=0;
const dict=window.ACC_APP_DICT;
const t=k=>dict[lang]?.[k]||dict.it[k]||k;

/* v4.46: error messages are mapped to interface language; raw server diagnostics stay in console. */
function localizedDbError(error,fallback="db-generic"){
 const code=String(error?.code||"");
 const message=String(error?.message||"").toLowerCase();
 if(code==="42501"||/permission denied|not authorized|solo il leader|solo r4|solo r5/.test(message))return t("db-permission");
 if(/un r5|second r5|r5.*già presente|r5.*already|one r5/.test(message))return t("db-r5-limit");
 if(/10 r4|limite.*r4|r4.*limit/.test(message))return t("db-r4-limit");
 if(/100 membri|100 players|roster capacity|maximum 100/.test(message))return t("db-capacity");
 if(code==="23505"||/duplicate key|nickname già presente|already exists/.test(message))return t("db-duplicate-name");
 if(code==="23503"||code==="40001"||code==="40P01")return t("db-conflict");
 if(code==="PGRST301"||/jwt expired|invalid jwt/.test(message))return t("db-session");
 return t(fallback);
}
window.ACCLocalizeDbError=localizedDbError;

function setMsg(id,s,bad=false){$(id).textContent=s;$(id).classList.toggle("error",bad)}
function flagSvg(code){
const flags={it:'<svg viewBox="0 0 24 16" aria-hidden="true"><rect width="8" height="16" fill="#009246"/><rect x="8" width="8" height="16" fill="#fff"/><rect x="16" width="8" height="16" fill="#ce2b37"/></svg>',fr:'<svg viewBox="0 0 24 16" aria-hidden="true"><rect width="8" height="16" fill="#002395"/><rect x="8" width="8" height="16" fill="#fff"/><rect x="16" width="8" height="16" fill="#ed2939"/></svg>',en:'<svg viewBox="0 0 24 16" aria-hidden="true"><rect width="24" height="16" fill="#012169"/><path d="M0 0 24 16M24 0 0 16" stroke="#fff" stroke-width="4"/><path d="M0 0 24 16M24 0 0 16" stroke="#c8102e" stroke-width="1.6"/><path d="M12 0v16M0 8h24" stroke="#fff" stroke-width="6"/><path d="M12 0v16M0 8h24" stroke="#c8102e" stroke-width="3"/></svg>',es:'<svg viewBox="0 0 24 16" aria-hidden="true"><rect width="24" height="16" fill="#aa151b"/><rect y="4" width="24" height="8" fill="#f1bf00"/></svg>',de:'<svg viewBox="0 0 24 16" aria-hidden="true"><rect width="24" height="5.34" fill="#000"/><rect y="5.33" width="24" height="5.34" fill="#d00"/><rect y="10.66" width="24" height="5.34" fill="#ffce00"/></svg>'};return flags[code]||flags.it;
}
function langLabel(code){return `<span class="flag-icon">${flagSvg(code)}</span><span>${({it:"IT",fr:"FR",en:"EN",es:"ES",de:"DE"})[code]||"IT"}</span>`}
function initLanguageControls(){["lang","lang-app"].forEach(id=>{const select=$(id);if(!select||select.dataset.customized)return;select.dataset.customized="1";select.classList.add("native-lang-hidden");const wrap=document.createElement("div");wrap.className="language-picker";wrap.dataset.for=id;const current=document.createElement("button");current.type="button";current.className="language-current";current.setAttribute("aria-label",({it:"Seleziona lingua",fr:"Choisir la langue",en:"Select language",es:"Seleccionar idioma",de:"Sprache auswählen"})[lang]||"Select language");const menu=document.createElement("div");menu.className="language-options hidden";["it","fr","en","es","de"].forEach(code=>{const option=document.createElement("button");option.type="button";option.className="language-option";option.innerHTML=langLabel(code);option.addEventListener("click",()=>{select.value=code;select.dispatchEvent(new Event("change",{bubbles:true}));menu.classList.add("hidden")});menu.append(option)});current.addEventListener("click",()=>{document.querySelectorAll(".language-options").forEach(m=>{if(m!==menu)m.classList.add("hidden")});menu.classList.toggle("hidden")});wrap.append(current,menu);select.parentNode.insertBefore(wrap,select);});document.addEventListener("click",e=>{if(!e.target.closest(".language-picker"))document.querySelectorAll(".language-options").forEach(m=>m.classList.add("hidden"))});refreshLanguageControls();}
function refreshLanguageControls(){document.querySelectorAll(".language-picker").forEach(w=>{const select=$(w.dataset.for);if(!select)return;const current=w.querySelector(".language-current");if(current){current.innerHTML=langLabel(select.value||lang)+`<span class="lang-chevron">▾</span>`;current.setAttribute("aria-label",({it:"Seleziona lingua",fr:"Choisir la langue",en:"Select language",es:"Seleccionar idioma",de:"Sprache auswählen"})[select.value||lang]||"Select language")}w.querySelectorAll(".language-option").forEach((b,i)=>{const code=["it","fr","en","es","de"][i];b.classList.toggle("active",code===(select.value||lang));b.setAttribute("aria-label",({it:"Italiano",fr:"Français",en:"English",es:"Español",de:"Deutsch"})[code])})})}
function cleanVisibleNewlines(root=document.body){
 const fix=s=>String(s).replace(/\\\\n/g," ").replace(/\\n/g," ").replace(/\\\/n/g," ").replace(/\/n/g," ").replace(/[\r\n]+/g," ").replace(/\s{2,}/g," ").trim();
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let node;
 while((node=walker.nextNode())){if(/\\n|\\\/n|\/n|[\r\n]/.test(node.nodeValue))node.nodeValue=fix(node.nodeValue)}
 root.querySelectorAll?.("[aria-label],[title],option").forEach(el=>{for(const attr of ["aria-label","title"]){if(el.hasAttribute(attr))el.setAttribute(attr,fix(el.getAttribute(attr)))}})
}

function applyLocalizedAttributes(){document.querySelectorAll("[data-aria-t]").forEach(el=>el.setAttribute("aria-label",t(el.dataset.ariaT)));document.querySelectorAll("[data-placeholder-t]").forEach(el=>el.placeholder=t(el.dataset.placeholderT));}
function applyLang(){document.documentElement.lang=lang;["lang","lang-app"].forEach(id=>{if($(id))$(id).value=lang});document.querySelectorAll("[data-t]").forEach(e=>{const value=String(t(e.dataset.t)??"");e.textContent=value.replace(/\\n|\\\/n|\/n|[\r\n]+/g," ").replace(/\s{2,}/g," ").trim()});cleanVisibleNewlines();document.querySelectorAll("[data-title-t]").forEach(e=>e.title=t(e.dataset.titleT));refreshLanguageControls();applyLocalizedAttributes();document.querySelectorAll("[data-player-name-placeholder]").forEach(e=>{e.placeholder=t("player-name-placeholder")});if(membersCache.length)renderMembers();if(user)syncAccountSecurityUI(user);for(const module of [window.ACCRoster,window.ACCJoinRequests,window.ACCDS,window.ACCLineups,window.ACCTrains,window.ACCPush]){try{module?.translate?.()}catch(err){console.warn("ACC translation module warning",err)}}document.dispatchEvent(new CustomEvent("acc:language-changed",{detail:{language:lang}}));accRefreshArmsRace();accRefreshAllianceVS();window.ACCShinyTasks?.render(document.getElementById("acc-shiny-tasks"),{sb:()=>sb,allianceId:()=>alliance?.id,server:()=>alliance?.server_number,rank:()=>memberRank,lang:()=>lang});window.ACCWeeklyEvents?.renderToday(document.getElementById("acc-weekly-today"),accCalendarOpts());if(currentPage==='calendar')window.ACCWeeklyEvents?.renderCalendar(document.getElementById('acc-weekly-calendar'),accCalendarOpts());}
function setLang(v){
  if(!dict[v])return;
  lang=v;
  try{localStorage.setItem("acc_demo_language",v)}catch{}
  applyLang();
  accRenderHomeWorkspace();
  if(!$("app").classList.contains("hidden")){
    $("page-title").textContent=t(currentPage==="invite"?"invite-title":currentPage==="alliances"?"switch":currentPage);
    const key=({home:"home-kicker",invite:"invite-kicker",ds:"ds-kicker",registrations:"reg-kicker",lineups:"lineup-kicker",strategies:"strategy-kicker",history:"history-kicker",members:"members-kicker",rankings:"rankings-kicker",trains:"trains-kicker",notifications:"notifications-kicker",guides:"guides-kicker",settings:"settings-kicker",alliances:"switch-kicker"})[currentPage];if(key)$("kicker").textContent=t(key);
  }
}
function showOnly(id){
  const bootStatus=$("acc-boot-status");if(bootStatus)bootStatus.classList.toggle("hidden",id!=="loading");
  ["auth","onboard","app"].forEach(x=>$(x).classList.toggle("hidden",x!==id));
  const languageWrap=$("language-wrap");
  // Reuse the same picker in login and the onboarding header; no duplicated controls.
  if(id==="onboard")$("onboard-language-slot").append(languageWrap);
  else $("auth-language-slot").append(languageWrap);
  languageWrap.classList.toggle("hidden",id==="app");
}

// Confirmation links must target a stable, allowlisted HTTPS site, not a local dev URL.

function signupConfirmationRedirect(){
  const raw=String(window.APP_CONFIG?.AUTH_REDIRECT_URL||'').trim();
  if(!raw||cfg.AUTH_REDIRECT_VERIFIED!==true)return null;
  try{
    const url=new URL(raw);
    if(url.protocol!=='https:'||!url.hostname||url.username||url.password||url.search||url.hash||
       url.origin!==location.origin||url.hostname.endsWith('.localhost')||url.hostname==='localhost'||/^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|0\.|\[)/.test(url.hostname))return null;
    return url.href;
  }catch(err){return null}
}

const ACC_OAUTH_CATALOG={
  google:{
    labelKey:"oauth-google",
    name:"Google",
    cls:"oauth-btn-google",
    svg:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.87c2.26-2.08 3.57-5.15 3.57-8.64Z"/><path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.95-2.91l-3.87-3a7.17 7.17 0 0 1-10.68-3.77H1.4v3.09A12 12 0 0 0 12 24Z"/><path fill="#FBBC05" d="M5.4 14.32a7.2 7.2 0 0 1 0-4.64V6.59H1.4a12 12 0 0 0 0 10.82l4-3.09Z"/><path fill="#EA4335" d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.23 0 12 0A12 12 0 0 0 1.4 6.59l4 3.09A7.18 7.18 0 0 1 12 4.75Z"/></svg>'
  },
  discord:{
    labelKey:"oauth-discord",
    name:"Discord",
    cls:"oauth-btn-discord",
    svg:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.32 4.37a19.8 19.8 0 0 0-4.89-1.52.07.07 0 0 0-.08.04c-.21.38-.45.87-.61 1.25a18.27 18.27 0 0 0-5.48 0 12.64 12.64 0 0 0-.62-1.25.08.08 0 0 0-.08-.04 19.74 19.74 0 0 0-4.89 1.52.07.07 0 0 0-.03.03C.53 9.05-.32 13.58.1 18.06a.08.08 0 0 0 .03.05 19.9 19.9 0 0 0 5.99 3.03.08.08 0 0 0 .08-.03c.46-.63.87-1.3 1.23-2a.08.08 0 0 0-.04-.11 13.1 13.1 0 0 1-1.87-.89.08.08 0 0 1-.01-.13c.13-.09.25-.19.37-.29a.08.08 0 0 1 .08-.01c3.93 1.79 8.18 1.79 12.06 0a.08.08 0 0 1 .08.01c.12.1.24.2.37.29a.08.08 0 0 1-.01.13c-.6.35-1.22.65-1.87.89a.08.08 0 0 0-.04.11c.36.7.77 1.37 1.22 2a.08.08 0 0 0 .08.03 19.84 19.84 0 0 0 6-3.03.08.08 0 0 0 .03-.05c.5-5.18-.84-9.68-3.55-13.66a.06.06 0 0 0-.03-.03ZM8.02 15.33c-1.18 0-2.16-1.08-2.16-2.42 0-1.33.96-2.42 2.16-2.42 1.21 0 2.18 1.1 2.16 2.42 0 1.34-.96 2.42-2.16 2.42Zm7.97 0c-1.18 0-2.16-1.08-2.16-2.42 0-1.33.96-2.42 2.16-2.42 1.21 0 2.18 1.1 2.16 2.42 0 1.34-.95 2.42-2.16 2.42Z"/></svg>'
  }
};
function configuredOAuthProviders(){
  const list=Array.isArray(window.APP_CONFIG?.OAUTH_PROVIDERS)?window.APP_CONFIG.OAUTH_PROVIDERS:[];
  return [...new Set(list.map(p=>String(p||"").trim().toLowerCase()).filter(p=>Object.prototype.hasOwnProperty.call(ACC_OAUTH_CATALOG,p)))];
}
function renderOAuthButtons(){
  const section=$("oauth-auth-section"),host=$("oauth-providers");
  if(!section||!host)return;
  const providers=configuredOAuthProviders();
  host.replaceChildren();
  section.classList.toggle("hidden",providers.length===0);
  for(const id of providers){
    const meta=ACC_OAUTH_CATALOG[id];
    const btn=document.createElement("button");
    btn.type="button";
    btn.className="oauth-btn "+meta.cls;
    btn.dataset.oauthProvider=id;
    const icon=document.createElement("span");
    icon.className="oauth-icon";
    icon.innerHTML=meta.svg;
    const label=document.createElement("span");
    label.dataset.t=meta.labelKey;
    label.textContent=t(meta.labelKey);
    btn.append(icon,label);
    btn.onclick=()=>startOAuth(id);
    host.append(btn);
  }
}
async function startOAuth(provider){
  if(!sb||!ACC_OAUTH_CATALOG[provider])return;
  const redirectTo=signupConfirmationRedirect();
  if(!redirectTo){setMsg("auth-msg",t("signup-redirect-required"),true);return}
  const buttons=[...document.querySelectorAll(".oauth-btn")];
  if(buttons.some(b=>b.disabled))return;
  buttons.forEach(b=>{b.disabled=true});
  setMsg("auth-msg","");
  try{
    const {error}=await sb.auth.signInWithOAuth({provider,options:{redirectTo}});
    if(error){
      const raw=String(error.message||error.code||"");
      setMsg("auth-msg",/not enabled|unsupported provider|provider.*disabled/i.test(raw)?t("oauth-unavailable"):t("oauth-error"),true);
      buttons.forEach(b=>{b.disabled=false});
    }
  }catch(err){
    setMsg("auth-msg",t("oauth-error"),true);
    buttons.forEach(b=>{b.disabled=false});
  }
}
function userAuthProviders(u){
  const list=Array.isArray(u?.app_metadata?.providers)?u.app_metadata.providers:[];
  const single=u?.app_metadata?.provider?[u.app_metadata.provider]:[];
  const idents=Array.isArray(u?.identities)?u.identities.map(i=>i?.provider).filter(Boolean):[];
  return [...new Set([...list,...single,...idents].map(p=>String(p).toLowerCase()))];
}
function syncAccountSecurityUI(u=user){
  const notice=$("account-oauth-notice"),emailForm=$("account-email-form"),pwdForm=$("account-password-form"),divider=$("account-security-divider");
  if(!notice||!emailForm||!pwdForm)return;
  const providers=userAuthProviders(u);
  const oauthOnly=providers.length>0&&!providers.includes("email");
  if(oauthOnly){
    const names=providers.map(p=>ACC_OAUTH_CATALOG[p]?.name||p).join(", ");
    notice.textContent=t("account-oauth-managed").replaceAll("{provider}",names);
    notice.classList.remove("hidden");
    emailForm.classList.add("hidden");
    pwdForm.classList.add("hidden");
    divider?.classList.add("hidden");
  }else{
    notice.textContent="";
    notice.classList.add("hidden");
    emailForm.classList.remove("hidden");
    pwdForm.classList.remove("hidden");
    divider?.classList.remove("hidden");
  }
}
function authTab(which){
 if(which==="register"&&!$("new-timezone").options.length)window.ACCTimezones?.populate("new-country","new-timezone");
 $("recovery-form").classList.add("hidden");$("oauth-auth-section")?.classList.toggle("hidden",configuredOAuthProviders().length===0);$("forgot-password").classList.toggle("hidden",which!=="login");$("login-form").classList.toggle("hidden",which!=="login");$("register-form").classList.toggle("hidden",which!=="register");$("show-login").classList.toggle("selected",which==="login");$("show-register").classList.toggle("selected",which==="register");setMsg("auth-msg","")}
function moveAllianceFlow(intoApp){
  const flow=$("alliance-flow");
  if(intoApp){
    const host=$("alliance-flow-host");
    if(flow.parentElement!==host)host.append(flow);
  }else{
    const onboard=$("onboard");
    if(flow.parentElement!==onboard)onboard.insertBefore(flow,onboard.querySelector("footer"));
  }
}
const ACC_LAST_KEY="acc_last_alliance_v431", ACC_VIEW_KEY="acc_tab_view_v431";
const ACC_VALID_PAGES=new Set(["home","calendar","ds","registrations","lineups","strategies","history","members","rankings","trains","notifications","guides","settings","invite"]);
function accSaved(key,storage){try{return JSON.parse(storage.getItem(key)||"null")}catch{return null}}
function accRememberAlliance(){if(!user?.id||!alliance?.id)return;try{localStorage.setItem(ACC_LAST_KEY,JSON.stringify({userId:user.id,allianceId:alliance.id}))}catch{}}
function accRememberPage(page){if(!user?.id||!alliance?.id||!ACC_VALID_PAGES.has(page))return;try{sessionStorage.setItem(ACC_VIEW_KEY,JSON.stringify({userId:user.id,allianceId:alliance.id,page}))}catch{}}
// Every selection belongs to one login, even when the same account signs back in.
let allianceRequest=0;
let pendingAllianceChoice=null;
function leaveAlliancePicker(){
  if(pendingAllianceChoice?.())allianceRequest++;
  pendingAllianceChoice=null;
  returnToApp=false;
  setMsg("alliance-choice-msg","");
}
function showAllianceError(err){
  setMsg("alliance-choice-msg",localizedDbError(err,"operation-error"),true);
  $("alliance-choice-msg").scrollIntoView({block:"nearest"});
}
async function selectAllianceChoice(membership){
  const active=beginAllianceRequest();
  pendingAllianceChoice=active;
  setMsg("alliance-choice-msg","");
  try{
    await enterAlliance(membership.alliance_id,membership.role,membership.rank,membership.game_player_name,"home",active);
  }catch(err){
    if(active())showAllianceError(err);
  }finally{
    if(pendingAllianceChoice===active)pendingAllianceChoice=null;
  }
}
function beginAllianceRequest(){
  const request=++allianceRequest,account=user?.id;
  return ()=>Boolean(account&&account===user?.id&&request===allianceRequest);
}
function accClearNavigation(){allianceRequest++;if(rankingProfile)finishRankingProfile(rankingProfile);try{localStorage.removeItem(ACC_LAST_KEY);localStorage.removeItem(ACC_VIEW_KEY);sessionStorage.removeItem(ACC_VIEW_KEY)}catch{}}
function accReloadPage(id){
  // A new launch can inherit a copy of sessionStorage from another tab.
  // Restore only the current history entry or an explicit reload of this tab.
  const navigation=window.performance?.getEntriesByType?.("navigation")?.[0]?.type;
  if(navigation!=="reload"&&navigation!=="back_forward")return "home";
  const state=history.state;
  if(state?.accRoute){
    return state.userId===user?.id&&state.allianceId===id&&ACC_VALID_PAGES.has(state.page)?state.page:"home";
  }
  if(navigation==="reload"){
    const saved=accSaved(ACC_VIEW_KEY,sessionStorage);
    if(saved?.userId===user?.id&&saved.allianceId===id&&ACC_VALID_PAGES.has(saved.page))return saved.page;
  }
  return "home";
}
function showOnboard(){
  setMsg("alliance-choice-msg","");
  $("choices").classList.remove("hidden");
  $("alliance-list-section").classList.toggle("hidden",!$("alliance-cards").children.length);
  $("make-panel").classList.add("hidden");
  $("join-panel").classList.add("hidden");
  if(returnToApp&&alliance){
    moveAllianceFlow(true);
    showOnly("app");
    showPage("alliances");
  }else{
    moveAllianceFlow(false);
    showOnly("onboard");
    $("back-to-app").classList.add("hidden");
  }
}
function choosePanel(which){if(pendingAllianceChoice?.())allianceRequest++;setMsg("alliance-choice-msg","");$("choices").classList.add("hidden");$("alliance-list-section").classList.add("hidden");$("make-panel").classList.toggle("hidden",which!=="make");$("join-panel").classList.toggle("hidden",which!=="join")}
async function getMemberships(){
  const account=user.id, fields="alliance_id,role,rank,game_player_name";
  const read=columns=>sb.from("alliance_memberships").select(columns).eq("user_id",account);
  // One RLS-filtered snapshot for startup. Older schemas may lack the relation.
  let response=await read(fields+",alliance:alliances(id,name,server_number)");
  if(["PGRST200","PGRST201"].includes(response.error?.code))response=await read(fields);
  if(response.error)throw response.error;
  return response.data||[];
}
async function enterAlliance(id,r,rank,playerName="",restorePage="home",active=beginAllianceRequest(),snapshot=null){
  if(!active())return false;
  let response;
  try{
    response=snapshot?.id===id?{data:snapshot}:await sb.from("alliances").select("id,name,server_number").eq("id",id).single();
  }catch(error){
    if(!active())return false;
    throw error;
  }
  if(!active())return false;
  const {data,error}=response;
  if(error)throw error;
  alliance=data;role=r;memberRank=rank||(r==="owner"?"R5":r==="manager"?"R4":"R1");window.ACCRefreshDSAccess?.();accSyncCalendarAccess(false);if(restorePage!=="home"&&ACC_VALID_PAGES.has(restorePage))accRefreshWeeklyEvents();membersRequest++;membersCache=[];window.ACCRoster?.reset();window.ACCWeeklyEvents?.resetEditor?.();window.ACCTrains?.reset();window.ACCDS?.reset();window.ACCLineups?.reset();currentPlayerName=playerName||"";inviteCode=null;inviteRequest++;inviteBusy=false;inviteControls();if(window.ACCTheme)window.ACCTheme.setAlliance(data.id);showOnly("app");document.dispatchEvent(new Event("acc:workspace"));$("alliance-label").textContent=data.name;$("server-label").textContent="Server #"+data.server_number;updateUserLabel();loadEmblem();refreshAllianceSettings();accRememberAlliance();
// During startup restoration, do not overwrite the browser's DS sub-route
// with the temporary default "home" route.
const restoringDS=restorePage==="ds";
if(restoringDS)accRestoringBrowserHistory=true;
try{showPage(ACC_VALID_PAGES.has(restorePage)?restorePage:"home")}
finally{if(restoringDS)accRestoringBrowserHistory=false}
if(restoringDS)window.ACCRestoreDSStep?.();
return true;
}
async function renderAllianceChoices(list,active){
  const cards=$("alliance-cards");cards.replaceChildren();
  let failed=0;
  for(const membership of list){
    const {data:a,error}=membership.alliance?.id===membership.alliance_id?{data:membership.alliance}:await sb.from("alliances").select("id,name,server_number").eq("id",membership.alliance_id).single();
    if(!active())return;
    if(error){failed++;continue}
    if(!a)continue;
    const button=document.createElement("button");button.type="button";button.className="choice";
    const heading=document.createElement("b");heading.textContent=a.name+" · #"+a.server_number;
    const player=document.createElement("span");player.className="alliance-choice-player";
    const playerLabel=document.createElement("span");playerLabel.className="alliance-choice-player-label";playerLabel.textContent=t("member-nickname")+": ";
    const playerValue=document.createElement("strong");playerValue.className="alliance-choice-player-value";
    playerValue.textContent=(membership.game_player_name||"").trim()||t("member-game-unconfirmed");
    player.append(playerLabel,playerValue);
    const rank=document.createElement("small");rank.className="alliance-choice-rank";
    rank.textContent=membership.rank||(membership.role==="owner"?"R5":membership.role==="manager"?"R4":"R1");
    button.append(heading,player,rank);
    button.onclick=()=>selectAllianceChoice(membership);
    cards.append(button);
  }
  if(list.length&&!cards.children.length&&failed===list.length)throw new Error("Alliance lookup temporarily unavailable");
  $("alliance-list-section").classList.toggle("hidden",!cards.children.length);
}
async function afterAuth(u,{restoreView=false}={}){
  $("account-country").dataset.initial="";
  user=u;
  const active=beginAllianceRequest();
  const list=await getMemberships();
  if(!active())return;
  if(list.length===0){returnToApp=false;$("alliance-cards").replaceChildren();showOnboard();return}
  if(!returnToApp){
    const saved=accSaved(ACC_LAST_KEY,localStorage);
    const match=saved?.userId===user?.id?list.find(m=>m.alliance_id===saved.allianceId):null;
    const route=history.state;const routeMatch=route?.accRoute&&route.userId===user.id?list.find(m=>m.alliance_id===route.allianceId):null;
    const target=match||routeMatch||(list.length===1?list[0]:null);
    if(target){
      try{await enterAlliance(target.alliance_id,target.role,target.rank,target.game_player_name,(restoreView?accReloadPage(target.alliance_id):"home"),active,target.alliance);return}
      catch(err){if(err?.code!=="PGRST116")throw err;console.warn("ACC restore failed",err)}
    }
  }
  await renderAllianceChoices(list,active);
  if(active())showOnboard();
}
function refreshAllianceSettings(){
  const input=$("alliance-name-edit"),save=$("alliance-name-save"),readonly=$("alliance-name-readonly"),server=$("alliance-server-locked");
  if(!input||!server)return;
  input.value=alliance?.name||"";
  server.textContent=alliance?.server_number!=null?"#"+alliance.server_number:"#—";
  const canRename=Boolean(alliance&&role==="owner"&&memberRank==="R5");
  input.readOnly=!canRename;
  input.setAttribute("aria-readonly",String(!canRename));
  save.classList.toggle("hidden",!canRename);
  readonly.classList.toggle("hidden",canRename);
  setMsg("alliance-name-msg","");
}
async function saveAllianceName(e){
  e.preventDefault();
  if(!alliance||role!=="owner"||memberRank!=="R5")return;
  const input=$("alliance-name-edit"),button=$("alliance-name-save");
  const name=input.value.replace(/\s+/g," ").trim();
  if(name.length<2||name.length>50){setMsg("alliance-name-msg",t("alliance-settings-invalid"),true);return}
  if(name===alliance.name){setMsg("alliance-name-msg",t("alliance-settings-saved"));return}
  button.disabled=true;
  try{
    if(!confirm(settingsText()[6]+'\n'+alliance.name+' → '+name))return;
    const {data,error}=await sb.rpc("acc_rename_alliance",{p_alliance_id:alliance.id,p_new_name:name});
    if(error)throw error;
    const updated=Array.isArray(data)?data[0]:data;
    if(!updated?.id||updated.id!==alliance.id)throw new Error(t("operation-error"));
    alliance={...alliance,name:updated.name};
    $("alliance-label").textContent=updated.name;
    input.value=updated.name;
    // Do not update server_number: it is immutable by design.
    setMsg("alliance-name-msg",t("alliance-settings-saved"));
  }catch(err){console.error("Alliance rename failed:",err);setMsg("alliance-name-msg",localizedDbError(err,"operation-error"),true)}
  finally{button.disabled=false}
}
function emblemKey(){return alliance?.id?`acc-emblem-${alliance.id}`:null}
function defaultEmblem(){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 4 5v6c0 5 3.5 8.5 8 11 4.5-2.5 8-6 8-11V5z"/><path d="m8 12 2.5 2.5L16 9"/></svg>'}
const SAFE_EMBLEM_MIMES=new Set(["image/png","image/jpeg","image/webp"]);
const SAFE_EMBLEM_DATA_RE=/^data:image\/(png|jpe?g|webp);base64,/i;
function applyEmblem(src){const safe=typeof src==="string"&&SAFE_EMBLEM_DATA_RE.test(src)?src:null;[ $("alliance-emblem"), $("emblem-preview") ].forEach(el=>{if(!el)return;if(safe){const img=document.createElement("img");img.src=safe;img.alt=t("emblemAlt");el.replaceChildren(img)}else el.innerHTML=defaultEmblem()})}
function loadEmblem(){
 const file=$('emblem-file');delete file.dataset.pending;file.value='';
 $('save-emblem').disabled=true;
 const key=emblemKey();let src=null;try{src=key?localStorage.getItem(key):null}catch{}applyEmblem(src)}
function setupEmblem(){const file=$("emblem-file");if(!file)return;
 $("save-emblem").disabled=true;
 file.onchange=()=>{
 const f=file.files?.[0],key=emblemKey();
 delete file.dataset.pending;$('save-emblem').disabled=true;
 let saved=null;try{saved=localStorage.getItem(key)}catch{}
 applyEmblem(saved);
 if(!f)return;if(!SAFE_EMBLEM_MIMES.has(String(f.type||"").toLowerCase())){alert(t("emblem-format-error"));delete file.dataset.pending;file.value="";return}if(f.size>1024*1024){alert(t("emblem-upload-error"));delete file.dataset.pending;file.value="";return}const reader=new FileReader();reader.onload=()=>{const res=String(reader.result||"");if(!SAFE_EMBLEM_DATA_RE.test(res)){alert(t("emblem-format-error"));delete file.dataset.pending;file.value="";return}if(file.files[0]!==f||emblemKey()!==key)return;file.dataset.pending=res;
 const img=document.createElement('img');img.src=res;img.alt=t('emblemAlt');$('emblem-preview').replaceChildren(img);$('save-emblem').disabled=false};reader.readAsDataURL(f)};$("save-emblem").onclick=()=>{const key=emblemKey(),src=file.dataset.pending;if(!key||!src||!SAFE_EMBLEM_DATA_RE.test(src))return;try{localStorage.setItem(key,src);loadEmblem();delete file.dataset.pending;file.value="";alert(t("emblem-save-success"))}catch{alert(t("emblem-storage-error"))}};$("remove-emblem").onclick=()=>{if(!confirm(settingsText()[5]))return;const key=emblemKey();if(key)try{localStorage.removeItem(key)}catch{}delete file.dataset.pending;file.value="";loadEmblem()}}

function updateUserLabel(){
  window.ACCTrains?.refreshAccess?.();
  const label=$("user-label");
  const myself=membersCache.find(m=>m.user_id===user?.id);
  if(label)label.textContent=(myself?.game_player_name||currentPlayerName||user?.email||"")+" · "+memberRank;
}
function buildMember(tag,cls,content){const el=document.createElement(tag);if(cls)el.className=cls;if(content!==undefined)el.textContent=content;return el}
function renderMembers(){
  const renderedAlliance=alliance?.id;
  const wrap=$("member-list");if(!wrap)return;wrap.replaceChildren();
  $("member-total").textContent=membersCache.length+" "+t("member-count");
  const canEdit=role==="owner"||role==="manager";
  $("leave-alliance").classList.toggle("hidden",role==="owner");
  $("owner-leave-note").classList.toggle("hidden",role!=="owner");
  for(const m of membersCache){
    const item=buildMember("div","member-row");
    const data=buildMember("div","member-identity");
    data.append(buildMember("strong","member-display-name",m.display_name));
    if(!m.game_player_name)data.append(buildMember("small","member-unconfirmed",t("member-game-unconfirmed")));
    if(m.user_id===user.id)data.append(buildMember("small","member-you",t("member-self")));
    const controls=buildMember("div","member-controls");
    controls.append(buildMember("span","member-rank-pill",String(m.rank||"R1")));
    if(canEdit&&m.user_id!==user.id&&m.rank!=="R5"){
      const selector=buildMember("select","member-rank-select");selector.setAttribute("aria-label",t("member-rank")+" · "+m.display_name);
      for(const r of ["R1","R2","R3","R4"]){const option=new Option(r,r);selector.add(option)}
      selector.value=m.rank||"R1";
      selector.onchange=async()=>{
        const previous=m.rank,newRank=selector.value;
        if(newRank===previous)return;
        if(!confirm(t("member-rank-confirm").replace("{name}",m.display_name).replace("{rank}",newRank))){selector.value=previous;return}
        selector.disabled=true;setMsg("members-msg","");
        try{
          const {error}=await sb.rpc("acc_set_member_rank",{p_alliance_id:renderedAlliance,p_target_user_id:m.user_id,p_new_rank:newRank});
          if(renderedAlliance!==alliance?.id)return;
            if(error)throw error;
          await loadMembers();setMsg("members-msg",t("member-rank-saved"));
        }catch(err){console.error("Cambio rango fallito:",err);selector.disabled=false;selector.value=previous;setMsg("members-msg",localizedDbError(err,"operation-error"),true)}
      };
      controls.append(selector);
    }
    if(canEdit||m.user_id===user.id){
      const editingSelf=m.user_id===user.id;
      const edit=buildMember("button",editingSelf?"secondary member-edit-name member-edit-self":"secondary member-edit-name",editingSelf?"✎":t("member-edit-name"));edit.type="button";
      edit.title=t("member-edit-name");
      edit.setAttribute("aria-label",t("member-edit-name")+" · "+m.display_name);
      edit.onclick=()=>{
        edit.classList.add("hidden");
        const editor=buildMember("div","member-name-inline-editor");
        const input=buildMember("input","member-edit-input");input.type="text";input.maxLength=64;input.value=m.game_player_name||"";
        input.setAttribute("aria-label",t("game-player-name")+" · "+m.display_name);
        const save=buildMember("button","secondary",t("member-edit-save"));save.type="button";
        const cancel=buildMember("button","secondary",t("member-edit-cancel"));cancel.type="button";
        cancel.onclick=()=>{editor.remove();edit.classList.remove("hidden")};
        const submit=async()=>{
          const proposed=normalisePlayerName(input.value);
          if(!isValidPlayerName(proposed)){setMsg("members-msg",t("player-name-required"),true);input.focus();return}
          if(proposed===(m.game_player_name||"")){cancel.click();return}
          save.disabled=true;cancel.disabled=true;
          try{
            const {error}=await sb.rpc("acc_set_game_player_name",{p_alliance_id:renderedAlliance,p_target_user_id:m.user_id,p_new_name:proposed});
            if(renderedAlliance!==alliance?.id)return;
            if(error)throw error;
            await loadMembers();setMsg("members-msg",t("member-edit-saved"));
          }catch(err){setMsg("members-msg",localizedDbError(err,"operation-error"),true);save.disabled=false;cancel.disabled=false}
        };
        save.onclick=submit;input.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault()}else if(e.key==="Escape")cancel.click()};
        editor.append(input,save,cancel);item.append(editor);input.focus();
      };
      controls.append(edit);
    }
    item.append(data,controls);wrap.append(item);
  }
  if(!membersCache.length)wrap.append(buildMember("p","muted",t("member-empty")));
  $("rank-permissions-note").textContent=canEdit?"":t("member-rank-readonly");
}
async function loadMembers(){
  if(!alliance?.id||!user)return;
  setMsg("members-msg","");
  const currentAlliance=alliance.id,request=++membersRequest;
  const {data,error}=await sb.rpc("acc_list_members_v2",{p_alliance_id:currentAlliance});
  if(request!==membersRequest||currentAlliance!==alliance?.id)return;
  if(error){window.ACCRoster?.setAccounts(membersCache,{error:true});$("member-list").replaceChildren();$("member-total").textContent="0";console.error("Lettura membri non riuscita:",error);setMsg("members-msg",localizedDbError(error,"member-load-error"),true);return}
  membersCache=data||[];
  const self=membersCache.find(m=>m.user_id===user.id);
  if(self){currentPlayerName=self.game_player_name||"";memberRank=self.rank;role=memberRank==="R5"?"owner":memberRank==="R4"?"manager":"viewer";updateUserLabel();inviteControls();window.ACCRefreshDSAccess?.();accSyncCalendarAccess()}
  renderMembers();window.ACCRoster?.setAccounts(membersCache);
}
function normalisePlayerName(value){return String(value||"").trim().replace(/\s+/g," ")}
function isValidPlayerName(value){return value.length>=1&&[...value].length<=64&&!/[\x00-\x1f\x7f]/.test(value)}
async function leaveCurrentAlliance(){
  if(!alliance||role==="owner")return;
  if(!confirm(t("member-leave-confirm")))return;
  const button=$("leave-alliance");button.disabled=true;
  try{
    const {error}=await sb.rpc("acc_leave_alliance",{p_alliance_id:alliance.id});if(error)throw error;
    // Leaving invalidates the previously selected alliance and its page.
    accClearNavigation();
    alliance=null;role=null;memberRank="R1";membersRequest++;membersCache=[];window.ACCRoster?.reset();window.ACCWeeklyEvents?.resetEditor?.();window.ACCTrains?.reset();window.ACCDS?.reset();window.ACCLineups?.reset();currentPlayerName="";inviteCode=null;returnToApp=false;
    await afterAuth(user);
  }catch(err){console.error("Abbandono alleanza non riuscito:",err);setMsg("members-msg",localizedDbError(err,"operation-error"),true)}
  finally{button.disabled=false}
}

// ACC v5.78: A predictable navigation tree, independent of previously visited modules.
// Main modules have Home as their parent. DS screens have the DS menu as parent.
let accRestoringBrowserHistory=false;
function accRouteState(page){return {accRoute:true,page,userId:user?.id||null,allianceId:alliance?.id||null,dsStep:page==="ds"?"menu":null}}
function accRecordBrowserRoute(page){
  if(accRestoringBrowserHistory||!user?.id||!alliance?.id||!ACC_VALID_PAGES.has(page))return;
  const state=history.state;
  const sameAlliance=state?.accRoute&&state.userId===user.id&&state.allianceId===alliance.id;
  if(sameAlliance&&state.page===page)return;
  // Keep one Home entry as a browser Back destination, not a list of visited modules.
  if(!sameAlliance){history.replaceState(accRouteState("home"),"",location.href);if(page!=="home")history.pushState(accRouteState(page),"",location.href);return;}
  if(page==="home"){history.replaceState(accRouteState("home"),"",location.href);return;}
  if(currentPage==="home")history.pushState(accRouteState(page),"",location.href);
  else history.replaceState(accRouteState(page),"",location.href);
}
// Ranking profiles are a modal on the existing list, not a detour through Members.
let rankingProfile=null,rankingProfileSerial=0;
const rankingProfileWords={
 it:['Caricamento profilo…','Non riesco ad aprire il profilo. Riprova.'],
 en:['Loading profile…','Could not open the profile. Please retry.'],
 fr:['Chargement du profil…','Impossible d’ouvrir le profil. Réessaie.'],
 es:['Cargando perfil…','No se pudo abrir el perfil. Inténtalo de nuevo.'],
 de:['Profil wird geladen…','Profil konnte nicht geöffnet werden. Bitte erneut versuchen.']
};
function finishRankingProfile(state,{restoreFocus=false,keepNotice=false}={}){
 if(rankingProfile!==state)return;
 rankingProfile=null;
 if(!keepNotice&&state.notice)state.notice.textContent="";
 if(state.opened)window.ACCRoster?.closeProfile?.(false);
 if(state.app)state.app.inert=state.wasInert;
 if(restoreFocus)requestAnimationFrame(()=>{
  if(currentPage!=="rankings"||state.userId!==user?.id||state.allianceId!==alliance?.id||rankingProfile)return;
  window.scrollTo({top:state.scrollY,behavior:"instant"});
  const target=state.trigger.isConnected?state.trigger:$("acc-ranking-player-search");
  target?.focus({preventScroll:true});
 });
}
function closeRankingProfile(state){
 if(rankingProfile!==state)return;
 if(state.entry&&history.state?.rankingProfile===state.entry){
  if(!state.closing){state.closing=true;history.back();}
 }else finishRankingProfile(state,{restoreFocus:true});
}
async function openRankingProfile(id,trigger){
 if(currentPage!=="rankings"||!user?.id||!alliance?.id||!id||!trigger?.isConnected||rankingProfile)return;
 const state={trigger,scrollY:window.scrollY,userId:user.id,allianceId:alliance.id,entry:null,opened:false,closing:false};
 rankingProfile=state;
 const current=()=>rankingProfile===state&&currentPage==="rankings"&&user?.id===state.userId&&alliance?.id===state.allianceId&&trigger.isConnected;
 const words=rankingProfileWords[lang]||rankingProfileWords.it;
 const notice=$("acc-ranking-root")?.querySelector("#acc-train-message");state.notice=notice;
 if(notice)notice.textContent=words[0];
 try{
  await window.ACCRoster?.openProfile?.(id,{
   standalone:true,isCurrent:current,
   onOpen(){
    if(!current())return;
    state.opened=true;
    state.app=$("app");state.wasInert=Boolean(state.app?.inert);
    if(state.app)state.app.inert=true;
    state.entry=++rankingProfileSerial;
    const base=accRouteState("rankings");
    history.replaceState(base,"",location.href);
    history.pushState({...base,rankingProfile:state.entry},"",location.href);
    if(notice)notice.textContent="";
   },
   onClose:()=>closeRankingProfile(state)
  });
 }catch(error){console.warn("ACC ranking profile",error?.message);}
 if(!state.opened&&rankingProfile===state){
  if(current()&&notice)notice.textContent=words[1];
  finishRankingProfile(state,{restoreFocus:current(),keepNotice:current()});
 }
}
window.ACCOpenRankingProfile=openRankingProfile;
window.addEventListener("popstate",event=>{
  if(!user?.id||!alliance?.id||$("app")?.classList.contains("hidden"))return;
  const state=event.state;
  const valid=state?.accRoute&&state.userId===user.id&&state.allianceId===alliance.id&&ACC_VALID_PAGES.has(state.page);
  const page=valid?state.page:"home";
  if(currentPage==="rankings"&&page==="rankings"&&(rankingProfile||state.rankingProfile)){
    if(rankingProfile)finishRankingProfile(rankingProfile,{restoreFocus:true});
    if(state.rankingProfile)history.replaceState(accRouteState("rankings"),"",location.href);
    return;
  }
  if(rankingProfile)finishRankingProfile(rankingProfile);
  // Within DS, let the DS controller restore its own step. Never open a previously
  // visited unrelated section when using the browser's Back button or edge swipe.
  const stayInDS=currentPage==="ds"&&page==="ds";
  const destination=stayInDS?"ds":"home";
  accRestoringBrowserHistory=true;
  try{
    if(destination!==page)history.replaceState(accRouteState(destination),"",location.href);
    showPage(destination);
  }finally{accRestoringBrowserHistory=false}
});
function accGoBack(){
  if(currentPage==="rankings"&&rankingProfile){closeRankingProfile(rankingProfile);return;}
  if(currentPage==="ds"&&window.ACCDSBackToMenu?.())return;
  // All other in-app pages, including Members, Rankings, Trains, Calendar,
  // Notifications and Settings, return directly to Home.
  showPage("home");
}
let accSidebarScrollY=null;
function accSetSidebarOpen(open){
  const side=$("sidebar");if(!side)return;
  if(open && accSidebarScrollY===null){
    accSidebarScrollY=window.scrollY;
    document.body.style.position="fixed";
    document.body.style.top=`-${accSidebarScrollY}px`;
    document.body.style.left="0";
    document.body.style.right="0";
    document.body.style.width="100%";
  }
  const hadFocus=side.contains(document.activeElement);
  side.inert=!open && innerWidth<1000;
  side.classList.toggle("open",open);
  if(open)$("close-menu")?.focus({preventScroll:true});
  else if(hadFocus||accSidebarScrollY!==null)$("open-menu")?.focus({preventScroll:true});
  document.body.classList.toggle("sidebar-open",open);
  $("open-menu")?.setAttribute("aria-expanded",String(open));
  $("sidebar-backdrop")?.classList.toggle("hidden",!open);
  if(!open && accSidebarScrollY!==null){
    const scrollY=accSidebarScrollY;accSidebarScrollY=null;
    document.body.style.position="";
    document.body.style.top="";
    document.body.style.left="";
    document.body.style.right="";
    document.body.style.width="";
    window.scrollTo(0,scrollY);
  }
}
function accCloseSidebar(){accSetSidebarOpen(false)}
function accCalendarOpts(){return {sb:()=>sb,allianceId:()=>alliance?.id,rank:()=>memberRank,userId:()=>user?.id,lang:()=>lang,zone:()=>window.ACCTimezones?.metadata(user).timeZone||'UTC',openCalendar:(date)=>{window.ACCWeeklyEvents?.selectDate(date,alliance?.id);showPage('calendar');},refreshHome:()=>window.ACCWeeklyEvents?.renderToday(document.getElementById('acc-weekly-today'),accCalendarOpts())};}

// ACC v5.81: individual Home module order & visibility. Stored locally per account/alliance.
const ACC_HOME_LAYOUT_WORDS={
 it:{modules:'Moduli',customize:'Personalizza',done:'Fine',reset:'Ripristina',hint:'Riordina e nascondi i moduli. Restano sempre accessibili dal menu laterale.',up:'Sposta su',down:'Sposta giù',show:'Mostra',hide:'Nascondi',empty:'Hai nascosto tutti i moduli. Usa Personalizza per mostrarli.'},
 en:{modules:'Modules',customize:'Customize',done:'Done',reset:'Reset',hint:'Reorder or hide modules. You can still open them from the sidebar.',up:'Move up',down:'Move down',show:'Show',hide:'Hide',empty:'All modules are hidden. Use Customize to show them.'},
 fr:{modules:'Modules',customize:'Personnaliser',done:'Terminer',reset:'Réinitialiser',hint:'Réorganisez ou masquez les modules. Ils restent disponibles dans le menu latéral.',up:'Monter',down:'Descendre',show:'Afficher',hide:'Masquer',empty:'Tous les modules sont masqués. Utilisez Personnaliser.'},
 es:{modules:'Módulos',customize:'Personalizar',done:'Listo',reset:'Restablecer',hint:'Reordena u oculta módulos. Siguen disponibles en el menú lateral.',up:'Subir',down:'Bajar',show:'Mostrar',hide:'Ocultar',empty:'Todos los módulos están ocultos. Usa Personalizar.'},
 de:{modules:'Module',customize:'Anpassen',done:'Fertig',reset:'Zurücksetzen',hint:'Module sortieren oder ausblenden. Das Seitenmenü bleibt verfügbar.',up:'Nach oben',down:'Nach unten',show:'Anzeigen',hide:'Ausblenden',empty:'Alle Module sind ausgeblendet. Über Anpassen wieder einblenden.'}
};
function accHomeLayoutStorageKey(){return 'acc_home_modules_v1|'+String(user?.id||'guest')+'|'+String(alliance?.id||'none');}
let accHomeEditing=false,accHomeDragId=null;
function accHomeReadLayout(ids){
 let previous={};try{previous=JSON.parse(localStorage.getItem(accHomeLayoutStorageKey())||'{}')||{}}catch{}
 const valid=new Set(ids);
 const order=[...(Array.isArray(previous.order)?previous.order:[]).filter(id=>valid.has(id))];
 for(const id of ids)if(!order.includes(id))order.push(id);
 const hidden=(Array.isArray(previous.hidden)?previous.hidden:[]).filter(id=>valid.has(id));
 return {order,hidden};
}
function accHomeSaveLayout(layout){try{localStorage.setItem(accHomeLayoutStorageKey(),JSON.stringify(layout))}catch(e){console.warn('ACC Home preferences not persisted',e)}}
function accRenderHomeWorkspace(){
 const grid=document.querySelector('#page-home .home-grid');if(!grid)return;
 const words=ACC_HOME_LAYOUT_WORDS[lang]||ACC_HOME_LAYOUT_WORDS.it;
 const tiles=Array.from(grid.querySelectorAll(':scope > [data-go]'));
 const idToTile=new Map(tiles.map(x=>[x.dataset.go,x]));
 const ids=tiles.map(x=>x.dataset.go);const layout=accHomeReadLayout(ids);
 for(const id of layout.order){const tile=idToTile.get(id);if(tile){grid.append(tile);tile.dataset.accHiddenByUser=String(layout.hidden.includes(id));}}
 let empty=document.getElementById('acc-home-no-modules');if(!empty){empty=document.createElement('p');empty.id='acc-home-no-modules';empty.className='muted small';grid.after(empty)}
 empty.textContent=words.empty;empty.hidden=layout.order.some(id=>!layout.hidden.includes(id));
 const title=document.getElementById('acc-home-modules-title'),btn=document.getElementById('acc-home-customize'),editor=document.getElementById('acc-home-module-editor'),list=document.getElementById('acc-home-module-list');
 if(title)title.textContent=words.modules;
 if(btn){btn.textContent=words.customize;btn.setAttribute('aria-expanded',String(accHomeEditing));}
 if(editor)editor.hidden=!accHomeEditing;
 const info=document.getElementById('acc-home-editor-info');if(info)info.textContent=words.hint;
 const reset=document.getElementById('acc-home-reset-modules'),done=document.getElementById('acc-home-done-modules');if(reset)reset.textContent=words.reset;if(done)done.textContent=words.done;
 if(!list||!accHomeEditing)return;
 list.replaceChildren();
 function applyNext(next){accHomeSaveLayout(next);accRenderHomeWorkspace()}
 for(const [i,id] of layout.order.entries()){
  const tile=idToTile.get(id);if(!tile)continue;
  const item=document.createElement('div');item.className='acc-home-module-item';item.draggable=true;item.dataset.moduleId=id;
  const title=document.createElement('strong');title.textContent=tile.querySelector('b')?.textContent||id;
  const controls=document.createElement('div');controls.className='acc-home-module-item-controls';
  const makeButton=(symbol,label,disabled,callback)=>{const b=document.createElement('button');b.type='button';b.className='acc-action acc-action--secondary acc-home-move';b.textContent=symbol;b.title=label;b.setAttribute('aria-label',label+' '+title.textContent);b.disabled=disabled;b.addEventListener('click',callback);return b};
  controls.append(makeButton('↑',words.up,i===0,()=>{const order=layout.order.slice();[order[i-1],order[i]]=[order[i],order[i-1]];applyNext({...layout,order})}));
  controls.append(makeButton('↓',words.down,i===layout.order.length-1,()=>{const order=layout.order.slice();[order[i+1],order[i]]=[order[i],order[i+1]];applyNext({...layout,order})}));
  const toggle=makeButton(layout.hidden.includes(id)?words.show:words.hide,layout.hidden.includes(id)?words.show:words.hide,false,()=>{const hidden=layout.hidden.includes(id)?layout.hidden.filter(x=>x!==id):[...layout.hidden,id];applyNext({...layout,hidden})});toggle.classList.add('acc-home-show-hide');controls.append(toggle);
  item.append(title,controls);list.append(item);
  item.addEventListener('dragstart',e=>{accHomeDragId=id;e.dataTransfer?.setData('text/plain',id);e.dataTransfer.effectAllowed='move'});
  item.addEventListener('dragover',e=>e.preventDefault());
  item.addEventListener('drop',e=>{e.preventDefault();const from=accHomeDragId;if(!from||from===id)return;const order=layout.order.filter(x=>x!==from);order.splice(order.indexOf(id),0,from);accHomeDragId=null;applyNext({...layout,order})});
  item.addEventListener('dragend',()=>accHomeDragId=null);
 }
}
document.getElementById('acc-home-customize')?.addEventListener('click',()=>{accHomeEditing=!accHomeEditing;accRenderHomeWorkspace()});
document.getElementById('acc-home-done-modules')?.addEventListener('click',()=>{accHomeEditing=false;accRenderHomeWorkspace()});
document.getElementById('acc-home-reset-modules')?.addEventListener('click',()=>{try{localStorage.removeItem(accHomeLayoutStorageKey())}catch{}accRenderHomeWorkspace()});
function accSyncCalendarAccess(refreshHome=true){
 // Entering an alliance always calls showPage next. Refresh only once,
 // and never fetch the hidden Home when validating a member or invite.
 if(refreshHome&&currentPage==="home"){accRenderHomeWorkspace();accRefreshSmartHome()}
 const officer=!!alliance&&['R4','R5'].includes(memberRank);document.querySelectorAll('.acc-officers-only').forEach(el=>{el.hidden=!officer;el.classList.toggle('hidden',!officer);});}
function accRefreshWeeklyEvents(){if(!alliance?.id)return;window.ACCWeeklyEvents?.refresh(accCalendarOpts()).catch(err=>console.warn('ACC weekly calendar',err));}
function accRefreshShinyTasks(){
 const panel=$("acc-shiny-disclosure");
 if(!alliance?.id||currentPage!=="home"||!panel?.open||panel.hidden||panel.classList.contains("userOff")||$("app").classList.contains("hidden"))return;
 window.ACCShinyTasks?.refresh({sb:()=>sb,allianceId:()=>alliance?.id,server:()=>alliance?.server_number,rank:()=>memberRank,lang:()=>lang}).catch(e=>console.warn("ACC shiny tasks",e));}
let refreshHomeTrain=()=>{};
function refreshHomeDS(){window.ACCSmartHome?.refresh({sb,userId:user?.id,allianceId:alliance?.id,rank:memberRank,lang});}
function accRefreshSmartHome(){refreshHomeTrain();refreshHomeDS();}
function accRefreshAllianceVS(){window.ACCAllianceVS?.render(document.getElementById('acc-alliance-vs'),{zone:()=>window.ACCTimezones?.metadata(user).timeZone,lang:()=>lang,userId:()=>user?.id})}
function accRefreshArmsRace(){window.ACCArmsRace?.render(document.getElementById('acc-arms-race'),{zone:()=>window.ACCTimezones?.metadata(user).timeZone,lang:()=>lang,userId:()=>user?.id,sb:()=>sb})}

function showPage(p,openToday=false){
// Unlock the fixed body before resetting the destination scroll position.
accCloseSidebar();
if(currentPage==="alliances"&&p!=="alliances")leaveAlliancePicker();
if(currentPage==='settings'&&p!=='settings')clearPasswordFields();if(rankingProfile&&(p!=="rankings"||rankingProfile.userId!==user?.id||rankingProfile.allianceId!==alliance?.id))finishRankingProfile(rankingProfile);if(p==="calendar"&&!alliance)p="home";if(p!==currentPage){accRecordBrowserRoute(p);if(!accRestoringBrowserHistory)window.scrollTo({top:0,behavior:"instant"})}accRememberPage(p);if(p!==currentPage){previousPage=currentPage;currentPage=p}const target=$("page-"+p);document.querySelectorAll(".page").forEach(e=>e.classList.toggle("hidden",e!==target));document.querySelectorAll(".nav[data-page]").forEach(e=>e.classList.toggle("selected",e.dataset.page===p));$("page-title").textContent=t(p==="invite"?"invite-title":p==="alliances"?"switch":p);const kickerKey=({calendar:"calendar-kicker",home:"home-kicker",invite:"invite-kicker",ds:"ds-kicker",registrations:"reg-kicker",lineups:"lineup-kicker",strategies:"strategy-kicker",history:"history-kicker",members:"members-kicker",rankings:"rankings-kicker",trains:"trains-kicker",notifications:"notifications-kicker",guides:"guides-kicker",settings:"settings-kicker",alliances:"switch-kicker"})[p];$("kicker").textContent=kickerKey?t(kickerKey):t("home-kicker");$("back-page").classList.toggle("hidden",p==="home");if(p==="home"){accRenderHomeWorkspace();accRefreshArmsRace();accRefreshAllianceVS();accRefreshWeeklyEvents();accRefreshShinyTasks();accRefreshSmartHome();}if(p==="calendar")window.ACCWeeklyEvents?.renderCalendar(document.getElementById("acc-weekly-calendar"),accCalendarOpts());if(p==="guides")void openGuides();if(p==="notifications")window.ACCPush?.open();if(p==="settings"){
  refreshAllianceSettings();refreshAccountEmail().catch(()=>{});}if(p==="trains")window.ACCTrains?.open(openToday===true);if(p==="rankings")window.ACCTrains?.openRankings();if(p==="members"){window.ACCRoster?.open();loadMembers().catch(e=>{console.error("ACC members initialization",e);setMsg("members-msg",localizedDbError(e,"member-load-error"),true);window.ACCRoster?.setAccounts([],{error:true})})}if(p==="ds"){if(previousPage!=="ds"&&currentPage==="ds")window.ACCDSBackToMenu?.();window.ACCRefreshDSAccess?.();window.ACCDS?.open();}}
async function makeAlliance(e){
  e.preventDefault();
  const name=$("alliance-name").value.trim();
  const server=Number($("server").value);
  const playerName=normalisePlayerName($("make-player-name").value);
  if(!name){setMsg("make-msg",t("alliance-name-required"),true);return}
  if(!isValidPlayerName(playerName)){setMsg("make-msg",t("player-name-required"),true);return}
  if(!Number.isInteger(server)||server<1||server>2308){setMsg("make-msg",t("server-range-error"),true);return}
  const form=$("make-form");
  // Il pulsante in index.html non dichiara type="submit": il selettore precedente restituiva null.
  const b=form?.querySelector('button[type="submit"]')||form?.querySelector("button.primary");
  if(b)b.disabled=true;
  try{
    const active=beginAllianceRequest();
    const {data,error}=await sb.rpc("acc_create_alliance_with_player_name",{p_name:name,p_server_number:server,p_game_player_name:playerName});
    if(!active())return;
    if(error){console.error("Errore creazione alleanza:",error);setMsg("make-msg",localizedDbError(error,"operation-error"),true);return}
    if(!data?.alliance_id){console.error("Risposta inattesa dalla creazione alleanza:",data);setMsg("make-msg",t("operation-error"),true);return}
    if(!await enterAlliance(data.alliance_id,"owner","R5",data.game_player_name,"home",active))return;
    inviteCode=data.invite_code||null;
    showPage("home");
  }catch(err){
    console.error("Errore durante la creazione dell'alleanza:",err);
    setMsg("make-msg",localizedDbError(err,"operation-error"),true);
  }finally{if(b)b.disabled=false}
}
// ACC v5.66: display invite destination before joining. Nicknames are scoped to that alliance.
const inviteDisplayMessages={
 it:{invalid:'Codice invito non valido o inattivo.',target:(name,server)=>`Destinazione: ${name} · Server #${server}`,confirm:(name,server)=>`Vuoi inviare la richiesta a ${name} (server #${server})? Controlla che sia la tua alleanza.`},
 en:{invalid:'Invalid or inactive invite code.',target:(name,server)=>`Destination: ${name} · Server #${server}`,confirm:(name,server)=>`Send a request to ${name} (server #${server})? Make sure this is your alliance.`},
 fr:{invalid:'Code d’invitation invalide ou inactif.',target:(name,server)=>`Destination : ${name} · Serveur #${server}`,confirm:(name,server)=>`Envoyer la demande à ${name} (serveur #${server}) ?`},
 es:{invalid:'Código de invitación inválido o inactivo.',target:(name,server)=>`Destino: ${name} · Servidor #${server}`,confirm:(name,server)=>`¿Enviar la solicitud a ${name} (servidor #${server})?`},
 de:{invalid:'Ungültiger oder inaktiver Einladungscode.',target:(name,server)=>`Ziel: ${name} · Server #${server}`,confirm:(name,server)=>`Anfrage an ${name} (Server #${server}) senden?`}
};
let invitePreviewSeq=0;
async function previewDestination(code){
 const out=document.getElementById('join-invite-preview');
 if(!out)return null;
 const request=++invitePreviewSeq;
 if(!code||code.length<6){out.textContent='';return null;}
 const {data,error}=await sb.rpc('acc_preview_alliance_invite',{p_invite_code:code});
 if(request!==invitePreviewSeq)return null;
 const text=inviteDisplayMessages[lang]||inviteDisplayMessages.it;
 if(error){out.textContent='';console.warn('Invite preview unavailable',error);return null;}
 if(data?.invalid){out.textContent=text.invalid;return data;}
 if(data?.alliance_name&&data?.server_number){out.textContent=text.target(data.alliance_name,data.server_number);return data;}
 out.textContent='';return null;
}
// ACC v6.83: identity choice is mandatory before joining, independent of later app visits.
let identityPreview=null,identityRequest=0;
const identityCopy={
 it:{title:'È già presente la tua scheda?',hint:'Scegli la scheda corretta. Il collegamento sarà verificato da R4/R5, senza creare un secondo giocatore.',new:'Non sono nessuno di questi · Sono un nuovo giocatore',empty:'Non abbiamo trovato corrispondenze evidenti. Conferma che sei un nuovo giocatore.',check:'Verifica prima il tuo profilo',pending:'Richiesta inviata. Un R4/R5 potrà approvarla senza che tu debba riaprire ACC.',identity_review:'Nome simile a uno già presente: richiesta agli R4/R5 per evitare duplicati.',error:'Impossibile verificare il profilo. Non è stato creato alcun duplicato.'},
 en:{title:'Is your player already in the roster?',hint:'Choose your existing player profile. An R4/R5 will verify the link without creating a second player.',new:'None of these · I am a new player',empty:'No likely match found. Confirm that you are new to this roster.',check:'Verify your player first',pending:'Request submitted. An R4/R5 can approve it without another visit.',identity_review:'Similar name found: an R4/R5 will review to avoid duplicates.',error:'Unable to verify identity. No duplicate was created.'},
 fr:{title:'Votre personnage existe-t-il déjà ?',hint:'Choisissez votre fiche. Un R4/R5 validera le lien sans créer de doublon.',new:'Aucun de ces joueurs · Nouveau joueur',empty:'Aucune correspondance probable. Confirmez que vous êtes nouveau.',check:'Vérifier le joueur',pending:'Demande envoyée aux R4/R5.',identity_review:'Nom similaire : vérification R4/R5 nécessaire.',error:'Vérification impossible. Aucun doublon créé.'},
 es:{title:'¿Ya existe tu jugador?',hint:'Elige tu ficha. Un R4/R5 comprobará el vínculo sin duplicados.',new:'Ninguno · Soy un jugador nuevo',empty:'No encontramos coincidencias. Confirma que eres nuevo.',check:'Verificar jugador',pending:'Solicitud enviada para revisión R4/R5.',identity_review:'Nombre similar: revisión R4/R5.',error:'No se pudo verificar. No se creó ningún duplicado.'},
 de:{title:'Gibt es dein Spielerprofil schon?',hint:'Wähle dein Profil. R4/R5 überprüfen es ohne Duplikat.',new:'Keines davon · Neuer Spieler',empty:'Keine Treffer. Bestätige, dass du neu bist.',check:'Spieler prüfen',pending:'Anfrage zur R4/R5-Prüfung gesendet.',identity_review:'Ähnlicher Name: R4/R5-Prüfung nötig.',error:'Identität nicht prüfbar. Kein Duplikat erstellt.'}
};
function identityText(){return identityCopy[lang]||identityCopy.it}
function resetJoinIdentity(){identityPreview=null;identityRequest++;const panel=$('join-identity-choice');if(panel){panel.replaceChildren();panel.classList.add('hidden')}}
async function inspectJoinIdentity(code,name){
 const token=++identityRequest;
 const {data,error}=await sb.rpc('acc_preview_join_identity',{p_invite_code:code,p_game_player_name:name});
 if(token!==identityRequest||code!==$('invite-code').value.trim().toUpperCase()||name!==normalisePlayerName($('join-player-name').value))return false;
 if(error||data?.invalid||!Array.isArray(data?.matches)){console.warn('ACC identity preview failed',error);setMsg('join-msg',identityText().error,true);return false;}
 identityPreview={code,name,matches:data.matches};
 const panel=$('join-identity-choice');panel.replaceChildren();panel.classList.remove('hidden');
 const title=document.createElement('strong');title.textContent=identityText().title;panel.append(title);
 const help=document.createElement('p');help.className='muted small';help.textContent=data.matches.length?identityText().hint:identityText().empty;panel.append(help);
 const values=[...data.matches.map(m=>({value:String(m.id),label:String(m.name)})),{value:'new',label:identityText().new}];
 for(const option of values){const label=document.createElement('label');label.className='join-identity-option';const radio=document.createElement('input');radio.type='radio';radio.name='join-identity-id';radio.value=option.value;label.append(radio,document.createTextNode(option.label));panel.append(label);}
 panel.querySelector('input')?.focus();
 return true;
}
async function joinAlliance(e){
 e.preventDefault();
 const code=$('invite-code').value.trim().toUpperCase();
 const playerName=normalisePlayerName($('join-player-name').value);
 if(!code){setMsg('join-msg',t('invite-code-required'),true);return;}
 if(!isValidPlayerName(playerName)){setMsg('join-msg',t('player-name-required'),true);return;}
 const form=$('join-form'),b=form?.querySelector('button[type="submit"]')||form?.querySelector('button.primary');
 if(b)b.disabled=true;
 setMsg('join-msg','');
 try{
  if(!identityPreview||identityPreview.code!==code||identityPreview.name!==playerName){
   resetJoinIdentity();
   if(await inspectJoinIdentity(code,playerName))setMsg('join-msg',identityText().check);
   return;
  }
  const selected=document.querySelector('input[name="join-identity-id"]:checked');
  if(!selected){setMsg('join-msg',identityText().check,true);return;}
  const existing=identityPreview.matches.find(m=>String(m.id)===selected.value);
  if(selected.value!=='new'&&!existing){resetJoinIdentity();setMsg('join-msg',identityText().error,true);return;}
  const active=beginAllianceRequest();
  const destination=await previewDestination(code);
  if(!active())return;
  if(destination?.invalid){resetJoinIdentity();setMsg('join-msg',t('bad-join'),true);return;}
  if(destination?.alliance_name&&destination?.server_number){const tx=inviteDisplayMessages[lang]||inviteDisplayMessages.it;if(!window.confirm(tx.confirm(destination.alliance_name,destination.server_number)))return;}
  const {data,error}=await sb.rpc('acc_join_alliance_identity_checked',{
   p_invite_code:code,p_game_player_name:playerName,
   p_existing_roster_id:existing?.id||null,p_create_new:selected.value==='new'
  });
  if(error){console.error('Join identity request failed',error);setMsg('join-msg',localizedDbError(error,'bad-join'),true);return;}
  if(!active())return;
  if(data?.status==='pending'){
   const msg=data?.reason==='identity_review'?identityText().identity_review:identityText().pending;
   setMsg('join-msg',msg);resetJoinIdentity();return;
  }
  if(!data?.alliance_id||!data?.role){setMsg('join-msg',t('bad-join'),true);return;}
  if(!await enterAlliance(data.alliance_id,data.role,'R1',data.game_player_name,'home',active))return;
  $('invite-code').value='';$('join-player-name').value='';resetJoinIdentity();setMsg('join-msg','');alert(t('joined'));
 }catch(err){console.error('ACC join identity check failed',err);setMsg('join-msg',localizedDbError(err,'operation-error'),true);}
 finally{if(b)b.disabled=false;}
}
const canManageInvites=()=>((role==="owner"&&memberRank==="R5")||(role==="manager"&&memberRank==="R4"));
let inviteBusy=false,inviteRequest=0;
function inviteControls(){
  $("invite-page").classList.toggle("hidden",!canManageInvites());
  for(const id of ["rotate-invite","copy-invite","share-invite"]){$(id).classList.toggle("hidden",!canManageInvites());$(id).disabled=inviteBusy||(id!=="rotate-invite"&&!inviteCode)}
}
async function refreshInvite(rotate=false){
  if(inviteBusy||!alliance?.id)return;
  const id=alliance.id,request=++inviteRequest;
  inviteBusy=true;inviteCode=null;$("invite-display").textContent="—";inviteControls();setMsg("invite-msg","");
  try{
    const memberships=await getMemberships();
    if(id!==alliance?.id||request!==inviteRequest)return;
    const own=memberships.find(m=>m.alliance_id===id);
    role=own?.role||null;memberRank=own?.rank||"R1";updateUserLabel();window.ACCRefreshDSAccess?.();accSyncCalendarAccess();
    if(!canManageInvites())throw new Error("Forbidden");
    const {data,error}=await sb.rpc(rotate?"rotate_alliance_invite":"acc_get_active_alliance_invite",{p_alliance_id:id});
    if(id!==alliance?.id||request!==inviteRequest)return;
    if(error)throw error;
    inviteCode=data?.invite_code||null;$("invite-display").textContent=inviteCode||"—";
    if(!inviteCode)setMsg("invite-msg",t("invite-generate-first"));
  }catch(err){if(id===alliance?.id&&request===inviteRequest)setMsg("invite-msg",t("operation-error"),true)}
  finally{if(request===inviteRequest){inviteBusy=false;inviteControls()}}
}
async function copyInvite(share=false){
  if(!canManageInvites()||inviteBusy||!inviteCode)return;
  // Invoke browser sharing/clipboard in the click gesture (required by mobile browsers).
  try{if(share&&navigator.share)await navigator.share({title:"Alliance Command Center",text:inviteCode});
    else{await navigator.clipboard.writeText(inviteCode);setMsg("invite-msg",t("copied"))}
  }catch(err){if(err.name!=="AbortError")setMsg("invite-msg",t("invite-copy-manual"),true)}
}

async function refreshAccountEmail(){
  if(!sb||!user)return;
  syncAccountSecurityUI(user);
  const {data,error}=await sb.auth.getUser();
  if(error||!data?.user||data.user.id!==user.id)return;
  user=data.user;
  syncAccountSecurityUI(user);
  const field=$("account-email-current");if(field)field.value=user.email||"";
  const pending=$("account-email-pending");if(pending)pending.textContent=user.new_email?t("account-email-pending")+user.new_email:"";
}
// Keep the planner and its heavy helpers off the login and member routes.
const lineupAssets = [
  ["ds-lineups-engine.js?v=rotation-52", "ACCLineupEngine", "makeSingleTeam"],
  ["ds-rotation-history.js?v=ds-queue-v2", "ACCDSRotationHistory", "derive"],
  ["ds-plan-image.js", "ACCBattlePlanImage", "draw"],
  ["ds-chat-presets.js", "ACCDSChatPresets", "open"],
  ["ds-sync.js?v=ds-workspace-23","ACCDSSync","start"],
  ["ds-lineups.js?v=rotation-57", "ACCLineups", "init"]
];
const lineupAssetRequests=new Map();
let lineupReady=false,lineupOpenToken=0;
function loadLineupAsset([src,api,method]){
 if(typeof window[api]?.[method]==="function")return Promise.resolve(true);
 if(lineupAssetRequests.has(src))return lineupAssetRequests.get(src);
 const request=new Promise(resolve=>{
  const script=document.createElement("script");let timer,done=false;
  const finish=ok=>{if(done)return;done=true;clearTimeout(timer);script.onload=script.onerror=null;if(!ok)script.remove();resolve(ok);};
  script.src=src;script.async=true;script.onload=()=>finish(typeof window[api]?.[method]==="function");script.onerror=()=>finish(false);
  timer=setTimeout(()=>finish(false),8000);document.head.append(script);
 });
 lineupAssetRequests.set(src,request);
 void request.then(ok=>{if(!ok)lineupAssetRequests.delete(src);});
 return request;
}
async function openGuides(){
 const host=$("acc-guides-root");
 const account=user?.id,group=alliance?.id;
 if(!host||!account||!group)return;
 if(!window.ACCGuides){
   const pending=document.createElement("div");
   pending.className="acc-menu-pending";pending.setAttribute("role","status");
   pending.textContent=t("guides")+"…";host.replaceChildren(pending);
 }
 const loaded=await Promise.all([
   loadLineupAsset(["acc-server-data.js?v=663","ACCServerData","fetchServer"]),
   loadLineupAsset(["acc-guides.js?v=season-42","ACCGuides","setContext"])
 ]);
 if(currentPage!=="guides"||account!==user?.id||group!==alliance?.id)return;
 if(loaded[1]){
   window.ACCGuides.setContext({serverNumber:alliance.server_number,client:sb});
   return;
 }
 const retry=document.createElement("button");
 retry.type="button";retry.className="secondary";
 retry.textContent=(lineupStatus[lang]||lineupStatus.it)[2];
 retry.onclick=openGuides;
 host.replaceChildren(t("operation-error")+" ",retry);
}
const lineupStatus={
 it:["Caricamento Formazioni e Laboratorio…","Formazioni e Laboratorio non disponibili. Le altre sezioni DS restano utilizzabili.","Riprova"],
 en:["Loading Lineups and Lab…","Lineups and Lab could not load. Other DS sections still work.","Retry"],
 fr:["Chargement des formations et de l’atelier…","Impossible de charger l’atelier. Les autres sections DS restent disponibles.","Réessayer"],
 es:["Cargando Formaciones y Laboratorio…","No se pudo cargar el Laboratorio. Las demás secciones DS siguen disponibles.","Reintentar"],
 de:["Aufstellungen und Labor werden geladen…","Das Labor konnte nicht geladen werden. Die anderen DS-Bereiche bleiben verfügbar.","Erneut versuchen"]
};
async function openDSLineups(){
 const area=$("ds-workshop-group"),status=$("ds-workshop-load"),aid=alliance?.id,uid=user?.id;
 const stillOpen=()=>Boolean(aid&&uid&&aid===alliance?.id&&uid===user?.id&&sb&&currentPage==="ds"&&["R4","R5"].includes(memberRank)&&area&&!area.classList.contains("hidden"));
 if(!status||!stillOpen())return;
 if(lineupReady){status.hidden=true;window.ACCLineups.open();return;}
 const token=++lineupOpenToken;const words=lineupStatus[lang]||lineupStatus.it;
 status.hidden=false;status.textContent=words[0];
 try{
  const result=await Promise.all(lineupAssets.map(loadLineupAsset));
  if(token!==lineupOpenToken||!stillOpen())return;
  if(!result.every(Boolean))throw Error("Lineup assets unavailable");
  window.ACCLineups.init({context:()=>({allianceId:alliance?.id,role,rank:memberRank,userId:user?.id,lang}),client:()=>sb});
  lineupReady=true;status.hidden=true;
 }catch(error){
  if(token!==lineupOpenToken||!stillOpen())return;
  console.warn("ACC DS lineup loader",error?.message);
  status.textContent=words[1];const retry=document.createElement("button");retry.type="button";retry.className="secondary";retry.textContent=words[2];retry.onclick=()=>void openDSLineups();status.append(" ",retry);
 }
}
window.ACCOpenDSLineups=openDSLineups;

function bind(){
try{window.ACCPush?.init({context:()=>({allianceId:alliance?.id,rank:memberRank,userId:user?.id,lang}),client:()=>sb});}catch(err){console.warn("ACC Push init",err)}
window.ACCPreviewReadContext=()=>({client:sb,allianceId:alliance?.id,userId:user?.id,rank:memberRank});
window.ACC_BOOT_WARNINGS=window.ACC_BOOT_WARNINGS||[];
try{window.ACCTrains?.init({context:()=>({allianceId:alliance?.id,rank:memberRank,userId:user?.id,lang}),client:()=>sb});}catch(error){console.error('ACC trains initialization',error);window.ACC_BOOT_WARNINGS.push('Treni: '+String(error?.message||error));}

try{window.ACCRoster?.init({context:()=>({allianceId:alliance?.id,rank:memberRank,role,userId:user?.id,lang}),client:()=>sb,refreshAccounts:()=>loadMembers()});}catch(error){console.error("ACC module init Rosa",error);window.ACC_BOOT_WARNINGS.push("Rosa: "+String(error?.name||"Error"));}
try{
window.ACCDS?.init({context:()=>({allianceId:alliance?.id,serverNumber:alliance?.server_number,rank:memberRank,role,userId:user?.id,lang,timeZone:window.ACCTimezones?.metadata(user).timeZone}),client:()=>sb});}catch(error){console.error("ACC module init DS",error);window.ACC_BOOT_WARNINGS.push("DS: "+String(error?.name||"Error"));}
window.addEventListener("focus",()=>{if(currentPage==="invite"&&alliance&&canManageInvites())refreshInvite()});
initLanguageControls();renderOAuthButtons();setupEmblem();$("alliance-rename-form").onsubmit=saveAllianceName;$("leave-alliance").onclick=leaveCurrentAlliance;
if(window.ACCTheme){window.ACCTheme.init();const themeSelect=$("theme-app");if(themeSelect){themeSelect.value=window.ACCTheme.get();themeSelect.onchange=()=>window.ACCTheme.set(themeSelect.value)}}
$("lang").onchange=e=>setLang(e.target.value);$("lang-app").onchange=e=>setLang(e.target.value);
if(window.ACCTimezones){const tz=window.ACCTimezones;
 $('save-timezone').onclick=async()=>{const country=$('account-country').value,zone=$('account-timezone').value,msg=$('timezone-msg');if(!tz.valid(zone)){msg.textContent=t('timezoneInvalid');return}const btn=$('save-timezone'),account=user?.id;
 const controls=[btn,$('cancel-zone'),$('account-country'),$('account-timezone')];
 controls.forEach(el=>{if(el)el.disabled=true});
 try{const response=await sb.auth.updateUser({data:{acc_country:country,acc_time_zone:zone}});if(user?.id!==account)return;if(response.error||response.data?.user?.id!==account)throw Error('timezone');user=response.data.user;refreshSettingsClocks?.();msg.textContent=t('timezoneSaved');accRefreshArmsRace();accRefreshAllianceVS();window.ACCDS?.translate?.();if(currentPage==='registrations')window.ACCDS?.open?.()}catch(e){if(user?.id===account)msg.textContent=t('timezoneFailed')}finally{controls.forEach(el=>{if(el)el.disabled=false})}};
}
$("account-email-form").onsubmit=async e=>{
  e.preventDefault();
  const form=e.currentTarget, input=$("account-email-new"), confirmEmail=$("account-email-confirm"), button=$("account-email-save");
  if(button.disabled)return;
  const address=input.value.trim().toLowerCase(), confirmation=confirmEmail.value.trim().toLowerCase();
  const notify=(key,isError=true)=>setMsg("account-email-msg",t(key),isError);
  if(!input.checkValidity()||!address||address.length>254){notify("account-email-invalid");return}
  if(address!==confirmation){notify("account-email-mismatch");return}
  button.disabled=true;
  try{
    const {data:verified,error:verifyError}=await sb.auth.getUser();
    if(verifyError||!verified?.user||verified.user.id!==user?.id){notify("account-email-auth-error");return}
    if(address===(verified.user.email||"").toLowerCase()){notify("account-email-same");return}
    // Authenticated email change. Supabase owns the confirmation process.
    // Do not mark the new address as active until Auth actually confirms it.
    const redirect=signupConfirmationRedirect();
    const options=redirect?{emailRedirectTo:redirect}:undefined;
    const {error}=await sb.auth.updateUser({email:address},options?{emailRedirectTo:redirect}:undefined);
    if(error){console.warn("ACC email change rejected",error.code||error.status||"auth_error");notify("account-email-error");return}
    form.reset();notify("account-email-success",false);
    await refreshAccountEmail();
  }catch(error){console.error("ACC email change failed",error?.code||error?.name||"error");notify("account-email-error")}
  finally{button.disabled=false}
};
$("account-password-form").onsubmit=async e=>{
  e.preventDefault();
  const form=e.currentTarget, current=$("account-current-password"), next=$("account-new-password"), confirmNew=$("account-confirm-password"), button=$("account-password-save");
  if(button.disabled)return;
  const oldPassword=current.value, newPassword=next.value;
  const notify=(key,isError=true)=>setMsg("account-password-msg",t(key),isError);
  if(newPassword.length<8){notify("account-password-short");return}
  if(newPassword!==confirmNew.value){notify("account-password-mismatch");return}
  if(newPassword===oldPassword){notify("account-password-same");return}
  button.disabled=true;
  try{
    if(!user){notify("account-password-auth-error");return}
    const {error}=await sb.auth.updateUser({password:newPassword,current_password:oldPassword});
    if(error){console.warn("ACC password update rejected",error.code||error.status||"auth_error");notify(/invalid_credentials|invalid_grant|reauth|same_password|current_password/i.test(String(error.code||error.message||""))?"account-password-auth-error":"account-password-error");return}
    form.reset();notify("account-password-success",false);
  }catch(error){console.error("ACC password update failed",error?.code||error?.name||"error");notify("account-password-error")}
  finally{button.disabled=false}
};
$("show-login").onclick=()=>authTab("login");$("show-register").onclick=()=>authTab("register");
$("login-form").onsubmit=async e=>{e.preventDefault();const button=e.target.querySelector("button");if(button.disabled)return;button.disabled=true;try{const {data,error}=await sb.auth.signInWithPassword({email:$("email").value.trim(),password:$("password").value});if(error){setMsg("auth-msg",t("auth-error"),true);return}try{await afterAuth(data.user);$("email").value="";$("password").value=""}catch(err){setMsg("auth-msg",t("operation-error"),true)}}catch(err){setMsg("auth-msg",t("operation-error"),true)}finally{button.disabled=false}};
$("register-form").onsubmit=async e=>{e.preventDefault();const button=e.target.querySelector("button");if(button.disabled)return;button.disabled=true;try{const confirmationRedirect=signupConfirmationRedirect();if(!confirmationRedirect){setMsg("auth-msg",t("signup-redirect-required"),true);return}const {data,error}=await sb.auth.signUp({email:$("new-email").value.trim(),password:$("new-password").value,options:{emailRedirectTo:confirmationRedirect,data:{acc_country:$("new-country").value,acc_time_zone:$("new-timezone").value}}});if(error){setMsg("auth-msg",t("auth-error"),true);return}if(data.session){try{await afterAuth(data.user)}catch(err){setMsg("auth-msg",t("operation-error"),true)}}else setMsg("auth-msg",t("signup-sent"))}catch(err){setMsg("auth-msg",t("operation-error"),true)}finally{button.disabled=false}};
$("forgot-password").onclick=async()=>{
  const redirectTo=signupConfirmationRedirect();if(!redirectTo){setMsg("auth-msg",t("signup-redirect-required"),true);return}
  if(!$("email").reportValidity())return;
  const b=$("forgot-password");b.disabled=true;
  try{const {error}=await sb.auth.resetPasswordForEmail($("email").value.trim(),{redirectTo});if(error)throw error;setMsg("auth-msg",t("recovery-sent"))}catch{setMsg("auth-msg",t("operation-error"),true)}finally{b.disabled=false}
};
$("recovery-form").onsubmit=async e=>{e.preventDefault();const b=e.target.querySelector("button");b.disabled=true;try{const {error}=await sb.auth.updateUser({password:$("recovery-password").value});if(error)throw error;$("recovery-password").value="";await sb.auth.signOut();authTab("login");setMsg("auth-msg",t("password-saved"))}catch{setMsg("auth-msg",t("operation-error"),true)}finally{b.disabled=false}};
let inviteDebounce=null;
$("invite-code").addEventListener('input',()=>{
  clearTimeout(inviteDebounce);
  const code=$("invite-code").value.trim().toUpperCase();
  inviteDebounce=setTimeout(()=>previewDestination(code).catch(console.warn),350);
});
$("make-choice").onclick=()=>choosePanel("make");$("join-choice").onclick=()=>choosePanel("join");document.querySelectorAll("[data-back]").forEach(b=>b.onclick=showOnboard);$("make-form").onsubmit=makeAlliance;$("join-form").onsubmit=joinAlliance;$("invite-code").addEventListener("input",resetJoinIdentity);$("join-player-name").addEventListener("input",resetJoinIdentity);
$("logout").onclick=async()=>{allianceRequest++;try{const {error}=await sb.auth.signOut();if(error)throw error;accClearNavigation();inviteCode=null;inviteRequest++;inviteBusy=false;user=null;alliance=null;role=null;memberRank="R1";membersRequest++;membersCache=[];window.ACCRoster?.reset();window.ACCWeeklyEvents?.resetEditor?.();window.ACCTrains?.reset();window.ACCDS?.reset();window.ACCLineups?.reset();currentPlayerName="";$("email").value="";$("password").value="";$("new-email").value="";$("new-password").value="";$("invite-code").value="";$("join-player-name").value="";$("make-player-name").value="";$("alliance-cards").replaceChildren();returnToApp=false;showOnly("auth");authTab("login")}catch(err){setMsg("auth-msg",t("operation-error"),true)}};
$("switch-alliance").onclick=async()=>{
  const active=beginAllianceRequest();
  pendingAllianceChoice=active;
  returnToApp=true;
  setMsg("alliance-choice-msg","");
  $("alliance-cards").replaceChildren();
  showOnboard();
  try{
    const list=await getMemberships();
    if(active())await renderAllianceChoices(list,active);
  }catch(err){
    if(active())showAllianceError(err);
  }finally{
    if(pendingAllianceChoice===active)pendingAllianceChoice=null;
  }
};
document.querySelectorAll(".nav[data-page]").forEach(b=>b.onclick=()=>showPage(b.dataset.page));$("alliance-chip").onclick=()=>$("switch-alliance").click();document.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>showPage(b.dataset.go));$("invite-page").onclick=()=>{if(!canManageInvites())return;showPage("invite");refreshInvite()};
$("rotate-invite").onclick=async()=>{if(!canManageInvites()||inviteBusy)return;if(!confirm(t("rotate-confirm")))return;await refreshInvite(true)};
$("copy-invite").onclick=()=>copyInvite();$("share-invite").onclick=()=>copyInvite(true);
$("open-menu").onclick=()=>accSetSidebarOpen(!$("sidebar").classList.contains("open"));$("close-menu").onclick=accCloseSidebar;$("sidebar-backdrop").onclick=accCloseSidebar;document.addEventListener("keydown",event=>{if(event.key==="Escape"&&$("sidebar")?.classList.contains("open"))accCloseSidebar()});$("back-page").onclick=accGoBack;$("back-to-app").onclick=()=>{returnToApp=false;showOnly("app");showPage("home")};
}
function showRecovery(){
  showOnly("auth");$("login-form").classList.add("hidden");$("register-form").classList.add("hidden");$("oauth-auth-section")?.classList.add("hidden");$("forgot-password").classList.add("hidden");$("recovery-form").classList.remove("hidden");setMsg("auth-msg","");
}
function initAccScenes(){
 const dock=$('dock'),nav=document.querySelector('#sidebar nav');
 const sync=()=>{
   $('sidebar').inert=innerWidth<1000&&!$('sidebar').classList.contains('open');
   dock.hidden=$('app').classList.contains('hidden')||$('sidebar').classList.contains('open');
   dock.querySelectorAll('button').forEach(b=>b.setAttribute('aria-current',b.dataset.dest===currentPage?'page':'false'));
 };
 new MutationObserver(sync).observe($('app'),{attributes:true,attributeFilter:['class']});
 new MutationObserver(sync).observe($('sidebar'),{attributes:true,attributeFilter:['class'],subtree:true});
 window.addEventListener('resize',()=>{if(innerWidth>=1000&&$('sidebar').classList.contains('open'))accCloseSidebar();sync()});sync();
 $('flip').onclick=()=>{const v=ACCTheme.getMode()==='light'?'dark':'light';ACCTheme.setMode(v)};

 const hero=document.querySelector('#page-home .home-hero');
 hero.className='cover1';
 hero.innerHTML='<div class="headline"><small></small><h2>Home</h2></div><i></i>';
 const brief=$('brief'),action=$('acc-next-move');
 const title=document.createElement('h3'),train=document.createElement('article');
 train.id='home-train';
 brief.replaceChildren(title,action);
 function syncBrief(){brief.hidden=action.hidden&&!brief.contains(train)}
 new MutationObserver(syncBrief).observe(action,{attributes:true,attributeFilter:['hidden']});
 const trainText={
  it:['Oggi','Apri i treni','Treni','Oggi guidi il Treno %','Oggi guidi entrambi i treni','Ricordati di effettuare la partenza.','Assegna il conducente del Treno %','Assegna i conducenti di entrambi i treni'],
  en:['Today','Open trains','Trains','You drive Train % today','You drive both trains today','Remember to depart.','Assign a driver to Train %','Assign drivers to both trains'],
  fr:['Aujourd’hui','Voir les trains','Trains','Tu conduis le train % aujourd’hui','Tu conduis les deux trains aujourd’hui','Pense à donner le départ.','Désigne le conducteur du train %','Désigne les conducteurs des deux trains'],
  es:['Hoy','Ver trenes','Trenes','Hoy conduces el tren %','Hoy conduces ambos trenes','Recuerda iniciar la marcha.','Asigna un conductor al tren %','Asigna conductores a ambos trenes'],
  de:['Heute','Züge öffnen','Züge','Du fährst heute Zug %','Du fährst heute beide Züge','Denk an die Abfahrt.','Teile Zug % einen Fahrer zu','Teile beiden Zügen Fahrer zu']
 };
 let notice=null,noticeKey='',request=0;
 function paintTrain(){
  const t=trainText[lang]||trainText.it;
  title.textContent=t[0];
  if(!notice){train.remove();syncBrief();return}
  const {mine,missing}=notice;
  const reminder=missing.length===2?t[7]:t[6].replace('%',missing[0]);
  const heading=mine.length===2?t[4]:mine.length?t[3].replace('%',mine[0]):reminder;
  train.replaceChildren(el('small',t[2]),el('strong',heading));
  if(mine.length)train.append(el('p',missing.length?reminder:t[5]));
  const open=button(t[1]+' →',()=>{showPage('trains',true);scrollTo(0,0)});
  train.append(open);brief.append(train);syncBrief();
 }
 const key=()=>[user?.id,alliance?.id,memberRank,window.ACCTrains?.trainToday?.()].join('|');
 refreshHomeTrain=async()=>{
  if(currentPage!=='home'||document.hidden||$('app').classList.contains('hidden'))return;
  const id=++request,k=key();
  if(k!==noticeKey){noticeKey=k;notice=null;paintTrain()}
  if(!alliance||!user||!window.ACCTrains?.todayNotice)return;
  let next=null;
  try{next=await window.ACCTrains.todayNotice()}catch{/* A failed read is not an unassigned train. */}
  if(id!==request||key()!==k)return;
  if(JSON.stringify(next)!==JSON.stringify(notice)){notice=next;paintTrain()}
 };
 paintTrain();refreshDate();
 function updateVisibleDS(){
  if(!document.hidden&&currentPage==='home'&&!$('app').classList.contains('hidden'))refreshHomeDS();
 }
 document.addEventListener('acc:language-changed',()=>{paintTrain();refreshDate();updateVisibleDS()});
 document.addEventListener('acc:ds-registrations-updated',updateVisibleDS);
 window.addEventListener('online',updateVisibleDS);
 document.addEventListener('visibilitychange',refreshHomeTrain);
 window.addEventListener('online',refreshHomeTrain);
 setInterval(()=>{refreshHomeTrain();updateVisibleDS()},60000);
 function refreshDate(){
  const stamp=new Intl.DateTimeFormat(lang,{weekday:'short',day:'numeric',month:'short'}).format(new Date())+(navigator.onLine?'':' · OFFLINE');
  document.querySelectorAll('.cover1 .headline small').forEach(node=>node.textContent=stamp);
 }
 for(const e of ['online','offline'])window.addEventListener(e,refreshDate);
 // One timer for the next server midnight. Re-arm after sleep or bfcache restore.
 let resetTimer;
 function syncServerClock(){
  clearTimeout(resetTimer);
  if(document.hidden)return;
  refreshDate();
  const calendar=window.ACCDS?.calendar;
  if(!calendar)return;
  const now=Date.now(),offset=calendar.DEFAULT_OFFSET*60000;
  const next=Date.parse(calendar.serverParts(now).slice(0,10)+'T00:00:00Z')+86400000-offset;
  resetTimer=setTimeout(syncServerClock,next-now+50);
  if($('app').classList.contains('hidden'))return;
  if(currentPage==='home')refreshHomeDS();
  if(currentPage==='ds')window.ACCDS.refreshClock();
 }
 document.addEventListener('visibilitychange',syncServerClock);
 window.addEventListener('pageshow',syncServerClock);
 syncServerClock();
 const ids=['brief','acc-weekly-today','acc-arms-race','acc-alliance-vs','acc-shiny-disclosure'];
 const choices=Array.from(nav.querySelectorAll('[data-page]'),b=>b.dataset.page).filter(x=>x!=='home');
 const defaults=()=>({links:['ds','trains','calendar'],order:ids.slice(),off:[]});
 let prefKey;
 let state=defaults(),persist=true;
 function loadPrefs(){
  prefKey='acc.layout.13.'+user.id+'.'+alliance.id;
  state=defaults();persist=true;
 try{
  const v=JSON.parse(localStorage.getItem(prefKey));
  const ok=(a,list,n)=>Array.isArray(a)&&a.length===n&&new Set(a).size===n&&a.every(k=>list.includes(k));
  if(v&&ok(v.links,choices,3)&&ok(v.order,ids,5)&&ok(v.off,ids,v.off?.length))state=v;
 }catch{persist=false}
 }
 const el=(tag,txt,cls)=>{const a=document.createElement(tag);if(txt)a.textContent=txt;if(cls)a.className=cls;return a};
 const button=(txt,fn)=>{const b=el('button',txt);b.type='button';b.onclick=fn;return b};
 const panel=el('details',null,'acc-settings-group');panel.id='personal';
 document.querySelector('#page-settings .acc-settings-groups').prepend(panel);
 const summary=el('summary',null,'acc-settings-group-summary'),area=el('div'),status=el('small');
 status.setAttribute('role','status');panel.append(summary,area,status);
 const feed=document.querySelector('#page-home .acc-home-events-grid');feed.id='feed';
 const empty=el('div'),edit=button('',()=>{showPage('settings');panel.open=true;summary.focus();panel.scrollIntoView({block:'start'})});
 empty.id='emptyFeed';empty.append(el('p'),edit);feed.after(empty);
 const words={
 it:'Personalizzazione|Barra mobile e schede della Home|Barra mobile|Home resta fissa. Puoi scegliere tre sezioni diverse.|Schede della Home|Oggi|Prossimi eventi|Corsa alle Armi|VS del giorno|Compiti Brillanti|Sposta su|Sposta giù|Mostra|Ripristina predefiniti|Salvato su questo dispositivo|Solo per questa sessione|Nessuna scheda visibile|Personalizza Home|Posizione|Treni|Calendario',
 en:'Personalization|Mobile bar and Home cards|Mobile bar|Home stays fixed. Choose three different sections.|Home cards|Today|Upcoming events|Arms Race|Daily VS|Shiny tasks|Move up|Move down|Show|Reset defaults|Saved on this device|This session only|No cards visible|Customize Home|Position|Trains|Calendar',
 fr:'Personnalisation|Barre mobile et accueil|Barre mobile|Accueil reste fixe. Choisissez trois sections différentes.|Cartes d’accueil|Aujourd’hui|Prochains événements|Course aux armes|VS du jour|Tâches brillantes|Monter|Descendre|Afficher|Réinitialiser|Enregistré sur cet appareil|Session uniquement|Aucune carte visible|Personnaliser|Position|Trains|Agenda',
 de:'Anpassung|Mobile Leiste und Startseite|Mobile Leiste|Home bleibt fest. Wähle drei verschiedene Bereiche.|Startkarten|Heute|Nächste Termine|Wettrüsten|Tages-VS|Glanzaufgaben|Nach oben|Nach unten|Anzeigen|Zurücksetzen|Auf diesem Gerät gespeichert|Nur diese Sitzung|Keine Karten sichtbar|Anpassen|Position|Züge|Kalender',
 es:'Personalización|Barra móvil y tarjetas de inicio|Barra móvil|Inicio permanece fijo. Elige tres secciones diferentes.|Tarjetas de inicio|Hoy|Próximos eventos|Carrera de armamento|VS diario|Tareas brillantes|Subir|Bajar|Mostrar|Restablecer|Guardado en este dispositivo|Solo esta sesión|Sin tarjetas visibles|Personalizar|Posición|Trenes|Agenda'};
 function layout(focus){
  const t=(words[lang]||words.it).split('|');
  const source=k=>nav.querySelector('[data-page="'+k+'"]');
  const name=k=>source(k).textContent.trim();
  const heading=el('span',null,'acc-settings-group-heading');heading.append(el('strong',t[0]),el('small',t[1]));
  const icon=summary.querySelector('svg');
  summary.replaceChildren(heading,el('span','⌄','acc-settings-chevron'));
  if(icon)summary.prepend(icon);
  dock.replaceChildren();
  for(const key of ['home',...state.links]){
   const b=button('',()=>{source(key).click();scrollTo(0,0)});
   b.dataset.dest=key;b.setAttribute('aria-label',name(key));
   b.append(source(key).querySelector('svg').cloneNode(true),el('span',({home:'Home',ds:'DS',trains:t[19],calendar:t[20]})[key]||name(key)));
   dock.append(b);
  }
  sync();
  area.replaceChildren(el('h3',t[2]),el('p',t[3]));
  const save=id=>{try{localStorage.setItem(prefKey,JSON.stringify(state));persist=true}catch{persist=false}layout(id)};
  state.links.forEach((key,i)=>{
   const label=el('label',t[18]+' '+(i+2)),sel=el('select');sel.id='pick'+i;
   for(const k of choices){
    const opt=new Option(name(k),k);opt.disabled=k!==key&&state.links.includes(k);sel.add(opt);
   }
   sel.value=key;sel.onchange=()=>{state.links[i]=sel.value;save(sel.id)};
   label.append(sel);area.append(label);
  });
  area.append(el('h3',t[4]));
  for(const [i,id] of state.order.entries()){
   const node=$(id),off=state.off.includes(id),text=t[5+ids.indexOf(id)];
   node.classList.toggle('userOff',off);feed.append(node);
   const row=el('div',null,'prefRow'),label=el('label'),check=el('input');
   check.type='checkbox';check.id='show-'+id;check.checked=!off;check.setAttribute('aria-label',t[12]+' '+text);
   check.onchange=()=>{state.off=off?state.off.filter(x=>x!==id):[...state.off,id];save(check.id)};
   label.append(check,el('span',text));row.append(label);
   for(const d of [-1,1]){
    const j=i+d,b=button(d<0?'↑':'↓',()=>{state.order.splice(i,1);state.order.splice(j,0,id);save(j===0||j===4?('move'+(-d)+id):b.id)});
    b.disabled=j<0||j>=ids.length;b.id='move'+d+id;b.setAttribute('aria-label',t[d<0?10:11]+' · '+text);row.append(b);
   }
   area.append(row);
  }
  empty.firstChild.textContent=t[16];edit.textContent=t[17];
  const reset=button(t[13],()=>{if(!confirm(settingsText()[4]))return;state=defaults();save('prefReset')});reset.id='prefReset';area.append(reset);
  status.textContent=persist?(focus?t[14]:''):t[15];
  if(focus)$(focus)?.focus({preventScroll:true});
 }
 const shiny=$('acc-shiny-disclosure');
 shiny.addEventListener('toggle',accRefreshShinyTasks);
 function activate(){
  shiny.open=false;
  $('acc-shiny-tasks').replaceChildren();
  loadPrefs();refreshDate();layout();
 }
 document.addEventListener('acc:workspace',activate);
 if(user && alliance)activate();else layout();
 document.addEventListener('acc:language-changed',()=>layout());
 const footerRow=document.querySelector('.acc-footer-row');
 let dockHeight,footerObserver;
 function measureDock(){
  const height=Math.ceil(dock.getBoundingClientRect().height);
  if(height===dockHeight)return;
  dockHeight=height;
  footerObserver?.disconnect();
  footerRow?.classList.remove('behind-dock');
  if(!height)return;
  document.documentElement.style.setProperty('--bar-size',height+'px');
  if(!footerRow||!window.IntersectionObserver)return;
  // Reserve the measured dock including the safe area. Never hide a row
  // taller than the available viewport (e.g. zoom or landscape keyboard).
  footerObserver=new IntersectionObserver(([entry])=>{
   const bounds=entry.rootBounds,row=entry.boundingClientRect;
   footerRow.classList.toggle('behind-dock',!!bounds && row.height<bounds.height && row.bottom>bounds.bottom);
  },{rootMargin:'0px 0px -'+(height+6)+'px 0px',threshold:[0,1]});
  footerObserver.observe(footerRow);
 }
 new ResizeObserver(measureDock).observe(dock,{box:'border-box'});measureDock();
 const source=k=>nav.querySelector('[data-page='+k+']');
 for(const banner of document.querySelectorAll('.acc-hero-banner')){
  const section=banner.closest('.page').id.slice(5);
  const art=Array.from(banner.classList).find(s=>s.startsWith('acc-hero-')&&s!=='acc-hero-banner').slice(9);
  const title=el('h2'),tag=el('small'),block=el('div',null,'headline');
  block.append(tag,title);
  const original=el('div',null,'originalIntro');original.append(...banner.childNodes);
  banner.className='cover1 subCover graphic-'+art;
  banner.append(block,el('i'),original);
  const refreshTitle=()=>{
   tag.textContent=hero.querySelector('small').textContent;
   title.textContent=section==='ds'?'Desert Storm':section==='calendar'||section==='trains'?dockLabel(section):source(section).textContent.trim();
   title.style.fontSize='';
   let sz=parseFloat(getComputedStyle(title).fontSize);
   while(title.clientWidth&&title.scrollWidth>title.clientWidth+1&&sz>16)title.style.fontSize=(--sz)+'px';
  };
  function dockLabel(k){return (words[lang]||words.it).split('|')[k==='calendar'?20:19]}
  new ResizeObserver(refreshTitle).observe(banner);
  document.addEventListener('acc:language-changed',refreshTitle);
  refreshTitle();
 }
 for(const head of document.querySelectorAll('.cover1')){
  const layer=el('div',null,'scene '+Array.from(head.classList).filter(x=>x.startsWith('graphic-')).join(' '));
  if(layer.matches('.graphic-membri,.graphic-notifiche'))layer.append(el('span',null,'sky-tone'));
  layer.setAttribute('aria-hidden','true');head.prepend(layer);
  head.parentElement.classList.add('scenePage');
 }

}

function clearPasswordFields(){
 $('account-password-form').reset();
 $('account-password-msg').textContent='';
}
const settingsText=()=>({
 it:['In uso','Anteprima','Annulla','Salva fuso orario','Ripristinare la barra mobile e le schede della Home?','Rimuovere lo stemma da questo browser?','Salva il nuovo nome per tutta l’alleanza?','Salva stemma'],
 en:['Active','Preview','Cancel','Save time zone','Reset the mobile bar and Home cards?','Remove this emblem from this browser?','Save the new name for the entire alliance?','Save emblem'],
 fr:['Actif','Aperçu','Annuler','Enregistrer le fuseau','Réinitialiser la barre mobile et les cartes d’accueil ?','Retirer cet emblème du navigateur ?','Enregistrer le nouveau nom pour toute l’alliance ?','Enregistrer l’emblème'],
 es:['En uso','Vista previa','Cancelar','Guardar zona horaria','¿Restablecer la barra móvil y las tarjetas de inicio?','¿Quitar el emblema de este navegador?','¿Guardar el nuevo nombre para toda la alianza?','Guardar emblema'],
 de:['Aktiv','Vorschau','Abbrechen','Zeitzone speichern','Mobile Leiste und Startkarten zurücksetzen?','Wappen aus diesem Browser entfernen?','Neuen Namen für die gesamte Allianz speichern?','Wappen speichern']
})[lang];
function initSettingsView(){
 const root=$('page-settings'),find=q=>root.querySelector(q);
 const groupOf=q=>find(q)?.closest('.acc-settings-group');
 const look=groupOf('#theme-app'),personal=$('personal'),team=groupOf('#alliance-name-edit'),security=groupOf('#account-country');
 const zone=document.createElement('details');
 zone.className='acc-settings-group';
 zone.id='time36';
 zone.innerHTML='<summary class="acc-settings-group-summary"><span class="acc-settings-group-heading"><strong></strong><small></small></span><span class="acc-settings-chevron">⌄</span></summary><div class="settings-layout"></div>';
 const card=find('#account-country').closest('.settings-card');
 zone.lastChild.append(card);
 const clocks=document.createElement('div');clocks.className='clocks36';
 card.querySelector('.settings-card-head').replaceWith(clocks);
 const groups=[personal,look,zone,team,security];
 find('.acc-settings-groups').append(...groups);
 const paths=['M3 4h7v7H3z M14 4h7v7h-7z M3 15h18v5H3z','M12 3a9 9 0 1 0 9 9A9 9 0 0 0 12 3z M12 3v18 M12 6l4 4-4 4 4 3','M12 3a9 9 0 1 0 9 9A9 9 0 0 0 12 3z M12 7v5l4 2','M12 2 4 5v6q0 7 8 11 8-4 8-11V5z M9 11l2 2 4-4','M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3 M12 14v3'];
 const copy={
  "it": {
    "appearance": "Aspetto",
    "zone": "Paese e fuso orario",
    "team": "Alleanza",
    "security": "Sicurezza account",
    "access": "Email e password",
    "serverTime": "Ora server",
    "localTime": "Ora locale",
    "emblem": "Lo stemma è visibile solo in questo browser.",
    "server": "Server",
    "identity": "Nome e stemma"
  },
  "en": {
    "appearance": "Appearance",
    "zone": "Country and time zone",
    "team": "Alliance",
    "security": "Account security",
    "access": "Email and password",
    "serverTime": "Server time",
    "localTime": "Local time",
    "emblem": "The emblem is visible in this browser only.",
    "server": "Server",
    "identity": "Name and emblem"
  },
  "fr": {
    "appearance": "Apparence",
    "zone": "Pays et fuseau horaire",
    "team": "Alliance",
    "security": "Sécurité du compte",
    "access": "E-mail et mot de passe",
    "serverTime": "Heure serveur",
    "localTime": "Heure locale",
    "emblem": "Emblème visible dans ce navigateur uniquement.",
    "server": "Serveur",
    "identity": "Nom et emblème"
  },
  "de": {
    "appearance": "Darstellung",
    "zone": "Land und Zeitzone",
    "team": "Allianz",
    "security": "Kontosicherheit",
    "access": "E-Mail und Passwort",
    "serverTime": "Serverzeit",
    "localTime": "Ortszeit",
    "emblem": "Das Wappen ist nur in diesem Browser sichtbar.",
    "server": "Server",
    "identity": "Name und Wappen"
  },
  "es": {
    "appearance": "Apariencia",
    "zone": "País y zona horaria",
    "team": "Alianza",
    "security": "Seguridad de la cuenta",
    "access": "Correo y contraseña",
    "serverTime": "Hora del servidor",
    "localTime": "Hora local",
    "emblem": "El emblema solo aparece en este navegador.",
    "server": "Servidor",
    "identity": "Nombre y emblema"
  }
};
 const W=()=>copy[lang]||copy.it;
 const header=(g,title,note)=>{
  const h=g.querySelector('summary .acc-settings-group-heading');
  h.firstElementChild.textContent=title;h.lastElementChild.textContent=note;
 };
 groups.forEach((g,i)=>{
  g.open=false;
  g.setAttribute('name','preferences36');
  const summary=g.querySelector('summary');
  summary.querySelectorAll('[data-t]').forEach(x=>x.removeAttribute('data-t'));
  summary.onclick=()=>{if(!g.open)requestAnimationFrame(()=>{
    if(summary.getBoundingClientRect().top<80)summary.scrollIntoView({block:'start'})
  })};
 });
 find('#theme-app').closest('label').hidden=true;
 root.querySelectorAll('.settings-card-head').forEach(e=>{if(!e.closest('.emblem-settings'))e.hidden=true});
 const hint=find('.emblem-settings .settings-card-head p');
 const extra=find('.emblem-settings [data-t*="local"]');if(extra)extra.hidden=true;
 const tz=$('account-timezone'),country=$('account-country');

 security.addEventListener('toggle',()=>{if(!security.open)clearPasswordFields()});
 const cancel=document.createElement('button'),save=$('save-timezone');
 cancel.type='button';cancel.className='secondary';cancel.id='cancel-zone';
 const bar=document.createElement('div');bar.className='zone-actions';save.before(bar);bar.append(cancel,save);
 cancel.onclick=()=>{
  const v=ACCTimezones.metadata(user);
  ACCTimezones.populate('account-country','account-timezone',v.country,v.timeZone);
  $('timezone-msg').textContent='';updateClocks();tz.focus({preventScroll:true});
 };
 const format=(z,now)=>new Intl.DateTimeFormat(lang,{timeZone:z,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(now);
 zone.addEventListener('toggle',()=>{if(zone.open)updateClocks()});
 function updateClocks(){
  if(zone.open&&user&&window.ACCTimezones&&!country.dataset.initial){
   const v=window.ACCTimezones.metadata(user);
   window.ACCTimezones.populate("account-country","account-timezone",v.country,v.timeZone);
   country.dataset.initial=country.value;
  }
  const w=W(),now=new Date();
  const saved=user?.user_metadata?.acc_time_zone;
  const valid=z=>window.ACCTimezones?.valid(z);
  const zoneId=valid(saved)?saved:window.ACCTimezones?.device()||'UTC';
  const selected=country.dataset.initial&&valid(tz.value)?tz.value:zoneId;
  const copy=settingsText(),changed=!!country.dataset.initial&&(zoneId!==selected||country.value!==(user?.user_metadata?.acc_country||country.dataset.initial));
  cancel.hidden=!changed;
  cancel.textContent=copy[2];save.textContent=copy[3];save.hidden=!changed&&valid(saved)&&!!user?.user_metadata?.acc_country;
  header(zone,w.zone,(changed?copy[0]+' · ':'')+zoneId.replaceAll('_',' ')+' · '+format(zoneId,now));
  clocks.replaceChildren();
  // Game server time is fixed at UTC-2, independent of local daylight saving.
  for(const [name,z] of [[w.serverTime,'Etc/GMT+2'],[changed?copy[1]+' · '+selected.split('/').pop().replaceAll('_',' '):w.localTime,selected]]){
   const el=document.createElement('div');el.textContent=name;
   const val=document.createElement('b');val.textContent=format(z,now);el.append(val);clocks.append(el);
  }
 }
 function paint(){
  const w=W();
  header(look,w.appearance,$('theme-app').selectedOptions[0].textContent.split(' · ')[0]+' · '+$('mode-app').selectedOptions[0].textContent);
  header(team,w.team,w.server+' #'+(alliance?.server_number??'—')+' · '+w.identity);
  header(security,w.security,w.access);
  hint.textContent=w.emblem;
  $('save-emblem').textContent=settingsText()[7];
  groups.forEach((g,i)=>{
   const s=g.querySelector('summary');
   if(!s.querySelector('svg'))s.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[i]+'"/></svg>');
  });

  updateClocks();
 }
 for(const field of [country,tz])field.addEventListener('change',()=>{
  $('timezone-msg').textContent='';
  updateClocks();
 });
 for(const event of ['acc:language-changed','acc:workspace'])document.addEventListener(event,paint);
 new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','data-mode']});
 new MutationObserver(()=>{if(!root.classList.contains('hidden'))paint()}).observe(root,{attributes:true,attributeFilter:['class']});
 setInterval(()=>{if(!document.hidden&&!root.classList.contains('hidden'))updateClocks()},15000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&currentPage==='settings')updateClocks()});
 paint();
 return updateClocks;
}
let refreshSettingsClocks;
async function boot(){
  // Mantieni le schermate di accesso nascoste finché la sessione non è stata verificata.
  showOnly("loading");
  if(dict[document.documentElement.lang])lang=document.documentElement.lang;
  try{bind();applyLang()}catch(error){console.error("ACC init failed",error);const loc=String(error?.stack||"").match(/app\.js:(\d+):(\d+)/);$("warning").classList.remove("hidden");$("warning").textContent=t("startup-error")+String(error?.name||"UnknownError")+(loc?" · app.js:"+loc[1]:"")+" · "+String(error?.message||"").slice(0,110);return}
  try{initAccScenes();refreshSettingsClocks=initSettingsView()}catch(error){console.error("ACC scenes",error)}
  if(window.ACC_BOOT_WARNINGS?.length){console.warn("ACC optional modules",window.ACC_BOOT_WARNINGS);const note=$("warning");note.classList.remove("hidden");note.textContent=t("bootWarning")+window.ACC_BOOT_WARNINGS.join(", ");}
  if(!missing&&!window.supabase?.createClient&&window.ACCAuthLibrary)await window.ACCAuthLibrary;
  // Resume this same startup after a failed CDN load, without rebinding the UI.
  while(!missing&&!window.supabase?.createClient&&window.ACCLoadAuthLibrary){
    const status=$("acc-boot-status"),loading=status.querySelector(".acc-loading");
    const note=document.createElement("p"),retry=document.createElement("button");
    note.textContent=t("supabase-warning");
    retry.type="button";
    retry.textContent=({it:"Riprova",en:"Retry",de:"Erneut versuchen",fr:"Réessayer",es:"Reintentar"})[lang]||"Retry";
    status.replaceChildren(note,retry);
    await new Promise(resolve=>{
      const resume=()=>{
        window.removeEventListener("online",resume);
        retry.removeEventListener("click",resume);
        resolve();
      };
      retry.addEventListener("click",resume);
      window.addEventListener("online",resume);
    });
    status.replaceChildren();
    if(loading)status.append(loading);
    if(!window.supabase?.createClient){
      window.ACCAuthLibrary=window.ACCLoadAuthLibrary();
      await window.ACCAuthLibrary;
    }
  }
  if(missing||!window.supabase?.createClient){$("warning").classList.remove("hidden");$("warning").textContent=t(missing?"config-warning":"supabase-warning");return}
  const hashParams=new URLSearchParams(location.hash.slice(1));
  const queryParams=new URLSearchParams(location.search);
  let recovering=hashParams.get("type")==="recovery"||queryParams.get("type")==="recovery";
  const callbackErrorCode=hashParams.get("error")||hashParams.get("error_code")||queryParams.get("error")||queryParams.get("error_code")||"";
  const callbackErrorDesc=hashParams.get("error_description")||queryParams.get("error_description")||"";
  const callbackError=Boolean(callbackErrorCode);
  const hasAuthCallbackParams=callbackError||hashParams.has("access_token")||queryParams.has("code");
  function clearAuthCallbackUrl(){
    if(!hasAuthCallbackParams)return;
    try{history.replaceState(null,"",location.pathname)}catch{}
  }
  // PWA/Android: persist tokens between app launches and refresh after resuming.
  sb=window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY,{
    auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,storage:window.localStorage}
  });
  let verifiedSignOut=false;
  let restoreInProgress=false;
  let restored=false;
  let recoveryShown=false;
  const loadingView=document.querySelector("#acc-boot-status .acc-loading");
  const recoveryStrings={
    it:["Impossibile ripristinare la sessione per ora. Controlla la connessione e riprova: non sei stato disconnesso.","Riprova","Accedi con un altro account"],
    en:["Unable to restore your session right now. Check your connection and retry: you have not been logged out.","Retry","Sign in with another account"],
    fr:["Impossible de restaurer la session pour l'instant. Vérifiez la connexion et réessayez : vous n'avez pas été déconnecté.","Réessayer","Se connecter avec un autre compte"],
    es:["No es posible recuperar la sesión por ahora. Comprueba la conexión y vuelve a intentarlo: no se ha cerrado tu sesión.","Reintentar","Entrar con otra cuenta"],
    de:["Die Sitzung kann gerade nicht wiederhergestellt werden. Prüfe die Verbindung und versuche es erneut. Du wurdest nicht abgemeldet.","Erneut versuchen","Mit anderem Konto anmelden"]
  };
  function showRecoveryRetry(err){
    console.warn("ACC session restore temporarily unavailable",err?.code||err?.name||"unknown");
    recoveryShown=true;
    showOnly("loading");
    const status=$("acc-boot-status");
    status.replaceChildren();
    const [message,retryLabel,otherLabel]=recoveryStrings[lang]||recoveryStrings.it;
    const note=document.createElement("p");note.textContent=message;
    const retry=document.createElement("button");retry.type="button";retry.textContent=retryLabel;
    retry.addEventListener("click",()=>{void restoreSession()});
    const other=document.createElement("button");other.type="button";other.textContent=otherLabel;
    other.addEventListener("click",()=>{recoveryShown=false;showOnly("auth");authTab("login")});
    status.append(note,retry,other);
  }
  async function restoreSession(){
    if(restoreInProgress||restored||verifiedSignOut)return;
    restoreInProgress=true;
    recoveryShown=false;
    showOnly("loading");
    const status=$("acc-boot-status");
    if(loadingView && !status.contains(loadingView))status.replaceChildren(loadingView);
    try{
      // getSession initializes the SDK and refreshes expired tokens; do not start
      // overlapping getSession calls using Promise.race timeouts.
      const response=await sb.auth.getSession();
      if(verifiedSignOut)return;
      if(response.error)throw response.error;
      if(callbackError){
        clearAuthCallbackUrl();
        showOnly("auth");authTab("login");
        const detail=callbackErrorCode+" "+callbackErrorDesc;
        const msgKey=/access_denied|cancel/i.test(detail)?"oauth-cancelled":/provider.*disabled|not enabled|unsupported/i.test(detail)?"oauth-unavailable":"auth-error";
        setMsg("auth-msg",t(msgKey),true);
        return;
      }
      if(response.data?.session?.user){
        clearAuthCallbackUrl();
        if(recovering){showRecovery();restored=true;return}
        await afterAuth(response.data.session.user,{restoreView:true});
        restored=true;
      }else{
        clearAuthCallbackUrl();
        // A confirmed empty session is distinct from a transient network error.
        showOnly("auth");authTab("login");
      }
    }catch(err){if(!verifiedSignOut)showRecoveryRetry(err)}
    finally{restoreInProgress=false}
  }
  // Do not call async Supabase methods from this callback: it can run under
  // the auth client's initialization lock.
  sb.auth.onAuthStateChange(event=>{
    if(event==="SIGNED_OUT"){
      verifiedSignOut=true;
      accClearNavigation();
      inviteCode=null;inviteRequest++;inviteBusy=false;user=null;alliance=null;role=null;memberRank="R1";currentPlayerName="";
      membersRequest++;membersCache=[];window.ACCRoster?.reset();window.ACCWeeklyEvents?.resetEditor?.();window.ACCTrains?.reset();
      window.ACCDS?.reset();window.ACCLineups?.reset();window.ACCDSHistoryView?.clear?.();returnToApp=false;
      recovering=false;recoveryShown=false;showOnly("auth");authTab("login");
    }
    if(event==="PASSWORD_RECOVERY"){recovering=true;setTimeout(showRecovery,0)}
  });
  window.addEventListener("online",()=>{if(recoveryShown)void restoreSession()});
  void restoreSession();
}

document.addEventListener("DOMContentLoaded",()=>{const obs=new MutationObserver(records=>records.forEach(r=>{if(r.type==="characterData"&&/\\n|\/n/.test(r.target.nodeValue))r.target.nodeValue=r.target.nodeValue.replace(/(?:\\\\)+n|\\n|\\r?\\n|\\\/n|\/n/g," ")}));obs.observe(document.body,{subtree:true,childList:true,characterData:true});boot()});
})();
