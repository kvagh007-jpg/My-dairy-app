
const $ = id => document.getElementById(id);

function getLocalDate(){
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth()+1).padStart(2,"0");
  const day = String(d.getDate()).padStart(2,"0");
  return `${y}-${m}-${day}`;
}

const today = getLocalDate();

const translations = {
  gu:{
    billingSearch:"કસ્ટમર શોધો",
    welcome:"My Dairy માં આપનું સ્વાગત છે",
    login:"લોગિન",
    dashboard:"ડેશબોર્ડ",
    milkEntry:"દૂધ એન્ટ્રી",
    customers:"ગ્રાહકો",
    billing:"બિલિંગ",
    todaySummary:"આજનો હિસાબ",
    cowMilk:"ગાયનું દૂધ",
    buffaloMilk:"ભેંસનું દૂધ",
    totalCustomers:"ગ્રાહકો",
    todayDeliveries:"આજની ડિલિવરી",
    addDelivery:"ડિલિવરી એન્ટ્રી ઉમેરો",
    date:"તારીખ",
    customer:"ગ્રાહક",
    cowLitres:"ગાય (લિટર)",
    buffaloLitres:"ભેંસ (લિટર)",
    notes:"નોંધ",
    saveEntry:"એન્ટ્રી સેવ કરો",
    addCustomer:"+ ગ્રાહક ઉમેરો",
    newCustomer:"નવો ગ્રાહક",
    customerName:"નામ",
    phone:"મોબાઇલ નંબર",
    cowRate:"ગાયનો ભાવ / લિટર",
    buffaloRate:"ભેંસનો ભાવ / લિટર",
    assignTo:"કર્મચારીને ફાળવો",
    save:"સેવ",
    cancel:"રદ કરો",
    monthlyBilling:"માસિક બિલ",
    month:"મહિનો",
    calculate:"હિસાબ જુઓ",
    unassigned:"ફાળવેલ નથી",
    noCustomers:"હજુ ગ્રાહકો ઉમેર્યા નથી",
    noDeliveries:"આજની એન્ટ્રી નથી",
    saved:"એન્ટ્રી સેવ થઈ",
    customerSaved:"ગ્રાહક સેવ થયો",
    needCustomer:"પહેલાં ગ્રાહક પસંદ કરો",
    nameRequired:"ગ્રાહકનું નામ લખો",
    total:"કુલ",
    employee:"કર્મચારી",
    admin:"એડમિન"
    billingSearch:"કસ્ટમર શોધો",
  },
  en:{
    billingSearch:"Search Customer",
    welcome:"Welcome to My Dairy",
    login:"Login",
    dashboard:"Dashboard",
    milkEntry:"Milk Entry",
    customers:"Customers",
    billing:"Billing",
    todaySummary:"Today's Summary",
    cowMilk:"Cow Milk",
    buffaloMilk:"Buffalo Milk",
    totalCustomers:"Customers",
    todayDeliveries:"Today's Deliveries",
    addDelivery:"Add Delivery Entry",
    date:"Date",
    customer:"Customer",
    cowLitres:"Cow (litres)",
    buffaloLitres:"Buffalo (litres)",
    notes:"Notes",
    saveEntry:"Save Entry",
    addCustomer:"+ Add Customer",
    newCustomer:"New Customer",
    customerName:"Name",
    phone:"Mobile Number",
    cowRate:"Cow rate / litre",
    buffaloRate:"Buffalo rate / litre",
    assignTo:"Assign employee",
    save:"Save",
    cancel:"Cancel",
    monthlyBilling:"Monthly Bill",
    month:"Month",
    calculate:"Calculate",
    unassigned:"Unassigned",
    noCustomers:"No customers added yet",
    noDeliveries:"No entries today",
    saved:"Entry saved",
    customerSaved:"Customer saved",
    needCustomer:"Please select a customer",
    nameRequired:"Enter customer name",
    total:"Total",
    employee:"Employee",
    admin:"Admin"
  }
};

let lang = "gu";
let user = null;

const read = (key,fallback=[]) => {
  try{
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  }catch{
    return fallback;
  }
};

const write = (key,val) =>
  localStorage.setItem(key,JSON.stringify(val));

let customers = read("md_customers");
let entries = read("md_entries");
let firebaseReady = false;

const t = k => translations[lang][k] || k;

function esc(s){
  return String(s ?? "").replace(/[&<>"']/g,c=>({
    "&":"&amp;",
    "<":"&lt;",
    ">":"&gt;",
    '"':"&quot;",
    "'":"&#39;"
  }[c]));
}

function applyLang(){
  document.documentElement.lang = lang;

  document.querySelectorAll("[data-i18n]").forEach(el=>{
    el.textContent = t(el.dataset.i18n);
  });

  $("langBtn").textContent =
    lang==="gu" ? "English" : "ગુજરાતી";

  renderAll();
}

async function login(){
  const email = $("loginEmail").value.trim();
  const password = $("loginPin").value;

  if(!email || !password){
    alert("Email અને Password દાખલ કરો");
    return;
  }

  try{
    const result =
      await window.authFns.signInWithEmailAndPassword(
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

    $("entryDate").value = today;
    $("billMonth").value = today.slice(0,7);

    renderAll();

  }catch(error){
    alert("Login Failed: "+error.message);
  }
}

async function logout(){
  try{
    await window.authFns.signOut(window.firebaseAuth);
  }catch(error){
    console.error(error);
  }

  user = null;
  $("appView").classList.add("hidden");
  $("loginView").classList.remove("hidden");
  $("logoutBtn").classList.add("hidden");
}

function visibleCustomers(){
  return user.role==="admin"
    ? customers
    : customers.filter(c=>c.assignedTo===user.id);
}

function showTab(tab){
  document.querySelectorAll(".tabpage").forEach(x=>{
    x.classList.add("hidden");
  });

  $(tab).classList.remove("hidden");

  document.querySelectorAll(".tab").forEach(x=>{
    x.classList.toggle("active",x.dataset.tab===tab);
  });

  if(tab==="entry") renderEntryHistory();
}

function renderCustomers(){
  const list = visibleCustomers();

  $("customerList").innerHTML = list.length
    ? list.map(c=>`
      <div class="item">
        <div>
          <strong>${esc(c.name)}</strong>
          <small>
            ${esc(c.phone||"")} ·
            ${t("cowMilk")}: ₹${c.cowRate} ·
            ${t("buffaloMilk")}: ₹${c.buffaloRate}
          </small>
        </div>
        <span class="pill">
          ${c.assignedTo
            ? esc(c.assignedTo)
            : t("unassigned")}
        </span>
      </div>
    `).join("")
    : `<div class="panel muted">${t("noCustomers")}</div>`;

  const opts = list.map(c=>
    `<option value="${esc(c.id)}">${esc(c.name)}</option>`
  ).join("");

  $("entryCustomer").innerHTML =
    opts || `<option value="">${t("noCustomers")}</option>`;
}

function renderDashboard(){
  const todays = entries.filter(e=>
    e.date===today &&
    (user.role==="admin" || e.employee===user.id)
  );

  const cow = todays.reduce((s,e)=>s+Number(e.cow||0),0);
  const buff = todays.reduce((s,e)=>s+Number(e.buffalo||0),0);

  $("cowTotal").textContent = cow.toFixed(2)+" L";
  $("buffaloTotal").textContent = buff.toFixed(2)+" L";
  $("customerTotal").textContent = visibleCustomers().length;

  $("todayLabel").textContent =
    new Date().toLocaleDateString(
      lang==="gu" ? "gu-IN" : "en-IN"
    );

  $("todayList").innerHTML = todays.length
    ? todays.map(e=>{
        const c = customers.find(x=>x.id===e.customerId);

        return `
          <div class="item">
            <div>
              <strong>${esc(c?.name||"Deleted customer")}</strong>
              <small>
                ${Number(e.cow).toFixed(2)} L cow ·
                ${Number(e.buffalo).toFixed(2)} L buffalo
              </small>
            </div>
          </div>
        `;
      }).join("")
    : `<div class="muted">${t("noDeliveries")}</div>`;
}

function renderEntryHistory(){
  const container = $("entryHistory");
  if(!container || !user) return;

  const selectedDate = $("historyDate")?.value || $("entryDate").value || today;

  const dayEntries = entries.filter(e=>
    e.date===selectedDate &&
    (user.role==="admin" || e.employee===user.id)
  );

  const cowTotal = dayEntries.reduce(
    (s,e)=>s+Number(e.cow||0),0
  );

  const buffaloTotal = dayEntries.reduce(
    (s,e)=>s+Number(e.buffalo||0),0
  );

  let html = `
    <div class="panel">
      <h2>આ તારીખનો હિસાબ</h2>
      <p>ગાયનું દૂધ: <strong>${cowTotal.toFixed(2)} L</strong></p>
      <p>ભેંસનું દૂધ: <strong>${buffaloTotal.toFixed(2)} L</strong></p>
      <p>કુલ દૂધ: <strong>${(cowTotal+buffaloTotal).toFixed(2)} L</strong></p>
      <p>કુલ એન્ટ્રી: <strong>${dayEntries.length}</strong></p>
    </div>
  `;

  if(dayEntries.length===0){
    html += `<div class="panel muted">આ તારીખની કોઈ એન્ટ્રી નથી.</div>`;
  }else{
    html += dayEntries.map(e=>{
      const c = customers.find(x=>x.id===e.customerId);

      return `
        <div class="item">
          <div>
            <strong>${esc(c?.name||"ગ્રાહક મળ્યો નથી")}</strong>
            <small>
              ગાય: ${Number(e.cow).toFixed(2)} L ·
              ભેંસ: ${Number(e.buffalo).toFixed(2)} L
            </small>
            ${e.notes ? `<small>નોંધ: ${esc(e.notes)}</small>` : ""}
          </div>
          <div class="entry-actions">
            <button class="secondary"
              onclick="editEntry('${esc(e.id)}')">Edit</button>
            <button class="secondary"
              onclick="deleteEntry('${esc(e.id)}')">Delete</button>
          </div>
        </div>
      `;
    }).join("");
  }

  container.innerHTML = html;
}

function renderAll(){
  if(!user) return;

  renderCustomers();
  renderDashboard();
  renderEntryHistory();
}

async function saveEntry(){
  const customerId = $("entryCustomer").value;
  const date = $("entryDate").value;
  const cow = Number($("cowQty").value)||0;
  const buffalo = Number($("buffaloQty").value)||0;

  if(!customerId){
    alert(t("needCustomer"));
    return;
  }

  if(!date){
    alert("તારીખ પસંદ કરો");
    return;
  }

  if(cow<0 || buffalo<0){
    alert("દૂધનું પ્રમાણ 0થી ઓછું ન હોવું જોઈએ");
    return;
  }

  if(cow<=0 && buffalo<=0){
    alert("દૂધનું પ્રમાણ દાખલ કરો");
    return;
  }

  const c = customers.find(x=>x.id===customerId);

  if(!c){
    alert("ગ્રાહક મળ્યો નથી");
    return;
  }

  if(user.role==="employee" && c.assignedTo!==user.id){
    alert("આ ગ્રાહક તમને ફાળવેલ નથી");
    return;
  }

  const newEntry = {
    id:crypto.randomUUID(),
    date,
    customerId,
    cow,
    buffalo,
    notes:$("entryNotes").value.trim(),
    employee:user.id,
    createdAt:new Date().toISOString()
  };

  entries.push(newEntry);
  write("md_entries",entries);

  if(firebaseReady && window.firebaseDB && window.firestoreFns){
    try{
      const {doc,setDoc} = window.firestoreFns;

      await setDoc(
        doc(window.firebaseDB,"entries",newEntry.id),
        newEntry
      );
    }catch(err){
      console.error("Firestore entry save error:",err);
      alert("ફોનમાં સેવ થઈ, પરંતુ Firebase Syncમાં સમસ્યા છે.");
    }
  }

  $("cowQty").value = 0;
  $("buffaloQty").value = 0;
  $("entryNotes").value = "";

  renderAll();
  alert(t("saved"));
}

async function editEntry(id){
  const entry = entries.find(e=>e.id===id);
  if(!entry) return;

  if(!navigator.onLine || !firebaseReady){
    alert("Edit કરવા માટે Internet અને Firebase કનેક્શન જરૂરી છે.");
    return;
  }

  const cowInput = prompt("ગાયનું દૂધ (લિટર):",entry.cow);
  if(cowInput===null) return;

  const buffaloInput = prompt("ભેંસનું દૂધ (લિટર):",entry.buffalo);
  if(buffaloInput===null) return;

  const notesInput = prompt("નોંધ:",entry.notes||"");
  if(notesInput===null) return;

  const cow = Number(cowInput);
  const buffalo = Number(buffaloInput);

  if(!Number.isFinite(cow) || !Number.isFinite(buffalo) ||
     cow<0 || buffalo<0 || (cow===0 && buffalo===0)){
    alert("દૂધનું પ્રમાણ યોગ્ય રીતે દાખલ કરો.");
    return;
  }

  const updated = {
    cow,
    buffalo,
    notes:notesInput.trim(),
    updatedAt:new Date().toISOString()
  };

  try{
    const {doc,updateDoc} = window.firestoreFns;

    await updateDoc(
      doc(window.firebaseDB,"entries",id),
      updated
    );

    entries = entries.map(e=>
      e.id===id ? {...e,...updated} : e
    );

    write("md_entries",entries);
    renderAll();
    alert("એન્ટ્રી અપડેટ થઈ ગઈ.");
  }catch(err){
    console.error(err);
    alert("એન્ટ્રી અપડેટ થઈ નથી. ફરી પ્રયાસ કરો.");
  }
}

async function deleteEntry(id){
  const entry = entries.find(e=>e.id===id);
  if(!entry) return;

  if(!confirm("શું તમે આ દૂધની એન્ટ્રી ડિલીટ કરવા માંગો છો?")){
    return;
  }

  if(!navigator.onLine || !firebaseReady){
    alert("Delete કરવા માટે Internet અને Firebase કનેક્શન જરૂરી છે.");
    return;
  }

  try{
    const {doc,deleteDoc} = window.firestoreFns;

    await deleteDoc(
      doc(window.firebaseDB,"entries",id)
    );

    entries = entries.filter(e=>e.id!==id);
    write("md_entries",entries);

    renderAll();
    alert("એન્ટ્રી ડિલીટ થઈ ગઈ.");
  }catch(err){
    console.error(err);
    alert("એન્ટ્રી ડિલીટ થઈ નથી. ફરી પ્રયાસ કરો.");
  }
}

async function saveCustomer(){
  const name = $("custName").value.trim();

  if(!name){
    alert(t("nameRequired"));
    return;
  }

  const newCust = {
    id:crypto.randomUUID(),
    name,
    phone:$("custPhone").value.trim(),
    cowRate:Number($("cowRate").value)||0,
    buffaloRate:Number($("buffaloRate").value)||0,
    assignedTo:$("assignedTo").value
  };

  customers.push(newCust);
  write("md_customers",customers);

  if(firebaseReady && window.firebaseDB && window.firestoreFns){
    try{
      const {doc,setDoc} = window.firestoreFns;

      await setDoc(
        doc(window.firebaseDB,"customers",newCust.id),
        newCust
      );
    }catch(err){
      console.error(err);
      alert("ગ્રાહક ફોનમાં સેવ થયો, Firebase Syncમાં સમસ્યા છે.");
    }
  }

  ["custName","custPhone"].forEach(id=>{
    $(id).value="";
  });

  $("customerForm").classList.add("hidden");
  renderAll();
  alert(t("customerSaved"));
}

function makeBill(){
  const month = $("billMonth").value;
  const search = $("billCustomerSearch").value
    .trim()
    .toLowerCase();

  if(!month){
    alert("મહિનો પસંદ કરો");
    return;
  }

  const rows = customers.map(c=>{
    const es = entries.filter(e=>
      e.customerId===c.id &&
      e.date.startsWith(month)
    );

    const cow = es.reduce(
      (s,e)=>s+Number(e.cow||0),0
    );

    const buff = es.reduce(
      (s,e)=>s+Number(e.buffalo||0),0
    );

    const amount =
      cow*Number(c.cowRate||0) +
      buff*Number(c.buffaloRate||0);

    return {c,cow,buff,amount};
  }).filter(x=>{
    const matches =
      x.c.name.toLowerCase().includes(search) ||
      String(x.c.phone||"").includes(search);

    return matches && (x.cow || x.buff);
  });

  $("billResults").innerHTML = rows.length
    ? rows.map(x=>`
      <div class="item">
        <div>
          <strong>${esc(x.c.name)}</strong>
          <small>
            મોબાઇલ: ${esc(x.c.phone||"-")}
          </small>
          <small>
            Cow ${x.cow.toFixed(2)} L ·
            Buffalo ${x.buff.toFixed(2)} L
          </small>
        </div>
        <strong>₹${x.amount.toFixed(2)}</strong>
      </div>
    `).join("")
    : `<div class="panel muted">
        આ મહિના માટે કોઈ બિલ મળ્યું નથી.
      </div>`;
}

function updateSyncStatus(){
  const status = $("syncStatus");
  if(!status) return;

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

window.addEventListener("online",updateSyncStatus);
window.addEventListener("offline",updateSyncStatus);

function initFirestoreSync(){
  if(!window.firebaseDB || !window.firestoreFns){
    setTimeout(initFirestoreSync,400);
    return;
  }

  if(firebaseReady) return;

  firebaseReady = true;
  updateSyncStatus();

  const {collection,onSnapshot,doc,setDoc} =
    window.firestoreFns;

  const db = window.firebaseDB;

  onSnapshot(collection(db,"customers"),snap=>{
    const cloudList = [];
    snap.forEach(d=>cloudList.push(d.data()));

    if(cloudList.length>0){
      customers = cloudList;
      write("md_customers",customers);
      renderAll();
    }else if(customers.length>0){
      customers.forEach(c=>
        setDoc(doc(db,"customers",c.id),c).catch(console.error)
      );
    }
  });

  onSnapshot(collection(db,"entries"),snap=>{
    const cloudEntries = [];
    snap.forEach(d=>cloudEntries.push(d.data()));

    if(cloudEntries.length>0){
      entries = cloudEntries;
      write("md_entries",entries);
      renderAll();
    }else if(entries.length>0){
      entries.forEach(e=>
        setDoc(doc(db,"entries",e.id),e).catch(console.error)
      );
    }
  });
}

$("loginBtn").onclick = login;
$("logoutBtn").onclick = logout;
$("langBtn").onclick = ()=>{
  lang = lang==="gu" ? "en" : "gu";
  applyLang();
};

document.querySelectorAll(".tab").forEach(b=>{
  b.onclick = ()=>showTab(b.dataset.tab);
});

$("saveEntryBtn").onclick = saveEntry;
$("addCustomerToggle").onclick = ()=>
  $("customerForm").classList.toggle("hidden");

$("saveCustomerBtn").onclick = saveCustomer;
$("cancelCustomerBtn").onclick = ()=>
  $("customerForm").classList.add("hidden");

$("makeBillBtn").onclick = makeBill;
$("billCustomerSearch").addEventListener(
  "input",
  makeBill
);

$("entryDate").addEventListener("change",renderEntryHistory);

window.editEntry = editEntry;
window.deleteEntry = deleteEntry;

if("serviceWorker" in navigator){
  window.addEventListener("load",()=>{
    navigator.serviceWorker.register("./sw.js").catch(()=>{});
  });
}

applyLang();
initFirestoreSync();
