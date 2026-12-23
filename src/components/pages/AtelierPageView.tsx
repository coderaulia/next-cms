'use client';

import { useState } from 'react';

import { Action, Closing, HeroCut, useWhatsApp, type Tone } from '@/components/brand';
import { productLinks, servicePricesMillion } from '@/config/offers';

import './studio.css';

type Job = { tone: Tone; job: string; tool: string; text: string; bring: string; leave: string };

const jobs: Job[] = [
  {
    tone: 'mango',
    job: 'Send an invoice or contract',
    tool: 'Document Studio',
    text: 'Fill in a ready-made invoice, proposal, service agreement, NDA or project brief. Check the page, then export it.',
    bring: 'Names, prices, terms',
    leave: 'A print-ready PDF'
  },
  {
    tone: 'sky',
    job: 'Make a CV',
    tool: 'CV & Resume Builder',
    text: 'Pick a layout and edit right on the page. The result is a clean CV that hiring software can read too.',
    bring: 'Your work history',
    leave: 'A DOCX or PDF'
  },
  {
    tone: 'coral',
    job: 'Design a social post',
    tool: 'Social Content Generator',
    text: 'Turn an idea or a quote into a post, story or carousel. Choose your own colours and type.',
    bring: 'One idea',
    leave: 'PNG images'
  },
  {
    tone: 'violet',
    job: 'Merge or split a PDF',
    tool: 'PDF tools',
    text: 'Join several PDFs, change the page order, take out single pages or turn pages into images.',
    bring: 'Your PDFs',
    leave: 'A new PDF or images'
  },
  {
    tone: 'pink',
    job: 'Shrink or convert images',
    tool: 'Image Converter',
    text: 'Make heavy pictures lighter or switch their format. You can do a whole batch in one go.',
    bring: 'WebP, PNG, JPG or SVG',
    leave: 'Lighter images'
  },
  {
    tone: 'lilac',
    job: 'Copy text out of a scan',
    tool: 'OCR Text Extractor',
    text: 'Read the words in a photo, receipt or screenshot. Then paste them wherever you need them.',
    bring: 'A photo or scan',
    leave: 'Text you can paste'
  }
];

export function AtelierPageView() {
  const whatsApp = useWhatsApp();
  const [active, setActive] = useState(0);
  const current = jobs[active];

  return (
    <main className="pg-studio">
      <section className="b-hero" data-tone="pink" style={{ '--next': '#fff' } as React.CSSProperties}>
        <div className="b-hero__top">
          <h1 className="b-h1">Small office jobs, done in one tab.</h1>
        </div>
        <div className="b-stage">
          <div className="b-say">
            <div className="b-serif">Open it and start.</div>
            <p>
              Write an invoice, tidy up a CV or merge three PDFs. Nothing to install, and no account needed to begin.
            </p>
            <strong className="b-price">Free to use</strong>
            <Action href={productLinks.studio} track="Studio hero">
              Open Studio free
            </Action>
          </div>
          <img
            className="b-screen"
            src="/atelier/atelier-home.png"
            alt="Vanaila Studio home page with a CV, a project agreement and a PDF to JPG converter"
            width={1440}
            height={900}
            fetchPriority="high"
          />
        </div>
        <HeroCut />
      </section>

      <section className="b-sec b-sec--edge b-stack" data-tone="white">
        <div className="b-head">
          <h2 className="b-h2--big">What do you need to finish?</h2>
          <p className="b-lead">Pick the job. We&apos;ll point you to the right tool.</p>
        </div>
        <div className="finder">
          <div className="jobs" role="group" aria-label="Choose your job">
            {jobs.map(({ job, tone }, index) => (
              <button
                key={job}
                type="button"
                className="job"
                data-tone={tone}
                aria-pressed={index === active}
                onClick={() => setActive(index)}
              >
                {job}
              </button>
            ))}
          </div>
          <div className="answer" data-tone={current.tone} aria-live="polite">
            <h3 className="b-h2--big">{current.tool}</h3>
            <p className="b-lead">{current.text}</p>
            <div className="b-rows">
              <div className="b-row">
                <span>You bring</span>
                <span>{current.bring}</span>
              </div>
              <div className="b-row">
                <span>You leave with</span>
                <span>{current.leave}</span>
              </div>
            </div>
            <Action href={productLinks.studio} track={`Studio finder: ${current.tool}`}>
              Open Studio free
            </Action>
          </div>
        </div>
      </section>

      <section className="b-sec b-stack" data-tone="plum">
        <div className="b-two b-two--mid">
          <h2 className="b-h2--big">Your files stay on your computer.</h2>
          <p className="b-lead">
            Many online converters ask you to upload the file first. Studio&apos;s PDF, image and scan tools do the work
            inside your browser, so a signed contract or a receipt is never sent to us.
          </p>
        </div>
        <ol className="b-steps" style={{ '--cols': 3 } as React.CSSProperties}>
          <li>
            <h3 className="b-h4">Choose a file</h3>
            <p>It opens from your own computer, straight into the tab.</p>
          </li>
          <li>
            <h3 className="b-h4">Your browser does the work</h3>
            <p>Merging, converting and reading text all happen on your device.</p>
          </li>
          <li>
            <h3 className="b-h4">Save the result</h3>
            <p>The finished file goes back to your computer, ready to send.</p>
          </li>
        </ol>
      </section>

      <section className="b-sec b-stack" data-tone="lilac">
        <img
          className="desk"
          src="/atelier/atelier-workspace-tools.png"
          alt="Studio workspace with agreement, invoice, proposal and receipt templates above the toolkit"
          width={1140}
          height={420}
          loading="lazy"
          decoding="async"
        />
        <div className="b-two">
          <h2 className="b-h2">Pick up yesterday&apos;s draft where you left it.</h2>
          <p className="b-lead">
            The workspace keeps documents, CVs and post designs together. Drafts are saved in your browser, so export the
            ones you want to keep.
          </p>
        </div>
      </section>

      <section className="b-sec" data-tone="white">
        <div className="b-two faqs">
          <div className="b-col wide">
            <h2 className="b-h2">Before you open it</h2>
            <div className="b-faq">
              <details open>
                <summary>Is it really free?</summary>
                <p>Yes. You can open Studio and use the tools without paying. There is an optional Pro plan if you want more.</p>
              </details>
              <details>
                <summary>Do I need an account?</summary>
                <p>Not to begin. Open the page, choose a tool and work.</p>
              </details>
              <details>
                <summary>Can Vanaila read my files?</summary>
                <p>
                  Not the ones you use in the PDF, image and scan tools. Your browser processes those files, and they are
                  not uploaded to us.
                </p>
              </details>
              <details>
                <summary>Which files can I use?</summary>
                <p>PDFs, plus WebP, PNG, JPG and SVG images. CVs export to DOCX or PDF.</p>
              </details>
            </div>
          </div>
          <aside className="b-card" data-tone="mango">
            <h2 className="b-h3">Doing the same job by hand every week?</h2>
            <p>
              We can build a tool around your own forms and steps. You get a fixed quote first, and you own the code.
            </p>
            <strong className="b-price">
              Custom tools from IDR {servicePricesMillion['service-custom-business-tools']} million
            </strong>
            <Action href={whatsApp('Hi Vanaila, we do this job by hand every week: ')} track="Studio custom tool">
              Describe it on WhatsApp
            </Action>
          </aside>
        </div>
      </section>

      <Closing tone="pink" title="That file won't fix itself.">
        <Action href={productLinks.studio} track="Studio closing" className="b-btn b-btn--lg">
          Open Studio free
        </Action>
        <span>Works in your browser. Nothing to install.</span>
      </Closing>
    </main>
  );
}
