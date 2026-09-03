import { useParams } from "react-router-dom";
import ChatThread from "../../components/ChatThread";

export default function VolunteerChatPage() {
  const { checkinId } = useParams<{ checkinId: string }>();
  if (!checkinId) return null;
  return <ChatThread checkinId={checkinId} backTo="/voluntario/mensagens" />;
}
