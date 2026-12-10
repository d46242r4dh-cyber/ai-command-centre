"use client";

import { useState } from "react";
import { getDayOfYear } from "date-fns";
import { RefreshCw } from "lucide-react";
import { Panel } from "@/components/ui/panel";

const quotes = [
  ["The secret of getting ahead is getting started.", "Mark Twain"],
  ["Well done is better than well said.", "Benjamin Franklin"],
  ["It always seems impossible until it's done.", "Nelson Mandela"],
  ["You don't have to see the whole staircase, just take the first step.", "Martin Luther King Jr."],
  ["Action is the foundational key to all success.", "Pablo Picasso"],
  ["Simplicity is the ultimate sophistication.", "Leonardo da Vinci"],
  ["What we fear doing most is usually what we most need to do.", "Tim Ferriss"],
  ["Small deeds done are better than great deeds planned.", "Peter Marshall"],
  ["The best way out is always through.", "Robert Frost"],
  ["Done is better than perfect.", "Sheryl Sandberg"],
  ["Focus on being productive instead of busy.", "Tim Ferriss"],
  ["Quality is not an act, it is a habit.", "Will Durant"],
  ["Start where you are. Use what you have. Do what you can.", "Arthur Ashe"],
  ["Energy and persistence conquer all things.", "Benjamin Franklin"],
  ["Little by little, one travels far.", "J.R.R. Tolkien"],
  ["Either you run the day or the day runs you.", "Jim Rohn"],
  ["The way to get started is to quit talking and begin doing.", "Walt Disney"],
  ["Discipline is choosing between what you want now and what you want most.", "Abraham Lincoln (attributed)"],
  ["A year from now you may wish you had started today.", "Karen Lamb"],
  ["If you spend too much time thinking about a thing, you'll never get it done.", "Bruce Lee"],
];

/** A different quote each day, with a button to see another. */
export function QuoteWidget() {
  const [i, setI] = useState(() => getDayOfYear(new Date()) % quotes.length);
  const [text, author] = quotes[i];
  return (
    <Panel className="relative overflow-hidden p-5">
      <span aria-hidden className="pointer-events-none absolute -top-6 right-3 font-display text-[120px] leading-none text-accent/15">
        &rdquo;
      </span>
      <blockquote className="relative">
        <p className="font-display text-lg leading-snug font-medium tracking-tight text-ink">{text}</p>
        <footer className="mt-3 flex items-center justify-between text-sm text-muted">
          <cite className="not-italic">{author}</cite>
          <button onClick={() => setI((i + 1) % quotes.length)} className="grid h-8 w-8 place-items-center rounded-lg text-faint hover:bg-raised hover:text-ink" aria-label="Show another quote">
            <RefreshCw size={14} />
          </button>
        </footer>
      </blockquote>
    </Panel>
  );
}
