import { useState, useCallback } from "react";

const STEPS = [
  { id: "schedule", label: "Schedule Setup" },
  { id: "academic", label: "Academic Structure" },
  { id: "subjects", label: "Subjects" },
  { id: "faculty", label: "Faculty" },
  { id: "rooms", label: "Rooms & Labs" },
  { id: "events", label: "Department Events" },
  { id: "generate", label: "Generate" },
];

const DAYS_MAP = { 1: "Mon", 2: "Tue", 3: "Wed", 4: "Thu", 5: "Fri", 6: "Sat", 7: "Sun" };

function uid() { return Math.random().toString(36).slice(2, 8); }

function Tag({ label, onRemove, color = "blue" }) {
  const colors = {
    blue: { bg: "#E6F1FB", text: "#185FA5", border: "#B5D4F4" },
    teal: { bg: "#E1F5EE", text: "#0F6E56", border: "#9FE1CB" },
    amber: { bg: "#FAEEDA", text: "#854F0B", border: "#FAC775" },
    coral: { bg: "#FAECE7", text: "#993C1D", border: "#F5C4B3" },
  };
  const c = colors[color] || colors.blue;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "2px 10px", background: c.bg, color: c.text, border: `0.5px solid ${c.border}`, borderRadius: 20, fontSize: 13, fontWeight: 500 }}>
      {label}
      {onRemove && <button onClick={onRemove} style={{ background: "none", border: "none", cursor: "pointer", color: c.text, padding: 0, lineHeight: 1, fontSize: 14 }}>×</button>}
    </span>
  );
}

function Card({ children, style }) {
  return <div style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: 12, padding: "1rem 1.25rem", ...style }}>{children}</div>;
}

function SectionTitle({ children }) {
  return <h3 style={{ fontSize: 14, fontWeight: 500, color: "var(--color-text-secondary)", textTransform: "uppercase", letterSpacing: "0.06em", margin: "0 0 0.75rem" }}>{children}</h3>;
}

function Input({ label, ...props }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      {label && <label style={{ fontSize: 13, color: "var(--color-text-secondary)" }}>{label}</label>}
      <input {...props} style={{ width: "100%", boxSizing: "border-box", ...props.style }} />
    </div>
  );
}

// ─── STEP 1: Schedule Setup ──────────────────────────────────────────────────
function ScheduleStep({ data, onChange }) {
  const [recess, setRecess] = useState(data.recesses || []);

  const addRecess = () => {
    const r = [...recess, { id: uid(), label: `Recess ${recess.length + 1}`, start: "10:30", duration: 15 }];
    setRecess(r); onChange({ ...data, recesses: r });
  };
  const updateRecess = (id, field, val) => {
    const r = recess.map(x => x.id === id ? { ...x, [field]: val } : x);
    setRecess(r); onChange({ ...data, recesses: r });
  };
  const removeRecess = id => {
    const r = recess.filter(x => x.id !== id);
    setRecess(r); onChange({ ...data, recesses: r });
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
      <Card>
        <SectionTitle>Working days</SectionTitle>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {[1,2,3,4,5,6,7].map(d => {
            const sel = (data.workingDays || [1,2,3,4,5]).includes(d);
            return (
              <button key={d} onClick={() => {
                const curr = data.workingDays || [1,2,3,4,5];
                const next = sel ? curr.filter(x => x !== d) : [...curr, d].sort();
                onChange({ ...data, workingDays: next });
              }} style={{ padding: "6px 14px", borderRadius: 8, border: `0.5px solid ${sel ? "#378ADD" : "var(--color-border-tertiary)"}`, background: sel ? "#E6F1FB" : "transparent", color: sel ? "#185FA5" : "var(--color-text-primary)", fontWeight: sel ? 500 : 400, cursor: "pointer" }}>
                {DAYS_MAP[d]}
              </button>
            );
          })}
        </div>
      </Card>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
        <Card>
          <SectionTitle>Lecture timing</SectionTitle>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <Input label="Day start time" type="time" value={data.dayStart || "09:00"} onChange={e => onChange({ ...data, dayStart: e.target.value })} />
            <Input label="Lecture duration (mins)" type="number" min={30} max={120} step={5} value={data.lectureDuration || 60} onChange={e => onChange({ ...data, lectureDuration: +e.target.value })} />
            <Input label="Lectures per day" type="number" min={1} max={12} value={data.lecturesPerDay || 6} onChange={e => onChange({ ...data, lecturesPerDay: +e.target.value })} />
            <Input label="Max lectures per faculty/day" type="number" min={1} max={8} value={data.maxFacultyPerDay || 4} onChange={e => onChange({ ...data, maxFacultyPerDay: +e.target.value })} />
          </div>
        </Card>

        <Card>
          <SectionTitle>Recesses</SectionTitle>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {recess.map(r => (
              <div key={r.id} style={{ border: "0.5px solid var(--color-border-tertiary)", borderRadius: 8, padding: "10px 12px", display: "flex", flexDirection: "column", gap: 8 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <input value={r.label} onChange={e => updateRecess(r.id, "label", e.target.value)} style={{ fontSize: 13, fontWeight: 500, border: "none", background: "transparent", color: "var(--color-text-primary)", padding: 0, width: "60%" }} />
                  <button onClick={() => removeRecess(r.id)} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--color-text-secondary)", fontSize: 16 }}>×</button>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                  <Input label="Start" type="time" value={r.start} onChange={e => updateRecess(r.id, "start", e.target.value)} />
                  <Input label="Duration (mins)" type="number" min={5} value={r.duration} onChange={e => updateRecess(r.id, "duration", +e.target.value)} />
                </div>
              </div>
            ))}
            <button onClick={addRecess} style={{ padding: "8px", borderRadius: 8, border: "0.5px dashed var(--color-border-secondary)", background: "transparent", cursor: "pointer", color: "var(--color-text-secondary)", fontSize: 13 }}>
              + Add recess
            </button>
          </div>
        </Card>
      </div>
    </div>
  );
}

// ─── STEP 2: Academic Structure ──────────────────────────────────────────────
function AcademicStep({ data, onChange }) {
  const years = data.years || [];
  const addYear = () => {
    const y = [...years, { id: uid(), name: `Year ${years.length + 1}`, shortName: ["FY","SY","TY","LY"][years.length] || `Y${years.length+1}`, divisions: 1, batches: 2 }];
    onChange({ ...data, years: y });
  };
  const updateYear = (id, field, val) => onChange({ ...data, years: years.map(y => y.id === id ? { ...y, [field]: val } : y) });
  const removeYear = id => onChange({ ...data, years: years.filter(y => y.id !== id) });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
      <p style={{ fontSize: 14, color: "var(--color-text-secondary)", margin: 0 }}>Define each year/class in your program. Batches are for lab/practical splitting only.</p>
      {years.map(y => (
        <Card key={y.id}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 100px 100px auto", gap: 12, alignItems: "end" }}>
            <Input label="Year name" value={y.name} onChange={e => updateYear(y.id, "name", e.target.value)} />
            <Input label="Short name" value={y.shortName} onChange={e => updateYear(y.id, "shortName", e.target.value)} />
            <Input label="Divisions" type="number" min={1} value={y.divisions} onChange={e => updateYear(y.id, "divisions", +e.target.value)} />
            <Input label="Lab batches" type="number" min={1} value={y.batches} onChange={e => updateYear(y.id, "batches", +e.target.value)} />
            <button onClick={() => removeYear(y.id)} style={{ background: "none", border: "none", cursor: "pointer", color: "#E24B4A", fontSize: 18, paddingBottom: 2 }}>×</button>
          </div>
        </Card>
      ))}
      <button onClick={addYear} style={{ padding: "10px", borderRadius: 8, border: "0.5px dashed var(--color-border-secondary)", background: "transparent", cursor: "pointer", color: "var(--color-text-secondary)", fontSize: 14 }}>
        + Add year / class
      </button>
    </div>
  );
}

// ─── STEP 3: Subjects ────────────────────────────────────────────────────────
function SubjectsStep({ data, onChange }) {
  const years = data.years || [];
  const subjects = data.subjects || [];

  const addSubject = (yearId) => {
    const s = [...subjects, { id: uid(), yearId, name: "", theoryHrs: 3, labHrs: 0, isElective: false }];
    onChange({ ...data, subjects: s });
  };
  const updateSubject = (id, field, val) => onChange({ ...data, subjects: subjects.map(s => s.id === id ? { ...s, [field]: val } : s) });
  const removeSubject = id => onChange({ ...data, subjects: subjects.filter(s => s.id !== id) });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
      {years.map(y => (
        <Card key={y.id}>
          <SectionTitle>{y.name} ({y.shortName}) — Subjects</SectionTitle>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {subjects.filter(s => s.yearId === y.id).map(s => (
              <div key={s.id} style={{ display: "grid", gridTemplateColumns: "2fr 90px 90px auto", gap: 10, alignItems: "end" }}>
                <Input label={s === subjects.filter(x => x.yearId === y.id)[0] ? "Subject name" : undefined} value={s.name} placeholder="e.g. Data Structures" onChange={e => updateSubject(s.id, "name", e.target.value)} />
                <Input label={s === subjects.filter(x => x.yearId === y.id)[0] ? "Theory hrs/wk" : undefined} type="number" min={0} max={20} value={s.theoryHrs} onChange={e => updateSubject(s.id, "theoryHrs", +e.target.value)} />
                <Input label={s === subjects.filter(x => x.yearId === y.id)[0] ? "Lab hrs/wk" : undefined} type="number" min={0} max={10} value={s.labHrs} onChange={e => updateSubject(s.id, "labHrs", +e.target.value)} />
                <button onClick={() => removeSubject(s.id)} style={{ background: "none", border: "none", cursor: "pointer", color: "#E24B4A", fontSize: 18 }}>×</button>
              </div>
            ))}
            <button onClick={() => addSubject(y.id)} style={{ padding: "7px", borderRadius: 8, border: "0.5px dashed var(--color-border-secondary)", background: "transparent", cursor: "pointer", color: "var(--color-text-secondary)", fontSize: 13, textAlign: "left", marginTop: 4 }}>
              + Add subject for {y.shortName}
            </button>
          </div>
        </Card>
      ))}
      {years.length === 0 && <p style={{ color: "var(--color-text-secondary)", fontSize: 14 }}>Add years in the previous step first.</p>}
    </div>
  );
}

// ─── STEP 4: Faculty ─────────────────────────────────────────────────────────
function FacultyStep({ data, onChange }) {
  const faculty = data.faculty || [];
  const subjects = data.subjects || [];

  const addFaculty = () => {
    const f = [...faculty, { id: uid(), name: "", subjectIds: [] }];
    onChange({ ...data, faculty: f });
  };
  const updateFaculty = (id, field, val) => onChange({ ...data, faculty: faculty.map(f => f.id === id ? { ...f, [field]: val } : f) });
  const removeFaculty = id => onChange({ ...data, faculty: faculty.filter(f => f.id !== id) });
  const toggleSubject = (fid, sid) => {
    const f = faculty.find(x => x.id === fid);
    const next = f.subjectIds.includes(sid) ? f.subjectIds.filter(x => x !== sid) : [...f.subjectIds, sid];
    updateFaculty(fid, "subjectIds", next);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
      <p style={{ fontSize: 14, color: "var(--color-text-secondary)", margin: 0 }}>Add faculty and assign which subjects they teach.</p>
      {faculty.map((f, i) => (
        <Card key={f.id}>
          <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: "50%", background: "#E6F1FB", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 500, color: "#185FA5", flexShrink: 0 }}>{i + 1}</div>
            <input value={f.name} onChange={e => updateFaculty(f.id, "name", e.target.value)} placeholder="Faculty name" style={{ flex: 1 }} />
            <button onClick={() => removeFaculty(f.id)} style={{ background: "none", border: "none", cursor: "pointer", color: "#E24B4A", fontSize: 18 }}>×</button>
          </div>
          <div style={{ marginLeft: 42 }}>
            <p style={{ fontSize: 12, color: "var(--color-text-secondary)", margin: "0 0 6px" }}>Subjects taught:</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {subjects.filter(s => s.name).map(s => {
                const sel = f.subjectIds.includes(s.id);
                const year = (data.years || []).find(y => y.id === s.yearId);
                return (
                  <button key={s.id} onClick={() => toggleSubject(f.id, s.id)} style={{ padding: "3px 10px", borderRadius: 20, border: `0.5px solid ${sel ? "#9FE1CB" : "var(--color-border-tertiary)"}`, background: sel ? "#E1F5EE" : "transparent", color: sel ? "#0F6E56" : "var(--color-text-secondary)", fontSize: 12, cursor: "pointer" }}>
                    {year ? `[${year.shortName}] ` : ""}{s.name}
                  </button>
                );
              })}
              {subjects.filter(s => s.name).length === 0 && <span style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>Add subjects first</span>}
            </div>
          </div>
        </Card>
      ))}
      <button onClick={addFaculty} style={{ padding: "10px", borderRadius: 8, border: "0.5px dashed var(--color-border-secondary)", background: "transparent", cursor: "pointer", color: "var(--color-text-secondary)", fontSize: 14 }}>
        + Add faculty member
      </button>
    </div>
  );
}

// ─── STEP 5: Rooms & Labs ────────────────────────────────────────────────────
function RoomsStep({ data, onChange }) {
  const rooms = data.rooms || [];
  const labs = data.labs || [];

  const addRoom = () => onChange({ ...data, rooms: [...rooms, { id: uid(), number: "", capacity: 60 }] });
  const updateRoom = (id, f, v) => onChange({ ...data, rooms: rooms.map(r => r.id === id ? { ...r, [f]: v } : r) });
  const removeRoom = id => onChange({ ...data, rooms: rooms.filter(r => r.id !== id) });

  const addLab = () => onChange({ ...data, labs: [...labs, { id: uid(), number: "", name: "" }] });
  const updateLab = (id, f, v) => onChange({ ...data, labs: labs.map(l => l.id === id ? { ...l, [f]: v } : l) });
  const removeLab = id => onChange({ ...data, labs: labs.filter(l => l.id !== id) });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
      <Card>
        <SectionTitle>Classrooms</SectionTitle>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {rooms.map((r, i) => (
            <div key={r.id} style={{ display: "grid", gridTemplateColumns: "1fr 1fr auto", gap: 10, alignItems: "end" }}>
              <Input label={i === 0 ? "Room number" : undefined} value={r.number} placeholder="e.g. 101" onChange={e => updateRoom(r.id, "number", e.target.value)} />
              <Input label={i === 0 ? "Capacity" : undefined} type="number" min={10} value={r.capacity} onChange={e => updateRoom(r.id, "capacity", +e.target.value)} />
              <button onClick={() => removeRoom(r.id)} style={{ background: "none", border: "none", cursor: "pointer", color: "#E24B4A", fontSize: 18 }}>×</button>
            </div>
          ))}
          <button onClick={addRoom} style={{ padding: "7px", borderRadius: 8, border: "0.5px dashed var(--color-border-secondary)", background: "transparent", cursor: "pointer", color: "var(--color-text-secondary)", fontSize: 13, textAlign: "left" }}>+ Add classroom</button>
        </div>
      </Card>

      <Card>
        <SectionTitle>Labs / Practical rooms</SectionTitle>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {labs.map((l, i) => (
            <div key={l.id} style={{ display: "grid", gridTemplateColumns: "1fr 1fr auto", gap: 10, alignItems: "end" }}>
              <Input label={i === 0 ? "Lab number" : undefined} value={l.number} placeholder="e.g. L01" onChange={e => updateLab(l.id, "number", e.target.value)} />
              <Input label={i === 0 ? "Lab name (optional)" : undefined} value={l.name} placeholder="e.g. Network Lab" onChange={e => updateLab(l.id, "name", e.target.value)} />
              <button onClick={() => removeLab(l.id)} style={{ background: "none", border: "none", cursor: "pointer", color: "#E24B4A", fontSize: 18 }}>×</button>
            </div>
          ))}
          <button onClick={addLab} style={{ padding: "7px", borderRadius: 8, border: "0.5px dashed var(--color-border-secondary)", background: "transparent", cursor: "pointer", color: "var(--color-text-secondary)", fontSize: 13, textAlign: "left" }}>+ Add lab</button>
        </div>
      </Card>
    </div>
  );
}

// ─── STEP 6: Events ──────────────────────────────────────────────────────────
function EventsStep({ data, onChange }) {
  const events = data.events || [];
  const addEvent = () => onChange({ ...data, events: [...events, { id: uid(), name: "", hrsPerWeek: 1, day: data.workingDays?.[0] || 1 }] });
  const update = (id, f, v) => onChange({ ...data, events: events.map(e => e.id === id ? { ...e, [f]: v } : e) });
  const remove = id => onChange({ ...data, events: events.filter(e => e.id !== id) });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
      <p style={{ fontSize: 14, color: "var(--color-text-secondary)", margin: 0 }}>Department-level events that block time across all classes (assembly, seminars, etc.).</p>
      {events.map((e, i) => (
        <Card key={e.id}>
          <div style={{ display: "grid", gridTemplateColumns: "2fr 80px 80px auto", gap: 10, alignItems: "end" }}>
            <Input label={i === 0 ? "Event name" : undefined} value={e.name} placeholder="e.g. Weekly Assembly" onChange={ev => update(e.id, "name", ev.target.value)} />
            <Input label={i === 0 ? "Hrs/week" : undefined} type="number" min={1} value={e.hrsPerWeek} onChange={ev => update(e.id, "hrsPerWeek", +ev.target.value)} />
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              {i === 0 && <label style={{ fontSize: 13, color: "var(--color-text-secondary)" }}>Preferred day</label>}
              <select value={e.day} onChange={ev => update(e.id, "day", +ev.target.value)} style={{ height: 36, borderRadius: 8, border: "0.5px solid var(--color-border-tertiary)", background: "var(--color-background-primary)", color: "var(--color-text-primary)", padding: "0 8px" }}>
                {(data.workingDays || [1,2,3,4,5]).map(d => <option key={d} value={d}>{DAYS_MAP[d]}</option>)}
              </select>
            </div>
            <button onClick={() => remove(e.id)} style={{ background: "none", border: "none", cursor: "pointer", color: "#E24B4A", fontSize: 18 }}>×</button>
          </div>
        </Card>
      ))}
      <button onClick={addEvent} style={{ padding: "10px", borderRadius: 8, border: "0.5px dashed var(--color-border-secondary)", background: "transparent", cursor: "pointer", color: "var(--color-text-secondary)", fontSize: 14 }}>
        + Add department event
      </button>
    </div>
  );
}

// ─── TIMETABLE ENGINE ────────────────────────────────────────────────────────
function generateTimetable(cfg) {
  const { workingDays = [1,2,3,4,5], dayStart = "09:00", lectureDuration = 60,
    lecturesPerDay = 6, maxFacultyPerDay = 4, recesses = [], years = [],
    subjects = [], faculty = [], rooms = [], labs = [], events = [] } = cfg;

  // Build time slots
  const toMins = t => { const [h,m] = t.split(":").map(Number); return h*60+m; };
  const toTime = m => `${String(Math.floor(m/60)).padStart(2,"0")}:${String(m%60).padStart(2,"0")}`;

  const recessTimes = recesses.map(r => ({ start: toMins(r.start), end: toMins(r.start) + r.duration, label: r.label }));

  let slots = [];
  let cur = toMins(dayStart);
  while (slots.length < lecturesPerDay) {
    const hit = recessTimes.find(r => cur >= r.start && cur < r.end);
    if (hit) { slots.push({ type: "recess", label: hit.label, start: toTime(hit.start), end: toTime(hit.end) }); cur = hit.end; continue; }
    slots.push({ type: "lecture", index: slots.filter(s => s.type === "lecture").length, start: toTime(cur), end: toTime(cur + lectureDuration) });
    cur += lectureDuration;
    const nextHit = recessTimes.find(r => cur >= r.start && cur < r.end);
    if (nextHit && !slots.some(s => s.label === nextHit.label)) {
      slots.push({ type: "recess", label: nextHit.label, start: toTime(nextHit.start), end: toTime(nextHit.end) });
      cur = nextHit.end;
    }
  }

  // For each year+division, build a weekly grid
  const timetables = {};
  const facultyLoad = {}; // fid -> { [day]: count, total: count }
  const roomUsage = {}; // roomId -> { [day][slotIdx]: bool }
  const labUsage = {}; // labId -> { [day][slotIdx]: bool }
  const facultyUsage = {}; // fid -> { [day][slotIdx]: bool }

  faculty.forEach(f => { facultyLoad[f.id] = { total: 0 }; workingDays.forEach(d => { facultyLoad[f.id][d] = 0; }); });
  rooms.forEach(r => { roomUsage[r.id] = {}; workingDays.forEach(d => { roomUsage[r.id][d] = {}; }); });
  labs.forEach(l => { labUsage[l.id] = {}; workingDays.forEach(d => { labUsage[l.id][d] = {}; }); });
  faculty.forEach(f => { facultyUsage[f.id] = {}; workingDays.forEach(d => { facultyUsage[f.id][d] = {}; }); });

  const lectureSlots = slots.filter(s => s.type === "lecture").map((s, i) => ({ ...s, slotIdx: i }));

  const canAssignFaculty = (fid, day, slotIdx) =>
    !facultyUsage[fid]?.[day]?.[slotIdx] && (facultyLoad[fid]?.[day] || 0) < maxFacultyPerDay;

  const canAssignRoom = (rid, day, slotIdx) => !roomUsage[rid]?.[day]?.[slotIdx];
  const canAssignLab = (lid, day, slotIdx) => !labUsage[lid]?.[day]?.[slotIdx];

  const assignFaculty = (fid, day, slotIdx) => {
    if (!facultyUsage[fid][day]) facultyUsage[fid][day] = {};
    facultyUsage[fid][day][slotIdx] = true;
    facultyLoad[fid][day] = (facultyLoad[fid][day] || 0) + 1;
    facultyLoad[fid].total++;
  };
  const assignRoom = (rid, day, slotIdx) => { roomUsage[rid][day][slotIdx] = true; };
  const assignLab = (lid, day, slotIdx) => { labUsage[lid][day][slotIdx] = true; };

  years.forEach(y => {
    for (let div = 1; div <= (y.divisions || 1); div++) {
      const key = `${y.id}-${div}`;
      const grid = {}; // day -> slotIdx -> entry
      workingDays.forEach(d => { grid[d] = {}; });

      const yearSubjects = subjects.filter(s => s.yearId === y.id && s.name);

      // Place department events first
      events.forEach(ev => {
        const day = workingDays.includes(ev.day) ? ev.day : workingDays[0];
        for (let h = 0; h < (ev.hrsPerWeek || 1) && h < lectureSlots.length; h++) {
          const slot = lectureSlots[h];
          if (!grid[day][slot.slotIdx]) grid[day][slot.slotIdx] = { type: "event", label: ev.name, color: "amber" };
        }
      });

      // Collect theory allocations
      const theoryNeeds = []; // { subject, hrs }
      yearSubjects.forEach(s => {
        for (let h = 0; h < s.theoryHrs; h++) theoryNeeds.push({ subject: s, type: "theory" });
        if (s.labHrs > 0) {
          for (let b = 1; b <= y.batches; b++) theoryNeeds.push({ subject: s, type: "lab", batch: b });
        }
      });

      // Shuffle for variety
      for (let i = theoryNeeds.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [theoryNeeds[i], theoryNeeds[j]] = [theoryNeeds[j], theoryNeeds[i]];
      }

      // Try to place each need
      theoryNeeds.forEach(need => {
        const { subject, type, batch } = need;
        // Find faculty for this subject
        const availFaculty = faculty.filter(f => f.subjectIds.includes(subject.id));
        if (availFaculty.length === 0) return;

        // Sort faculty by load (least loaded first)
        availFaculty.sort((a, b) => (facultyLoad[a.id]?.total || 0) - (facultyLoad[b.id]?.total || 0));

        if (type === "lab") {
          // Lab: place 2 consecutive slots
          for (const day of workingDays) {
            let placed = false;
            for (let si = 0; si < lectureSlots.length - 1; si++) {
              const s1 = lectureSlots[si], s2 = lectureSlots[si + 1];
              if (grid[day][s1.slotIdx] || grid[day][s2.slotIdx]) continue;
              const fac = availFaculty.find(f => canAssignFaculty(f.id, day, s1.slotIdx) && canAssignFaculty(f.id, day, s2.slotIdx));
              if (!fac) continue;
              const lab = labs.find(l => canAssignLab(l.id, day, s1.slotIdx) && canAssignLab(l.id, day, s2.slotIdx));
              if (!lab) continue;

              const entry = { type: "lab", label: subject.name, faculty: fac.name, room: lab.number + (lab.name ? ` (${lab.name})` : ""), batch: `B${batch}`, color: "teal" };
              grid[day][s1.slotIdx] = entry;
              grid[day][s2.slotIdx] = { ...entry, label: subject.name + " (cont.)" };
              assignFaculty(fac.id, day, s1.slotIdx);
              assignFaculty(fac.id, day, s2.slotIdx);
              assignLab(lab.id, day, s1.slotIdx);
              assignLab(lab.id, day, s2.slotIdx);
              placed = true;
              break;
            }
            if (placed) break;
          }
        } else {
          // Theory: single slot, avoid 3 consecutive same-subject
          for (const day of workingDays) {
            let placed = false;
            for (const slot of lectureSlots) {
              if (grid[day][slot.slotIdx]) continue;
              const fac = availFaculty.find(f => canAssignFaculty(f.id, day, slot.slotIdx));
              if (!fac) continue;
              const room = rooms.find(r => canAssignRoom(r.id, day, slot.slotIdx));
              if (!room) continue;

              // Check consecutive limit
              const consec = [slot.slotIdx - 1, slot.slotIdx - 2].filter(idx => grid[day][idx]?.faculty === fac.name).length;
              if (consec >= 3) continue;

              grid[day][slot.slotIdx] = { type: "theory", label: subject.name, faculty: fac.name, room: room.number, color: "blue" };
              assignFaculty(fac.id, day, slot.slotIdx);
              assignRoom(room.id, day, slot.slotIdx);
              placed = true;
              break;
            }
            if (placed) break;
          }
        }
      });

      timetables[key] = { yearName: y.name, shortName: y.shortName, division: div, grid, slots, lectureSlots };
    }
  });

  return { timetables, facultyLoad, slots, lectureSlots };
}

// ─── TIMETABLE DISPLAY ───────────────────────────────────────────────────────
const COLORS = {
  blue: { bg: "#E6F1FB", text: "#185FA5", border: "#B5D4F4" },
  teal: { bg: "#E1F5EE", text: "#0F6E56", border: "#9FE1CB" },
  amber: { bg: "#FAEEDA", text: "#854F0B", border: "#FAC775" },
  coral: { bg: "#FAECE7", text: "#993C1D", border: "#F5C4B3" },
};

function TimetableDisplay({ result, cfg }) {
  const [active, setActive] = useState(Object.keys(result.timetables)[0]);
  const timetables = result.timetables;
  const keys = Object.keys(timetables);

  const tt = timetables[active];
  if (!tt) return null;

  const allSlots = tt.slots;
  const days = cfg.workingDays || [1,2,3,4,5];

  return (
    <div>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: "1rem" }}>
        {keys.map(k => {
          const t = timetables[k];
          return (
            <button key={k} onClick={() => setActive(k)} style={{ padding: "5px 14px", borderRadius: 20, border: `0.5px solid ${active === k ? "#378ADD" : "var(--color-border-tertiary)"}`, background: active === k ? "#E6F1FB" : "transparent", color: active === k ? "#185FA5" : "var(--color-text-secondary)", fontSize: 13, fontWeight: active === k ? 500 : 400, cursor: "pointer" }}>
              {t.shortName} Div {t.division}
            </button>
          );
        })}
      </div>

      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", tableLayout: "fixed", minWidth: 600 }}>
          <thead>
            <tr>
              <th style={{ width: 72, padding: "8px 6px", fontSize: 12, color: "var(--color-text-secondary)", fontWeight: 500, borderBottom: "0.5px solid var(--color-border-tertiary)", textAlign: "left" }}>Time</th>
              {days.map(d => (
                <th key={d} style={{ padding: "8px 6px", fontSize: 12, color: "var(--color-text-secondary)", fontWeight: 500, borderBottom: "0.5px solid var(--color-border-tertiary)", textAlign: "center" }}>{DAYS_MAP[d]}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {allSlots.map((slot, i) => {
              if (slot.type === "recess") {
                return (
                  <tr key={i}>
                    <td style={{ fontSize: 11, color: "var(--color-text-secondary)", padding: "4px 6px", borderBottom: "0.5px solid var(--color-border-tertiary)" }}>{slot.start}</td>
                    <td colSpan={days.length} style={{ padding: "4px 6px", borderBottom: "0.5px solid var(--color-border-tertiary)", fontSize: 12, color: "var(--color-text-secondary)", textAlign: "center", background: "var(--color-background-secondary)", fontStyle: "italic" }}>
                      {slot.label} ({slot.start}–{slot.end})
                    </td>
                  </tr>
                );
              }
              return (
                <tr key={i}>
                  <td style={{ fontSize: 11, color: "var(--color-text-secondary)", padding: "6px 6px", borderBottom: "0.5px solid var(--color-border-tertiary)", verticalAlign: "top" }}>
                    {slot.start}<br /><span style={{ fontSize: 10 }}>{slot.end}</span>
                  </td>
                  {days.map(d => {
                    const entry = tt.grid[d]?.[slot.slotIdx];
                    if (!entry) return (
                      <td key={d} style={{ padding: "6px 4px", borderBottom: "0.5px solid var(--color-border-tertiary)", verticalAlign: "top" }}>
                        <div style={{ height: 60, display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <span style={{ fontSize: 18, color: "var(--color-border-tertiary)" }}>—</span>
                        </div>
                      </td>
                    );
                    const c = COLORS[entry.color] || COLORS.blue;
                    return (
                      <td key={d} style={{ padding: "4px", borderBottom: "0.5px solid var(--color-border-tertiary)", verticalAlign: "top" }}>
                        <div style={{ background: c.bg, border: `0.5px solid ${c.border}`, borderRadius: 6, padding: "5px 7px", minHeight: 54 }}>
                          <div style={{ fontSize: 12, fontWeight: 500, color: c.text, lineHeight: 1.3 }}>{entry.label}</div>
                          {entry.faculty && <div style={{ fontSize: 11, color: c.text, opacity: 0.85, marginTop: 2 }}>{entry.faculty}</div>}
                          <div style={{ display: "flex", gap: 4, marginTop: 3, flexWrap: "wrap" }}>
                            {entry.room && <span style={{ fontSize: 10, background: "rgba(255,255,255,0.6)", padding: "1px 5px", borderRadius: 4, color: c.text }}>{entry.room}</span>}
                            {entry.batch && <span style={{ fontSize: 10, background: "rgba(255,255,255,0.6)", padding: "1px 5px", borderRadius: 4, color: c.text }}>{entry.batch}</span>}
                          </div>
                        </div>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div style={{ marginTop: "1.5rem" }}>
        <SectionTitle>Faculty workload summary</SectionTitle>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 8 }}>
          {cfg.faculty?.map(f => {
            const load = result.facultyLoad[f.id] || {};
            const total = load.total || 0;
            return (
              <div key={f.id} style={{ background: "var(--color-background-secondary)", borderRadius: 8, padding: "10px 12px" }}>
                <div style={{ fontSize: 13, fontWeight: 500 }}>{f.name || "Unnamed"}</div>
                <div style={{ fontSize: 12, color: "var(--color-text-secondary)", marginTop: 2 }}>{total} lecture{total !== 1 ? "s" : ""}/week</div>
                <div style={{ marginTop: 6, display: "flex", gap: 4, flexWrap: "wrap" }}>
                  {(cfg.workingDays || []).map(d => (
                    <span key={d} style={{ fontSize: 10, padding: "2px 6px", borderRadius: 4, background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", color: "var(--color-text-secondary)" }}>
                      {DAYS_MAP[d]}: {load[d] || 0}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ marginTop: "1rem", display: "flex", gap: 12, flexWrap: "wrap" }}>
        {[["blue","Theory"],["teal","Lab/Practical"],["amber","Event"]].map(([c,l]) => (
          <div key={c} style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <div style={{ width: 12, height: 12, background: COLORS[c].bg, border: `0.5px solid ${COLORS[c].border}`, borderRadius: 3 }} />
            <span style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>{l}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── MAIN APP ────────────────────────────────────────────────────────────────
export default function App() {
  const [step, setStep] = useState(0);
  const [cfg, setCfg] = useState({
    workingDays: [1,2,3,4,5], dayStart: "09:00", lectureDuration: 60,
    lecturesPerDay: 6, maxFacultyPerDay: 4, recesses: [],
    years: [], subjects: [], faculty: [], rooms: [], labs: [], events: []
  });
  const [result, setResult] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");

  const handleGenerate = () => {
    setError("");
    if (!cfg.years.length) { setError("Add at least one year."); return; }
    if (!cfg.faculty.length) { setError("Add at least one faculty member."); return; }
    if (!cfg.rooms.length && !cfg.labs.length) { setError("Add at least one room or lab."); return; }
    setGenerating(true);
    setTimeout(() => {
      try {
        const r = generateTimetable(cfg);
        setResult(r);
        setStep(6);
      } catch (e) { setError("Generation failed: " + e.message); }
      setGenerating(false);
    }, 600);
  };

  const STEP_COMPONENTS = [
    <ScheduleStep data={cfg} onChange={setCfg} />,
    <AcademicStep data={cfg} onChange={setCfg} />,
    <SubjectsStep data={cfg} onChange={setCfg} />,
    <FacultyStep data={cfg} onChange={setCfg} />,
    <RoomsStep data={cfg} onChange={setCfg} />,
    <EventsStep data={cfg} onChange={setCfg} />,
  ];

  return (
    <div style={{ padding: "1.5rem 0", maxWidth: 760, margin: "0 auto" }}>
      <h2 style={{ fontSize: 22, fontWeight: 500, margin: "0 0 0.25rem" }}>Master timetable generator</h2>
      <p style={{ fontSize: 14, color: "var(--color-text-secondary)", margin: "0 0 1.5rem" }}>Configure your department's structure and generate a conflict-free weekly schedule.</p>

      {/* Progress */}
      <div style={{ display: "flex", gap: 0, marginBottom: "1.75rem", overflowX: "auto" }}>
        {STEPS.map((s, i) => (
          <div key={s.id} style={{ display: "flex", alignItems: "center", flexShrink: 0 }}>
            <button onClick={() => { if (i < step || result) setStep(i); }} style={{
              display: "flex", alignItems: "center", gap: 6, padding: "6px 10px",
              background: step === i ? "#E6F1FB" : "transparent",
              border: step === i ? "0.5px solid #B5D4F4" : "0.5px solid transparent",
              borderRadius: 20, cursor: i <= step || result ? "pointer" : "default",
              color: step === i ? "#185FA5" : i < step ? "var(--color-text-secondary)" : "var(--color-text-secondary)",
              opacity: i > step && !result ? 0.45 : 1
            }}>
              <span style={{ width: 18, height: 18, borderRadius: "50%", background: i < step || (i === 6 && result) ? "#9FE1CB" : step === i ? "#378ADD" : "var(--color-background-secondary)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 500, color: i < step ? "#0F6E56" : step === i ? "#fff" : "var(--color-text-secondary)", flexShrink: 0 }}>
                {i < step || (i === 6 && result) ? "✓" : i + 1}
              </span>
              <span style={{ fontSize: 12, whiteSpace: "nowrap" }}>{s.label}</span>
            </button>
            {i < STEPS.length - 1 && <div style={{ width: 16, height: 1, background: "var(--color-border-tertiary)", flexShrink: 0 }} />}
          </div>
        ))}
      </div>

      {/* Step content */}
      {step < 6 && (
        <div>
          <h3 style={{ fontSize: 16, fontWeight: 500, margin: "0 0 1rem" }}>{STEPS[step].label}</h3>
          {STEP_COMPONENTS[step]}

          {error && <p style={{ color: "#E24B4A", fontSize: 13, marginTop: 12 }}>{error}</p>}

          <div style={{ display: "flex", gap: 10, marginTop: "1.5rem", justifyContent: "space-between" }}>
            <button onClick={() => setStep(s => Math.max(0, s - 1))} disabled={step === 0} style={{ padding: "8px 18px", borderRadius: 8, border: "0.5px solid var(--color-border-secondary)", background: "transparent", cursor: step === 0 ? "not-allowed" : "pointer", opacity: step === 0 ? 0.4 : 1, color: "var(--color-text-primary)" }}>
              ← Back
            </button>
            <div style={{ display: "flex", gap: 10 }}>
              {step === 5 ? (
                <button onClick={handleGenerate} disabled={generating} style={{ padding: "8px 22px", borderRadius: 8, border: "0.5px solid #9FE1CB", background: "#E1F5EE", cursor: "pointer", color: "#0F6E56", fontWeight: 500 }}>
                  {generating ? "Generating…" : "Generate timetable ↗"}
                </button>
              ) : (
                <button onClick={() => setStep(s => Math.min(5, s + 1))} style={{ padding: "8px 22px", borderRadius: 8, border: "0.5px solid #B5D4F4", background: "#E6F1FB", cursor: "pointer", color: "#185FA5", fontWeight: 500 }}>
                  Next →
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {step === 6 && result && (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
            <h3 style={{ fontSize: 16, fontWeight: 500, margin: 0 }}>Generated timetable</h3>
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={() => { setResult(null); handleGenerate(); }} style={{ padding: "6px 14px", borderRadius: 8, border: "0.5px solid var(--color-border-secondary)", background: "transparent", cursor: "pointer", color: "var(--color-text-secondary)", fontSize: 13 }}>
                Regenerate
              </button>
              <button onClick={() => setStep(0)} style={{ padding: "6px 14px", borderRadius: 8, border: "0.5px solid var(--color-border-secondary)", background: "transparent", cursor: "pointer", color: "var(--color-text-secondary)", fontSize: 13 }}>
                Edit inputs
              </button>
            </div>
          </div>
          <TimetableDisplay result={result} cfg={cfg} />
        </div>
      )}
    </div>
  );
}
