"use client";

import { useMemo, useState } from "react";

type Status = "verified" | "partial" | "review";

type EventItem = {
  date: string;
  day: string;
  month: string;
  time: string;
  title: string;
  group: string;
  status: Status;
  url?: string;
  venue?: string;
  note?: string;
  price?: string;
};

const events: EventItem[] = [
  {
    date: "2026-08-03",
    day: "03",
    month: "AUG",
    time: "7:00–9:00 PM",
    title: "AI Built It. Does It Actually Work?",
    group: "Code 4 Y’all",
    status: "verified",
    url: "https://www.meetup.com/code4yall/events/315853120/",
  },
  {
    date: "2026-08-05",
    day: "05",
    month: "AUG",
    time: "6:00–9:00 PM",
    title: "First Wednesday Meeting",
    group: "Houston Open Source Society",
    status: "verified",
    url: "https://houstonopensourcesociety.com/meetings/wednesday/first/",
  },
  {
    date: "2026-08-06",
    day: "06",
    month: "AUG",
    time: "6:00 PM",
    title: "Side Project Society",
    group: "Side Project Society",
    status: "partial",
    url: "https://www.linkedin.com/events/7478557614348476416",
    note: "LinkedIn event details could not be independently confirmed.",
  },
  {
    date: "2026-08-07",
    day: "07",
    month: "AUG",
    time: "6:00 PM",
    title: "Bad Movie Night",
    group: "Bad Movie Night",
    status: "review",
    note: "No registration link was included in the original roundup.",
  },
  {
    date: "2026-08-08",
    day: "08",
    month: "AUG",
    time: "9:00 AM–7:00 PM",
    title: "Houston Startup Speedrun at Improving",
    group: "Product Houston",
    status: "verified",
    url: "https://www.eventbrite.com/e/wade-pinders-houston-startup-speedrun-at-improving-tickets-1996460407823",
    price: "From $495",
  },
  {
    date: "2026-08-11",
    day: "11",
    month: "AUG",
    time: "6:00 PM",
    title: "Goals Alliance",
    group: "Goals Alliance",
    status: "partial",
    url: "https://www.linkedin.com/company/goalsalliance/posts/",
    note: "This link goes to the organizer’s posts, not a specific event page.",
  },
  {
    date: "2026-08-11",
    day: "11",
    month: "AUG",
    time: "7:00–8:30 PM",
    title: "DOs & DON'Ts in Sales",
    group: "Houston $ales Community",
    status: "verified",
    url: "https://luma.com/3d3zd4by",
  },
  {
    date: "2026-08-12",
    day: "12",
    month: "AUG",
    time: "6:00–8:00 PM",
    title: "Designing for Enterprise Tools",
    group: "Design Thinking & Innovation",
    status: "verified",
    url: "https://www.meetup.com/dt-i-org/events/315899544/",
  },
  {
    date: "2026-08-13",
    day: "13",
    month: "AUG",
    time: "6:00–8:00 PM",
    title: "Agile HTX Connection: Lean Beers",
    group: "Agile HTX",
    status: "verified",
    url: "https://www.eventbrite.com/e/second-thursday-agile-htx-connection-lean-beers-august-2026-tickets-1991951138477",
  },
  {
    date: "2026-08-18",
    day: "18",
    month: "AUG",
    time: "6:00 PM",
    title: "PyHou",
    group: "Houston Python Enthusiasts",
    status: "review",
    url: "https://www.meetup.com/python-14/",
    note: "The linked group page did not show an August 18 event.",
  },
  {
    date: "2026-08-18",
    day: "18",
    month: "AUG",
    time: "6:00–8:00 PM",
    title: "Building Your AI OS & Second Brain",
    group: "ProductTank Houston",
    status: "verified",
    url: "https://www.meetup.com/producttank-houston/events/315877147/",
    venue: "Improving, Suite 550",
    note: "The registration page lists Suite 550; most other events list Suite 100.",
  },
  {
    date: "2026-08-19",
    day: "19",
    month: "AUG",
    time: "6:00 PM",
    title: "Houston Business Analysts",
    group: "HOUBAs",
    status: "partial",
    url: "https://www.linkedin.com/company/houston-business-analysts/",
    note: "The organizer confirms monthly third-Wednesday meetings, but no event-specific page was found.",
  },
  {
    date: "2026-08-20",
    day: "20",
    month: "AUG",
    time: "6:00 PM",
    title: "Agile Leadership Network Houston",
    group: "ALN Houston",
    status: "partial",
    url: "https://www.eventbrite.com/o/agile-leadership-network-houston-106338193",
    note: "This link goes to the organizer page, not a specific event page.",
  },
  {
    date: "2026-08-25",
    day: "25",
    month: "AUG",
    time: "6:00 PM",
    title: "Houston AWS Group",
    group: "Houston AWS User Group",
    status: "review",
    url: "https://www.meetup.com/aws-houston/events/",
    note: "The linked Meetup group currently shows no upcoming events.",
  },
  {
    date: "2026-08-26",
    day: "26",
    month: "AUG",
    time: "6:00 PM",
    title: "Houston Java User Group",
    group: "H-JUG",
    status: "partial",
    url: "https://www.eventbrite.com/o/houston-java-users-group-64049228",
    note: "This link goes to the organizer page, not a specific event page.",
  },
  {
    date: "2026-08-27",
    day: "27",
    month: "AUG",
    time: "6:00 PM",
    title: "Test Tribe",
    group: "The Test Tribe Houston",
    status: "review",
    url: "https://www.meetup.com/the-test-tribe-houston/",
    note: "The linked group page did not show an August 27 event.",
  },
  {
    date: "2026-08-27",
    day: "27",
    month: "AUG",
    time: "6:00 PM",
    title: "The Houston Innovation Commons",
    group: "Houston Innovation Commons",
    status: "review",
    url: "https://luma.com/houstoninnovationcommons",
    note: "The organizer calendar currently says “No Upcoming Events.”",
  },
  {
    date: "2026-08-30",
    day: "30",
    month: "AUG",
    time: "10:00 AM–12:30 PM",
    title: "Houston Code & Coffee",
    group: "Houston Code and Coffee",
    status: "verified",
    url: "https://www.meetup.com/houston-code-and-coffee/events/315949333/",
  },
].map((event) => ({
  venue: "Improving Houston, Suite 100",
  ...event,
}));

const statusDetails: Record<Status, { label: string; short: string }> = {
  verified: { label: "Verified", short: "Confirmed on event page" },
  partial: { label: "Organizer page only", short: "Some details unconfirmed" },
  review: { label: "Confirm before attending", short: "Could not verify" },
};

function formatWeekday(date: string) {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    timeZone: "UTC",
  }).format(new Date(`${date}T12:00:00Z`));
}

export default function Home() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "verified" | "attention">("all");

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return events.filter((event) => {
      const matchesFilter =
        filter === "all" ||
        (filter === "verified" && event.status === "verified") ||
        (filter === "attention" && event.status !== "verified");
      const matchesQuery =
        !needle ||
        event.title.toLowerCase().includes(needle) ||
        event.group.toLowerCase().includes(needle);
      return matchesFilter && matchesQuery;
    });
  }, [filter, query]);

  return (
    <main>
      <header className="hero">
        <div className="nav-shell">
          <a className="brand" href="#top" aria-label="Houston Meetup Roundup home">
            <span className="brand-mark">H</span>
            <span>Houston Meetup Roundup</span>
          </a>
          <a className="source-link" href="https://www.linkedin.com/posts/danyalmahmud_check-out-all-of-the-great-meetups-happening-activity-7490096744538677249-Gy0i" target="_blank" rel="noreferrer">
            View original post <span aria-hidden="true">↗</span>
          </a>
        </div>

        <div className="hero-inner" id="top">
          <div className="eyebrow"><span className="live-dot" /> August 2026 · Houston, Texas</div>
          <h1>Find your next<br /><em>great room.</em></h1>
          <p className="hero-copy">
            Eighteen community meetups, workshops, and conversations happening at Improving Houston this month.
          </p>
          <div className="hero-stats" aria-label="Event verification summary">
            <div><strong>18</strong><span>events listed</span></div>
            <div><strong>8</strong><span>independently verified</span></div>
            <div><strong>1</strong><span>shared Houston venue</span></div>
          </div>
        </div>
      </header>

      <section className="calendar-section" aria-labelledby="events-heading">
        <div className="section-heading">
          <div>
            <p className="section-kicker">Community calendar</p>
            <h2 id="events-heading">August events</h2>
          </div>
          <p className="updated">Checked August 7, 2026</p>
        </div>

        <div className="trust-note">
          <span className="trust-icon" aria-hidden="true">✓</span>
          <div>
            <strong>Built for accuracy, not false certainty.</strong>
            <p>Event pages were checked when available. Listings that could not be confirmed remain visible with a warning.</p>
          </div>
        </div>

        <div className="controls">
          <label className="search-box">
            <span aria-hidden="true">⌕</span>
            <span className="sr-only">Search events</span>
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by event or group" />
          </label>
          <div className="filter-tabs" role="group" aria-label="Filter events by verification status">
            <button className={filter === "all" ? "active" : ""} onClick={() => setFilter("all")}>All <span>18</span></button>
            <button className={filter === "verified" ? "active" : ""} onClick={() => setFilter("verified")}>Verified <span>8</span></button>
            <button className={filter === "attention" ? "active" : ""} onClick={() => setFilter("attention")}>Check details <span>10</span></button>
          </div>
        </div>

        <div className="event-list" aria-live="polite">
          {filtered.length === 0 ? (
            <div className="empty-state">No events match that search.</div>
          ) : filtered.map((event, index) => (
            <article className={`event-card status-${event.status}`} key={`${event.date}-${event.title}`} style={{ "--delay": `${Math.min(index, 8) * 35}ms` } as React.CSSProperties}>
              <div className="date-block" aria-label={`${formatWeekday(event.date)}, August ${Number(event.day)}`}>
                <span>{event.month}</span>
                <strong>{event.day}</strong>
                <small>{formatWeekday(event.date)}</small>
              </div>
              <div className="event-main">
                <div className="event-title-row">
                  <div>
                    <p className="group-name">{event.group}</p>
                    <h3>{event.title}</h3>
                  </div>
                  <span className={`status-badge ${event.status}`}><i />{statusDetails[event.status].label}</span>
                </div>
                <div className="event-meta">
                  <span><b aria-hidden="true">◷</b>{event.time}</span>
                  <span><b aria-hidden="true">⌖</b>{event.venue}</span>
                  {event.price && <span><b aria-hidden="true">◇</b>{event.price}</span>}
                </div>
                {event.note && (
                  <p className={`event-note ${event.status}`}>
                    <span aria-hidden="true">{event.status === "review" ? "!" : "i"}</span>{event.note}
                  </p>
                )}
              </div>
              <div className="event-action">
                {event.url ? (
                  <a href={event.url} target="_blank" rel="noreferrer">
                    {event.status === "verified" ? "View event" : "Check details"}<span aria-hidden="true">↗</span>
                  </a>
                ) : (
                  <span className="no-link">No event link</span>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="venue-section">
        <div className="venue-card">
          <div className="venue-number">01</div>
          <div>
            <p className="section-kicker">With appreciation</p>
            <h2>Improving Houston</h2>
            <p className="venue-thanks">Thank you, Improving Houston, for opening your doors and giving Houston&apos;s tech community a place to learn, connect, and grow.</p>
            <p>10111 Richmond Avenue, Suite 100<br />Houston, Texas 77042</p>
          </div>
          <a href="https://www.google.com/maps/search/?api=1&query=Improving+Houston+10111+Richmond+Ave+Houston+TX" target="_blank" rel="noreferrer">Open in Maps <span aria-hidden="true">↗</span></a>
        </div>
      </section>

      <footer>
        <div>
          <p>Compiled from a community roundup by <a href="https://www.linkedin.com/in/danyalmahmud" target="_blank" rel="noreferrer">Danyal Mahmud</a>.</p>
          <p>Always confirm details with the event organizer before attending.</p>
        </div>
        <a href="#top">Back to top ↑</a>
      </footer>
    </main>
  );
}
