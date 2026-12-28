/**
 * Server-safe metadata for the component library. Kept apart from the demo
 * components themselves so server components (the /crafts page, the sitemap,
 * the OG images) can read names and copy without crossing the client boundary.
 */
export type CraftMeta = {
  id: string;
  name: string;
  /** The principle the component exists to demonstrate. */
  principle: string;
  /** One short line for the gallery tile. */
  caption: string;
  file: string;
  /** The interface word it takes literally. These open the gallery. */
  word?: string;
  /** The demo stretches to the width of its tile instead of sitting centred. */
  fill?: boolean;
  /** Takes a whole row of the gallery, and gets a wider stage. */
  wide?: boolean;
  /** Anything a copy needs beyond its files. */
  setup?: string;
  /** The same thing done the usual way, side by side. Drawn in craft-compare. */
  compare?: Comparison;
};

export type Comparison = {
  /** What to do to see the difference. */
  tryIt: string;
  /** What each side ends up showing. */
  without: string;
  with: string;
};

export const crafts: CraftMeta[] = [
  {
    id: "spinning-top",
    word: "Spinner",
    name: "SpinningTop",
    caption: "Falls over when the work stalls",
    principle:
      "A spinner turns at one speed whether the server is busy or gone. This one is a wooden top, and only data keeps it up: everything that arrives gives it a push. Go quiet and it wobbles. Stay quiet and it falls over, so you know.",
    file: "spinning-top.tsx",
    compare: {
      tryIt: "Cut the connection, then wait five seconds.",
      without: "It keeps turning. It would turn all night.",
      with: "It falls over, and offers to try again.",
    },
  },
  {
    id: "token-bucket",
    word: "Token bucket",
    name: "TokenBucket",
    caption: "A rate limit you can see",
    principle:
      "Servers count your requests with a token bucket, and the page shows none of it until one fails. So draw the bucket. Each request takes a mug, the tap puts one back every few seconds, and you can see how many are left and how long to wait.",
    file: "token-bucket.tsx",
    compare: {
      tryIt: "Press each button six times, quickly.",
      without: "It fails, and does not say when to try again.",
      with: "You see it coming, and it says how long.",
    },
  },
  {
    id: "ember",
    word: "Cold lead",
    name: "Ember",
    caption: "Greys over as a conversation goes quiet",
    principle:
      "“Last message 11 days ago” has to be read and then judged, on every row. A coal glows while a conversation is fresh and greys over as it goes quiet, so the ones worth saving stand out of a long list. The words stay beside it, because a colour is not a date.",
    file: "ember.tsx",
    compare: {
      tryIt: "Let a few days pass and look for who is going cold.",
      without: "Five dates to read and compare.",
      with: "The one still glowing at the edges is next.",
    },
  },
  {
    id: "domino-delete",
    word: "Cascade delete",
    name: "DominoDelete",
    caption: "Hold to delete, and see what goes with it",
    principle:
      "Deleting one thing often takes others with it, and a dialog says so in a sentence. Here each of them is a domino. Its name turns level as it falls, so you read the list in the order it goes. Let go and they stand back up.",
    file: "domino-delete.tsx",
    fill: true,
    compare: {
      tryIt: "Delete the campaign on each side.",
      without: "The list is in the small print.",
      with: "The list is what you watch while you hold.",
    },
  },
  {
    id: "crumb-trail",
    word: "Breadcrumbs",
    name: "CrumbTrail",
    caption: "Go up by mistake and the way back waits",
    principle:
      "Press a parent and a breadcrumb forgets how deep you were. This one leaves the rest of the trail on the ground for a few seconds, and a press on any crumb still there takes you back down. The sparrow eating them is the countdown.",
    file: "crumb-trail.tsx",
    wide: true,
    compare: {
      tryIt: "Press Campaigns on each side, then get back to Hannah.",
      without: "Three more presses to get back down.",
      with: "One press, while the crumbs last.",
    },
  },
  {
    id: "shared-count",
    name: "SharedCount",
    caption: "Two phones, one count, no lost taps",
    principle:
      "A phone sends its taps, never its total. Send totals and the last phone to reconnect wipes out what the other one counted. Send taps and they add up, however late they arrive.",
    file: "shared-count.tsx",
    wide: true,
  },
  {
    id: "segmented-control",
    name: "SegmentedControl",
    caption: "The text changes as the thumb passes",
    principle:
      "The labels are rendered twice and the active copy is clipped to the thumb, so the text changes colour as the thumb passes over it rather than a beat ahead of it.",
    file: "segmented-control.tsx",
  },
  {
    id: "undo-chip",
    name: "UndoChip",
    caption: "Undo instead of “are you sure?”",
    principle:
      "Offer undo for a few seconds instead of asking first every time. The window pauses while you reach for it. On a shared count, undo sends the opposite tap rather than the old number, because other people have counted since.",
    file: "undo-chip.tsx",
  },
  {
    id: "count-field",
    name: "CountField",
    caption: "A number box that lets you type",
    principle:
      "Clear a box that clamps as you type and it snaps back to 1, so typing 12 gives you 112. This one keeps your draft as you typed it and tidies up when you leave.",
    file: "count-field.tsx",
    compare: {
      tryIt: "Clear each box and type 12, or let the button do it.",
      without: "The box puts a 1 back, so 12 becomes 112.",
      with: "The box waits for you to finish.",
    },
  },
  {
    id: "browser-frame",
    name: "BrowserFrame",
    caption: "A real address, no traffic lights",
    principle:
      "No traffic lights. They are the part of this pattern that became decoration, and they say mockup more than they say real site. A chrome bar carrying the actual URL does the useful half.",
    file: "browser-frame.tsx",
    fill: true,
  },
  {
    id: "animated-number",
    name: "AnimatedNumber",
    caption: "Only the changed digits roll",
    principle:
      "Only the digits that changed roll. Tabular figures stop the layout twitching mid-roll, which is why most hand-rolled counters look unstable.",
    file: "animated-number.tsx",
    compare: {
      tryIt: "Start the count and watch the word beside each number.",
      without: "The word moves with every digit.",
      with: "Every digit takes the same space.",
    },
  },
  {
    id: "squircle",
    name: "Squircle",
    caption: "The real curve of an iOS icon",
    principle:
      "An iOS icon is a superellipse, not a rounded rectangle. A rounded rect joins a straight edge to a circular arc and curvature jumps at the seam, and the eye reads it as a pinched corner without knowing why.",
    file: "squircle.tsx",
  },
  {
    id: "review-queue",
    name: "ReviewQueue",
    caption: "Approve, edit or skip, then change your mind",
    principle:
      "Your place in the queue is the number of decisions you have made. Undo takes the last one off, and the card comes back the way it left, with your edit still in it. Nothing is sent until the end, so undo never comes too late.",
    file: "review-queue.tsx",
    wide: true,
  },
  {
    id: "tooltip",
    name: "Tooltip",
    caption: "The first waits, the rest are instant",
    principle:
      "The first one waits out the delay; the rest open instantly while you are still sweeping the row. Each scales from its trigger, not from its own centre.",
    file: "tooltip.tsx",
  },
  {
    id: "reason-button",
    name: "ReasonButton",
    caption: "Says why it is switched off",
    principle:
      "A disabled button swallows the press from the one person who needs an explanation. This one stays focusable, and pressing it tells you what is in the way.",
    file: "reason-button.tsx",
    compare: {
      tryIt: "Press both buttons.",
      without: "Nothing happens, and Tab skips it.",
      with: "It says what is in the way.",
    },
  },
  {
    id: "middle-truncate",
    name: "MiddleTruncate",
    caption: "Cuts the middle, keeps the ending",
    principle:
      "Names in a list often share a beginning, so cutting the end makes them all look the same. The head shrinks and the tail refuses to, in CSS alone, with nothing to measure.",
    file: "middle-truncate.tsx",
    fill: true,
    compare: {
      tryIt: "Change the width and read the three names on each side.",
      without: "Three names that read the same.",
      with: "The part that differs is still there.",
    },
  },
  {
    id: "hold-to-confirm",
    name: "HoldToConfirm",
    caption: "Slow to delete, quick to cancel",
    principle:
      "Slow going in, snappy coming back: deliberate where the user is deciding, immediate where the system is responding. The fill is a clip-path, so it never reflows.",
    file: "hold-to-confirm.tsx",
    compare: {
      tryIt: "Press each button once, quickly.",
      without: "One slip and it is gone.",
      with: "A slip does nothing.",
    },
  },
  {
    id: "sheet",
    name: "Sheet",
    caption: "Flick it away, or grab it back",
    principle:
      "1:1 tracking, momentum projected forward on release, the finger's velocity handed to the spring, rubber-banding at the top, interruptible at any frame.",
    file: "sheet.tsx",
  },
  {
    id: "spotlight-card",
    name: "SpotlightCard",
    caption: "A light that lags, like a material",
    principle:
      "Nothing in the physical world tracks you with zero lag. A spring on the pointer position is the whole difference between a gradient and a material.",
    file: "spotlight-card.tsx",
    fill: true,
  },
  {
    id: "lead-table",
    name: "LeadTable",
    caption: "Fills in without moving under you",
    principle:
      "Every row is its full height before anything in it arrives, so the list never shifts while you read. New scores wait as well: the order changes when you ask for it, not when the data does.",
    file: "lead-table.tsx",
    wide: true,
  },
  {
    id: "theme-toggle",
    name: "ThemeToggle",
    caption: "The theme spreads out from the button",
    principle:
      "The new theme wipes in as a circle centred on the button you just pressed, so the change is anchored to its cause. Degrades to a plain flip without View Transitions.",
    file: "theme-toggle.tsx",
    setup:
      "Run themeScript from lib/theme-script.ts in your <head>, so a saved theme is applied before the first paint.",
  },
  {
    id: "copy-button",
    name: "CopyButton",
    caption: "One icon turning into another",
    principle:
      "A crossfade between two icons shows you two objects overlapping. Two pixels of blur during the swap makes the eye read one object transforming instead.",
    file: "copy-button.tsx",
  },
  {
    id: "command-menu",
    name: "CommandMenu",
    caption: "Opens with no animation, on purpose",
    principle:
      "Deliberately has no open animation. It is opened by keyboard shortcut tens of times a session, and an entrance is a tax charged on every single use.",
    file: "command-menu.tsx",
  },
  {
    id: "marquee",
    name: "Marquee",
    caption: "Constant speed, so no pulse",
    principle:
      "Constant motion is the one case where linear is correct, because easing a loop makes it visibly pulse once per cycle. Stops entirely under reduced motion.",
    file: "marquee.tsx",
    fill: true,
  },
  {
    id: "status-pill",
    name: "StatusPill",
    caption: "A colour always has a word beside it",
    principle:
      "The pulse lives on its own ring rather than the dot, so reduced motion can drop the ring without the dot going with it. Status is never carried by colour alone.",
    file: "status-pill.tsx",
  },
  {
    id: "reveal",
    name: "Reveal",
    caption: "Appears once, then stops watching",
    principle:
      "Fires once on scroll, then disconnects. A page-load entrance below the fold plays to nobody, and it strands content at opacity 0 anywhere animations are paused.",
    file: "reveal.tsx",
    fill: true,
  },
];

export const craftById = (id: string) => crafts.find((c) => c.id === id);

/** Backgrounds cycle in gallery order, so two neighbours never share one. */
const TONES = ["tone-blue", "tone-amber", "tone-violet", "tone-plain"] as const;
export const craftTone = (id: string) =>
  TONES[
    Math.max(
      0,
      crafts.findIndex((c) => c.id === id),
    ) % TONES.length
  ];
