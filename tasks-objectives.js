/* Dayly — modules Tâches et Objectifs */
(() => {
  const TASK_DEFAULTS = [
    ["Personnel", "#8da99a"], ["Études", "#7d9bb8"], ["Sport", "#d39b65"],
    ["Travail", "#9b8bb8"], ["Maison", "#b58b83"], ["Administratif", "#8e9ba8"]
  ];
  const DOMAIN_DEFAULTS = [
    ["Personnel", "#8da99a"], ["Études", "#7d9bb8"], ["Sport", "#d39b65"],
    ["Travail", "#9b8bb8"], ["Développement personnel", "#b58b83"], ["Loisirs", "#8e9ba8"]
  ];
  let tasks = [], taskCategories = [], objectives = [], objectiveDomains = [], objectiveSteps = [];
  let taskView = "all", objectiveView = "active", editingTaskId = null, editingObjectiveId = null;
  const $ = id => document.getElementById(id);
  const esc = value => String(value ?? "").replace(/[&<>"']/g, char => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[char]));
  const isoToday = () => {
    const d = new Date();
    return [d.getFullYear(), String(d.getMonth()+1).padStart(2,"0"), String(d.getDate()).padStart(2,"0")].join("-");
  };
  const dateLabel = value => value ? new Intl.DateTimeFormat("fr-FR",{day:"numeric",month:"short",year:"numeric"}).format(new Date(value+"T12:00:00")) : "Sans échéance";
  const addDate = (value, frequency) => {
    if (!value) return null;
    const d = new Date(value+"T12:00:00");
    if (frequency === "daily") d.setDate(d.getDate()+1);
    if (frequency === "weekly") d.setDate(d.getDate()+7);
    if (frequency === "monthly") { const day=d.getDate(); d.setDate(1); d.setMonth(d.getMonth()+1); const last=new Date(d.getFullYear(),d.getMonth()+1,0).getDate(); d.setDate(Math.min(day,last)); }
    return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
  };
  const ownerId = () => (typeof activeDataOwnerId !== "undefined" && activeDataOwnerId) || (typeof currentUser !== "undefined" && currentUser?.id) || null;
  const readOnly = () => Boolean(typeof viewOnlyOwnerId !== "undefined" && viewOnlyOwnerId);
  const notice = message => {
    const node = $("tasks-objectives-notice");
    if (node) { node.textContent = message; node.hidden = false; }
  };
  const hideNotice = () => { const node=$("tasks-objectives-notice"); if(node) node.hidden=true; };
  const openDialog = id => { const d=$(id); if(d && !readOnly()) d.showModal(); };
  const closeDialog = id => { const d=$(id); if(d?.open) d.close(); };
  const setOptions = (select, rows, selected, emptyLabel, emptyValue = "") => {
    if (!select) return;
    select.replaceChildren();
    if (emptyLabel) { const opt=document.createElement("option"); opt.value=emptyValue; opt.textContent=emptyLabel; select.append(opt); }
    rows.forEach(row => { const opt=document.createElement("option"); opt.value=row.id; opt.textContent=row.name; select.append(opt); });
    if (selected) select.value=selected;
  };

  async function loadDaylyTasksObjectives() {
    if (!ownerId()) return;
    hideNotice();
    try {
      const results = await Promise.all([
        supabaseClient.from("task_categories").select("*").eq("user_id",ownerId()).order("name"),
        supabaseClient.from("tasks").select("*").eq("user_id",ownerId()).order("due_date",{ascending:true,nullsFirst:false}).order("created_at",{ascending:false}),
        supabaseClient.from("objective_domains").select("*").eq("user_id",ownerId()).order("name"),
        supabaseClient.from("objectives").select("*").eq("user_id",ownerId()).order("created_at",{ascending:false}),
        supabaseClient.from("objective_steps").select("*").eq("user_id",ownerId()).order("position").order("created_at")
      ]);
      const failed = results.find(result => result.error);
      if (failed) throw failed.error;
      [taskCategories,tasks,objectiveDomains,objectives,objectiveSteps] = results.map(result => result.data ?? []);
      if (!readOnly()) {
        const metadata = typeof currentUser !== "undefined" ? (currentUser?.user_metadata || {}) : {};
        if (!metadata.dayly_task_categories_seeded) {
          if (!taskCategories.length) {
            const {error}=await supabaseClient.from("task_categories").insert(TASK_DEFAULTS.map(([name,color])=>({user_id:ownerId(),name,color})));
            if (error) throw error;
          }
          const {data:userData,error:metaError}=await supabaseClient.auth.updateUser({data:{dayly_task_categories_seeded:true}});
          if (!metaError && typeof currentUser !== "undefined") currentUser=userData.user;
        }
        const updatedMetadata = typeof currentUser !== "undefined" ? (currentUser?.user_metadata || {}) : {};
        if (!updatedMetadata.dayly_objective_domains_seeded) {
          if (!objectiveDomains.length) {
            const {error}=await supabaseClient.from("objective_domains").insert(DOMAIN_DEFAULTS.map(([name,color])=>({user_id:ownerId(),name,color})));
            if (error) throw error;
          }
          const {data:userData,error:metaError}=await supabaseClient.auth.updateUser({data:{dayly_objective_domains_seeded:true}});
          if (!metaError && typeof currentUser !== "undefined") currentUser=userData.user;
        }
        const cutoff = new Date(Date.now()-30*86400000).toISOString();
        await supabaseClient.from("tasks").update({archived_at:new Date().toISOString()}).eq("user_id",ownerId()).eq("is_completed",true).is("archived_at",null).lt("completed_at",cutoff);
        const refreshed = await Promise.all([
          supabaseClient.from("task_categories").select("*").eq("user_id",ownerId()).order("name"),
          supabaseClient.from("tasks").select("*").eq("user_id",ownerId()).order("due_date",{ascending:true,nullsFirst:false}).order("created_at",{ascending:false}),
          supabaseClient.from("objective_domains").select("*").eq("user_id",ownerId()).order("name"),
          supabaseClient.from("objectives").select("*").eq("user_id",ownerId()).order("created_at",{ascending:false}),
          supabaseClient.from("objective_steps").select("*").eq("user_id",ownerId()).order("position").order("created_at")
        ]);
        [taskCategories,tasks,objectiveDomains,objectives,objectiveSteps] = refreshed.map(result=>result.data??[]);
      }
      renderTasks(); renderObjectives(); renderDashboardWidgets();
    } catch (error) {
      console.error("Dayly tâches et objectifs:",error);
      notice("Impossible de charger Tâches et Objectifs. Vérifie que tu as exécuté le fichier tasks-objectives.sql dans Supabase.");
    }
  }

  function setGuestTasksObjectives(data) {
    tasks=data.tasks??[]; taskCategories=data.task_categories??[];
    objectives=data.objectives??[]; objectiveDomains=data.objective_domains??[];
    objectiveSteps=data.objective_steps??[];
    renderTasks(); renderObjectives(); renderDashboardWidgets();
  }

  function renderTasks() {
    const list=$("tasks-list"); if(!list) return;
    list.replaceChildren();
    const today=isoToday(), search=($("tasks-search")?.value??"").trim().toLocaleLowerCase("fr");
    const category=$("tasks-category-filter")?.value??"all";
    const priority=$("tasks-priority-filter")?.value??"all";
    const sort=$("tasks-sort")?.value??"due";
    let visible=tasks.filter(task=>{
      if(taskView==="today" && (task.is_completed || task.archived_at || (!task.due_date || task.due_date>today))) return false;
      if(taskView==="upcoming" && (task.is_completed || task.archived_at || !task.due_date || task.due_date<=today)) return false;
      if(taskView==="all" && (task.is_completed || task.archived_at)) return false;
      if(taskView==="completed" && (!task.is_completed || task.archived_at)) return false;
      if(taskView==="archived" && !task.archived_at) return false;
      if(category!=="all" && (task.category_id||"")!==category) return false;
      if(priority!=="all" && task.priority!==priority) return false;
      if(search && !(task.title+" "+task.description).toLocaleLowerCase("fr").includes(search)) return false;
      return true;
    });
    visible.sort((a,b)=>{
      if(sort==="priority"){const rank={high:0,normal:1,low:2};return rank[a.priority]-rank[b.priority]||(a.due_date||"9999").localeCompare(b.due_date||"9999");}
      if(sort==="created") return b.created_at.localeCompare(a.created_at);
      return (a.due_date||"9999").localeCompare(b.due_date||"9999") || b.created_at.localeCompare(a.created_at);
    });
    $("tasks-count").textContent=visible.length+" tâche"+(visible.length===1?"":"s");
    visible.forEach(task=>{
      const categoryRow=taskCategories.find(item=>item.id===task.category_id);
      const article=document.createElement("article"); article.className="dayly-task-card";
      const check=document.createElement("button"); check.type="button"; check.className="dayly-task-check"+(task.is_completed?" is-checked":""); check.textContent=task.is_completed?"✓":""; check.setAttribute("aria-label",task.is_completed?"Rouvrir la tâche":"Terminer la tâche"); check.disabled=readOnly()||Boolean(task.archived_at);
      check.addEventListener("click",()=>toggleTask(task));
      const body=document.createElement("div"); body.className="dayly-task-body";
      const title=document.createElement("strong"); title.textContent=task.title; title.className=task.is_completed?"is-done":"";
      const meta=document.createElement("div"); meta.className="dayly-task-meta";
      if(categoryRow){const tag=document.createElement("span");tag.className="dayly-tag";tag.style.setProperty("--tag-color",categoryRow.color);tag.textContent=categoryRow.name;meta.append(tag);}
      const due=document.createElement("span");due.textContent=dateLabel(task.due_date);meta.append(due);
      const pr=document.createElement("span");pr.className="dayly-priority priority-"+task.priority;pr.textContent=task.priority==="high"?"Prioritaire":task.priority==="low"?"Faible":"Normale";meta.append(pr);
      if(task.recurrence_frequency){const rec=document.createElement("span");rec.textContent="↻ "+({daily:"Quotidienne",weekly:"Hebdomadaire",monthly:"Mensuelle"}[task.recurrence_frequency]);meta.append(rec);}
      body.append(title,meta); if(task.description){const desc=document.createElement("p");desc.textContent=task.description;body.append(desc);}
      const actions=document.createElement("div");actions.className="dayly-task-actions";
      if(!readOnly()){
        if(task.archived_at){
          const restore=document.createElement("button");restore.type="button";restore.className="text-button";restore.textContent="Restaurer";restore.addEventListener("click",()=>archiveTask(task,false));actions.append(restore);
        }else{
          const edit=document.createElement("button");edit.type="button";edit.className="text-button";edit.textContent="Modifier";edit.addEventListener("click",()=>editTask(task));
          const archive=document.createElement("button");archive.type="button";archive.className="text-button";archive.textContent="Archiver";archive.addEventListener("click",()=>archiveTask(task,true));
          actions.append(edit,archive);
        }
        const del=document.createElement("button");del.type="button";del.className="text-button danger-text";del.textContent="Supprimer";del.addEventListener("click",()=>deleteTask(task));actions.append(del);
      }
      article.append(check,body,actions);list.append(article);
    });
    $("tasks-empty").hidden=visible.length>0;
    const categorySelect=$("tasks-category-filter"); const selected=categorySelect.value;
    setOptions(categorySelect,taskCategories,selected,"Toutes les catégories","all");
    const formCategory=$("task-category"); setOptions(formCategory,taskCategories,formCategory.value,"Sans catégorie");
  }

  async function toggleTask(task) {
    if(readOnly()) return;
    const nextCompleted=!task.is_completed;
    const {error}=await supabaseClient.from("tasks").update({is_completed:nextCompleted,completed_at:nextCompleted?new Date().toISOString():null,archived_at:null,updated_at:new Date().toISOString()}).eq("id",task.id).eq("user_id",ownerId());
    if(error){notice("Impossible de mettre à jour cette tâche.");return;}
    if(nextCompleted && task.recurrence_frequency){
      const nextDate=addDate(task.due_date,task.recurrence_frequency);
      const nextNumber=(task.occurrence_number||1)+1;
      const withinDate=!task.recurrence_end_date || (nextDate && nextDate<=task.recurrence_end_date);
      const withinCount=!task.recurrence_count || nextNumber<=task.recurrence_count;
      if(withinDate && withinCount){
        const {data:existingNext,error:lookupError}=await supabaseClient.from("tasks").select("id").eq("user_id",ownerId()).eq("series_id",task.series_id||task.id).eq("occurrence_number",nextNumber).limit(1);
        if(lookupError) notice("Impossible de vérifier la prochaine occurrence.");
        if(!existingNext?.length){
        const {error:insertError}=await supabaseClient.from("tasks").insert({
          user_id:ownerId(),category_id:task.category_id,title:task.title,description:task.description,
          due_date:nextDate,priority:task.priority,series_id:task.series_id||task.id,
          recurrence_frequency:task.recurrence_frequency,recurrence_end_date:task.recurrence_end_date,
          recurrence_count:task.recurrence_count,occurrence_number:nextNumber
        });
        if(insertError) notice("La tâche est terminée, mais la prochaine occurrence n'a pas pu être créée.");
        }
      }
    }
    await loadDaylyTasksObjectives();
  }

  function editTask(task=null) {
    if(readOnly()) return;
    editingTaskId=task?.id??null;
    $("task-form-title").textContent=task?"Modifier la tâche":"Nouvelle tâche";
    $("task-title").value=task?.title??""; $("task-description").value=task?.description??"";
    $("task-due-date").value=task?.due_date??""; $("task-priority").value=task?.priority??"normal";
    $("task-category").value=task?.category_id??"";
    $("task-recurrence").value=task?.recurrence_frequency??"";
    $("task-recurrence-end").value=task?.recurrence_end_date??"";
    $("task-recurrence-count").value=task?.recurrence_count??"";
    $("task-recurrence-fields").hidden=!$("task-recurrence").value;
    $("task-recurrence").disabled=false;
    $("task-form-error").hidden=true;
    openDialog("task-dialog");
  }

  async function saveTask(event) {
    event.preventDefault(); if(readOnly()) return;
    const title=$("task-title").value.trim();
    if(!title) return;
    const frequency=$("task-recurrence").value||null;
    const endDate=$("task-recurrence-end").value||null;
    const count=$("task-recurrence-count").value?Number($("task-recurrence-count").value):null;
    if(frequency && endDate && !$("task-due-date").value){$("task-form-error").textContent="Ajoute une première échéance pour utiliser une date de fin."; $("task-form-error").hidden=false;return;}
    const values={
      title,description:$("task-description").value.trim(),due_date:$("task-due-date").value||null,
      priority:$("task-priority").value,category_id:$("task-category").value||null,
      recurrence_frequency:frequency,recurrence_end_date:frequency?endDate:null,
      recurrence_count:frequency?count:null,updated_at:new Date().toISOString()
    };
    let result;
    if(editingTaskId) {
      const existing=tasks.find(task=>task.id===editingTaskId);
      values.series_id=frequency?(existing?.series_id||crypto.randomUUID()):null;
      result=await supabaseClient.from("tasks").update(values).eq("id",editingTaskId).eq("user_id",ownerId());
      if(!result.error && existing?.series_id){
        const recurrenceUpdate={recurrence_frequency:frequency,recurrence_end_date:frequency?endDate:null,recurrence_count:frequency?count:null,series_id:frequency?existing.series_id:null};
        const {error:futureError}=await supabaseClient.from("tasks").update(recurrenceUpdate).eq("user_id",ownerId()).eq("series_id",existing.series_id).eq("is_completed",false);
        if(futureError) notice("La tâche est modifiée, mais la série future n'a pas pu être mise à jour.");
      }
    } else {
      const series=frequency?crypto.randomUUID():null;
      result=await supabaseClient.from("tasks").insert({...values,user_id:ownerId(),series_id:series,occurrence_number:1});
    }
    if(result.error){$("task-form-error").textContent="Enregistrement impossible : "+result.error.message; $("task-form-error").hidden=false;return;}
    closeDialog("task-dialog"); await loadDaylyTasksObjectives();
  }

  async function archiveTask(task, shouldArchive=true) {
    if(readOnly()) return;
    const message=shouldArchive
      ? "Archiver « "+task.title+" » ? Tu pourras la retrouver dans Archives et la restaurer."
      : "Restaurer « "+task.title+" » dans tes tâches actives ?";
    if(!confirm(message)) return;
    const {error}=await supabaseClient.from("tasks").update({
      archived_at:shouldArchive?new Date().toISOString():null,
      updated_at:new Date().toISOString()
    }).eq("id",task.id).eq("user_id",ownerId());
    if(error){notice("Impossible de "+(shouldArchive?"archiver":"restaurer")+" cette tâche : "+error.message);return;}
    await loadDaylyTasksObjectives();
  }

  async function deleteTask(task) {
    if(readOnly()) return;
    const series=task.series_id||task.id;
    const recurring=Boolean(task.recurrence_frequency);
    const all=recurring && confirm("Supprimer toute cette série récurrente ?\n\nChoisis Annuler pour ne supprimer que cette occurrence.");
    if(recurring && !all && !confirm("Supprimer uniquement cette occurrence ?")) return;
    if(!recurring && !confirm("Supprimer la tâche « "+task.title+" » ?")) return;
    let query=supabaseClient.from("tasks").delete().eq("user_id",ownerId());
    query=all?query.or("series_id.eq."+series+",id.eq."+series):query.eq("id",task.id);
    const {error}=await query;
    if(error){notice("La suppression a échoué.");return;}
    await loadDaylyTasksObjectives();
  }

  async function manageTaskCategories() {
    if(readOnly()) return;
    const choice=prompt("Catégories : tape le nom d'une nouvelle catégorie, ou le nom exact d'une catégorie existante pour la renommer.");
    if(!choice?.trim()) return;
    const existing=taskCategories.find(c=>c.name.toLocaleLowerCase("fr")===choice.trim().toLocaleLowerCase("fr"));
    if(existing){
      const name=prompt("Nouveau nom pour « "+existing.name+" » :",existing.name);
      if(!name?.trim()) return;
      const color=prompt("Couleur hexadécimale (ex. #8da99a) :",existing.color);
      const {error}=await supabaseClient.from("task_categories").update({name:name.trim(),color:/^#[0-9a-f]{6}$/i.test(color||"")?color:existing.color}).eq("id",existing.id).eq("user_id",ownerId());
      if(error) notice("Impossible de renommer la catégorie : "+error.message);
    }else{
      const {error}=await supabaseClient.from("task_categories").insert({user_id:ownerId(),name:choice.trim(),color:"#8da99a"});
      if(error) notice("Impossible de créer la catégorie : "+error.message);
    }
    await loadDaylyTasksObjectives();
  }
  async function removeTaskCategory() {
    if(readOnly()) return;
    const names=taskCategories.map(c=>c.name).join(", ");
    const name=prompt("Quelle catégorie supprimer ?\n"+names);
    const item=taskCategories.find(c=>c.name.toLocaleLowerCase("fr")===String(name||"").trim().toLocaleLowerCase("fr"));
    if(!item) return;
    if(!confirm("Supprimer « "+item.name+" » ? Les tâches associées passeront sans catégorie.")) return;
    const {error}=await supabaseClient.from("task_categories").delete().eq("id",item.id).eq("user_id",ownerId());
    if(error) notice("Suppression impossible : "+error.message);
    await loadDaylyTasksObjectives();
  }

  function renderObjectives() {
    const list=$("objectives-list"); if(!list) return;
    list.replaceChildren();
    let visible=objectives.filter(item=>item.status===objectiveView);
    visible.forEach(objective=>{
      const domain=objectiveDomains.find(d=>d.id===objective.domain_id);
      const steps=objectiveSteps.filter(s=>s.objective_id===objective.id);
      const completed=steps.filter(s=>s.is_completed).length;
      const progress=objective.progress_mode==="automatic"?(steps.length?Math.round(completed/steps.length*100):0):Math.round(Number(objective.progress)||0);
      const card=document.createElement("article");card.className="dayly-objective-card";
      const top=document.createElement("div");top.className="dayly-objective-top";
      const heading=document.createElement("div");const h=document.createElement("h2");h.textContent=objective.title;heading.append(h);
      const badge=document.createElement("span");badge.className="dayly-tag";badge.textContent=domain?.name??"Sans domaine";if(domain)badge.style.setProperty("--tag-color",domain.color);heading.append(badge);
      const actions=document.createElement("div");actions.className="dayly-task-actions";
      if(!readOnly()){
        const edit=document.createElement("button");edit.type="button";edit.className="text-button";edit.textContent="Modifier";edit.addEventListener("click",()=>editObjective(objective));
        const archive=document.createElement("button");archive.type="button";archive.className="text-button";archive.textContent=objective.status==="archived"?"Désarchiver":"Archiver";archive.addEventListener("click",()=>archiveObjective(objective));
        const del=document.createElement("button");del.type="button";del.className="text-button danger-text";del.textContent="Supprimer";del.addEventListener("click",()=>deleteObjective(objective));
        actions.append(edit,archive,del);
      }
      top.append(heading,actions);card.append(top);
      if(objective.description){const p=document.createElement("p");p.textContent=objective.description;card.append(p);}
      const bar=document.createElement("div");bar.className="dayly-progress-track";const fill=document.createElement("span");fill.style.width=progress+"%";bar.append(fill);
      const pct=document.createElement("div");pct.className="dayly-objective-progress";pct.innerHTML="<strong>"+progress+"%</strong><span>"+(objective.progress_mode==="automatic"?"Progression par étapes":"Progression manuelle")+"</span>";
      card.append(bar,pct);
      if(objective.target_date){const due=document.createElement("p");due.className="dayly-objective-date";due.textContent="Échéance · "+dateLabel(objective.target_date);card.append(due);}
      if(objective.progress_mode==="automatic" && !readOnly()){
        const stepList=document.createElement("div");stepList.className="dayly-objective-steps";
        steps.forEach(step=>{
          const label=document.createElement("label");label.className="dayly-objective-step";
          const check=document.createElement("input");check.type="checkbox";check.checked=step.is_completed;check.addEventListener("change",()=>toggleObjectiveStep(step,check.checked));
          const text=document.createElement("span");text.textContent=step.title;label.append(check,text);stepList.append(label);
        });
        const add=document.createElement("button");add.type="button";add.className="text-button";add.textContent="+ Ajouter une étape";add.addEventListener("click",()=>addObjectiveStep(objective));stepList.append(add);card.append(stepList);
      } else if(objective.progress_mode==="automatic" && steps.length){
        const stepList=document.createElement("ul");stepList.className="dayly-objective-steps";steps.forEach(step=>{const li=document.createElement("li");li.textContent=(step.is_completed?"✓ ":"○ ")+step.title;stepList.append(li);});card.append(stepList);
      }
      list.append(card);
    });
    $("objectives-count").textContent=visible.length+" objectif"+(visible.length===1?"":"s");
    $("objectives-empty").hidden=visible.length>0;
    const domainSelect=$("objective-domain");setOptions(domainSelect,objectiveDomains,domainSelect.value,"Choisir un domaine");
  }

  function editObjective(objective=null) {
    if(readOnly()) return;
    editingObjectiveId=objective?.id??null;
    $("objective-form-title").textContent=objective?"Modifier l’objectif":"Nouvel objectif";
    $("objective-title").value=objective?.title??"";$("objective-description").value=objective?.description??"";
    $("objective-domain").value=objective?.domain_id??"";
    $("objective-start-date").value=objective?.start_date??"";$("objective-target-date").value=objective?.target_date??"";
    $("objective-mode").value=objective?.progress_mode??"manual";
    $("objective-progress").value=objective?.progress??0;
    $("objective-progress-wrap").hidden=$("objective-mode").value!=="manual";
    $("objective-steps-input").hidden=$("objective-mode").value!=="automatic"||Boolean(objective);
    $("objective-steps").value="";
    $("objective-form-error").hidden=true;openDialog("objective-dialog");
  }
  async function saveObjective(event) {
    event.preventDefault();if(readOnly())return;
    const mode=$("objective-mode").value;
    const manualProgress=Math.max(0,Math.min(100,Number($("objective-progress").value)||0));
    const title=$("objective-title").value.trim();
    const existingGoal=objectives.find(item=>item.id===editingObjectiveId);
    const existingSteps=objectiveSteps.filter(step=>step.objective_id===editingObjectiveId);
    const automaticProgress=existingSteps.length?existingSteps.filter(step=>step.is_completed).length/existingSteps.length*100:0;
    const progress=mode==="manual"?manualProgress:automaticProgress;
    const nextStatus=existingGoal?.status==="archived"?"archived":progress>=100?"achieved":"active";
    const values={title,description:$("objective-description").value.trim(),domain_id:$("objective-domain").value||null,
      start_date:$("objective-start-date").value||null,target_date:$("objective-target-date").value||null,
      progress_mode:mode,progress,status:nextStatus,achieved_at:nextStatus==="achieved"?(existingGoal?.achieved_at||new Date().toISOString()):null,
      updated_at:new Date().toISOString()};
    let objectiveId=editingObjectiveId;
    let result;
    if(objectiveId) result=await supabaseClient.from("objectives").update(values).eq("id",objectiveId).eq("user_id",ownerId()).select("id").single();
    else result=await supabaseClient.from("objectives").insert({...values,user_id:ownerId(),status:"active"}).select("id").single();
    if(result.error){$("objective-form-error").textContent="Enregistrement impossible : "+result.error.message;$("objective-form-error").hidden=false;return;}
    objectiveId=result.data.id;
    if(!editingObjectiveId && mode==="automatic"){
      const lines=$("objective-steps").value.split("\n").map(v=>v.trim()).filter(Boolean);
      if(lines.length){
        const {error}=await supabaseClient.from("objective_steps").insert(lines.map((title,index)=>({user_id:ownerId(),objective_id:objectiveId,title,position:index})));
        if(error) notice("Objectif créé, mais les étapes n'ont pas toutes été enregistrées.");
      }
    }
    closeDialog("objective-dialog");await loadDaylyTasksObjectives();
  }
  async function toggleObjectiveStep(step,checked) {
    const {error}=await supabaseClient.from("objective_steps").update({is_completed:checked,completed_at:checked?new Date().toISOString():null}).eq("id",step.id).eq("user_id",ownerId());
    if(error){notice("Impossible de modifier cette étape.");return;}
    const steps=objectiveSteps.filter(s=>s.objective_id===step.objective_id);
    const done=steps.filter(s=>s.id===step.id?checked:s.is_completed).length;
    const progress=steps.length?done/steps.length*100:0;
    const goal=objectives.find(o=>o.id===step.objective_id);
    const status=goal?.status==="archived"?"archived":progress>=100?"achieved":"active";
    const {error:updateError}=await supabaseClient.from("objectives").update({progress,status,achieved_at:status==="achieved"?new Date().toISOString():null,updated_at:new Date().toISOString()}).eq("id",step.objective_id).eq("user_id",ownerId());
    if(updateError) notice("La progression a été mise à jour, mais le statut n'a pas pu être recalculé.");
    await loadDaylyTasksObjectives();
  }
  async function addObjectiveStep(objective) {
    const title=prompt("Nom de la nouvelle étape :");
    if(!title?.trim())return;
    const position=objectiveSteps.filter(s=>s.objective_id===objective.id).length;
    const {error}=await supabaseClient.from("objective_steps").insert({user_id:ownerId(),objective_id:objective.id,title:title.trim(),position});
    if(error)notice("Impossible d'ajouter cette étape.");
    await loadDaylyTasksObjectives();
  }
  async function archiveObjective(objective) {
    if(readOnly())return;
    const archived=objective.status!=="archived";
    const {error}=await supabaseClient.from("objectives").update({status:archived?"archived":(Number(objective.progress)>=100?"achieved":"active"),archived_at:archived?new Date().toISOString():null}).eq("id",objective.id).eq("user_id",ownerId());
    if(error)notice("Impossible de modifier l’archivage.");
    await loadDaylyTasksObjectives();
  }
  async function deleteObjective(objective) {
    if(!confirm("Supprimer l’objectif « "+objective.title+" » et toutes ses étapes ?"))return;
    const {error}=await supabaseClient.from("objectives").delete().eq("id",objective.id).eq("user_id",ownerId());
    if(error)notice("La suppression a échoué.");
    await loadDaylyTasksObjectives();
  }
  async function manageObjectiveDomains() {
    if(readOnly())return;
    const choice=prompt("Domaines : tape le nom d'un nouveau domaine, ou le nom exact d'un domaine existant pour le renommer.");
    if(!choice?.trim())return;
    const existing=objectiveDomains.find(d=>d.name.toLocaleLowerCase("fr")===choice.trim().toLocaleLowerCase("fr"));
    if(existing){
      const name=prompt("Nouveau nom pour « "+existing.name+" » :",existing.name);
      if(!name?.trim())return;
      const {error}=await supabaseClient.from("objective_domains").update({name:name.trim()}).eq("id",existing.id).eq("user_id",ownerId());
      if(error)notice("Impossible de renommer ce domaine.");
    }else{
      const {error}=await supabaseClient.from("objective_domains").insert({user_id:ownerId(),name:choice.trim(),color:"#8da99a"});
      if(error)notice("Impossible de créer ce domaine.");
    }
    await loadDaylyTasksObjectives();
  }
  async function removeObjectiveDomain() {
    if(readOnly())return;
    const name=prompt("Quel domaine supprimer ?\n"+objectiveDomains.map(d=>d.name).join(", "));
    const item=objectiveDomains.find(d=>d.name.toLocaleLowerCase("fr")===String(name||"").trim().toLocaleLowerCase("fr"));
    if(!item||!confirm("Supprimer « "+item.name+" » ? Les objectifs associés seront sans domaine."))return;
    const {error}=await supabaseClient.from("objective_domains").delete().eq("id",item.id).eq("user_id",ownerId());
    if(error)notice("Suppression impossible.");
    await loadDaylyTasksObjectives();
  }


  function renderDashboardWidgets() {
    const today=isoToday();
    const dashboardTasks=$("dashboard-dayly-tasks");
    if(dashboardTasks){
      dashboardTasks.replaceChildren();
      const due=tasks.filter(t=>!t.is_completed&&!t.archived_at&&t.due_date&&t.due_date<=today).sort((a,b)=>a.due_date.localeCompare(b.due_date)).slice(0,5);
      if(!due.length){const p=document.createElement("p");p.className="dashboard-empty";p.textContent="Aucune tâche en retard ou prévue aujourd’hui.";dashboardTasks.append(p);}
      due.forEach(task=>{const row=document.createElement("article");row.className="dashboard-item";const content=document.createElement("div");content.className="dashboard-item-content";const label=document.createElement("span");label.className="dashboard-item-label";label.textContent=task.due_date<today?"En retard":"À faire aujourd’hui";const title=document.createElement("strong");title.className="dashboard-item-title";title.textContent=task.title;const detail=document.createElement("span");detail.className="dashboard-item-detail";detail.textContent=task.priority==="high"?"Prioritaire":dateLabel(task.due_date);content.append(label,title,detail);row.append(content);dashboardTasks.append(row);});
    }
    const dashboardGoals=$("dashboard-objectives");
    if(dashboardGoals){
      dashboardGoals.replaceChildren();
      const active=objectives.filter(o=>o.status==="active").slice(0,4);
      if(!active.length){const p=document.createElement("p");p.className="dashboard-empty";p.textContent="Aucun objectif en cours.";dashboardGoals.append(p);}
      active.forEach(goal=>{const row=document.createElement("article");row.className="dashboard-item";const content=document.createElement("div");content.className="dashboard-item-content";const label=document.createElement("span");label.className="dashboard-item-label";label.textContent="Objectif";const title=document.createElement("strong");title.className="dashboard-item-title";title.textContent=goal.title;const detail=document.createElement("span");detail.className="dashboard-item-detail";const steps=objectiveSteps.filter(s=>s.objective_id===goal.id);const progress=goal.progress_mode==="automatic"?(steps.length?Math.round(steps.filter(s=>s.is_completed).length/steps.length*100):0):Math.round(Number(goal.progress)||0);detail.textContent=progress+" %";content.append(label,title,detail);row.append(content);dashboardGoals.append(row);});
    }
    const agendaList=$("agenda-task-due-list");
    if(agendaList){
      agendaList.replaceChildren();
      const upcoming=tasks.filter(t=>!t.is_completed&&!t.archived_at&&t.due_date).sort((a,b)=>a.due_date.localeCompare(b.due_date)).slice(0,8);
      if(!upcoming.length){const p=document.createElement("p");p.className="dashboard-empty";p.textContent="Aucune échéance de tâche à afficher.";agendaList.append(p);}
      upcoming.forEach(task=>{const row=document.createElement("article");row.className="dashboard-item";const content=document.createElement("div");content.className="dashboard-item-content";const label=document.createElement("span");label.className="dashboard-item-label";label.textContent=task.due_date<today?"En retard":"Échéance";const title=document.createElement("strong");title.className="dashboard-item-title";title.textContent=task.title;const detail=document.createElement("span");detail.className="dashboard-item-detail";detail.textContent=dateLabel(task.due_date);content.append(label,title,detail);row.append(content);agendaList.append(row);});
    }
  }

  function bind() {
    $("open-task-form")?.addEventListener("click",()=>editTask());
    $("tasks-empty-add")?.addEventListener("click",()=>editTask());
    $("task-form")?.addEventListener("submit",saveTask);
    $("task-cancel")?.addEventListener("click",()=>closeDialog("task-dialog"));
    $("task-close")?.addEventListener("click",()=>closeDialog("task-dialog"));
    $("task-recurrence")?.addEventListener("change",()=>{$("task-recurrence-fields").hidden=!$("task-recurrence").value;});
    ["tasks-search","tasks-category-filter","tasks-priority-filter","tasks-sort"].forEach(id=>$(id)?.addEventListener("input",renderTasks));
    document.querySelectorAll("[data-task-view]").forEach(tab=>tab.addEventListener("click",()=>{taskView=tab.dataset.taskView;document.querySelectorAll("[data-task-view]").forEach(x=>x.classList.toggle("is-active",x===tab));renderTasks();}));
    $("manage-task-categories")?.addEventListener("click",manageTaskCategories);
    $("remove-task-category")?.addEventListener("click",removeTaskCategory);
    $("open-objective-form")?.addEventListener("click",()=>editObjective());
    $("objectives-empty-add")?.addEventListener("click",()=>editObjective());
    $("objective-form")?.addEventListener("submit",saveObjective);
    $("objective-cancel")?.addEventListener("click",()=>closeDialog("objective-dialog"));
    $("objective-close")?.addEventListener("click",()=>closeDialog("objective-dialog"));
    $("objective-mode")?.addEventListener("change",()=>{$("objective-progress-wrap").hidden=$("objective-mode").value!=="manual";$("objective-steps-input").hidden=$("objective-mode").value!=="automatic"||Boolean(editingObjectiveId);});
    $("objective-progress")?.addEventListener("input",()=>$("objective-progress-value").textContent=$("objective-progress").value+"%");
    document.querySelectorAll("[data-objective-view]").forEach(tab=>tab.addEventListener("click",()=>{objectiveView=tab.dataset.objectiveView;document.querySelectorAll("[data-objective-view]").forEach(x=>x.classList.toggle("is-active",x===tab));renderObjectives();}));
    $("manage-objective-domains")?.addEventListener("click",manageObjectiveDomains);
    $("remove-objective-domain")?.addEventListener("click",removeObjectiveDomain);
  }
  window.clearDaylyTasksObjectives=()=>{tasks=[];taskCategories=[];objectives=[];objectiveDomains=[];objectiveSteps=[];renderTasks();renderObjectives();renderDashboardWidgets();};
  window.loadDaylyTasksObjectives=loadDaylyTasksObjectives;
  window.setGuestTasksObjectives=setGuestTasksObjectives;
  window.renderDaylyTasksObjectives=()=>{renderTasks();renderObjectives();renderDashboardWidgets();};
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",bind,{once:true}); else bind();
})();
