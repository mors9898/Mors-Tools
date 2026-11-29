"use strict";
const $ = id => document.getElementById(id);
const state = { items: [], tutorials: [] };
const note = (id, text, ok) => { const el = $(id); el.textContent = text; el.className = "message" + (ok ? " ok" : ""); };
async function api(path, options) {
  const response = await fetch(path, { credentials: "same-origin", ...(options || {}), headers: { "Content-Type": "application/json", ...((options && options.headers) || {}) } });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error || "تعذر إكمال الطلب.");
  return body;
}
function https(value) {
  if (!value.trim()) return "";
  const url = new URL(value);
  if (url.protocol !== "https:" || url.username || url.password) throw new Error("استخدم رابط HTTPS صالحاً.");
  return url.href;
}
function showDashboard() { $("login").hidden = true; $("dashboard").hidden = false; draw(); }
function showLogin() { $("login").hidden = false; $("dashboard").hidden = true; }
function draw() {
  $("itemCount").textContent = state.items.length + " عناصر";
  const items = $("items"); items.replaceChildren();
  if (!state.items.length) { const empty=document.createElement("div"); empty.className="empty"; empty.textContent="لا توجد مواقع أو أدوات بعد."; items.append(empty); }
  for (const item of state.items) {
    const row=document.createElement("article"); row.className="entry";
    const info=document.createElement("div"), title=document.createElement("h3"), desc=document.createElement("p");
    title.textContent=item.title; desc.textContent=[item.kind,item.category,item.platform,item.description].filter(Boolean).join(" · "); info.append(title,desc);
    const actions=document.createElement("div"); actions.className="entryActions";
    const edit=document.createElement("button"); edit.className="secondary"; edit.type="button"; edit.textContent="تعديل";
    edit.onclick=()=>{$("itemId").value=item.id;$("title").value=item.title;$("kind").value=item.kind||"أداة";$("category").value=item.category||"";$("platform").value=item.platform||"";$("description").value=item.description||"";$("websiteUrl").value=item.websiteUrl||"";$("downloadUrl").value=item.downloadUrl||"";$("imageUrl").value=item.imageUrl||"";$("itemHeading").textContent="تعديل العنصر";$("cancelEdit").hidden=false;window.scrollTo({top:0,behavior:"smooth"});};
    const del=document.createElement("button"); del.className="secondary"; del.type="button"; del.textContent="حذف";
    del.onclick=()=>{state.items=state.items.filter(x=>x.id!==item.id);state.tutorials=state.tutorials.filter(x=>x.itemId!==item.id);draw();};
    actions.append(edit,del);row.append(info,actions);items.append(row);
  }
  const guides=$("guides");guides.replaceChildren();
  if(!state.tutorials.length){const empty=document.createElement("div");empty.className="empty";empty.textContent="لا توجد شروحات بعد.";guides.append(empty);}
  for(const guide of state.tutorials){const row=document.createElement("article");row.className="entry";const info=document.createElement("div"),title=document.createElement("h3"),desc=document.createElement("p");title.textContent=guide.title;desc.textContent=guide.description||guide.url;info.append(title,desc);const del=document.createElement("button");del.className="secondary";del.type="button";del.textContent="حذف";del.onclick=()=>{state.tutorials=state.tutorials.filter(x=>x.id!==guide.id);draw();};const actions=document.createElement("div");actions.className="entryActions";actions.append(del);row.append(info,actions);guides.append(row);}
  const select=$("guideItem"), old=select.value;select.replaceChildren(new Option("شرح عام",""));for(const item of state.items)select.add(new Option(item.title,item.id));select.value=old;
}
$("loginForm").addEventListener("submit",async event=>{event.preventDefault();note("loginMessage","جارٍ التحقق...");try{await api("/api/login",{method:"POST",body:JSON.stringify({password:$("password").value})});$("password").value="";const d=await api("/api/catalog");state.items=d.items||[];state.tutorials=d.tutorials||[];showDashboard();}catch(error){note("loginMessage",error.message);}});
$("logout").addEventListener("click",async()=>{await api("/api/logout",{method:"POST",body:"{}"}).catch(()=>{});state.items=[];state.tutorials=[];showLogin();});
$("itemForm").addEventListener("submit",event=>{event.preventDefault();try{const old=$("itemId").value;const item={id:old||crypto.randomUUID(),title:$("title").value.trim(),kind:$("kind").value,category:$("category").value.trim(),platform:$("platform").value.trim(),description:$("description").value.trim(),websiteUrl:https($("websiteUrl").value),downloadUrl:https($("downloadUrl").value),imageUrl:https($("imageUrl").value)};state.items=old?state.items.map(x=>x.id===old?item:x):[item,...state.items];$("itemForm").reset();$("itemId").value="";$("itemHeading").textContent="إضافة موقع أو أداة";$("cancelEdit").hidden=true;draw();note("status","تم تحديث القائمة. اضغط حفظ لنشر التغييرات.",true);}catch(error){note("status",error.message);}});
$("cancelEdit").addEventListener("click",()=>{$("itemForm").reset();$("itemId").value="";$("itemHeading").textContent="إضافة موقع أو أداة";$("cancelEdit").hidden=true;});
$("guideForm").addEventListener("submit",event=>{event.preventDefault();try{state.tutorials.unshift({id:crypto.randomUUID(),title:$("guideTitle").value.trim(),description:$("guideDescription").value.trim(),url:https($("guideUrl").value),itemId:$("guideItem").value});$("guideForm").reset();draw();note("status","تمت إضافة الشرح. اضغط حفظ لنشر التغييرات.",true);}catch(error){note("status",error.message);}});
$("save").addEventListener("click",async()=>{note("status","جارٍ الحفظ على GitHub...");try{await api("/api/catalog",{method:"PUT",body:JSON.stringify(state)});note("status","تم الحفظ. سيظهر المحتوى على الموقع بعد اكتمال النشر.",true);}catch(error){note("status",error.message);}});
api("/api/session").then(()=>api("/api/catalog")).then(data=>{state.items=data.items||[];state.tutorials=data.tutorials||[];showDashboard();}).catch(showLogin);