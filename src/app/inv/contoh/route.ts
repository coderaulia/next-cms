import { exampleResponse } from '@/features/invitations/example';

/** The example the public page links to. Answers are not kept. */
export function GET(request: Request) {
  return exampleResponse('renda', request);
}
