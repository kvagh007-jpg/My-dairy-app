const $ = id => document.getElementById(id);
const today = new Date().toISOString().slice(0,10);
const translations = {
  gu:{welcome:"My Dairy માં આપનું સ્વાગત છે",loginHint:"ડેમો લોગિનથી શરૂઆત કરો",username:"યુઝર",pin:"PIN",login:"લોગિન",demoWarning:"આ ટેસ્ટ વર્ઝન છે. વાસ્તવિક ઉપયોગ પહેલાં સુરક્ષિત Firebase Login જરૂરી છે.",dashboard:"ડેશબોર્ડ",milkEntry:"દૂધ એન્ટ્રી",customers:"ગ્રાહકો",billing:"બિલિંગ",todaySummary:"આજનો હિસાબ",cowMilk:"ગાયનું દૂધ",buffaloMilk:"ભેંસનું દૂધ",totalCustomers:"ગ્રાહકો",todayDeliveries:"આજની ડિલિવરી",addDelivery:"ડિલિવરી એન્ટ્રી ઉમેરો",date:"તારીખ",customer:"ગ્રાહક",cowLitres:"ગાય (લિટર)",buffaloLitres:"ભેંસ (લિટર)",notes:"નોંધ",saveEntry:"એન્ટ્રી સેવ કરો",addCustomer:"+ ગ્રાહક ઉમેરો",newCustomer:"નવો ગ્રાહક",customerName:"નામ",phone:"મોબાઇલ નંબર",cowRate:"ગાયનો ભાવ / લિટર",buffaloRate:"ભેંસનો ભાવ / લિટર",assignTo:"કર્મચારીને ફાળવો",save:"સેવ",cancel:"રદ કરો",monthlyBilling:"માસિક બિલ",month:"મહિનો",calculate:"હિસાબ જુઓ",unassigned:"ફાળવેલ નથી",assigned:"ફાળવેલ",noCustomers:"હજુ ગ્રાહકો ઉમેર્યા નથી",noDeliveries:"આજની એન્ટ્રી નથી",saved:"એન્ટ્રી સેવ થઈ",customerSaved:"ગ્રાહક સેવ થયો",needCustomer:"પહેલાં ગ્રાહક પસંદ કરો",nameRequired:"ગ્રાહકનું નામ લખો",total:"કુલ",employee:"કર્મચારી",admin:"એડમિન"},
  en:{welcome:"Welcome to My Dairy",loginHint:"Start with demo login",username:"User",pin:"PIN",login:"Login",demoWarning:"Test version. Secure Firebase login is required before real use.",dashboard:"Dashboard",milkEntry:"Milk Entry",customers:"Customers",billing:"Billing",todaySummary:"Today's Summary",cowMilk:"Cow Milk",buffaloMilk:"Buffalo Milk",totalCustomers:"Customers",todayDeliveries:"Today's Deliveries",addDelivery:"Add Delivery Entry",date:"Date",customer:"Customer",cowLitres:"Cow (litres)",buffaloLitres:"Buffalo (litres)",notes:"Notes",saveEntry:"Save Entry",addCustomer:"+ Add Customer",newCustomer:"New Customer",customerName:"Name",phone:"Mobile Number",cowRate:"Cow rate / litre",buffaloRate:"Buffalo rate / litre",assignTo:"Assign employee",save:"Save",cancel:"Cancel",monthlyBilling:"Monthly Bill",month:"Month",calculate:"Calculate",unassigned:"Unassigned",assigned:"Assigned",noCustomers:"No customers added yet",noDeliveries:"No entries today",saved:"Entry saved",customerSaved:"Customer saved",needCustomer:"Please select a customer",nameRequired:"Enter customer name",total:"Total",employee:"Employee",admin:"Admin"}
};

let lang = "gu", user = null;
const read = (key, fallback=[]) => {try{return JSON.parse(localStorage.getItem(key)) ?? fallback}catch{return fallback}};
const write = (key,val) => localStorage.setItem(key,JSON.stringify(val));

let customers = read("md_customers"), entries = read("md_entries");
let firebaseReady = false;

const users = {
  admin:{pin:"1234",role:"admin",name:"Admin"},
  emp1:{pin:"1111",role:"employee",name:"Employee 1"},
  emp2:{pin:"2222",role:"employee",name:"Employee 2"}
};

const t = k => translations[lang][k] || k;

function applyLang(){
  document.documentElement.lang=lang;
  document.querySelectorAll("[data-i18n]").forEach(el=>el.textContent=t(el.dataset.i18n));
  $("langBtn").textContent=lang==="gu"?"English":"ગુજરાતી";
  renderAll();
}

async function login(){
  console.log("LOGIN FUNCTION STARTED");
  alert("Login button working!");
  const email=$("loginEmail").value.trim();
  const password=$("loginPin").value;

  if(!email || !password){
    alert("Email અને Password દાખલ કરો");
    return;
  }

  try{
    const result = await window.authFns.signInWithEmailAndPassword(
      window.firebaseAuth,
      email,
      password
    );

    const authUser = result.user;

    if(authUser.uid !== "nXlZjOsMPHTHIgtmBjlW5jDmXcl1"){
      await window.authFns.signOut(window.firebaseAuth);
      alert("આ Admin એકાઉન્ટ નથી.");
      return;
    }

    user = {
      id:"admin",
      uid:authUser.uid,
      role:"admin",
      name:"Admin"
    };

    $("loginView").classList.add("hidden");
    $("appView").classList.remove("hidden");
    $("logoutBtn").classList.remove("hidden");

    $("roleLine").textContent = user.name+" · "+t("admin");

    document.querySelectorAll(".admin-only").forEach(el=>{
      el.classList.remove("hidden");
    });

    $("entryDate").value=today;
    $("billMonth").value=today.slice(0,7);

    renderAll();

  }catch(error){
    alert("Login Failed: "+error.message);
  }
}

function logout(){
  user=null;
  $("appView").classList.add("hidden");
  $("loginView").classList.remove("hidden");
  $("logoutBtn").classList.add("hidden");
}

function visibleCustomers(){
  return user.role==="admin"?customers:customers.filter(c=>c.assignedTo===user.id);
}

function showTab(tab){
  document.querySelectorAll(".tabpage").forEach(x=>x.classList.add("hidden"));
  $(tab).classList.remove("hidden");
  document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x.dataset.tab===tab));
}

function renderCustomers(){
  const list=visibleCustomers();
  $("customerList").innerHTML=list.length?list.map(c=>`<div class="item"><div><strong>${esc(c.name)}</strong><small>${esc(c.phone||"")} · ${t("cowMilk")}: ₹${c.cowRate} · ${t("buffaloMilk")}: ₹${c.buffaloRate}</small></div><span class="pill">${c.assignedTo?c.assignedTo==="emp1"?"Employee 1":"Employee 2":t("unassigned")}</span></div>`).join(""):`<div class="panel muted">${t("noCustomers")}</div>`;
  const opts=list.map(c=>`<option value="${c.id}">${esc(c.name)}</option>`).join("");
  $("entryCustomer").innerHTML=opts||`<option value="">${t("noCustomers")}</option>`;
}

function renderDashboard(){
  const todays=entries.filter(e=>e.date===today&&(user.role==="admin"||e.employee===user.id));
  const cow=todays.reduce((s,e)=>s+e.cow,0),buff=todays.reduce((s,e)=>s+e.buffalo,0);
  $("cowTotal").textContent=cow.toFixed(2)+" L";
  $("buffaloTotal").textContent=buff.toFixed(2)+" L";
  $("customerTotal").textContent=visibleCustomers().length;
  $("todayLabel").textContent=new Date().toLocaleDateString(lang==="gu"?"gu-IN":"en-IN");
  $("todayList").innerHTML=todays.length?todays.map(e=>{
    const c=customers.find(x=>x.id===e.customerId);
    return `<div class="item"><div><strong>${esc(c?.name||"Deleted customer")}</strong><small>${e.cow} L cow · ${e.buffalo} L buffalo</small></div><span class="pill">${e.employee==="emp1"?"Employee 1":e.employee==="emp2"?"Employee 2":"Admin"}</span></div>`;
  }).join(""):`<div class="muted">${t("noDeliveries")}</div>`;
}

function renderAll(){
  if(!user)return;
  renderCustomers();
  renderDashboard();
}

async function saveEntry(){
  const customerId=$("entryCustomer").value;
  if(!customerId){alert(t("needCustomer"));return;}
  const c=customers.find(x=>x.id===customerId);
  if(user.role==="employee"&&c.assignedTo!==user.id){alert("Not assigned to you");return;}
  const cow=Number($("cowQty").value)||0,buffalo=Number($("buffaloQty").value)||0;
  if(cow<=0&&buffalo<=0){alert("Enter milk quantity");return;}

  const newEntry = {
    id: crypto.randomUUID(),
    date: $("entryDate").value,
    customerId,
    cow,
    buffalo,
    notes: $("entryNotes").value,
    employee: user.id,
    createdAt: new Date().toISOString()
  };

  entries.push(newEntry);
  write("md_entries", entries);

  if(firebaseReady && window.firebaseDB && window.firestoreFns){
    try{
      const { doc, setDoc } = window.firestoreFns;
      await setDoc(doc(window.firebaseDB, "entries", newEntry.id), newEntry);
    }catch(err){
      console.error("Firestore entry save error:", err);
    }
  }

  $("cowQty").value=0;
  $("buffaloQty").value=0;
  $("entryNotes").value="";
  renderAll();
  alert(t("saved"));
}

async function saveCustomer(){
  const name=$("custName").value.trim();
  if(!name){alert(t("nameRequired"));return;}

  const newCust = {
    id: crypto.randomUUID(),
    name,
    phone: $("custPhone").value.trim(),
    cowRate: Number($("cowRate").value)||0,
    buffaloRate: Number($("buffaloRate").value)||0,
    assignedTo: $("assignedTo").value
  };

  customers.push(newCust);
  write("md_customers", customers);

  if(firebaseReady && window.firebaseDB && window.firestoreFns){
    try{
      const { doc, setDoc } = window.firestoreFns;
      await setDoc(doc(window.firebaseDB, "customers", newCust.id), newCust);
    }catch(err){
      console.error("Firestore customer save error:", err);
    }
  }

  ["custName","custPhone"].forEach(id=>$(id).value="");
  $("customerForm").classList.add("hidden");
  renderAll();
  alert(t("customerSaved"));
}

function makeBill(){
  const month=$("billMonth").value;
  if(!month)return;
  const rows=customers.map(c=>{
    const es=entries.filter(e=>e.customerId===c.id&&e.date.startsWith(month));
    const cow=es.reduce((s,e)=>s+e.cow,0),buff=es.reduce((s,e)=>s+e.buffalo,0),amount=cow*c.cowRate+buff*c.buffaloRate;
    return {c,cow,buff,amount};
  }).filter(x=>x.cow||x.buff);
  $("billResults").innerHTML=rows.length?rows.map(x=>`<div class="item"><div><strong>${esc(x.c.name)}</strong><small>Cow ${x.cow.toFixed(2)} L · Buffalo ${x.buff.toFixed(2)} L</small></div><strong>₹${x.amount.toFixed(2)}</strong></div>`).join(""):`<div class="panel muted">No billing data for this month</div>`;
}

function esc(s){
  return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}

// Firestore Real-Time Sync ane joono data safe rakhi ne sync karvu
function updateSyncStatus(){
  const status = $("syncStatus");

  if(navigator.onLine && firebaseReady){
    status.textContent = "🟢 Online – Sync ચાલુ";
    status.style.background = "#d1fae5";
    status.style.color = "#065f46";
  }else{
    status.textContent = "🟠 Offline – ફોનમાં સેવ";
    status.style.background = "#fef3c7";
    status.style.color = "#92400e";
  }
}

window.addEventListener("online", updateSyncStatus);
window.addEventListener("offline", updateSyncStatus);
function initFirestoreSync(){
  
  if(!window.firebaseDB || !window.firestoreFns){
    setTimeout(initFirestoreSync, 400);
    return;
  }
  firebaseReady = true;
  updateSyncStatus();
  const { collection, onSnapshot, doc, setDoc } = window.firestoreFns;
  const db = window.firebaseDB;

  onSnapshot(collection(db, "customers"), snap => {
    const cloudList = [];
    snap.forEach(d => cloudList.push(d.data()));
    if(cloudList.length > 0){
      customers = cloudList;
      write("md_customers", customers);
      renderAll();
    } else if(customers.length > 0){
      // Jo Firestore khali hoy ane tamara phone ma joona customers hoy to upload kari de
      customers.forEach(c => setDoc(doc(db, "customers", c.id), c).catch(()=>{}));
    }
  });

  onSnapshot(collection(db, "entries"), snap => {
    const cloudEntries = [];
    snap.forEach(d => cloudEntries.push(d.data()));
    if(cloudEntries.length > 0){
      entries = cloudEntries;
      write("md_entries", entries);
      renderAll();
    } else if(entries.length > 0){
      // Jo Firestore khali hoy ane tamara phone ma jooni entries hoy to upload kari de
      entries.forEach(e => setDoc(doc(db, "entries", e.id), e).catch(()=>{}));
    }
  });
}

$("loginBtn").onclick=login;
$("logoutBtn").onclick=logout;
$("langBtn").onclick=()=>{lang=lang==="gu"?"en":"gu";applyLang();};
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>showTab(b.dataset.tab));
$("saveEntryBtn").onclick=saveEntry;
$("addCustomerToggle").onclick=()=>$("customerForm").classList.toggle("hidden");
$("saveCustomerBtn").onclick=saveCustomer;
$("cancelCustomerBtn").onclick=()=>$("customerForm").classList.add("hidden");
$("makeBillBtn").onclick=makeBill;

if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
applyLang();
initFirestoreSync();
