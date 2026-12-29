(() => {
// Keep previously shared .html links functional while presenting clean URLs.
if(/^\/(business-solutions|academy|about|impact|contact)\.html$/.test(location.pathname)){
 history.replaceState(history.state,"",location.pathname.replace(/\.html$/,"")+location.search+location.hash);
}

// Preserve the analytics property configured on Dacom's original site.
const tag=document.createElement("script");
tag.async=true;tag.src="https://www.googletagmanager.com/gtag/js?id=G-8JT7QNJGCY";
window.dataLayer=window.dataLayer||[];
function gtag(){window.dataLayer.push(arguments)}
gtag("js",new Date());gtag("config","G-8JT7QNJGCY");
document.head.appendChild(tag);
const prices={ZM:{amount:"ZMW 1,500",country:"Zambia",currency:"ZMW",value:1500},NG:{amount:"NGN 70,000",country:"Nigeria",currency:"NGN",value:70000},GH:{amount:"GHS 700",country:"Ghana",currency:"GHS",value:700},CM:{amount:"XAF 35,000",country:"Cameroon",currency:"XAF",value:35000},LR:{amount:"LRD 13,000",country:"Liberia",currency:"LRD",value:13000},NA:{amount:"NAD 1,200",country:"Namibia",currency:"NAD",value:1200},OTHER:{amount:"Contact us",country:"Other country",note:"Request local pricing."}};
const country=document.getElementById("country"),price=document.getElementById("price"),note=document.getElementById("price-note"),pricingNote=document.getElementById("pricing-note");
function updatePrice(){const p=prices[country.value];price.textContent=p.amount;note.textContent=country.value==="OTHER"?"Custom local pricing":"Full programme fee";pricingNote.textContent=p.note||"Starts 20 February 2027 · Online";const link=document.getElementById("enrollment-link");if(link)link.href="/enrollment/?country="+encodeURIComponent(country.value)}
if(country){country.addEventListener("change", updatePrice);updatePrice();}
const target = new Date("2027-02-20T00:00:00+01:00").getTime();
function updateCountdown(){const diff=Math.max(0,target-Date.now());let remaining=Math.floor(diff/1000);const values={days:Math.floor(remaining/86400),hours:Math.floor((remaining%86400)/3600),minutes:Math.floor((remaining%3600)/60),seconds:remaining%60};for(const [name,value] of Object.entries(values)){document.getElementById(name).textContent=String(value).padStart(2,"0")}if(diff===0)document.getElementById("countdown-title").textContent="The cohort start date has arrived"}
if(document.getElementById("countdown")){updateCountdown();setInterval(updateCountdown,1000);}
const nav=document.getElementById("navigation"),toggle=document.getElementById("nav-toggle");
function closeMenu(){nav.classList.remove("open");toggle.setAttribute("aria-expanded","false");toggle.setAttribute("aria-label","Open menu");toggle.innerHTML="Menu <span>+</span>"}
toggle.addEventListener("click",()=>{const open=nav.classList.toggle("open");toggle.setAttribute("aria-expanded",String(open));toggle.setAttribute("aria-label",open?"Close menu":"Open menu");toggle.innerHTML=open?"Menu <span>−</span>":"Menu <span>+</span>"});
nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",closeMenu));
// Existing Dacom website integrations: original Apps Script public web-app
// and Flutterwave public checkout key. No private payment key is shipped.
const BACKEND_URL="https://script.google.com/macros/s/AKfycbwfqP8UEVZE1VR9oW5_9Zu6onI99WhNeIuXdt3eAS8n3qkftzZCZj5457VnUYMGoT5mOw/exec";
const FLUTTERWAVE_PUBLIC_KEY="FLWPUBK-e3626b60a25e0acd00eb8e409c7dad39-X";
const COURSE="12-week Data Analytics Training | 20 February 2027";
const dia=document.getElementById("inquiry-dialog"),form=document.getElementById("inquiry-form"),result=document.getElementById("form-result"),interest=document.getElementById("interest"),modalPrice=document.getElementById("modal-price"),modalCountry=document.getElementById("modal-country"),message=document.getElementById("message"),messageField=document.getElementById("message-field"),submit=document.getElementById("form-submit"),error=document.getElementById("form-error"),next=document.getElementById("whatsapp-next");
let mode="consult", busy=false;
function textField(id){return document.getElementById(id).value.trim()}
function safeSheet(value){return /^[=+@-]/.test(value)?"'"+value:value}
function showError(msg){error.textContent=msg;error.hidden=false}
function resultView(msg,wa){form.hidden=true;result.hidden=false;document.getElementById("result-message").textContent=msg;next.hidden=!wa;if(wa)next.href="https://wa.me/2349113578740?text="+encodeURIComponent(wa)}
function updateModalPrice(){
 const enrol=mode==="enrol", p=prices[modalCountry.value];
 modalPrice.hidden=!enrol||!p;
 if(enrol&&p)modalPrice.textContent=p.country+" · "+p.amount+" · 20 February 2027";
 submit.textContent=enrol?(p&&p.value?"Register & proceed to payment":"Register & get payment guidance"):"Send enquiry";
}
function openDialog(button){
 mode=button.dataset.dialog;form.reset();result.hidden=true;form.hidden=false;error.hidden=true;next.hidden=true;busy=false;submit.disabled=false;
 const enrol=mode==="enrol";
 document.getElementById("modal-title").textContent=enrol?"Start your enrolment":"Talk to our team";
 document.getElementById("modal-desc").textContent=enrol?"Enter your details and choose your country to continue.":"Tell us a little about what you need.";
 interest.disabled=enrol;messageField.hidden=enrol;message.required=!enrol;
 if(enrol){interest.value="12-week Data Analytics Training";modalCountry.value=country?.value||""}else if(button.dataset.interest){interest.value=button.dataset.interest}
 updateModalPrice();dia.showModal();
}
modalCountry.addEventListener("change",()=>{if(mode==="enrol"&&country&&modalCountry.value){country.value=modalCountry.value;updatePrice()}updateModalPrice()});
document.querySelectorAll("[data-dialog]").forEach(button=>button.addEventListener("click",()=>openDialog(button)));
async function sendToBackend(data){
 // This is the existing Apps Script protocol. Its cross-origin reply is opaque.
 // A resolved request proves dispatch, not that the sheet saved the row.
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),15000);
 try{await fetch(BACKEND_URL,{method:"POST",mode:"no-cors",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(data),signal:controller.signal})}finally{clearTimeout(timeout)}
}
form.addEventListener("submit",async e=>{
 e.preventDefault();if(busy||!form.reportValidity())return;const n=textField("name"),email=textField("email"),phone=textField("phone"),code=modalCountry.value,p=prices[code];
 if(!n||!phone||!p){showError("Please complete your name, phone and country.");return}
 const enrol=mode==="enrol";
 if(enrol&&p.value&&typeof FlutterwaveCheckout!=="function"){showError("Payment checkout is temporarily unavailable. Please refresh or contact Dacom on WhatsApp.");return}
 busy=true;submit.disabled=true;error.hidden=true;submit.textContent="Sending…";
 try{
  const wa="Hello Dacom! I "+(enrol?"would like to enrol in the "+COURSE:"have an enquiry about "+interest.value)+". Country: "+p.country+".";
  if(!enrol){
    await sendToBackend({formType:"Contact",name:safeSheet(n),email:safeSheet(email),country:code,message:safeSheet("Interest: "+interest.value+"\nPhone: "+phone+"\n"+message.value.trim())});
    resultView("Your enquiry has been sent for processing. If you do not hear from us, please follow up on WhatsApp.",wa);return;
  }
  await sendToBackend({formType:"Enrollment",name:safeSheet(n),email:safeSheet(email),phone:safeSheet(phone),country:code,plan:COURSE,amount:p.value??"",currency:p.currency??""});
  if(!p.value){resultView("Your details have been sent. Contact Dacom for the payment options available in your country.",wa);return}
  const ref="DACOM-FLW-"+crypto.randomUUID();
  // Flutterwave handles card/bank/mobile payment details, not this website.
  FlutterwaveCheckout({public_key:FLUTTERWAVE_PUBLIC_KEY,tx_ref:ref,amount:p.value,currency:p.currency,payment_options:"card, banktransfer, ussd, mobilemoney",customer:{email,name:n,phone_number:phone},customizations:{title:"Dacom Digital Solutions",description:COURSE,logo:location.origin+"/dacom-logo.png"},callback(response){
   if(response.status==="successful"){resultView("Flutterwave returned a successful payment response. Dacom will confirm your payment independently. Please retain reference "+String(response.transaction_id||ref)+".",wa+" Payment reference: "+String(response.transaction_id||ref))}
   else{resultView("Payment was not completed. Please contact Dacom for help before trying again.",wa)}
  },onclose(){if(!result.hidden)return;resultView("Checkout was closed. Your enrolment details were sent separately; please contact Dacom for payment guidance.",wa)}});
 }catch(err){showError("We could not confirm that your details were sent. Please contact Dacom on WhatsApp or try again.")}
 finally{busy=false;submit.disabled=false;updateModalPrice()}
});
document.getElementById("close-result").addEventListener("click",()=>dia.close());
const params=new URLSearchParams(location.search);
if(country&&params.get("enrol")==="1"){
 if(prices[params.get("country")]){country.value=params.get("country");updatePrice()}
 location.replace("/enrollment/?country="+encodeURIComponent(country.value))
}
const story=document.getElementById("story-dialog"),storyImg=document.getElementById("story-image");
document.querySelectorAll("[data-story]").forEach(b=>b.addEventListener("click",()=>{storyImg.src="/testimonial-"+b.dataset.story+".webp";story.showModal()}));
document.querySelectorAll("dialog").forEach(d=>{d.querySelector(".modal-close").addEventListener("click",()=>d.close());d.addEventListener("click",e=>{if(e.target===d)d.close()});});
})();
