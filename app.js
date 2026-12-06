// Add your Supabase project URL and anon key here after creating a free project.
const SUPABASE_URL = "https://keigwlkphordihjvtcox.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_udNXLpXsihUeKHKWO9dZWw_wR-XPZWR";
const configured = SUPABASE_URL.startsWith("https://") && !SUPABASE_URL.includes("YOUR_");
const db = configured ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;
let user=null, members=[], deposits=[], meals=[], expenses=[], marketItems=[], lang="bn";
let month = new Date().toISOString().slice(0,7);
const $ = id => document.getElementById(id);
const today = () => new Date().toISOString().slice(0,10);
const money = n => "৳ "+Number(n||0).toLocaleString("en-BD",{maximumFractionDigits:2});
const tr = (bn,en) => lang==="bn"?bn:en;
const dict={
  dashboard:["ড্যাশবোর্ড","Dashboard"],members:["সদস্য","Members"],meals:["মিল","Meals"],market:["বাজার","Market"],expenses:["খরচ","Expenses"],reports:["রিপোর্ট","Reports"],admins:["অ্যাডমিন","Admins"],logout:["লগআউট","Logout"],login:["লগইন","Login"],loginSubtitle:["আপনার মেসের হিসাব, এক জায়গায়","Your mess finances in one place"],email:["ইমেইল","Email"],password:["পাসওয়ার্ড","Password"],overview:["মেসের সারসংক্ষেপ","Mess overview"],overviewSub:["চলতি মাসের আর্থিক অবস্থা","Current month summary"],cash:["হাতে আছে","Cash in hand"],depositTotal:["মোট জমা","Total deposits"],expenseTotal:["মোট খরচ","Total expenses"],mealRate:["মিল রেট","Meal rate"],quick:["দ্রুত হিসাব","Quick actions"],addMember:["সদস্য যোগ","Add member"],saveMeals:["মিল সংরক্ষণ","Save meals"],marketList:["বাজারের তালিকা","Market list"],addExpense:["খরচ যোগ করুন","Add expense"],memberBalance:["সদস্যভিত্তিক হিসাব","Member balances"],manageMembers:["সদস্য ব্যবস্থাপনা","Manage members"],add:["যোগ করুন","Add"],depositEntry:["টাকা জমা","Add deposit"],addDeposit:["জমা যোগ","Add deposit"],depositHistory:["জমার ইতিহাস","Deposit history"],dailyMeals:["দৈনিক মিল এন্ট্রি","Daily meal entry"],marketHint:["কী কী কিনতে হবে, পরিমাণ ও আনুমানিক দাম লিখুন।","Add items, quantities and estimated prices."],addToList:["তালিকায় যোগ","Add to list"],saveExpense:["খরচ সংরক্ষণ","Save expense"],expenseHistory:["খরচের ইতিহাস","Expense history"],monthlyReport:["মাসিক রিপোর্ট","Monthly report"],reportHint:["সদস্যভিত্তিক মিল, বিল ও পাওনা","Meals, bills and balances by member"],adminManagement:["অ্যাডমিন ব্যবস্থাপনা","Admin management"],adminInfo:["একাধিক অ্যাডমিন চালু করতে Supabase Auth-এ ইউজার তৈরি করে SQL নির্দেশনা অনুযায়ী admin role দিন।","Create users in Supabase Auth and grant the admin role using the SQL instructions."],footer:["আপনার মেস, আপনার হিসাব","Your mess, your accounts"]
};
function translateUI(){document.querySelectorAll("[data-i18n]").forEach(el=>{let v=dict[el.dataset.i18n];if(v)el.textContent=v[lang==="bn"?0:1]});$("langBtn").textContent=lang==="bn"?"EN":"বাংলা"}
function toast(s){$("toast").textContent=s;$("toast").classList.add("show");setTimeout(()=>$("toast").classList.remove("show"),2600)}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function showApp(){ $("loginView").classList.add("hidden");$("appView").classList.remove("hidden");$("currentMonth").textContent=month; $("monthPick").value=month; $("mealDate").value=today();$("depositDate").value=today();$("expenseDate").value=today();$("marketDate").value=today(); $("adminEmail").textContent=user?.email||""; loadAll()}
async function login(){if(!db){$("loginMsg").textContent="প্রথমে README অনুযায়ী Supabase URL ও anon key সেট করুন।";return}const {data,error}=await db.auth.signInWithPassword({email:$("email").value,password:$("password").value});if(error){$("loginMsg").textContent=error.message;return}user=data.user;await showApp()}
async function logout(){if(db)await db.auth.signOut();user=null;$("appView").classList.add("hidden");$("loginView").classList.remove("hidden")}
async function loadAll(){if(!db)return;const start=month+"-01", end=new Date(Number(month.slice(0,4)),Number(month.slice(5,7)),0).toISOString().slice(0,10);
 const qs=await Promise.all([db.from("members").select("*").eq("active",true).order("name"),db.from("deposits").select("*").gte("entry_date",start).lte("entry_date",end).order("entry_date",{ascending:false}),db.from("meals").select("*").gte("meal_date",start).lte("meal_date",end),db.from("expenses").select("*").gte("entry_date",start).lte("entry_date",end).order("entry_date",{ascending:false}),db.from("market_items").select("*").gte("entry_date",start).lte("entry_date",end).order("created_at",{ascending:false})]);
 [members,deposits,meals,expenses,marketItems]=qs.map(x=>x.data||[]);renderAll()}
function totals(){let dep=deposits.reduce((s,x)=>s+Number(x.amount),0),cost=expenses.reduce((s,x)=>s+Number(x.amount),0),mealCount=meals.reduce((s,x)=>s+Number(x.count),0);return{dep,cost,mealCount,rate:mealCount?cost/mealCount:0,cash:dep-cost}}
function memberRows(){const t=totals();return members.map(m=>{let mc=meals.filter(x=>x.member_id===m.id).reduce((s,x)=>s+Number(x.count),0),d=deposits.filter(x=>x.member_id===m.id).reduce((s,x)=>s+Number(x.amount),0),bill=mc*t.rate;return{...m,mc,d,bill,balance:d-bill}})}
function renderAll(){renderDashboard();renderMembers();renderMealForm();renderMarket();renderExpenses();renderReport()}
function renderDashboard(){let t=totals();$("cashTotal").textContent=money(t.cash);$("depositTotal").textContent=money(t.dep);$("expenseTotal").textContent=money(t.cost);$("mealRate").textContent=money(t.rate);$("dashBalances").innerHTML=table(memberRows())}
function table(rows){if(!rows.length)return `<p class="muted">${tr("এখনো কোনো তথ্য নেই","No records yet")}</p>`;return `<table><thead><tr><th>${tr("সদস্য","Member")}</th><th>${tr("মিল","Meals")}</th><th>${tr("জমা","Deposit")}</th><th>${tr("বিল","Bill")}</th><th>${tr("পাওনা / ফেরত","Balance")}</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${esc(r.name)}</td><td>${r.mc}</td><td>${money(r.d)}</td><td>${money(r.bill)}</td><td class="${r.balance>=0?'positive':'negative'}">${r.balance>=0?tr("ফেরত","Get")+": ":"Due: "}${money(Math.abs(r.balance))}</td></tr>`).join("")}</tbody></table>`}

function renderMembers(){

 // Member list
 $("membersList").innerHTML=members.map(m=>`
 <div class="list-row">
   <div>
     <b>${esc(m.name)}</b>
     <span class="sub">${esc(m.phone||"")}</span>
   </div>
   <button class="danger" onclick="removeMember('${m.id}')">
     ${tr("বাদ","Remove")}
   </button>
 </div>
 `).join("")||`<p class="muted">${tr("সদস্য যোগ করুন","Add your first member")}</p>`;

 // Deposit member dropdown
 let opts=members.map(m=>
   `<option value="${m.id}">${esc(m.name)}</option>`
 ).join("");

 $("depositMember").innerHTML=opts;

 // Deposit history with Remove button
 $("depositList").innerHTML=deposits.map(d=>{

   let m=members.find(x=>x.id===d.member_id);

   return `
   <div class="list-row">
     <div>
       <b>${esc(m?.name||"Unknown")}</b>
       <span class="sub">${d.entry_date} · ${esc(d.note||"")}</span>
     </div>

     <div>
       <b class="positive">+${money(d.amount)}</b>

       <button class="danger"
         onclick="deleteRow('deposits','${d.id}')">
         ${tr("Remove","Remove")}
       </button>
     </div>
   </div>
   `;

 }).join("")||`<p class="muted">${tr("কোনো জমা নেই","No deposits yet")}</p>`;

}

function renderMealForm(){let vals=new Map(meals.filter(x=>x.meal_date===$("mealDate").value).map(x=>[x.member_id,x.count]));$("mealInputs").innerHTML=members.map(m=>`<label class="meal-item"><b>${esc(m.name)}</b><input type="number" min="0" step=".5" name="${m.id}" value="${vals.get(m.id)??0}"></label>`).join("")||`<p class="muted">${tr("আগে সদস্য যোগ করুন","Add members first")}</p>`}
function renderMarket(){$("marketListItems").innerHTML=marketItems.map(x=>`<div class="list-row"><div><b>${esc(x.item_name)}</b><span class="sub">${esc(x.quantity||"")} · ${money(x.estimated_amount)}</span></div><button class="danger" onclick="deleteRow('market_items','${x.id}')">×</button></div>`).join("")||`<p class="muted">${tr("বাজারের তালিকা খালি","Market list is empty")}</p>`}
function renderExpenses(){$("expenseList").innerHTML=expenses.map(x=>`<div class="list-row"><div><b>${esc(x.description)}</b><span class="sub">${x.entry_date} · ${esc(x.category)}</span></div><div><b class="negative">-${money(x.amount)}</b> <button class="danger" onclick="deleteRow('expenses','${x.id}')">×</button></div></div>`).join("")||`<p class="muted">${tr("কোনো খরচ নেই","No expenses")}</p>`}
function renderReport(){let t=totals(),rows=memberRows();$("reportSummary").innerHTML=[["মোট মিল",t.mealCount],["মিল রেট",money(t.rate)],["মোট বাজার/খরচ",money(t.cost)],["হাতে আছে",money(t.cash)]].map(x=>`<article class="stat"><span>${tr(x[0],({"মোট মিল":"Total meals","মিল রেট":"Meal rate","মোট বাজার/খরচ":"Total expenses","হাতে আছে":"Cash in hand"})[x[0]])}</span><strong>${x[1]}</strong></article>`).join("");$("reportTable").innerHTML=table(rows)}
async function insert(tableName,row){if(!db){toast("Supabase সেটআপ করা হয়নি");return false}let {error}=await db.from(tableName).insert(row);if(error){toast(error.message);return false}await loadAll();toast(tr("সফলভাবে সংরক্ষণ হয়েছে","Saved successfully"));return true}
async function removeMember(id){if(!confirm(tr("এই সদস্যকে নিষ্ক্রিয় করবেন?","Deactivate this member?")))return;let {error}=await db.from("members").update({active:false}).eq("id",id);if(error)toast(error.message);else loadAll()}
async function deleteRow(tbl,id){if(!confirm(tr("রেকর্ড মুছবেন?","Delete this record?")))return;let {error}=await db.from(tbl).delete().eq("id",id);if(error)toast(error.message);else loadAll()}
$("loginBtn").onclick=login;$("logoutBtn").onclick=logout;
$("langBtn").onclick=()=>{lang=lang==="bn"?"en":"bn";translateUI();renderAll()};
$("tabs").onclick=e=>{let b=e.target.closest("[data-tab]");if(!b)return;document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x===b));document.querySelectorAll(".page").forEach(x=>x.classList.toggle("active",x.id===b.dataset.tab));if(b.dataset.tab==="meals")renderMealForm()};
document.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>document.querySelector(`[data-tab="${b.dataset.go}"]`).click());
$("monthPick").onchange=e=>{month=e.target.value;$("currentMonth").textContent=month;loadAll()};
$("mealDate").onchange=renderMealForm;
$("memberForm").onsubmit=async e=>{e.preventDefault();if(await insert("members",{name:$("memberName").value.trim(),phone:$("memberPhone").value.trim(),active:true,created_by:user.id})){e.target.reset()}};
$("depositForm").onsubmit=async e=>{e.preventDefault();if(await insert("deposits",{member_id:$("depositMember").value,amount:Number($("depositAmount").value),entry_date:$("depositDate").value,note:$("depositNote").value,created_by:user.id})){ $("depositAmount").value="";$("depositNote").value=""}};
$("mealForm").onsubmit=async e=>{e.preventDefault();let date=$("mealDate").value;for(const input of $("mealInputs").querySelectorAll("input")){let count=Number(input.value);let old=meals.find(x=>x.member_id===input.name&&x.meal_date===date);let res=old?await db.from("meals").update({count,updated_by:user.id}).eq("id",old.id):await db.from("meals").insert({member_id:input.name,meal_date:date,count,created_by:user.id});if(res.error){toast(res.error.message);return}}await loadAll();toast(tr("মিল সংরক্ষণ হয়েছে","Meals saved"))};
$("marketForm").onsubmit=async e=>{e.preventDefault();if(await insert("market_items",{item_name:$("marketItem").value,quantity:$("marketQty").value,estimated_amount:Number($("marketBudget").value||0),entry_date:$("marketDate").value,created_by:user.id}))e.target.reset()};
$("expenseForm").onsubmit=async e=>{e.preventDefault();if(await insert("expenses",{entry_date:$("expenseDate").value,category:$("expenseCategory").value,description:$("expenseDesc").value,amount:Number($("expenseAmount").value),created_by:user.id})){$("expenseDesc").value="";$("expenseAmount").value=""}};
$("pdfBtn").onclick=()=>window.print();
translateUI();
if(db){db.auth.getSession().then(({data})=>{if(data.session){user=data.session.user;showApp()}});db.auth.onAuthStateChange((_event,session)=>{if(session&&!user){user=session.user;showApp()}})}

if("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("./sw.js").catch(()=>{});


function renderMembers(){
 
function renderMembers(){

 $("membersList").innerHTML=members.map(m=>
 `<div class="list-row">
 <div>
 <b>${esc(m.name)}</b>
 <span class="sub">${esc(m.phone||"")}</span>
 </div>
 <button class="danger" onclick="removeMember('${m.id}')">
 ${tr("বাদ","Remove")}
 </button>
 </div>`
 ).join("")||`<p class="muted">${tr("সদস্য যোগ করুন","Add your first member")}</p>`;

 $("depositMember").innerHTML=members.map(m=>
 `<option value="${m.id}">${esc(m.name)}</option>`
 ).join("");

 $("depositList").innerHTML=deposits.map(d=>{
 let m=members.find(x=>x.id===d.member_id);

 return `<div class="list-row">
 <div>
 <b>${esc(m?.name||"Unknown")}</b>
 <span class="sub">${d.entry_date} · ${esc(d.note||"")}</span>
 </div>
 <div style="display:flex;align-items:center;gap:10px">
 <b class="positive">+${money(d.amount)}</b>
 <button type="button" class="danger"
 onclick="deleteRow('deposits','${d.id}')">
 Remove
 </button>
 </div>
 </div>`;
 }).join("")||`<p class="muted">${tr("কোনো জমা নেই","No deposits yet")}</p>`;

}
