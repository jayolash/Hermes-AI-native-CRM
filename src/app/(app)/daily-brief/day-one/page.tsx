import type { Metadata } from "next";
import Link from "next/link";
import { Add01Icon, CheckmarkCircle02Icon, Building03Icon, UserAdd01Icon } from "@hugeicons/core-free-icons";
import { AppLogo, HermesLogo, Icon } from "@/components/ui";
import { Composer } from "@/components/Composer";

export const metadata: Metadata = { title: "Daily Brief · Hermes" };

/*
 * O07 First Daily Brief (day one). Where onboarding lands. The full brief
 * starts the next morning; today it is a getting-started list.
 */
export default function DayOneBrief() {
  const setup = [
    { icon: Building03Icon, title: "Review the 12 accounts Hermes found", sub: "Check names and merge any duplicates", href: "/accounts", cta: "Review" },
    { icon: null, title: "Connect Slack", sub: "So Hermes can follow shared client channels", href: "/settings/connections", cta: "Connect" },
    { icon: UserAdd01Icon, title: "Invite the team", sub: "Everyone’s client work in one place", href: "/settings/members", cta: "Invite" },
  ];
  return (
    <div className="brief">
      <div className="brief-main">
        <div className="brief-inner">
          <div>
            <div className="brief-date">Your first day</div>
            <h1 className="brief-title">
              Welcome, <span className="name">Joseph</span>
            </h1>
          </div>

          <section className="morning-report" aria-label="Getting started">
            <header>
              <HermesLogo /> Getting started
            </header>
            <div className="body">
              I’ve read two years of email and found 12 clients, 31 contacts and 86 meetings. Your full Daily Brief starts tomorrow morning. Until
              then, here’s what will make it better.
            </div>
          </section>

          <section className="section">
            <div className="section-header">
              <Icon icon={Add01Icon} />
              <h2>Finish setting up</h2>
              <span className="count">{setup.length}</span>
            </div>
            {setup.map((s) => (
              <div key={s.title} className="approval-row">
                {s.icon ? <Icon icon={s.icon} /> : <AppLogo app="slack" />}
                <div className="text">
                  <div className="title">{s.title}</div>
                  <div className="sub">{s.sub}</div>
                </div>
                <Link href={s.href} className="btn btn-secondary">
                  {s.cta}
                </Link>
              </div>
            ))}
          </section>

          <section className="section">
            <div className="section-header">
              <Icon icon={Add01Icon} />
              <h2>Clients to watch</h2>
            </div>
            <p className="t-secondary" style={{ padding: "4px" }}>
              Nothing yet. After a day of new email, Hermes flags clients who go quiet, run over hours or are close to renewal.
            </p>
          </section>

          <section className="section">
            <div className="section-header">
              <Icon icon={Add01Icon} />
              <h2>What Hermes did so far</h2>
            </div>
            {["Created 12 accounts from your inbox", "Linked 86 meetings to accounts", "Drafted a Client plan for each active account"].map((o) => (
              <div key={o} className="done-row">
                <Icon icon={CheckmarkCircle02Icon} color="var(--crm-tag-green-fg)" /> {o}
              </div>
            ))}
          </section>
        </div>
      </div>
      <aside className="brief-rail">
        <section>
          <div className="section-header">
            <Icon icon={Add01Icon} />
            <h2>Today</h2>
            <span className="count">2</span>
          </div>
          <div className="rail-rows">
            <div className="meeting-row next">
              <span className="time">14:00</span>
              <div>
                <div style={{ color: "var(--crm-text-heading)", fontWeight: 500 }}>Notion status call</div>
                <div className="who">Nan Yu</div>
              </div>
            </div>
            <div className="meeting-row">
              <span className="time">16:30</span>
              <div>
                <div style={{ color: "var(--crm-text-heading)", fontWeight: 500 }}>Framer weekly</div>
                <div className="who">Noah Okafor</div>
              </div>
            </div>
          </div>
        </section>
        <section className="section" style={{ paddingTop: 20 }}>
          <div className="section-header">
            <Icon icon={Add01Icon} />
            <h2>Tasks due</h2>
          </div>
          <p className="t-secondary t-caption" style={{ lineHeight: 1.5 }}>
            No tasks yet. Hermes adds them from meetings and emails, or press + to add one.
          </p>
        </section>
        <div style={{ marginTop: "auto" }}>
          <Composer compact placeholder="Ask about your day…" />
        </div>
      </aside>
    </div>
  );
}
