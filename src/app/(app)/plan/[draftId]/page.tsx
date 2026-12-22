import type { Metadata } from 'next';
import { ChatPlanClient } from './ChatPlanClient';

export const metadata: Metadata = {
  title: 'Your trip plan',
  description: 'Look through the plan you made in chat and keep it as a trip.',
  robots: { index: false, follow: false },
};

interface Props {
  params: Promise<{ draftId: string }>;
}

/** Where "Open in Periplo" leads from a plan made in Claude or ChatGPT. */
export default async function ChatPlanPage({ params }: Props) {
  const { draftId } = await params;
  return <ChatPlanClient draftId={draftId} />;
}
