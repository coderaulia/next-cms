import { notFound } from 'next/navigation';

// Unknown addresses with more than one part (/a/b) also get the branded 404 page.
export default function UnknownPage() {
  notFound();
}
