import { MessageScreen } from '@/components/state/message-screen';

export default function Home() {
  return (
    <MessageScreen eyebrow="Welcome" title="You’re invited">
      <p>Please open the personal invitation link you received to view your invitation and RSVP.</p>
    </MessageScreen>
  );
}
