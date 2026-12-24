"use client";

import { useMemo, useState } from "react";
import { passwordIssues, passwordStrength } from "@/lib/clientPass";

const months = [
  "January","February","March","April","May","June","July","August","September","October","November","December",
];
const countries = [
  "Lithuania","United Kingdom","United States","Germany","France","Canada","Japan","Turkey","Brazil","Australia","Internet",
];

export function RegisterForm({ captcha }: { captcha: string }) {
  const [nick, setNick] = useState("");
  const [link, setLink] = useState("");
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [rep, setRep] = useState("");
  const [gender, setGender] = useState("");
  const [code, setCode] = useState(captcha);
  const arts = useMemo(
    () => Array.from({ length: 8 }, (_, i) => `hsl(${i * 40} 70% 45%)`),
    [],
  );

  return (
    <form className="form" action="/api/auth/register" method="post">
      <h3>Create Account</h3>
      <label>Name</label>
      <div className="row2">
        <input name="first_name" placeholder="First" required />
        <input name="last_name" placeholder="Last" required />
      </div>
      <label>Username / Page name</label>
      <input name="nickname" value={nick} onChange={(e) => setNick(e.target.value)} placeholder="Example: Epic Network" />
      <p className={nick ? "hint ok" : "hint"}>{nick ? "Ok" : ""}</p>
      <label>Page link</label>
      <input
        name="page_link"
        value={link}
        onChange={(e) => setLink(e.target.value)}
        placeholder="http://www.epicnetwork.com/"
      />
      <p className="hint">{link ? "Ok" : ""}</p>
      <label>Your email address</label>
      <input name="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Example: epicnetwork@epicnetwork.com" />
      <p className={email.includes("@") && !email.includes(" ") ? "hint ok" : "hint"}>{email ? (email.includes("@") && !email.includes(" ") ? "Ok" : "The email address you have entered is invalid") : ""}</p>
      <label>Password</label>
      <div className="row2">
        <input name="password" type="password" value={pass} onChange={(e) => setPass(e.target.value)} placeholder="Choose a password" />
        <input name="password_repeat" type="password" value={rep} onChange={(e) => setRep(e.target.value)} placeholder="Re-type password" />
      </div>
      <div className="hint">
        Password strength <b>{passwordStrength(pass)}</b>
        {pass && passwordIssues(pass) ? ` — ${passwordIssues(pass)}` : ""}
        {rep ? (pass === rep ? " — Passwords match" : " — Passwords don’t match") : ""}
      </div>
      <label>Gender</label>
      <div className="gender">
        <button type="button" className={`male ${gender === "male" ? "active" : ""}`} onClick={() => setGender("male")}>
          Male
        </button>
        <button type="button" className={`female ${gender === "female" ? "active" : ""}`} onClick={() => setGender("female")}>
          Female
        </button>
      </div>
      <input type="hidden" name="gender" value={gender} />
      <label>Birth date</label>
      <div className="row2" style={{ gridTemplateColumns: "1fr 1fr 1fr" }}>
        <select name="date_day">{Array.from({ length: 31 }, (_, i) => <option key={i+1}>{i + 1}</option>)}</select>
        <select name="date_month">{months.map((m) => <option key={m}>{m}</option>)}</select>
        <select name="date_year">{Array.from({ length: 80 }, (_, i) => 2026 - i).map((y) => <option key={y}>{y}</option>)}</select>
      </div>
      <label>Upload your artwork</label>
      <div className="row2">
        <div style={{ height: 120, background: "#d9d9d9" }} />
        <div>
          <input type="file" name="artwork" />
          <p>Or choose one of these</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 28px)", gap: 4 }}>
            {arts.map((c) => (
              <div key={c} style={{ width: 28, height: 28, background: c }} />
            ))}
          </div>
        </div>
      </div>
      <label>Location</label>
      <select name="location">{countries.map((c) => <option key={c}>{c}</option>)}</select>
      <label>Robot or Human?</label>
      <div className="captcha">
        <div className="code">{code}</div>
        <input name="captcha" placeholder="Enter the characters you see." />
        <input type="hidden" name="captcha_ok" value={code} />
        <button type="button" onClick={() => setCode(String(Math.floor(1000 + Math.random() * 9000)))}>
          Replay
        </button>
      </div>
      <label className="check">
        <input type="checkbox" name="terms" /> I agree to the Terms of Use and Privacy Policy
      </label>
      <label className="check">
        <input type="checkbox" name="newsletter" /> Get EpicNetwork news & updates by email
      </label>
      {pass && passwordIssues(pass) && <p className="hint bad">{passwordIssues(pass)} — need 6 letters and 1 number, no spaces or symbols</p>}
      <button className="btn" type="submit" disabled={Boolean(pass && passwordIssues(pass))}>
        Create Account
      </button>
    </form>
  );
}
