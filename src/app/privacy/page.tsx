import type { Metadata } from "next";
import type { ReactNode } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { pageMetadata } from "@/config/metadata";
import { siteConfig } from "@/config/site";

const description = `What ${siteConfig.name} collects, why, who handles it, and how to have it deleted.`;

export const metadata: Metadata = pageMetadata({ title: "Privacy Policy", description, path: "/privacy" });

/** Keep this in step with what the site really does, and update LAST_UPDATED when it changes. */
const LAST_UPDATED = "22 December 2026";

const emailLink = (
  <a href={`mailto:${siteConfig.contactEmail}`} className="font-medium text-text underline decoration-accent/50 underline-offset-4 hover:decoration-accent">
    {siteConfig.contactEmail}
  </a>
);

const SECTIONS: { title: string; body: ReactNode }[] = [
  {
    title: "If you don't sign in",
    body: (
      <>
        <p>You can use {siteConfig.name} without an account. We don&apos;t ask who you are.</p>
        <p>Prompts you save, your light or dark setting, and your last prompt are kept in your own browser. Clearing your browser data removes them.</p>
      </>
    ),
  },
  {
    title: "If you sign in",
    body: (
      <>
        <p>We store:</p>
        <ul>
          <li>the basic profile Google shares when you sign in: your name, email address and profile picture link</li>
          <li>prompts you choose to save, with their titles and tags</li>
          <li>how many AI prompts you&apos;ve used</li>
          <li>whether you asked for more prompts</li>
        </ul>
        <p>We use this to sign you in, show your saved prompts, run the free trial and see who would like more prompts. We never see your Google password, and we don&apos;t ask for access to your Gmail, files or contacts.</p>
      </>
    ),
  },
  {
    title: "The prompts you type",
    body: (
      <>
        <p>When you press Improve, your text is sent to our server. If the AI is used, it is passed to Anthropic, the company behind Claude, to write the improved version.</p>
        <p>We don&apos;t keep prompts in our database unless you save them to your account. Please don&apos;t include passwords, card numbers or other sensitive details.</p>
      </>
    ),
  },
  {
    title: "Cookies and technical data",
    body: (
      <>
        <p>We only use cookies that are needed to sign you in and keep you signed in. There are no advertising or analytics cookies.</p>
        <p>Your IP address is used briefly to stop people overloading the site. The companies that run our site may also keep standard technical logs, such as IP addresses and error reports.</p>
      </>
    ),
  },
  {
    title: "Who handles your data",
    body: (
      <>
        <p>We don&apos;t sell your data. These companies process it so the site can work:</p>
        <ul>
          <li>Vercel, which hosts the website</li>
          <li>Supabase, which stores accounts and saved prompts in Ireland</li>
          <li>Google, if you sign in with Google</li>
          <li>Anthropic, which provides the AI</li>
        </ul>
        <p>Some of them may process data in other countries, including the United States.</p>
      </>
    ),
  },
  {
    title: "Deleting your data",
    body: (
      <>
        <p>You can delete any saved prompt in My Prompts. We keep account data until you ask us to delete it.</p>
        <p>To delete your account and everything in it, or to get a copy of your data, email {emailLink} from the address you signed in with.</p>
      </>
    ),
  },
  {
    title: "Changes and questions",
    body: <p>If this policy changes, we&apos;ll update this page and the date at the top. Questions? Email {emailLink}.</p>,
  },
];

export default function PrivacyPage() {
  return (
    <>
      <PageHeader eyebrow={`Updated ${LAST_UPDATED}`} title={<>Privacy <em>policy</em></>} description={description} />
      <div className="max-w-2xl space-y-10">
        {SECTIONS.map((s) => (
          <section key={s.title}>
            <h2 className="font-display text-3xl tracking-tight">{s.title}</h2>
            <div className="mt-3 space-y-3 leading-relaxed text-text/85 [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5">{s.body}</div>
          </section>
        ))}
      </div>
    </>
  );
}
