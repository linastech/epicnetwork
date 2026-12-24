"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { GENRES, KEYS, MEME_CATS } from "@/lib/constants";

export function UploadClient({ error, notice }: { error?: string; notice: string }) {
  const [kind, setKind] = useState<"pick" | "track" | "meme">("pick");
  const [more, setMore] = useState(false);
  const [full, setFull] = useState("");
  const [genre, setGenre] = useState("");
  const [genreOpen, setGenreOpen] = useState(false);
  const [fileName, setFileName] = useState("");
  const matches = useMemo(
    () => GENRES.filter((g) => g.toLowerCase().includes(genre.toLowerCase())).slice(0, 8),
    [genre],
  );

  if (kind === "pick") {
    return (
      <div>
        <h3>Upload your music or memes</h3>
        <p>
          {notice}{" "}
          <button type="button" className="linkish" onClick={() => setMore((v) => !v)}>
            (Show more)
          </button>
        </p>
        {more && (
          <p className="hint">
            By uploading to EpicNetwork, you represent that your sounds and any related content you upload complies with
            the Terms of Use and that you are authorised to publish this content. If you upload content that infringes
            any third party rights, you risk having your account terminated.
          </p>
        )}
        {error === "required" && <p className="hint bad">Title and artist are required</p>}
        {error === "type" && <p className="hint bad">That file type is not allowed</p>}
        {error === "size" && <p className="hint bad">That file is too large</p>}
        {error === "limit" && <p className="hint bad">You have reached the upload limit</p>}
        <div className="upload-choice">
          <label>
            Select your files
            <input
              type="file"
              accept="audio/wav,audio/mpeg,audio/ogg,image/jpeg,image/png,image/gif,image/webp"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                setFileName(f.name);
                setKind(f.type.startsWith("image/") ? "meme" : "track");
              }}
            />
          </label>
        </div>
      </div>
    );
  }

  if (kind === "meme") {
    return (
      <form className="form" action="/api/upload/meme" method="post" encType="multipart/form-data">
        <h3>{full || fileName || "Meme"}</h3>
        <p className="hint">Link will be generated after save: http://www.epicnetwork.com/meme/…</p>
        <input type="file" name="file" accept="image/jpeg,image/png,image/gif,image/webp" />
        <input name="title" placeholder="Meme title" required onChange={(e) => setFull(e.target.value)} />
        <textarea name="description" placeholder="Description" />
        <input name="tags" placeholder="Tags" />
        <select name="category">
          {MEME_CATS.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <label>Download</label>
        <select name="downloadable" defaultValue="false">
          <option value="false">No</option>
          <option value="true">Yes</option>
        </select>
        <select name="privacy" defaultValue="public">
          <option value="friends">Friends</option>
          <option value="followers">Followers</option>
          <option value="public">Public</option>
          <option value="only-me">Only Me</option>
          <option value="with-link">With Link</option>
        </select>
        <p className="hint">{notice}</p>
        <div className="row2">
          <button className="btn" type="submit">
            Save & Stream
          </button>
          <Link href="/me">Cancel</Link>
        </div>
      </form>
    );
  }

  return (
    <form className="form" action="/api/upload/track" method="post" encType="multipart/form-data">
      <h3>{full || fileName || "Untitled"}</h3>
      <p className="hint">Link will be generated after save: http://www.epicnetwork.com/track/…</p>
      <input type="file" name="file" accept="audio/wav,audio/mpeg,audio/ogg" />
      <label>Full track title</label>
      <input
        name="full_title"
        required
        placeholder="Artist – Track (Artist2 Remix)"
        value={full}
        onChange={(e) => setFull(e.target.value)}
      />
      <label>Artist name</label>
      <input name="artist_name" required placeholder="Artist names, comma separated" />
      <label>Track title</label>
      <input name="title" required placeholder="Title (Original Mix)" />
      <textarea name="description" placeholder="Description" />
      <input name="tags" placeholder="Tags" />
      <label>Genre</label>
      <input
        name="category"
        value={genre}
        onChange={(e) => {
          setGenre(e.target.value);
          setGenreOpen(true);
        }}
        placeholder="Genre"
      />
      {genreOpen && matches.length > 0 && (
        <div className="genre-pop">
          {matches.map((g) => (
            <button
              type="button"
              key={g}
              onClick={() => {
                setGenre(g);
                setGenreOpen(false);
              }}
            >
              {g}
            </button>
          ))}
        </div>
      )}
      <label>Download</label>
      <select name="downloadable" defaultValue="false">
        <option value="false">No</option>
        <option value="true">Yes</option>
      </select>
      <select name="privacy" defaultValue="public">
        <option value="friends">Friends</option>
        <option value="followers">Followers</option>
        <option value="public">public</option>
        <option value="only-me">Only Me</option>
        <option value="with-link">With Link</option>
      </select>
      <label>Buy link</label>
      <input name="buy_link" placeholder="https://" type="url" />
      <input name="buy_title" placeholder="Link title" />
      <label>Record label</label>
      <input name="label" />
      <input name="label_link" placeholder="epicnetwork page link" />
      <label>BPM</label>
      <input name="bpm" type="number" />
      <label>Key</label>
      <select name="key">
        {KEYS.map((k) => (
          <option key={k}>{k}</option>
        ))}
      </select>
      <label>Track artwork</label>
      <input type="file" name="artwork" accept="image/jpeg,image/png,image/gif,image/webp" />
      <p className="hint">{notice}</p>
      <div className="row2">
        <button className="btn" type="submit">
          Save & Stream
        </button>
        <button className="btn grey" type="button" onClick={() => setKind("pick")}>
          Cancel
        </button>
      </div>
    </form>
  );
}
