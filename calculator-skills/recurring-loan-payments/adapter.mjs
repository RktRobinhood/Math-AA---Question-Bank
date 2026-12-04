import {FIELDS,initial,press} from "./solver-keypad.mjs?v=savings-1";
import {prepareWatch} from "./watch-replay.mjs";

const TRY = "A community workshop borrows $11,250 for two years at 4.8% nominal annual interest compounded monthly, with equal end-of-quarter payments. Find the payment to the nearest cent and explain what the minus sign means.";
const schoolPayment = ["8","4.8","11250",null,"0","4","12","END"];
const savingsTask = "A student deposits $125 at the end of each month for three years. The account starts empty and pays 4.2% nominal annual interest compounded monthly. Find the final balance to the nearest cent.";
const savingsValues = ["36","4.2","0","-125",null,"12","12","END"];
const balanceTask = "A club borrowed $9,600 at 5.4% nominal annual interest compounded monthly. It repays $420 at the end of each month. Find the amount still owed immediately after the tenth payment, to the nearest cent.";
const balanceValues = ["10","5.4","9600","-420",null,"12","12","END"];
const exerciseByCase = Object.freeze({loan:"3",savings:"4",balance:"balance"});
const targetFor = name=>name==="3"?3:4;
const keys = {Menu:"menu",Tab:"tab","Shift + Tab":"tab",Enter:"enter"};
const pretty = v => String(v).replace(/^-/, "−");
function feedback(s,exercise) {
  if(s.error) return s.error;
  if(s.result==null) return "";
  const v=s.values;
  if(exercise==="balance") {
    if(Number(v[0])!==10) return "Use the ten payments already made, not the payments still to come.";
    if(v[7]!=="END") return "Select END: each repayment comes at the end of a month.";
    if(Number(v[2])!==9600||Number(v[3])!==-420) return "From the borrower’s side, the original loan is positive and each repayment is negative.";
    if(balanceValues.some((value,i)=>value!==null&&i!==7&&Number(v[i])!==Number(value))) return "Check the annual rate and both monthly frequencies.";
    return "Correct setup. The club still owes $"+Math.abs(s.result).toFixed(2)+". The negative FV represents a payment the club would have to make to settle the debt.";
  }
  if(s.target===4) {
    if(v[7]!=="END") return "Select END: each deposit is made at the end of a month.";
    if(Number(v[3])!==-125) return "A deposit is money leaving you now. Use −125 as Pmt.";
    if(savingsValues.some((value,i)=>value!==null&&i!==7&&Number(v[i])!==Number(value))) return "Check the number of months, rate, starting balance and both frequencies.";
    return "Correct setup. The account balance is $"+s.result.toFixed(2)+". The positive sign means money you receive.";
  }
  if(v[7]!=="END") return "Check the payment timing: the first payment is after one quarter.";
  if(Number(v[5])!==4 || Number(v[6])!==12) return "Four payments a year and twelve compounding periods a year are different settings.";
  if(schoolPayment.some((value,i)=>value!==null && i!==7 && Number(v[i])!==Number(value))) return "Check the number of payments, rate, starting balance and ending balance against the workshop loan.";
  return "Correct setup. The workshop pays $"+Math.abs(s.result).toFixed(2)+" per quarter. The minus sign means money leaves the workshop.";
}

export function createAdapter(spec, win=window) {
  const doc=win.document, frame=doc.createElement("div"), lcd=doc.createElement("div");
  frame.className="recurring-handset";
  lcd.className="recurring-lcd";
  const replay=prepareWatch(spec);
  const params=new URLSearchParams(win.location.search);
  const caseKey=params.get("case");
  const linked=Object.hasOwn(exerciseByCase,caseKey)?exerciseByCase[caseKey]:"3";
  let s=initial(targetFor(linked)), mode="watch", previous=-1, light;
  const view=doc.createElement("section"), task=doc.createElement("p"), status=doc.createElement("p"), reset=doc.createElement("button");
  view.className="recurring-try";
  status.setAttribute("role","status"); status.setAttribute("aria-live","polite");
  const pick=doc.createElement("select"),label=doc.createElement("label");
  label.append("Exercise ",pick);
  for(const [name,value] of [["Find a loan payment","3"],["Find a savings balance","4"],["Find the outstanding loan balance","balance"]]){
    const option=doc.createElement("option");option.textContent=name;option.value=value;pick.append(option);
  }
  pick.value=linked;
  const describe=()=>{task.textContent=pick.value==="balance"?balanceTask:pick.value==="4"?savingsTask:TRY;};
  describe();
  pick.addEventListener("change",()=>{s=initial(targetFor(pick.value));describe();render(s,true);});
  reset.type="button"; reset.textContent="Reset calculator";
  view.append(label,task,frame,status,reset);
  const shell=win.CalculatorLessonHandset.mount(frame,{screen:lcd,label:"TI-Nspire CX II-T",keyboard:false,onKey:send});
  function element(tag,text) {const e=doc.createElement(tag);e.textContent=text;return e;}
  function button(label, action, interactive) {
    const e=element("button",label);e.type="button";e.disabled=!interactive;
    if(interactive) e.addEventListener("click",action);
    return e;
  }
  function render(snapshot, interactive) {
    const restoreInputFocus=interactive&&lcd.contains(doc.activeElement);
    lcd.dataset.page=snapshot.page;
    lcd.replaceChildren();
    if(snapshot.page==="calc") lcd.append(element("p","Calculator"));
    if(snapshot.page==="menu") lcd.append(button("8: Finance",()=>send("8"),interactive));
    if(snapshot.page==="finance") lcd.append(button("1: Finance Solver",()=>send("1"),interactive));
    if(snapshot.page==="solver"){
      lcd.append(element("strong","Finance Solver"));
      const fields=doc.createElement("div");fields.className="recurring-fields";
      FIELDS.forEach((name,i)=>{
        const text=i===(snapshot.target??3)&&snapshot.result!==null?pretty(snapshot.result.toFixed(2)):pretty(snapshot.values[i]);
        const e=button(name+": "+(text||" "),()=>{
          s={...s,field:i,editing:false,error:""};render(s,true);
        },interactive);
        e.dataset.field=name;
        if(i===snapshot.field)e.classList.add("is-active");
        if(i===(snapshot.target??3)&&snapshot.result!==null)e.dataset.result=String(snapshot.result);
        fields.append(e);
      });
      lcd.append(fields,element("small",snapshot.field===(snapshot.target??3)?"Press Enter to solve "+FIELDS[snapshot.target??3]:snapshot.field===7?"Choose END or BEGIN with an arrow key":"Use Tab to move to the next field"));
    }
    if(interactive) {
      if(restoreInputFocus)frame.focus({preventScroll:true});
      status.textContent=feedback(snapshot,pick.value);
      status.hidden=!status.textContent;
    }
  }
  function send(key) {
    if(mode!=="try")return;
    s=press(s,key);
    shell.setKeys([key==="backtab"?"tab":key]);
    win.clearTimeout(light);light=win.setTimeout(()=>shell.setKeys([]),175);
    render(s,true);
  }
  function keyboard(e) {
    if(mode!=="try" || e.defaultPrevented || e.isComposing || e.altKey || e.ctrlKey || e.metaKey)return;
    if(e.target.closest("input,select,textarea,a,[contenteditable]") || (e.target.closest("button")&&["Enter"," ","Tab"].includes(e.key)))return;
    const mapped={m:"menu",M:"menu",Escape:"esc",Enter:"enter",Backspace:"del",Delete:"del",".":"dot","-":"neg",ArrowLeft:"left",ArrowRight:"right"};
    const k=e.key==="Tab"&&s.page==="solver" ? (e.shiftKey?"backtab":"tab") : (mapped[e.key]??(/^[0-9]$/.test(e.key)?e.key:null));
    if(k){e.preventDefault();send(k);}
  }
  frame.tabIndex=0;
  frame.addEventListener("keydown",keyboard);
  reset.addEventListener("click",()=>{s=initial(targetFor(pick.value));render(s,true);frame.focus({preventScroll:true});});
  return Object.freeze({
    initialMode:params.get("mode")==="try"||linked!=="3"?"try":"watch",
    renderWatch(host,{crossed,key,beat,point}) {
      mode="watch";
      if(frame.parentNode!==host) host.append(frame);
      const hint=key&&(keys[key.label]??key.label);
      shell.setKeys(!point.speaking&&key?.beat===beat&&hint&&point.fraction-key.at<0.16?[hint]:[]);
      if(previous!==crossed.length){render(replay(crossed),false);previous=crossed.length;}
    },
    enterTry(host) {
      mode="try"; host.append(view); view.insertBefore(frame,status);
      shell.setInteractive(true);render(s,true);frame.focus({preventScroll:true});
    },
    exitTry() {
      mode="watch";previous=-1;win.clearTimeout(light);shell.setKeys([]);
      shell.setInteractive(false);view.remove();
    }
  });
}
