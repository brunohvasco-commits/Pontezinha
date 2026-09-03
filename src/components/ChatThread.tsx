import { FormEvent, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";
import { useAuth } from "../lib/AuthProvider";
import { useRealtimeRefresh } from "../lib/useRealtimeRefresh";
import { Button, Card, Input, Spinner } from "./ui";
import { formatDateTime } from "../lib/format";
import { notify } from "../lib/notifications";
import type { Checkin, Child, Message } from "../lib/types";

export default function ChatThread({
  checkinId,
  backTo,
}: {
  checkinId: string;
  backTo: string;
}) {
  const { profile } = useAuth();
  const [checkin, setCheckin] = useState<(Checkin & { children: Child }) | null>(
    null
  );
  const [messages, setMessages] = useState<Message[]>([]);
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const lastCountRef = useRef(0);

  async function load() {
    const [checkinRes, messagesRes] = await Promise.all([
      supabase.from("checkins").select("*, children(*)").eq("id", checkinId).single(),
      supabase
        .from("messages")
        .select("*")
        .eq("checkin_id", checkinId)
        .order("created_at"),
    ]);
    setCheckin((checkinRes.data as (Checkin & { children: Child }) | null) ?? null);
    const msgs = (messagesRes.data as Message[]) ?? [];
    if (msgs.length > lastCountRef.current && lastCountRef.current > 0) {
      const last = msgs[msgs.length - 1];
      if (last.sender_id !== profile?.id) {
        notify("Nova mensagem da Pontezinha", { body: last.body });
      }
    }
    lastCountRef.current = msgs.length;
    setMessages(msgs);
    setLoading(false);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [checkinId]);

  useRealtimeRefresh("messages", load, [checkinId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  async function handleSend(e: FormEvent) {
    e.preventDefault();
    if (!profile || !body.trim()) return;
    setSending(true);
    const { error } = await supabase.from("messages").insert({
      checkin_id: checkinId,
      sender_id: profile.id,
      sender_role: profile.role,
      body: body.trim(),
    });
    setSending(false);
    if (!error) setBody("");
  }

  if (loading) return <Spinner />;
  if (!checkin) return <p className="text-sm text-gray-500">Check-in não encontrado.</p>;

  const canSend = checkin.status === "confirmed";

  return (
    <div className="flex h-[calc(100vh-160px)] flex-col">
      <div className="mb-3 flex items-center justify-between">
        <Link to={backTo} className="text-sm text-brand-700 hover:underline">
          ← voltar
        </Link>
        <p className="text-sm font-medium text-gray-700">{checkin.children.full_name}</p>
      </div>

      <Card className="flex-1 overflow-y-auto">
        {messages.length === 0 ? (
          <p className="text-center text-sm text-gray-400">
            Nenhuma mensagem ainda. Envie um aviso ou pergunta.
          </p>
        ) : (
          <div className="space-y-3">
            {messages.map((m) => {
              const mine = m.sender_id === profile?.id;
              return (
                <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[75%] rounded-2xl px-3 py-2 text-sm ${
                      mine ? "bg-brand-600 text-white" : "bg-gray-100 text-gray-800"
                    }`}
                  >
                    <p>{m.body}</p>
                    <p
                      className={`mt-1 text-[10px] ${
                        mine ? "text-white/70" : "text-gray-400"
                      }`}
                    >
                      {m.sender_role === "volunteer" ? "Pontezinha" : "Responsável"} ·{" "}
                      {formatDateTime(m.created_at)}
                    </p>
                  </div>
                </div>
              );
            })}
            <div ref={bottomRef} />
          </div>
        )}
      </Card>

      {canSend ? (
        <form onSubmit={handleSend} className="mt-3 flex gap-2">
          <Input
            placeholder="Escreva uma mensagem..."
            value={body}
            onChange={(e) => setBody(e.target.value)}
          />
          <Button type="submit" disabled={sending || !body.trim()}>
            Enviar
          </Button>
        </form>
      ) : (
        <p className="mt-3 text-center text-xs text-gray-400">
          A conversa fica disponível enquanto a criança está na Pontezinha.
        </p>
      )}
    </div>
  );
}
