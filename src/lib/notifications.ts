// Notificações do navegador em segundo plano (guia aberta, mesmo minimizada).
// Não é push completo via service worker (que exigiria infraestrutura de
// servidor com chaves VAPID) — mas cobre o caso de o app estar aberto numa
// aba e o usuário estar em outra janela/aplicativo.

export async function requestNotificationPermission(): Promise<boolean> {
  if (!("Notification" in window)) return false;
  if (Notification.permission === "granted") return true;
  if (Notification.permission === "denied") return false;
  const result = await Notification.requestPermission();
  return result === "granted";
}

export function notify(title: string, options?: NotificationOptions) {
  if (!("Notification" in window)) return;
  if (Notification.permission !== "granted") return;
  // Só notifica se a aba não estiver em foco — se estiver visível, o
  // indicador dentro do próprio app já é suficiente.
  if (document.visibilityState === "visible" && document.hasFocus()) return;
  try {
    const n = new Notification(title, {
      icon: "/favicon.svg",
      ...options,
    });
    n.onclick = () => {
      window.focus();
      n.close();
    };
  } catch (err) {
    console.warn("Não foi possível exibir notificação:", err);
  }
}
