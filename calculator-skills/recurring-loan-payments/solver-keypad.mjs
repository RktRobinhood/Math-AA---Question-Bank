import { solvePayment, solveFutureValue } from "./recurring-payment.mjs";
export const FIELDS = ["N","I(%)","PV","Pmt","FV","PpY","CpY","PmtAt"];
export const initial = (target=3) => ({page:"calc",field:0,target,values:["0","0","0",target===3?"":"0",target===4?"":"0","1","1","END"],editing:false,result:null,error:""});
const integerInput = /^(?:\d{1,9}(?:\.\d{0,8})?|\.\d{1,8})$/;
export function press(s,key) {
  if (key==="menu") return {...s,page:"menu",editing:false,error:""};
  if (key==="esc") return {...s,page:s.page==="finance"?"menu":"calc",editing:false,error:""};
  if (s.page==="menu" && key==="8") return {...s,page:"finance"};
  if (s.page==="finance" && key==="1") return {...s,page:"solver",field:0};
  if (s.page!=="solver") return s;
  if (key==="tab"||key==="backtab") return {...s,field:(s.field+(key==="tab"?1:7))%8,editing:false,error:""};
  if (s.field===7 && ["left","right","b","e"].includes(key)) {
    const values=s.values.slice();
    values[7]=key==="b"?"BEGIN":key==="e"?"END":values[7]==="END"?"BEGIN":"END";
    values[s.target]="";
    return {...s,values,result:null,error:""};
  }
  if (key==="enter") {
    if (s.field!==s.target) return {...s,editing:false,error:"Select "+FIELDS[s.target]+", then press Enter to solve."};
    try {
      const [N,I,PV,Pmt,FV,PpY,CpY]=s.values.slice(0,7).map(v=>
        integerInput.test(v.replace(/^-/,""))?Number(v):NaN);
      const common={N,I,PV,PpY,CpY,PmtAt:s.values[7]};
      const result=s.target===4?solveFutureValue({...common,Pmt}):solvePayment({...common,FV});
      const values=s.values.slice();
      values[s.target]=String(result);
      return {...s,values,result,editing:false,error:""};
    } catch(e) {return {...s,result:null,editing:false,error:e.message};}
  }
  if (s.field===s.target||s.field===7||!(/^\d$/.test(key)||["dot","neg","del"].includes(key))) return s;
  const values=s.values.slice();
  const old=values[s.field], rest=s.editing?old:"";
  if (key==="dot" && rest.includes(".")) return s;
  values[s.field]=key==="del"?old.slice(0,-1):key==="dot"?rest+".":key==="neg"?
    rest.startsWith("-")?rest.slice(1):"-"+rest:rest.length<15?rest+key:rest;
  values[s.target]="";
  return {...s,values,result:null,editing:true,error:""};
}
export function replay(keys) {return keys.reduce(press,initial());}
export const watchGroups = [
 ["menu","8","1"],
 ["1","2","tab","6","tab","8","4","0","0"],
 ["tab","tab","0","tab","4","tab","1","2","tab","e"],
 ["tab","tab","tab","tab","enter"]
];
