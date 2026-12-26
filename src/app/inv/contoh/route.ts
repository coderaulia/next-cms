import { exampleResponse } from '@/features/invitations/example';

/** The example the public page links to. Answers are not kept. */
export function GET() {
  return exampleResponse('renda');
}
