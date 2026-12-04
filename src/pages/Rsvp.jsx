import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AcceptForm from "../components/AcceptForm";
import DeclineForm from "../components/DeclineForm";
import FindPass from "../components/FindPass";
import Pass from "../components/Pass";
import { DEADLINE } from "../data/content";
import { findByPhone } from "../lib/api";
import { clearSavedPass, loadSavedPass, savePass } from "../lib/savedPass";
import { body, btn, choice, display } from "../lib/styles";

export default function Rsvp() {
  const [mode, setMode] = useState(null); // null | "yes" | "no"
  // Someone who already has a pass on this device sees it straight away, not the form.
  const [result, setResult] = useState(() => {
    const saved = loadSavedPass();
    return saved ? { type: "pass", guest: saved.guest, returning: true } : null;
  }); // { type: "pass" | "declined", guest, returning }

  // ...and we quietly check with the server that the pass is still valid.
  useEffect(() => {
    const saved = loadSavedPass();
    if (!saved) return;
    findByPhone(saved.phone)
      .then((g) => {
        if (g.attending === "yes") { savePass(saved.phone, g); setResult({ type: "pass", guest: g, returning: true }); }
        else { clearSavedPass(); setResult(null); }
      })
      .catch((e) => { if (e.status === 404) { clearSavedPass(); setResult(null); } }); // offline: keep showing the saved pass
  }, []);

  // guest.phone (when given) is only used to remember the pass on this device.
  const show = (guest, returning = true) => {
    const { phone, already, ...pub } = guest;
    if (pub.attending === "yes") {
      if (phone) savePass(phone, pub);
      setResult({ type: "pass", guest: pub, returning });
    } else setResult({ type: "declined", guest: pub });
  };

  const notYou = () => { clearSavedPass(); setResult(null); setMode(null); };
  const first = result?.guest.name.split(" ")[0];

  if (result?.type === "pass")
    return (
      <section className="px-5 pb-20 pt-32 text-center">
        <h1 className={`${display} text-5xl`}>{result.returning ? `Welcome back, ${first}.` : `See you in Owerri, ${first}.`}</h1>
        <p className={`${body} mx-auto mb-12 mt-3 max-w-md text-[#4A4458]/70`}>
          {result.returning ? "Here is your pass. You can download it again anytime." : "Your pass is ready. Download it and keep it on your phone."}
        </p>
        <Pass guest={result.guest} />
        <div className={`${body} mt-8 flex flex-col items-center gap-4 print:hidden`}>
          <Link to="/" className={btn}>Back to the invitation</Link>
          <button type="button" onClick={notYou} className="text-sm text-[#4A4458]/70 underline underline-offset-4 hover:text-[#4A4458]">
            Not you? Use a different phone number
          </button>
        </div>
        <FindPass onFound={(g) => show(g, true)} />
      </section>
    );

  if (result?.type === "declined")
    return (
      <section className="px-5 pb-20 pt-32 text-center">
        <h1 className={`${display} text-5xl`}>Thank you, {first}.</h1>
        <p className={`${body} mx-auto mt-4 max-w-md text-[#4A4458]/70`}>Your warm wishes mean the world to us. We'll be thinking of you on the day.</p>
        <button onClick={() => setResult(null)} className={`${body} mt-10 text-sm underline underline-offset-4`}>Back to RSVP</button>
      </section>
    );

  return (
    <section className="px-5 pb-20 pt-32 text-center">
      <p className={`${body} text-sm text-[#8a6d2f]`}>Kindly respond on or before {DEADLINE}</p>
      <h1 className={`${display} mt-3 text-5xl`}>Will you be joining us?</h1>
      <div className={`${body} mx-auto mt-10 grid max-w-lg grid-cols-2 gap-3`} role="group" aria-label="Attendance">
        {[["yes", "Joyfully Accept"], ["no", "Regretfully Decline"]].map(([v, label]) => (
          <button type="button" key={v} aria-pressed={mode === v} onClick={() => setMode(v)} className={choice(mode === v)}>{label}</button>
        ))}
      </div>
      {mode === "yes" && <AcceptForm onDone={(g) => show(g, !!g.already)} onFound={(g) => show(g, true)} />}
      {mode === "no" && <DeclineForm onDone={(g) => show(g)} />}
    </section>
  );
}