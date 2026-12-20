import { Stars } from "../Reviews";

const source = "https://flexihomefits.com/products/waist-lumbar-trainer-bp";
// Third-party summaries only. Keep separate from the store's reviews and product schema.
const reviews = [
  ["RS", 5, "The simple twist fits into a daily routine of 10 to 20 minutes."],
  ["Lucky Charms", 5, "After a long stretch of sitting, a few slow rocks with ankles supported make a welcome break."],
  ["AArnesha", 5, "Folding the trainer flat makes it easy to put away and take out again the next day."],
  ["Nikia", 5, "The ankle rests and curved base make the twist easier to control than doing it unsupported."],
  ["Shane B.", 5, "Slowing down each turn makes it easier to feel the muscles working along the sides of the waist."],
  ["Jessy", 4, "Two weeks in, Jessy noticed more definition and could feel the core working with each turn."],
  ["Cathy", 5, "Cathy liked the sturdy build and how well the trainer worked."],
  ["pc", 5, "A quick session in the living room takes very little planning."],
  ["Super", 5, "The trainer has become part of a morning TV routine."],
  ["Chelsea Rivers", 5, "Chelsea enjoys using it during videos and likes how little time it takes. Diet and cardio still matter, too."],
  ["Quality seeker", 5, "Fun for a beginner, though this reviewer wanted adjustable resistance for a tougher workout."],
  ["Pamela", 5, "Pamela loved using the machine."],
  ["Emac", 5, "Small, gentle rocks at a comfortable pace are a favorite way to start the morning."],
  ["Florangel Dotel", 5, "Florangel liked the build and enjoyed the first five minutes of trying it out."],
  ["Damien", 5, "With ankles resting in the supports, Damien can choose how fast and how far to rock."],
  ["Empress Chantii", 4, "Being able to sit or lie face up or down makes it easy to pick a comfortable position each day."],
] as const;
const average = Number((reviews.reduce((sum, [, stars]) => sum + stars, 0) / reviews.length).toFixed(1));

export function TrainerRating() {
  return (
    <a className="wl-rating" href="#reviews">
      <Stars rating={average} />
      <span>{average}/5 · {reviews.length} FlexiHome reviews</span>
    </a>
  );
}

function Cards({ entries }: { entries: ReadonlyArray<(typeof reviews)[number]> }) {
  return (
    <div className="wl-cards">
      {entries.map(([name, stars, summary]) => (
        <article key={name}>
          <strong>{name}</strong>
          <Stars rating={stars} />
          <p>{summary}</p>
        </article>
      ))}
    </div>
  );
}

export function TrainerReviews() {
  const initial = 4;
  return (
    <section className="tc-section wl-lav wl-reviews" id="reviews" aria-labelledby="wl-review-title">
      <div className="tc-wrap">
        <h2 id="wl-review-title">What reviewers say</h2>
        <p>{average} out of 5 · Summaries of {reviews.length} reviews from <a href={source}>FlexiHome</a></p>
        <Cards entries={reviews.slice(0, initial)} />
        <details>
          <summary>More reviews ({reviews.length - initial})</summary>
          <Cards entries={reviews.slice(initial)} />
        </details>
      </div>
    </section>
  );
}
