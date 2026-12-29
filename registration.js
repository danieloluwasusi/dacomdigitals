(() => {
const form=document.getElementById("enrollment-form");
if(!form)return;
const BACKEND_URL="https://script.google.com/macros/s/AKfycbwfqP8UEVZE1VR9oW5_9Zu6onI99WhNeIuXdt3eAS8n3qkftzZCZj5457VnUYMGoT5mOw/exec";
const FLUTTERWAVE_PUBLIC_KEY="FLWPUBK-e3626b60a25e0acd00eb8e409c7dad39-X";
const prices={ZM:{amount:"ZMW 1,500",country:"Zambia",currency:"ZMW",value:1500},NG:{amount:"NGN 70,000",country:"Nigeria",currency:"NGN",value:70000},GH:{amount:"GHS 700",country:"Ghana",currency:"GHS",value:700},CM:{amount:"XAF 35,000",country:"Cameroon",currency:"XAF",value:35000},LR:{amount:"LRD 13,000",country:"Liberia",currency:"LRD",value:13000},NA:{amount:"NAD 1,200",country:"Namibia",currency:"NAD",value:1200},OTHER:{amount:"Contact us",country:"Other country",note:"Request local pricing."}};
function safeSheet(value){return /^[=+@-]/.test(value)?"'"+value:value}
async function sendToBackend(data){
 // This is the existing Apps Script protocol. Its cross-origin reply is opaque.
 // A resolved request proves dispatch, not that the sheet saved the row.
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),15000);
 try{await fetch(BACKEND_URL,{method:"POST",mode:"no-cors",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(data),signal:controller.signal})}finally{clearTimeout(timeout)}
}
const COURSE="12-week Data Analytics Training | 20 February 2027";
const country=document.getElementById("reg-country"),price=document.getElementById("registration-price"),amount=document.getElementById("registration-amount"),notice=document.getElementById("registration-notice"),submit=document.getElementById("registration-submit"),result=document.getElementById("registration-result"),error=document.getElementById("registration-error"),waLink=document.getElementById("registration-whatsapp");
const params=new URLSearchParams(location.search);
const currencies={NGN:"NG",GHS:"GH",XAF:"CM",ZMW:"ZM",LRD:"LR",NAD:"NA"};
const selected=params.get("country")||currencies[params.get("currency")];
if(Object.hasOwn(prices,selected))country.value=selected;
let busy=false;
function update(){const p=prices[country.value];price.hidden=!p;submit.disabled=busy||!p;amount.textContent=p?.amount||"";notice.textContent=country.value==="OTHER"?"Contact Dacom for payment guidance":"Pay securely with Flutterwave";submit.textContent=busy?"Sending…":!p?"Choose your country":country.value==="OTHER"?"Register & request payment guidance":"Register & proceed to payment";}
function showError(msg){error.textContent=msg; error.hidden=false;}
function showResult(msg,wa){form.hidden=true;result.hidden=false;document.getElementById("registration-result-text").textContent=msg;waLink.href="https://wa.me/2349113578740?text="+encodeURIComponent(wa);}
country.addEventListener("change",update);
form.addEventListener("submit",async e=>{
 e.preventDefault();if(busy||!form.reportValidity())return;
 const n=document.getElementById("reg-name").value.trim(),email=document.getElementById("reg-email").value.trim(),phone=document.getElementById("reg-phone").value.trim(),code=country.value,p=prices[code];
 if(!n||!email||!phone||!p){showError("Please complete all required fields.");return}
 if(p.value&&typeof FlutterwaveCheckout!=="function"){showError("Payment checkout is temporarily unavailable. Please refresh or contact Dacom on WhatsApp.");return}
 const wa="Hello Dacom! I would like to enrol in the "+COURSE+". Country: "+p.country+".";
 busy=true;error.hidden=true;update();
 let dispatched=false;
 try{
 await sendToBackend({formType:"Enrollment",name:safeSheet(n),email:safeSheet(email),phone:safeSheet(phone),country:code,plan:COURSE,amount:p.value??"",currency:p.currency??""});
 dispatched=true;
 if(!p.value){showResult("Your details have been sent for processing. Contact Dacom to arrange payment in your country.",wa);return}
 const ref="DACOM-FLW-"+crypto.randomUUID();
 FlutterwaveCheckout({public_key:FLUTTERWAVE_PUBLIC_KEY,tx_ref:ref,amount:p.value,currency:p.currency,payment_options:"card, banktransfer, ussd, mobilemoney",customer:{email,name:n,phone_number:phone},customizations:{title:"Dacom Digital Solutions",description:COURSE,logo:location.origin+"/dacom-logo.png"},callback(response){
 if(response.status==="successful"){const paymentRef=String(response.transaction_id||ref);showResult("Flutterwave returned a successful payment response. Dacom will confirm your payment independently. Please retain reference "+paymentRef+".",wa+" Payment reference: "+paymentRef)}
 else{showResult("Payment was not completed. Please contact Dacom before trying again.",wa)}
 },onclose(){if(!result.hidden)return;showResult("Checkout was closed. Your registration details were sent for processing; please contact Dacom for payment guidance.",wa)}});
 }catch(err){if(dispatched)showResult("Your registration details were sent for processing, but checkout could not open. Please contact Dacom for payment guidance.",wa);else showError("We could not confirm your details were sent. Please contact Dacom on WhatsApp or try again.")}
 finally{busy=false;update()}
});
update();
})();
