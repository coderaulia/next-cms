import { Link } from '@/i18n/navigation';

/** A short band on the product pages: AI can be added on request, and is not part of the product itself. */
export function AiBand({ text }: { text: { heading: string; text: string; link: string } }) {
  return (
    <section className="b-sec" data-tone="ink">
      <div className="b-two b-two--mid">
        <h2 className="b-h2">{text.heading}</h2>
        <div className="b-col">
          <p className="b-lead">{text.text}</p>
          <Link href="/ai-for-business" className="b-link">
            {text.link}
          </Link>
        </div>
      </div>
    </section>
  );
}
