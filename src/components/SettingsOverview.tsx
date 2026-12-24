"use client";

import { useState } from "react";

type Me = {
  first_name: string;
  last_name: string;
  username: string;
  email: string;
  gender: string;
  birthday: string | null;
  page_link: string;
  description: string;
  location: string;
  profile_picture: string;
};

const months = [
  "January","February","March","April","May","June","July","August","September","October","November","December",
];

export function SettingsOverview({
  me,
  interests,
  countries,
}: {
  me: Me;
  interests: string;
  countries: string[];
}) {
  const [gender, setGender] = useState(me.gender);
  const b = me.birthday ? new Date(me.birthday) : null;
  return (
    <form className="form" action="/api/settings" method="post" encType="multipart/form-data">
      <input type="hidden" name="tab" value="overview" />
      <div className="two-col">
        <div>
          <img src={me.profile_picture} alt="" style={{ width: 120, height: 120, objectFit: "cover" }} />
          <input type="file" name="profile_picture" accept="image/jpeg,image/png,image/gif,image/webp" />
          <label>Name</label>
          <div className="row2">
            <input name="first_name" defaultValue={me.first_name} />
            <input name="last_name" defaultValue={me.last_name} />
          </div>
          <label>Username / Page name</label>
          <input name="page_name" defaultValue={me.username} />
          <label>Your email address</label>
          <input name="email" defaultValue={me.email} />
          <label>Password</label>
          <input name="password" defaultValue="Change" />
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
            <select name="date_day" defaultValue={b ? b.getUTCDate() : 1}>
              {Array.from({ length: 31 }, (_, i) => (
                <option key={i + 1}>{i + 1}</option>
              ))}
            </select>
            <select name="date_month" defaultValue={b ? months[b.getUTCMonth()] : "January"}>
              {months.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
            <select name="date_year" defaultValue={b ? b.getUTCFullYear() : 1990}>
              {Array.from({ length: 80 }, (_, i) => 2026 - i).map((y) => (
                <option key={y}>{y}</option>
              ))}
            </select>
          </div>
          <label>Interests</label>
          <input name="interests" defaultValue={interests} placeholder="music, memes, forum" />
          <label>Work and Education</label>
          <input name="work_education" placeholder="Add your work or education" />
        </div>
        <div>
          <label>Page link</label>
          <input name="page_link" defaultValue={me.page_link} />
          <label>Description</label>
          <textarea name="description" defaultValue={me.description} />
          <label>Mobile phone</label>
          <input name="phone" placeholder="Example: +447424175428" />
          <label>Location</label>
          <select name="location" defaultValue={me.location}>
            {countries.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <button className="btn" type="submit" style={{ marginTop: 16 }}>
            Save
          </button>
        </div>
      </div>
    </form>
  );
}

export function AccountDanger() {
  return (
    <div className="row2" style={{ marginTop: 24, maxWidth: 360 }}>
      <form action="/api/settings" method="post">
        <input type="hidden" name="tab" value="hide" />
        <button className="btn grey" type="submit">
          Hide account
        </button>
      </form>
      <form action="/api/settings" method="post">
        <input type="hidden" name="tab" value="close" />
        <button className="btn grey" type="submit">
          Close account
        </button>
      </form>
    </div>
  );
}
