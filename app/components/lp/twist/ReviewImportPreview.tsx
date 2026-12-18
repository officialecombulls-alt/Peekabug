import { useState } from "react";

import { type Review, Reviews } from "../Reviews";

// Read only the five columns in the legacy export. Accept quoted newlines,
// doubled quotes and a UTF-8 BOM. Reject malformed rows instead of skipping them.
export function parseReviewFile(csv: string): Review[] {
  const text = csv.replace(/^\uFEFF/, "").trimEnd();
  const field = /(?:"((?:[^"]|"")*)"|([^",\r\n]*))(,|\r\n?|\n|$)/y;
  const reviews: Review[] = [];
  let row: string[] = [];
  let line = 0;
  while (field.lastIndex < text.length) {
    const match = field.exec(text);
    if (!match) throw new Error(`Invalid CSV near record ${line + 1}.`);
    row.push((match[1]?.replaceAll('""', '"') ?? match[2]).trim());
    if (match[3] === ",") continue;
    line++;
    if (line === 1) {
      if (row.length !== 5 || row.join(",") !== "Name,Rating,Review Heading,Review,Review Date") {
        throw new Error("Expected Name, Rating, Review Heading, Review and Review Date columns.");
      }
    } else {
      const [name, score, title, body, date] = row;
      if (row.length !== 5 || !name || !body || !/^[1-5]$/.test(score) ||
          !/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date)) ||
          new Date(date).toISOString().slice(0, 10) !== date) {
        throw new Error(`Check the name, rating, review and date in CSV record ${line}.`);
      }
      reviews.push({
        id: `csv-${line - 1}`, name, rating: Number(score), title: title || null, body, date,
        verified: false, photo: null, reply: null,
      });
    }
    row = [];
  }
  if (row.length || !reviews.length) throw new Error("The CSV is empty or incomplete.");
  return reviews.sort((a, b) => b.date!.localeCompare(a.date!));
}

export default function ReviewImportPreview({
  productTitle, initialReviews = [],
}: { productTitle: string; initialReviews?: Review[] }) {
  const [entries, setEntries] = useState(initialReviews);
  const [error, setError] = useState("");
  const [reading, setReading] = useState(false);

  async function loadFile(file: File) {
    setReading(true);
    setError("");
    setEntries([]);
    try {
      if (file.size > 5_000_000) throw new Error("Choose a CSV smaller than 5 MB.");
      setEntries(parseReviewFile(await file.text()));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not read this file.");
    } finally {
      setReading(false);
    }
  }

  return (
    <div id="reviews" className="tc-reviews">
      <div className="tc-import center">
        <span className="tc-eyebrow">Private preview · {productTitle}</span>
        <p>Only you can see this file in your browser. These entries are unverified and do not affect the storefront rating.</p>
        <label>
          <b>Review CSV</b>{" "}
          <input type="file" accept=".csv,text/csv" disabled={reading}
            onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              if (file) void loadFile(file);
              event.currentTarget.value = "";
            }}
          />
        </label>
        {error ? <p role="alert">{error}</p> : null}
      </div>
      {entries.length ? (
        <Reviews reviews={entries} productTitle={productTitle} eyebrow="Unverified import" importPreview />
      ) : null}
    </div>
  );
}
