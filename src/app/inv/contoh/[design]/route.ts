import { isInvitationDesign } from '@/config/invitation-designs';
import { exampleResponse } from '@/features/invitations/example';

/** The example of one design. */
export async function GET(_request: Request, { params }: { params: Promise<{ design: string }> }) {
  const { design } = await params;
  return exampleResponse(isInvitationDesign(design) ? design : 'renda');
}
