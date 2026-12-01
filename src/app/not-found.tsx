import { MessageScreen } from '@/components/state/message-screen';

export default function NotFound() {
  return (
    <MessageScreen eyebrow="Page not found" title="This page doesn’t exist">
      <p>Please open the personal invitation link you received.</p>
    </MessageScreen>
  );
}
