(() => {
  "use strict";
  const hosts=new Map(),tabs=new Map();
  const taxCatalog=window.CaseTaxTypes;
  const esc=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
  const money=value=>"Rp"+Number(value||0).toLocaleString("id-ID");
  const rupiahAmount=value=>{
    if(!/^(?:\d+|\d{1,3}(?:\.\d{3})+)$/.test(String(value)))throw Error("Use a whole rupiah amount, optionally with dot thousand separators.");
    const amount=Number(String(value).replaceAll(".",""));
    if(!Number.isSafeInteger(amount))throw Error("Use a safe whole rupiah amount.");
    return amount;
  };
  const date=value=>value?value.slice(0,10).split("-").reverse().join("/"):"-";
  const iso=value=>{const m=String(value||"").match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);return m?`${m[3]}-${m[2].padStart(2,"0")}-${m[1].padStart(2,"0")}`:String(value||"");};
  const maxReceiptRows=50;
  const today=()=>new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Makassar",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
  const initial=()=>({result:null,products:[],schedule:[],payments:[],events:[],final:null});
  const psaSuccess=psa=>['Disetujui','Disetujui sebagian'].includes(psa?.status);
  const psaOngoing=psa=>Boolean(psa)&&!['Disetujui','Disetujui sebagian','Ditolak'].includes(psa.status);
  const dueAmount=row=>row.amount-(row.rounding||0);
  const canRound=(w,row)=>w.result?.kind==="BA" && w.schedule.filter(s=>s.productId===row.productId).every(s=>{
    const receipts=w.payments.filter(p=>p.scheduleId===s.id);
    return !s.rounding && receipts.every(p=>p.verified) && (s===row || receipts.reduce((sum,p)=>sum+p.amount,0)===s.amount);
  });
  const status=w=>{
    const total=w.products.reduce((s,p)=>s+p.amount,0),paid=w.payments.filter(p=>p.verified).reduce((s,p)=>s+p.amount,0);
    const balance=total-paid-w.schedule.reduce((sum,row)=>sum+(row.rounding||0),0);
    const settled=Boolean(w.result)&&balance===0,executed=settled&&w.products.every(p=>!p.revise||p.filing);
    return {total,paid,balance,settled,executed,attention:settled&&!executed&&!w.final&&!w.examinationClosure};
  };
  const button=(item,action,label,disabled=false,key="")=>`<button type="button" class="tiny-btn" data-cwf-case="${esc(item.id)}" data-cwf-action="${action}" data-cwf-key="${esc(key)}" ${disabled?"disabled":""}>${esc(label)}</button>`;
  const block=(title,html)=>`<section class="case-workflow-block"><h4>${esc(title)}</h4>${html}</section>`;
  function summary(item){
    const w=item.workflow;
    if(w?.examinationClosure){const s=status(w),psa=w.products.some(p=>psaOngoing(p.assessment?.psa));return !s.settled?'SPHP closed / payment pending':psa?'SPHP closed / PSA ongoing':'Examination closed at SPHP';}
    if(w?.final||item.stage==="Closed")return "Closed";
    if(!w?.result)return !item.stage||item.stage==="Waiting Client Docs"?"In Progress":item.stage;
    const s=status(w);
    return w.final?"Closed":!s.settled?"Awaiting payment":!s.executed?"Paid / revision pending":item.caseCategory==="Pemeriksaan"?"Ready for closure":"Awaiting SP3P2DK";
  }
  function render(item,progressHtml,host){
    hosts.set(item.id,{item,...host});
    window.CaseAssessmentUI?.registerHost(item,host);
    const w=item.workflow||initial(),s=status(w),tab=tabs.get(item.id)||"progress";
    const available=item.workflowAvailable&&host.canManage!==false&&!host.offline&&!item.id.startsWith("case-");
    const examination=item.caseCategory==="Pemeriksaan",closed=(item.stage==="Closed"&&!w.examinationClosure)||Boolean(w.final),canTax=available&&host.canTax&&!closed;
    const stageAction=examination?!w.examinationClosure?window.CaseAssessmentUI?.action(item,'close-examination','Record SPHP & close examination','',!available||closed)||'':'':!w.result?button(item,'record-result','Record BA & close discussion',!available||closed):'';
    const controls=`<div class="case-workflow-tabs" role="tablist" aria-label="Case workflow">${[["progress","Progress"],["payments","Payments & Instalments"],[examination?"psa":"tax",examination?"PSA":"Tax Execution"]].map(([key,label])=>`<button type="button" role="tab" data-cwf-case="${esc(item.id)}" data-cwf-tab="${key}" aria-selected="${tab===key}">${label}</button>`).join("")}<div class="case-workflow-status">${stageAction}<span class="pill ${s.attention&&!examination?"warning":"neutral"}">${esc(summary(item))}</span></div></div>`;
    let body="";
    if(tab==="progress"){
      const result=w.examinationClosure?`<div class="case-workflow-result"><strong>SPHP ${esc(w.examinationClosure.number)}</strong><span>${date(w.examinationClosure.date)}</span><span>Examination stage closed. Assessments, payments and PSA remain active.</span></div>`:w.result?`<div class="case-workflow-result"><strong>${esc(w.result.kind)} ${esc(w.result.number)}</strong><span>${date(w.result.date)}</span><span>${esc(w.result.text)}</span><strong>${money(s.total)}</strong></div>`:'';
      const response=item.caseCategory==="Pemeriksaan"?`${item.sphpDate?`<p class="subline">SPHP: ${date(item.sphpDate)}</p>`:""}${w.response?`<p class="subline">Response: ${esc(w.response.number)} / ${date(w.response.date)}</p>`:""}${!w.response&&!w.examinationClosure?button(item,"record-response","Record SPHP response",!available||closed):""}`:"";
      const note=!available&&!host.offline?`<p class="case-progress-notice">${item.id.startsWith("case-")?"Save this case to enable workflow actions.":"Workflow unavailable. Database update required."}</p>`:"";
      const documents=examination&&w.examinationClosure?window.CaseAssessmentUI?.documents(item,host)||'':'';
      const insertion=controls+block(examination?"Examination / SPHP":"Discussion result",note+result+response)+documents;
      body=progressHtml.replace('<div class="case-progress-viewport">','<div class="case-progress-viewport">'+insertion);
    }else if(tab==="payments"){
      const canPay=available&&host.canManage&&!closed;
      const reason=closed?"This case is closed.":host.offline?"Payments are unavailable in offline preview.":
        !item.workflowAvailable?"Payment workflow unavailable. Contact your supervisor.":
        !canPay?"Only the assigned Tax PIC, Accounting PIC or leadership can record payments and add NTPNs.":"";
      const rows=w.schedule.map(row=>{
        const product=w.products.find(p=>p.id===row.productId);
        const receipts=w.payments.filter(p=>p.scheduleId===row.id);
        const pending=receipts.filter(p=>!p.verified);
        const paid=receipts.reduce((sum,p)=>sum+(p.verified?p.amount:0),0);
        const remaining=dueAmount(row)-paid;
        const availableBalance=remaining-pending.reduce((sum,p)=>sum+p.amount,0);
        const actions=[];
        if(row.rounding)actions.push(`<span class="pill accent" data-payment-state>Paid (Adjusted)</span> ${row.rounding>0?"-":"+"}Rp1`);
        else if(!remaining)actions.push("Paid");
        else if(!canPay)actions.push('<span data-payment-state>View only</span>');
        else {
          if(availableBalance>0)actions.push(button(item,"record-payment","Record payment",false,row.id));
          if(remaining===1&&paid>0&&canRound(w,row))actions.push(button(item,"adjust-rounding","Adjust Rounding",false,row.id));
          if(pending.length===1)actions.push(button(item,"verify-payment","Add NTPN",false,pending[0].id));
          if(pending.length>1)actions.push(`<details><summary><span data-payment-state>Pending NTPN</span> (${pending.length})</summary>${pending.map(p=>`<div>${date(p.date)} / ${money(p.amount)} ${button(item,"verify-payment","Add NTPN",false,p.id)}</div>`).join("")}</details>`);
        }
        return `<tr><td>${esc(product.tax)}</td><td>${esc(product.period)}</td><td>${date(row.due)}${remaining>0&&row.due<today()?'<span class="pill warning">Overdue</span>':""}</td>
          <td>${money(row.amount)}</td><td>${money(paid)}</td><td>${money(remaining)}</td><td>${actions.join(" ")}</td></tr>`;
      }).join("");
      body=block("Payments & Instalments",!w.result?'<p class="subline">Record BA / SKP in Progress first.</p>':`
        ${reason?`<p class="case-progress-notice">${esc(reason)}</p>`:""}
        <div class="case-workflow-totals"><span>Payable <strong>${money(s.total)}</strong></span><span>Paid <strong>${money(s.paid)}</strong></span><span>Remaining <strong>${money(s.balance)}</strong></span>
        ${available&&!closed&&s.total?button(item,"set-plan","Set instalments"):""}</div>
        <div class="case-workflow-scroll"><table><thead><tr><th>Tax byproduct</th><th>Period</th><th>Internal target</th><th>Scheduled</th><th>Paid</th><th>Remaining</th><th>Action</th></tr></thead>
        <tbody>${rows||'<tr><td colspan="7">No payment required.</td></tr>'}</tbody></table></div>
        <p class="subline">An entered NTPN counts toward the balance immediately. Receipts without NTPN are pending.</p>
        <details><summary>Receipts (${w.payments.length})</summary><div class="case-workflow-receipts">${w.payments.map(p=>`<div>${money(p.amount)} / ${date(p.date)} / ${esc(p.proof||"Reference pending")} <span class="pill ${p.verified?"accent":"warning"}">${p.verified?"Counted":"Pending NTPN"}</span>${!p.verified&&canPay?button(item,"verify-payment","Add NTPN",false,p.id):""}</div>`).join("")}</div></details>`);
    }else if(tab==='psa'&&examination){
      const counts=window.CaseAssessmentUI?.count([item]);
      body=`<div class="case-assessment-heading"><p class="subline">${counts?.ongoing||0} ongoing / ${counts?.successful||0} successful / ${counts?.rejected||0} rejected</p><button type="button" class="tiny-btn" data-cwf-case="${esc(item.id)}" data-cwf-penalty>Open in Penalty Removal</button></div>`+(window.CaseAssessmentUI?.documents(item,host,'psa')||'');
    }else{
      body=block("Tax Execution",!w.result?'<p class="subline">Record BA / SKP first.</p>':`${s.attention?`<p class="case-progress-notice"><strong>Supervisor attention:</strong> Revisions pending with ${esc(item.taxPic||"the Tax PIC")}. Target: ${date(w.revisionTarget)}.</p>`:!s.settled?'<p class="case-progress-notice">Verify all payments before recording SPT submissions.</p>':""}<div class="case-workflow-scroll"><table><thead><tr><th>Tax byproduct</th><th>Period</th><th>Payable</th><th>Revision / submission receipt</th></tr></thead><tbody>${w.products.map(p=>`<tr><td>${esc(p.tax)}</td><td>${esc(p.period)}</td><td>${money(p.amount)}</td><td>${p.revise?p.filing?`${esc(p.filing.number)} / ${date(p.filing.date)}`:button(item,"record-filing","Record revised SPT",!canTax||!s.settled,p.id):"Revision not required"}</td></tr>`).join("")||'<tr><td colspan="4">No tax byproducts.</td></tr>'}</tbody></table></div><div class="case-workflow-final">${w.final?`<strong>Closed / ${esc(w.final.number)} / ${date(w.final.date)}</strong>`:button(item,"record-final",item.caseCategory==="Pemeriksaan"?"Record examination closure":"Record SP3P2DK & close case",!canTax||!s.executed)}${!s.executed?'<p class="subline">Complete payments and required revisions to close.</p>':""}</div>`);
    }
    return tab==="progress"?body:`<div class="case-progress-viewport">${controls}${body}</div>`;
  }
  const field=(name,label,value="",extra="")=>`<label>${esc(label)}<input class="field" name="${name}" value="${esc(value)}" ${extra}></label>`;
  function dateField(name,label,value=today()){return field(name,label,date(value),'placeholder="dd/mm/yyyy" inputmode="numeric" required');}
  function open(host,action,key){
    if(document.getElementById("case-workflow-dialog"))return;
    const {item}=host,w=item.workflow||initial(),s=status(w),kind=item.caseCategory==="Pemeriksaan"?"SKP":"BA";
    let fields="",title="",submit="Save";
    const ntpnAttrs='maxlength="16" pattern="[A-Za-z0-9]{16}" autocomplete="off" autocapitalize="characters"';
    let unrecorded=0,outstanding=0,earliest="",roundable=false;
    const paymentRow=()=>`<tr data-cwf-payment-row>
      <th scope="row" data-cwf-payment-number></th>
      <td><input class="field" data-receipt-column="0" placeholder="16 characters" autocomplete="off" autocapitalize="characters"></td>
      <td><input class="field" data-receipt-column="1" placeholder="dd/mm/yyyy" inputmode="numeric"></td>
      <td><input class="field" data-receipt-column="2" placeholder="0" inputmode="numeric"></td>
      <td><span data-cwf-payment-error></span><button type="button" class="ghost-btn" data-cwf-remove-payment>×</button></td>
    </tr>`;
    let productIndex=0;
    const productRow=(tax="")=>{
      const i=productIndex++;
      const options=taxCatalog.groups.map(group=>`<optgroup label="${esc(group.label)}">${group.taxes.map(value=>`<option ${tax===value?"selected":""}>${esc(value)}</option>`).join("")}</optgroup>`).join("");
      return `<tr data-cwf-product="${i}">
        <th scope="row" data-cwf-row-number></th>
        <td><div class="case-workflow-tax-value"><select class="field" name="tax-${i}" aria-label="Tax type" required><option value="" disabled ${tax?"":"selected"}>Choose tax</option>${options}<option value="${taxCatalog.otherValue}">Other / Lainnya...</option></select><label class="case-workflow-custom" hidden><span class="case-workflow-sr-only">Other tax name</span><input class="field" name="customTax-${i}" placeholder="Tax name" maxlength="80" disabled></label></div></td>
        <td><input class="field" name="period-${i}" aria-label="Tax period" value="${esc(item.taxYear||"")}" maxlength="40" required></td>
        <td><input class="field" name="amount-${i}" aria-label="Payable in rupiah" inputmode="numeric" value="0" required></td>
        <td class="case-workflow-revise-cell"><input type="checkbox" name="revise-${i}" aria-label="Requires revised SPT" ${kind==="BA"?"checked":""}></td>
        <td class="case-workflow-remove-cell"><button type="button" class="ghost-btn case-workflow-remove" data-cwf-remove-product aria-label="Remove byproduct row" title="Remove byproduct row"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button></td>
      </tr>`;
    };
    if(action==="record-result"){
      title=`Record ${kind} result`;
      fields=field("number",`${kind} reference`,"","required maxlength=200")+dateField("date",`${kind} date`)+`<label>Outcome<select class="field" name="outcome"><option>Additional tax / revision</option><option>No additional tax</option></select></label><label>Result<textarea class="field" name="text" required maxlength="2000"></textarea></label>
        <section class="case-workflow-products" aria-label="Tax byproducts">
          <div class="case-workflow-product-tools"><strong>Tax byproducts</strong><button type="button" class="tiny-btn" data-cwf-add-product>+ Add row</button></div>
          <div class="case-workflow-scroll case-workflow-product-scroll" role="region" aria-label="Editable tax byproducts" tabindex="0">
            <table class="case-workflow-product-table" aria-label="BA tax byproducts">
              <colgroup><col class="case-workflow-number-col"><col><col class="case-workflow-period-col"><col class="case-workflow-amount-col"><col class="case-workflow-revise-col"><col class="case-workflow-remove-col"></colgroup>
              <thead><tr><th scope="col">No.</th><th scope="col">Tax byproduct</th><th scope="col">Period / year</th><th scope="col">Payable (Rp)</th><th scope="col">Revise SPT</th><th scope="col"><span class="case-workflow-sr-only">Remove</span></th></tr></thead>
              <tbody data-cwf-products>${productRow("PPh Pasal 29")}</tbody>
              <tfoot><tr data-cwf-total-row aria-label="Total, calculated and read-only"><th scope="row" colspan="3"><span class="case-workflow-total-label"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>Total <span data-cwf-row-count></span></span></th><td><output data-cwf-total aria-label="Total payable in rupiah" aria-live="polite" aria-atomic="true">Rp0</output></td><td colspan="2"></td></tr></tfoot>
            </table>
          </div>
        </section>`+dateField("paymentTarget","First internal payment target")+dateField("revisionTarget","Internal revision target");
    }else if(action==="set-plan"){
      title="Set monthly instalments";
      fields=`<label>Tax byproduct<select class="field" name="productId">${w.products.filter(p=>p.amount>0).map(p=>`<option value="${esc(p.id)}">${esc(p.tax)} / ${esc(p.period)} / ${money(p.amount)}</option>`).join("")}</select></label>`+field("count","Number of instalments",3,'type="number" min="1" max="12" required')+dateField("date","First internal target")+'<p class="subline">Schedules with receipts cannot be replaced.</p>';
    }else if(action==="adjust-rounding"){
      const row=w.schedule.find(s=>s.id===key);
      if(!row||!canRound(w,row))return;
      const product=w.products.find(p=>p.id===row.productId);
      title="Adjust Rounding";
      submit="Confirm adjustment";
      fields=`<p>${esc(product.tax)} / ${esc(product.period)}</p>
        <p>BA: ${money(product.amount)} &nbsp; <span data-payment-state>Paid</span>: ${money(product.amount-1)}</p>
        <p data-payment-state>Clear the Rp1 shortfall for this workflow only? The BA and receipt amounts will not change.</p>`;
    }else if(action==="record-payment"||action==="verify-payment"){
      title=action==="verify-payment"?"Add NTPN to pending payment":"Record instalment receipts";
      const receipt=w.payments.find(p=>p.id===key),row=w.schedule.find(s=>s.id===(receipt?.scheduleId||key));
      if(!row)return;
      const reserved=w.payments.filter(p=>p.scheduleId===row.id).reduce((sum,p)=>sum+p.amount,0);
      unrecorded=row.amount-reserved;
      roundable=unrecorded>0&&canRound(w,row);
      outstanding=row.amount-w.payments.filter(p=>p.scheduleId===row.id&&p.verified).reduce((sum,p)=>sum+p.amount,0);
      earliest=w.products.find(p=>p.id===row.productId)?.assessment?.date||w.result?.date||"";
      if(action==="record-payment")submit="Save all";
      fields=receipt?`<p>${money(receipt.amount)} / ${date(receipt.date)}</p>`+
        field("ntpn","NTPN",/^[a-z0-9]{16}$/i.test(receipt.proof||"")?receipt.proof:"",ntpnAttrs+" required")
        :`<section class="case-workflow-payment-section">
          <div class="case-workflow-payment-scroll" tabindex="0" role="region" aria-label="Instalment receipts">
            <table><thead><tr><th scope="col">No.</th><th scope="col">NTPN</th><th scope="col">Payment date</th><th scope="col">Amount (Rp)</th><th scope="col">Check</th></tr></thead>
            <tbody data-cwf-payment-rows>${paymentRow()}</tbody></table>
          </div>
          <div class="case-workflow-payment-totals">
            <span>Outstanding <strong>${money(outstanding)}</strong></span>
            <span>Entered <output data-cwf-payment-entered>Rp0</output></span>
            <span>Remaining after NTPN <output data-cwf-payment-remaining>${money(outstanding)}</output></span>
          </div>
          <div data-rounding-prompt hidden><label><input type="checkbox" data-confirm-excess> <span data-payment-state>Confirm Rp1 excess as rounding. Keep the original BA and receipt amounts.</span></label></div>
          <button type="button" class="ghost-btn" data-cwf-add-payment>+ Add row</button>
        </section>`;
    }else{
      if(action==="record-filing"&&!s.settled||action==="record-final"&&!s.executed)return;
      title=action==="record-filing"?"Record revised SPT":action==="record-response"?"Record SPHP response":item.caseCategory==="Pemeriksaan"?"Close examination":"Record SP3P2DK & close case";
      fields=field("number",action==="record-filing"?"Submission receipt / NTTE":"Document reference","","required maxlength=200")+dateField("date","Document / submission date");
      if(action==="record-final")submit="Confirm final closure";
    }
    const dialog=document.createElement("dialog");dialog.id="case-workflow-dialog";dialog.className="case-workflow-dialog";
    dialog.setAttribute("aria-labelledby","case-workflow-dialog-title");
    dialog.innerHTML=`<form><div class="case-workflow-dialog-head"><div><div class="eyebrow">${esc(item.clientName)}</div><h3 id="case-workflow-dialog-title">${title}</h3></div><button type="button" class="case-workflow-dialog-close" data-cwf-close aria-label="Close workflow dialog" title="Close dialog"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 7 10 10M17 7 7 17"/></svg></button></div><div class="case-workflow-fields">${fields}</div><p data-cwf-error role="alert"></p><div class="case-workflow-dialog-actions"><button type="button" class="ghost-btn" data-cwf-close>Cancel</button><button class="solid-btn" type="submit">${submit}</button></div></form>`;
    document.body.append(dialog);
    let saving=false;
    const requestId=crypto.randomUUID();
    const syncPayments=(showErrors=false)=>{
      if(action!=="record-payment")return;
      const rows=[...dialog.querySelectorAll("[data-cwf-payment-row]")];
      const seen=new Set(w.payments.map(p=>String(p.proof||"").trim().toUpperCase()).filter(Boolean));
      const receipts=[];
      let entered=0,credited=0,invalid=false;
      rows.forEach((row,index)=>{
        const number=index+1, cells=[...row.querySelectorAll("input")], values=cells.map(cell=>cell.value.trim());
        row.querySelector("[data-cwf-payment-number]").textContent=String(number);
        const remove=row.querySelector("[data-cwf-remove-payment]");
        remove.disabled=rows.length===1;
        remove.setAttribute("aria-label","Remove receipt row "+number);
        const status=row.querySelector("[data-cwf-payment-error]");
        status.id="cwf-payment-error-"+number;
        cells.forEach((cell,i)=>{
          cell.setAttribute("aria-label",["NTPN","Payment date","Amount"][i]+" row "+number);
          cell.setAttribute("aria-describedby",status.id);
          cell.removeAttribute("aria-invalid");
        });
        const errors=[];
        if(values.some(Boolean)){
          const ntpn=values[0].toUpperCase(),paidDate=iso(values[1]);
          let value=0;
          const flag=(i,message)=>{cells[i].setAttribute("aria-invalid","true");errors.push(message);};
          if(ntpn&&!/^[A-Z0-9]{16}$/.test(ntpn))flag(0,"NTPN: enter 16 letters or numbers.");
          else if(ntpn&&seen.has(ntpn))flag(0,"Duplicate NTPN.");
          else if(ntpn)seen.add(ntpn);
          const parsed=Date.parse(paidDate+"T00:00:00Z");
          if(!/^\d{4}-\d{2}-\d{2}$/.test(paidDate)||!Number.isFinite(parsed)||new Date(parsed).toISOString().slice(0,10)!==paidDate)
            flag(1,"Enter a valid date.");
          else if(paidDate>today()||earliest&&paidDate<earliest)flag(1,"Date must be between BA / SKP and today.");
          try{value=rupiahAmount(values[2]);if(!value)throw Error();}catch{flag(2,"Enter an amount above zero.");}
          entered+=value;
          if(!errors.length){
            receipts.push({ntpn,date:paidDate,amount:value});
            if(ntpn)credited+=value;
          }
        }
        if(errors.length)invalid=true;
        status.textContent=errors.join(" ");
      });
      dialog.querySelector("[data-cwf-add-payment]").disabled=rows.length>=maxReceiptRows;
      const excess=roundable&&!invalid&&entered===unrecorded+1&&entered===credited;
      const confirm=dialog.querySelector("[data-confirm-excess]");
      dialog.querySelector("[data-rounding-prompt]").hidden=!excess;
      if(!excess)confirm.checked=false;
      const fits=Number.isSafeInteger(entered)&&(entered<=unrecorded||excess);
      dialog.querySelector("[data-cwf-payment-entered]").textContent=Number.isSafeInteger(entered)?money(entered):"Check amounts";
      dialog.querySelector("[data-cwf-payment-remaining]").textContent=!invalid&&fits?money(outstanding-credited):"—";
      if(showErrors){
        if(invalid){dialog.querySelector('[aria-invalid="true"]')?.focus();throw Error("Correct the highlighted receipt cells.");}
        if(!fits)throw Error("The total exceeds the amount available for new receipts.");
        if(excess&&!confirm.checked)throw Error("Confirm the Rp1 rounding adjustment before saving.");
        if(!receipts.length)throw Error("Enter at least one receipt.");
      }
      return receipts;
    };
    const syncProducts=()=>{
      if(action!=="record-result")return;
      const rows=[...dialog.querySelectorAll("[data-cwf-product]")];
      let total=0,valid=true;
      rows.forEach((row,index)=>{
        row.querySelector("[data-cwf-row-number]").textContent=String(index+1);
        try{total+=rupiahAmount(row.querySelector('[name^="amount-"]').value);}catch{valid=false;}
      });
      valid=valid&&Number.isSafeInteger(total);
      const output=dialog.querySelector("[data-cwf-total]");
      output.textContent=valid?money(total):"Check amounts";output.dataset.invalid=String(!valid);
      dialog.querySelector("[data-cwf-row-count]").textContent=`(${rows.length} row${rows.length===1?"":"s"})`;
      dialog.querySelector("[data-cwf-add-product]").disabled=rows.length>=taxCatalog.maxProducts;
      dialog.querySelector('[name="paymentTarget"]').required=rows.some(row=>Number(row.querySelector('[name^="amount-"]').value.replaceAll(".",""))>0);
      dialog.querySelector('[name="revisionTarget"]').required=rows.some(row=>row.querySelector('[name^="revise-"]').checked);
    };
    let lockedControls=[];
    const setSaving=value=>{
      saving=value;
      if(value){lockedControls=[...dialog.querySelectorAll("button,input,select,textarea")].map(control=>[control,control.disabled]);lockedControls.forEach(([control])=>control.disabled=true);}
      else{lockedControls.forEach(([control,disabled])=>control.disabled=disabled);lockedControls=[];syncProducts();}
    };
    const snapshot=()=>JSON.stringify([...dialog.querySelectorAll(".case-workflow-fields :is(input,select,textarea)")].map(control=>
      [control.name,control.type==="checkbox"?control.checked:control.value]));
    const initialFields=snapshot();
    const close=()=>{dialog.close();dialog.remove();};
    const requestClose=()=>{
      if(saving)return;
      const warning="Discard unsaved changes? Your entries will be lost.";
      if(snapshot()!==initialFields&&!window.confirm(window.WorkspaceLanguage?.t(warning)||warning))return;
      close();
    };
    dialog.querySelectorAll("[data-cwf-close]").forEach(b=>b.addEventListener("click",requestClose));
    dialog.addEventListener("cancel",event=>{event.preventDefault();requestClose();});
    dialog.addEventListener("click",event=>{
      if(saving)return;
      if(event.target.closest("[data-cwf-add-payment]")){
        const list=dialog.querySelector("[data-cwf-payment-rows]");
        if(list.children.length>=maxReceiptRows)return;
        list.insertAdjacentHTML("beforeend",paymentRow());
        syncPayments();list.lastElementChild.querySelector("input").focus();
      }
      const removePayment=event.target.closest("[data-cwf-remove-payment]");
      if(removePayment){
        const row=removePayment.closest("[data-cwf-payment-row]");
        if(row.parentElement.children.length===1)return;
        row.remove();syncPayments();dialog.querySelector("[data-cwf-add-payment]").focus();
      }
      if(event.target.closest("[data-cwf-add-product]")){
        const body=dialog.querySelector("[data-cwf-products]");if(body.children.length>=taxCatalog.maxProducts)return;
        body.insertAdjacentHTML("beforeend",productRow());syncProducts();body.lastElementChild.querySelector("select").focus();
      }
      const remove=event.target.closest("[data-cwf-remove-product]");
      if(remove){const row=remove.closest("[data-cwf-product]"),next=row.nextElementSibling||row.previousElementSibling;row.remove();syncProducts();(next?.querySelector("select")||dialog.querySelector("[data-cwf-add-product]")).focus();}
    });
    dialog.addEventListener("change",event=>{
      if(saving)return;
      if(event.target.matches('[name^="tax-"]')){
        const custom=event.target.closest("tr").querySelector(".case-workflow-custom"),other=event.target.value===taxCatalog.otherValue;
        custom.hidden=!other;custom.querySelector("input").disabled=!other;custom.querySelector("input").required=other;
        if(other)custom.querySelector("input").focus();
      }
      syncProducts();
    });
    dialog.addEventListener("input",event=>{
      if(saving)return;
      if(event.target.matches("[data-receipt-column]")){
        dialog.querySelector("[data-cwf-error]").textContent="";
        syncPayments();
      }else syncProducts();
    });
    dialog.addEventListener("paste",event=>{
      if(!event.target.matches("[data-receipt-column]"))return;
      if(saving){event.preventDefault();return;}
      const value=event.clipboardData?.getData("text/plain")||"";
      if(!/[\t\r\n]/.test(value))return;
      event.preventDefault();
      const cells=value.replace(/\r\n?/g,"\n").replace(/\n+$/,"").split("\n").map(line=>line.split("\t"));
      const body=dialog.querySelector("[data-cwf-payment-rows]");
      const row=event.target.closest("tr").sectionRowIndex,col=Number(event.target.dataset.receiptColumn);
      const error=dialog.querySelector("[data-cwf-error]");
      if(row+cells.length>maxReceiptRows||cells.some(line=>line.length+col>3)){
        error.textContent="Paste up to 50 rows using the NTPN, payment date and amount columns, starting in the matching cell.";
        return;
      }
      while(body.rows.length<row+cells.length)body.insertAdjacentHTML("beforeend",paymentRow());
      cells.forEach((line,i)=>line.forEach((value,j)=>{body.rows[row+i].querySelector(`[data-receipt-column="${col+j}"]`).value=value.trim();}));
      error.textContent="";
      syncPayments();
    });
    dialog.addEventListener("keydown",event=>{
      if(event.key!=="Enter"||!event.target.matches("[data-receipt-column]")||event.isComposing)return;
      event.preventDefault();
      if(saving)return;
      const row=event.target.closest("tr"),body=row.parentElement;
      if(!row.nextElementSibling&&body.rows.length<maxReceiptRows){body.insertAdjacentHTML("beforeend",paymentRow());syncPayments();}
      row.nextElementSibling?.querySelector(`[data-receipt-column="${event.target.dataset.receiptColumn}"]`)?.focus();
    });
    dialog.querySelector("form").addEventListener("submit",async event=>{
      event.preventDefault();if(saving)return;
      const error=dialog.querySelector("[data-cwf-error]");error.textContent="";
      try{
        const form=new FormData(event.target),command={type:action,requestId};
        for(const [name,value] of form)if(!/^(?:amount|period|revise|tax|customTax|receipt)-/.test(name))command[name]=String(value).trim();
        for(const name of ["date","paymentTarget","revisionTarget"])if(command[name])command[name]=iso(command[name]);
        if(action==="record-result")command.products=[...dialog.querySelectorAll("[data-cwf-product]")].map(row=>{const i=row.dataset.cwfProduct,tax=form.get(`tax-${i}`);return {tax,...(tax===taxCatalog.otherValue?{customTax:form.get(`customTax-${i}`)}:{}),period:form.get(`period-${i}`),amount:rupiahAmount(form.get(`amount-${i}`)),revise:form.has(`revise-${i}`)};});
        if(action==="record-payment"){
          command.receipts=syncPayments(true);
          if(dialog.querySelector("[data-confirm-excess]").checked)command.confirmExcess=true;
          command.scheduleId=key;
        }
        if(action==="adjust-rounding")command.scheduleId=key;
        if(action==="verify-payment")command.paymentId=key;
        if(action==="record-filing")command.productId=key;
        setSaving(true);
        await host.onSave(command);
        saving=false;close();
      }catch(e){error.textContent=e.message||"Not saved. Your database values are unchanged.";setSaving(false);}
    });
    syncProducts();
    syncPayments();
    dialog.showModal();
  }
  document.addEventListener("click",event=>{
    const target=event.target.closest?.("[data-cwf-case]");if(!target)return;
    const host=hosts.get(target.dataset.cwfCase);if(!host)return;
    if(target.hasAttribute('data-cwf-penalty')){host.onPenalty?.();return;}
    if(target.dataset.cwfTab){tabs.set(host.item.id,target.dataset.cwfTab);host.onRefresh();return;}
    if(target.disabled||!host.item.workflowAvailable||host.offline)return;
    if(["record-payment","verify-payment","adjust-rounding"].includes(target.dataset.cwfAction)&&!host.canManage)return;
    const taxAction=["record-filing","record-final"].includes(target.dataset.cwfAction);
    if(taxAction&&!host.canTax||host.item.stage==="Closed"&&!host.item.workflow?.examinationClosure||host.item.workflow?.final)return;
    open(host,target.dataset.cwfAction,target.dataset.cwfKey);
  });
  function matches(item,filter){
    if(!filter||filter==="all")return true;
    if(filter.startsWith('psa-'))return item.workflow?.products.some(p=>filter==='psa-ongoing'?psaOngoing(p.assessment?.psa):filter==='psa-successful'?psaSuccess(p.assessment?.psa):p.assessment?.psa?.status==='Ditolak')||false;
    const w=item.workflow;if(!w?.result||w.final)return false;
    const s=status(w);
    if(filter==="supervisor")return s.attention;
    if(filter==="closure")return s.executed && item.caseCategory!=="Pemeriksaan";
    return filter==="overdue" && w.schedule.some(row=>row.due<today() && dueAmount(row)>w.payments.filter(p=>p.verified&&p.scheduleId===row.id).reduce((sum,p)=>sum+p.amount,0));
  }
  function bucket(item){
    const w=item.workflow;
    if(w?.examinationClosure){const s=status(w);return !s.settled?'payment':w.products.some(p=>psaOngoing(p.assessment?.psa))?'progress':'done';}
    if(w?.final||item.stage==="Closed"||item.closedAt||(!w?.result&&item.completionDate))return "done";
    if(!w?.result)return "progress";
    const s=status(w);
    return !s.settled?"payment":!s.executed?"revision":"progress";
  }
  window.CaseWorkflowUI={render,summary,status,matches,bucket};
})();
