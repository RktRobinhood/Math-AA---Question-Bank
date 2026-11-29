import {createAdapter} from "./adapter.mjs";
const host=document.querySelector("[data-calculator-watch]");
let controller=null;
let spec;
function applyCourse() {
 const eligible=window.QB_COURSE.matches(host);
 if(!eligible && controller) {
   controller.destroy();
   controller=null;
   host.replaceChildren();
 }
 if(!eligible || controller) return;
 window.CalculatorLessonAdapter=createAdapter(spec);
 controller=window.CalculatorWatchLesson.mount(host,spec,window.CalculatorLessonAdapter);
 const previewCaption=host.querySelector(".lw-caption-anchor");
 host.querySelector(".lw-device-panel").append(previewCaption);
}
try {
 const response=await fetch(new URL("definition.json",import.meta.url));
 if(!response.ok) throw Error("Missing lesson definition");
 spec=await response.json();
 window.QB_COURSE.onChange(applyCourse);
 applyCourse();
} catch (err) {
 host.textContent="This Calculator Skills preview could not load.";
 host.setAttribute("role","status");
 console.error(err);
}