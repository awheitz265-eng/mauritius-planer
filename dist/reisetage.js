/* Calendar dates are island-local days. UTC arithmetic keeps them stable across time zones. */
"use strict";
window.Reisetage = (() => {
  const storageKey = "mu-reisetage-v1";
  const selectedKey = "mu-reisetag-auswahl-v1";
  const defaults = {start: "2027-05-01", end: "2027-05-11", guide: "2027-05-02", car: "2027-05-03"};
  const roles = {main: "Hauptausflug", rain: "Regenalternative"};
  const emptyDay = {main: "", rain: "", note: ""};
  const dayMs = 86400000;
  const h = value => String(value ?? "").replace(/[&<>"']/g, c =>
    ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"})[c]);
  const iso = date => date.toISOString().slice(0, 10);
  const asDate = value => new Date(value + "T12:00:00Z");
  const dayOffset = (value, count) => iso(new Date(+asDate(value) + count * dayMs));
  const isDate = value => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)
    && Number.isFinite(+asDate(value)) && iso(asDate(value)) === value;
  const within = (date, range) => date >= range.start && date <= range.end;
  const occupied = day => !!(day?.main || day?.rain || day?.note);
  const formatter = options => new Intl.DateTimeFormat("de-CH", {...options, timeZone: "UTC"});
  const dayLabel = formatter({weekday: "long", day: "numeric", month: "long"});
  const weekday = formatter({weekday: "short"});
  const monthLabel = formatter({month: "long", year: "numeric"});
  const fullDate = formatter({day: "numeric", month: "short", year: "numeric"});

  function create({root, plans, getFavorites, openPlan}) {
    const catalogue = new Map(plans.map(p => [p.id, p]));
    const title = id => catalogue.get(id)?.name ?? "Ausflug nicht mehr im Katalog";
    let data = {version: 1, ...defaults, days: {}};
    let memoryOnly = false;
    let selected = defaults.start;
    let onSubmit;
    let lastTrigger;
    let pending = false;
    let refreshAfterDialog = false;
    let statusText = "";

    root.innerHTML = `
      <header class="journey-heading">
        <h2 id="journey-title" tabindex="-1">Meine Reisetage</h2>
        <button class="journey-secondary" type="button" data-action="settings">Reisedaten</button>
      </header>
      <div class="journey-calendar">
        <div class="journey-month"></div>
        <div class="journey-days" role="group" aria-label="Reisetag wählen"></div>
      </div>
      <div class="journey-page"></div>
      <p class="journey-storage" hidden></p>
      <p class="journey-status" role="status"></p>
      <dialog class="journey-dialog" aria-labelledby="journey-dialog-title">
        <form class="journey-form">
          <h2 id="journey-dialog-title"></h2>
          <div class="journey-fields"></div>
          <p class="journey-error" role="alert"></p>
          <div class="journey-form-actions">
            <button type="button" data-action="cancel">Abbrechen</button>
            <button type="submit" class="journey-primary"></button>
          </div>
        </form>
      </dialog>`;
    const $ = selector => root.querySelector(selector);
    const dialog = $(".journey-dialog");
    const form = $(".journey-form");
    const currentDay = (d, date) => d.days[date] ?? emptyDay;
    const other = role => role === "main" ? "rain" : "main";

    function refresh() {
      if (memoryOnly) return;
      try {
        const raw = localStorage.getItem(storageKey);
        if (raw === null) { data = {version: 1, ...defaults, days: {}}; return; }
        const stored = JSON.parse(raw);
        if (stored.version !== 1 || !isDate(stored.start) || !isDate(stored.end)
          || stored.start > stored.end || !stored.days || typeof stored.days !== "object"
          || Array.isArray(stored.days)) throw new Error("Unlesbare Reisedaten");
        data = stored;
      } catch {
        // Keep inaccessible or unrecognised storage intact.
        memoryOnly = true;
      }
    }

    function rememberDay(date) {
      selected = date;
      try {sessionStorage.setItem(selectedKey, selected);} catch { /* Optional UI state. */ }
    }

    function render() {
      if (!within(selected, data)) rememberDay(data.start);
      const date = asDate(selected);
      const firstOfMonth = selected.slice(0, 7) + "-01";
      const lastOfMonth = asDate(firstOfMonth);
      lastOfMonth.setUTCMonth(lastOfMonth.getUTCMonth() + 1, 0);
      const monthEnd = iso(lastOfMonth);
      const from = data.start > firstOfMonth ? data.start : firstOfMonth;
      const to = data.end < monthEnd ? data.end : monthEnd;
      const prev = data.start < firstOfMonth;
      const next = data.end > monthEnd;
      $(".journey-month").innerHTML = `<strong>${h(monthLabel.format(date))}</strong>`
        + ((prev || next) ? `<span><button aria-label="Vorheriger Monat" data-action="month" data-date="${dayOffset(from, -1)}" ${prev ? "" : "disabled"}>‹</button>
          <button aria-label="Nächster Monat" data-action="month" data-date="${dayOffset(to, 1)}" ${next ? "" : "disabled"}>›</button></span>` : "");
      const chip = value => {
        const day = asDate(value);
        const marked = occupied(data.days[value]);
        const shortDay = weekday.format(day);
        const number = day.getUTCDate();
        const label = shortDay + " " + number + ", " + dayLabel.format(day) + (marked ? ", geplant" : "");
        return `<button type="button" class="journey-date" data-date="${value}" data-action="day"
          aria-pressed="${value === selected}" aria-label="${h(label)}">
          <span>${h(shortDay)}</span> <strong>${number}</strong><i${marked ? ' class="planned"' : ""}></i></button>`;
      };
      const dates = [];
      for (let n = 0; n <= Math.round((asDate(to) - asDate(from)) / dayMs); n++) dates.push(chip(dayOffset(from, n)));
      const rail = $(".journey-days");
      rail.innerHTML = dates.join("");
      const activeChip = rail.querySelector('[aria-pressed="true"]');
      if (activeChip && rail.clientWidth) {
        const edge = activeChip.getBoundingClientRect();
        const viewport = rail.getBoundingClientRect();
        if (edge.left < viewport.left) rail.scrollLeft += edge.left - viewport.left;
        if (edge.right > viewport.right) rail.scrollLeft += edge.right - viewport.right;
      }
      const day = currentDay(data, selected);
      const flags = [];
      if (selected === data.guide) flags.push("Mit Guide");
      if (data.car && selected >= data.car) flags.push(selected === data.car ? "Mietwagen abholen" : "Mit Mietwagen");
      const index = Math.round((date - asDate(data.start)) / dayMs) + 1;
      $(".journey-page").innerHTML = `
        <header class="journey-day-heading"><div><span>Tag ${index}</span>
          <h3>${h(dayLabel.format(date))}</h3></div>
          <div class="journey-flags">${flags.map(label => '<span>' + h(label) + '</span>').join("")}</div></header>
        <div class="journey-slots">${slot("main", day)}${slot("rain", day)}</div>
        ${day.rain ? '<button class="journey-switch" data-action="activate">Regenalternative aktivieren</button>' : ""}
        <div class="journey-note"><div><h4>Tagesnotiz</h4>
          ${day.note ? '<p>' + h(day.note) + '</p>' : ""}</div>
          <button class="journey-secondary" data-action="note">${day.note ? "Notiz ändern" : "Notiz hinzufügen"}</button></div>`;
      const warning = $(".journey-storage");
      warning.hidden = !memoryOnly;
      warning.textContent = memoryOnly ? "Dauerhaftes Speichern ist hier nicht verfügbar. Änderungen gelten nur in diesem Tab." : "";
      $(".journey-status").textContent = statusText;
    }

    function slot(role, day) {
      const id = day[role];
      const plan = catalogue.get(id);
      return `<section class="journey-slot ${role}" data-slot="${role}" aria-label="${roles[role]}">${id
        ? `<h4>${roles[role]}</h4><button class="journey-plan" data-action="open" data-id="${h(id)}" ${plan ? "" : "disabled"}>${h(title(id))}<span aria-hidden="true">›</span></button>
           ${plan?.duration ? '<p>' + h(plan.duration) + '</p>' : ""}`
        : ""}
        <div class="journey-slot-actions"><button class="${id ? "journey-link" : "journey-add"}" data-action="pick" data-role="${role}"
          aria-label="${roles[role]} ${id ? "ändern" : "wählen"}">${id ? "Ändern" : roles[role] + " wählen"}</button>
          ${id ? '<button class="journey-link" data-action="move" data-role="' + role + '" aria-label="' + roles[role] + ' verschieben">Verschieben</button>' : ""}</div></section>`;
    }

    function openDialog(heading, fields, action, submit) {
      if (!dialog.open) lastTrigger = document.activeElement;
      $("#journey-dialog-title").textContent = heading;
      $(".journey-fields").innerHTML = fields;
      $(".journey-error").textContent = "";
      form.querySelector('[type="submit"]').textContent = action;
      onSubmit = submit;
      if (!dialog.open) dialog.showModal();
      else (form.querySelector("select, input, textarea") ?? form.querySelector('[type="submit"]')).focus();
    }

    function restoreFocus(trigger) {
      if (root.hidden || dialog.open) return;
      let next = trigger?.isConnected && root.contains(trigger) ? trigger : null;
      if (!next && trigger?.dataset.action) {
        const action = CSS.escape(trigger.dataset.action);
        const role = trigger.dataset.role;
        next = root.querySelector(`[data-action="${action}"]${role ? '[data-role="' + CSS.escape(role) + '"]' : ""}`);
      }
      (next ?? $("#journey-title")).focus({preventScroll: true});
    }

    function notifyChange() {
      window.dispatchEvent(new CustomEvent("journeychange", {detail: getSettings()}));
    }

    async function commit(change, message, newDate = selected) {
      const trigger = dialog.open ? lastTrigger : document.activeElement;
      let problem = "";
      function write() {
        refresh();
        const draft = JSON.parse(JSON.stringify(data));
        problem = change(draft);
        if (problem) return;
        for (const [date, day] of Object.entries(draft.days)) if (!occupied(day)) delete draft.days[date];
        if (!memoryOnly) {
          try {localStorage.setItem(storageKey, JSON.stringify(draft));} catch {memoryOnly = true;}
        }
        data = draft;
      }
      if (!memoryOnly && navigator.locks) {
        try {await navigator.locks.request(storageKey, write);}
        catch (error) {
          if (error.name !== "SecurityError") throw error;
          write();
        }
      } else write();
      if (problem) {
        if (dialog.open) $(".journey-error").textContent = problem;
        else {statusText = problem; render();}
        return;
      }
      refreshAfterDialog = false;
      if (dialog.open) dialog.close();
      rememberDay(newDate);
      statusText = message;
      render();
      restoreFocus(trigger);
      notifyChange();
    }

    function editDay(draft, date) {
      return draft.days[date] ?? (draft.days[date] = {...emptyDay});
    }

    const concurrent = "Die Planung wurde inzwischen geändert. Bitte die Auswahl erneut öffnen.";
    function schedule(id, date, role, previous) {
      if (!isDate(date) || !within(date, data) || !Object.hasOwn(roles, role)) {
        $(".journey-error").textContent = "Bitte einen Tag innerhalb des aktuellen Reisezeitraums wählen."; return;
      }
      if (id && currentDay(data, date)[other(role)] === id) {
        $(".journey-error").textContent = "Dieser Ausflug ist für diesen Tag bereits eingeplant.";
        return;
      }
      function write() {
        return commit(draft => {
          const day = currentDay(draft, date);
          if (!within(date, draft) || day[role] !== previous || (id && day[other(role)] === id)) return concurrent;
          editDay(draft, date)[role] = id;
        }, id ? "Ausflug eingeplant." : "Ausflug entfernt.", date);
      }
      if (previous && previous !== id && id) {
        openDialog("Ausflug ersetzen?", `<p>Am ${h(fullDate.format(asDate(date)))} ist «${h(title(previous))}» als ${roles[role]} eingeplant. Durch «${h(title(id))}» ersetzen?</p>`, "Ersetzen", write);
      } else return write();
    }

    function dateInput(value = selected) {
      return `<label>Reisetag<input required name="date" type="date" min="${h(data.start)}" max="${h(data.end)}" value="${h(value)}"></label>`;
    }

    const roleInput = () => '<label>Einplanen als<select name="role"><option value="main">Hauptausflug</option><option value="rain">Regenalternative</option></select></label>';

    function plan(id) {
      if (!catalogue.has(id)) return;
      const snapshot = data;
      openDialog("Für einen Tag einplanen", `<p class="journey-modal-plan">${h(title(id))}</p>${dateInput()}${roleInput()}`, "Einplanen", values => {
        const date = values.get("date"), role = values.get("role");
        return schedule(id, date, role, currentDay(snapshot, date)[role]);
      });
    }

    function choices(existing) {
      const favorites = getFavorites?.() ?? new Set();
      const option = p => `<option value="${h(p.id)}"${existing === p.id ? " selected" : ""}>${h(p.name)}</option>`;
      const group = (label, list) => list.length ? `<optgroup label="${label}">${list.map(option).join("")}</optgroup>` : "";
      return group("Merkliste", plans.filter(p => favorites.has(p.id))) + group("Weitere Ausflüge", plans.filter(p => !favorites.has(p.id)));
    }

    function pick(role) {
      const date = selected, previous = currentDay(data, date)[role];
      openDialog(roles[role] + " wählen", `<label>Ausflug<select required name="plan"><option value="">Ausflug wählen …</option>${choices(previous)}</select></label>`
        + (previous ? '<button type="button" class="journey-link" data-action="remove">Ausflug aus diesem Platz entfernen</button>' : ""),
        "Speichern", values => schedule(values.get("plan"), date, role, previous));
      const remove = form.querySelector('[data-action="remove"]');
      if (remove) remove.onclick = () => schedule("", date, role, previous);
    }

    function move(sourceRole) {
      const sourceDate = selected, snapshot = data, source = currentDay(snapshot, sourceDate)[sourceRole];
      openDialog("Ausflug verschieben", `<p class="journey-modal-plan">${h(title(source))}</p>${dateInput()}${roleInput()}`, "Weiter", values => {
        const dest = values.get("date"), destRole = values.get("role");
        if (sourceDate === dest && sourceRole === destRole) {
          $(".journey-error").textContent = "Bitte einen anderen Tag oder Platz wählen."; return;
        }
        const target = currentDay(snapshot, dest)[destRole];
        const save = () => commit(draft => {
          if (!within(sourceDate, draft) || !within(dest, draft) || currentDay(draft, sourceDate)[sourceRole] !== source || currentDay(draft, dest)[destRole] !== target) return concurrent;
          const from = editDay(draft, sourceDate), to = editDay(draft, dest);
          from[sourceRole] = target;
          to[destRole] = source;
          if ([from, to].some(day => day.main && day.main === day.rain)) return "Dieser Ausflug ist am gewählten Tag bereits eingeplant.";
        }, target ? "Ausflüge getauscht." : "Ausflug verschoben.", dest);
        if (target) openDialog("Ausflüge tauschen?", `<p>Am ${h(fullDate.format(asDate(dest)))} ist «${h(title(target))}» als ${roles[destRole]} eingeplant.</p>
          <p>«${h(title(source))}» übernimmt diesen Platz. «${h(title(target))}» wird ${roles[sourceRole]} am ${h(fullDate.format(asDate(sourceDate)))}.</p>`, "Tauschen", save);
        else return save();
      });
    }

    function settings() {
      const original = getSettings();
      const dateField = (name, label, required = "") => `<label>${label}<input type="date" name="${name}" ${required} value="${h(original[name])}"></label>`;
      const outside = Object.keys(data.days).filter(date => !within(date, data)).sort();
      openDialog("Reisedaten", `<div class="journey-settings">${dateField("start", "Anreise", "required")}${dateField("end", "Abreise", "required")}
        ${dateField("guide", "Termin mit Guide")}${dateField("car", "Mietwagen ab")}</div>`
        + (outside.length ? `<p>Gespeicherte Reisetage ausserhalb des Zeitraums: ${outside.map(d => h(fullDate.format(asDate(d)))).join(", ")}. Erweitere den Zeitraum, um sie zu öffnen.</p>` : ""),
        "Speichern", values => {
          const updated = Object.fromEntries(Object.keys(original).map(key => [key, values.get(key)]));
          if (!isDate(updated.start) || !isDate(updated.end) || updated.end < updated.start) {
            $(".journey-error").textContent = "Die Abreise muss am oder nach dem Anreisetag liegen."; return;
          }
          if ([updated.guide, updated.car].some(date => date && (!isDate(date) || !within(date, updated)))) {
            $(".journey-error").textContent = "Guide und Mietwagen bitte innerhalb des Reisezeitraums angeben oder das jeweilige Feld leeren."; return;
          }
          const hidden = Object.keys(data.days).filter(date => within(date, original) && !within(date, updated));
          const save = () => commit(draft => {
            if (Object.keys(original).some(k => draft[k] !== original[k])) return concurrent;
            Object.assign(draft, updated);
          }, "Reisedaten gespeichert.", within(selected, updated) ? selected : updated.start);
          if (hidden.length) openDialog("Reisezeitraum ändern?", `<p>Diese geplanten Tage liegen danach ausserhalb des Reisezeitraums: ${hidden.map(d => h(fullDate.format(asDate(d)))).join(", ")}. Ihre Einträge bleiben gespeichert.</p>`, "Zeitraum ändern", save);
          else return save();
        });
    }

    function getSettings() { return {start: data.start, end: data.end, guide: data.guide, car: data.car}; }

    root.addEventListener("click", event => {
      const button = event.target.closest("button[data-action]");
      if (!button || button.disabled) return;
      const {action, date, role, id} = button.dataset;
      const current = selected, day = currentDay(data, current);
      switch (action) {
        case "day":
        case "month":
          rememberDay(date); statusText = ""; render();
          $('.journey-date[aria-pressed="true"]').focus({preventScroll: true}); break;
        case "settings": settings(); break;
        case "cancel": dialog.close(); break;
        case "open": openPlan(id); break;
        case "pick": pick(role); break;
        case "move": move(role); break;
        case "activate":
          commit(draft => {
            const latest = currentDay(draft, current);
            if (!within(current, draft) || latest.main !== day.main || latest.rain !== day.rain) return concurrent;
            [latest.main, latest.rain] = [latest.rain, latest.main];
          }, "Regenalternative aktiviert."); break;
        case "note":
          openDialog("Tagesnotiz", `<label>Notiz für ${h(dayLabel.format(asDate(current)))}<textarea name="note" rows="4">${h(day.note)}</textarea></label>`, "Speichern", values =>
            commit(draft => {
              if (!within(current, draft) || currentDay(draft, current).note !== day.note) return concurrent;
              editDay(draft, current).note = values.get("note").trim();
            }, "Tagesnotiz gespeichert.", current)); break;
      }
    });

    form.addEventListener("submit", async event => {
      event.preventDefault();
      if (pending) return;
      pending = true;
      try {await onSubmit(new FormData(form));}
      finally {pending = false;}
    });

    window.addEventListener("storage", event => {
      if (event.key !== storageKey && event.key !== null) return;
      refresh();
      if (dialog.open) refreshAfterDialog = true;
      else if (!root.hidden) render();
      notifyChange();
    });
    dialog.addEventListener("close", () => {
      if (!refreshAfterDialog || dialog.open) return;
      refreshAfterDialog = false;
      if (!root.hidden) {render(); restoreFocus(lastTrigger);}
    });

    refresh();
    try {
      const last = sessionStorage.getItem(selectedKey);
      if (isDate(last) && within(last, data)) selected = last;
    } catch { /* Optional UI state. */ }
    render();
    return {show() {refresh(); render();}, plan, getSettings};
  }
  return {create};
})();
