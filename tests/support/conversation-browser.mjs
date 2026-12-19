import { API_URL, FE_URL, notification, notificationFixture, stamp } from "./notification-browser.mjs";

export async function conversationFixture(browser) {
  const app = await notificationFixture(browser, { items: [
    notification(544, { isRead: true, readAt: stamp }),
    notification(543, { isRead: true, readAt: stamp, targetId: 12 }),
  ] });
  const { page, state } = app;
  const headers = { "Access-Control-Allow-Origin": new URL(FE_URL).origin,
    "Access-Control-Allow-Headers": "Authorization, Content-Type", "Access-Control-Allow-Methods": "GET, POST, OPTIONS" };
  const threads = new Map([[11, []], [12, []]]);
  const chat = [];
  const posts = { chat: 0, thread: 0 };
  let serial = 0;
  const active = (topic) => state.sockets.filter((socket) => !socket.closed && socket.subscriptions.has(topic));
  const message = (id, content, extra = {}) => ({ id, groupId: 1, content,
    sender: { id: 1, fullName: "Tài khoản A" }, createdAt: stamp, ...extra });
  const reply = (id, targetId, content, extra = {}) => message(id, content, { targetType: "TASK", targetId, ...extra });
  const emit = (topic, value) => {
    for (const socket of active(topic)) {
      const sub = socket.subscriptions.get(topic);
      socket.ws.send(`MESSAGE\nsubscription:${sub.id}\ndestination:${topic}\nmessage-id:conversation-${++serial}\ncontent-type:application/json\n\n${JSON.stringify(value)}\0`);
    }
  };
  await page.route(`${API_URL}/api/groups/1/tasks/12`, (route) => route.fulfill({ status: 200, headers, contentType: "application/json", body: JSON.stringify({
    id: 12, groupId: 1, title: "Nhiệm vụ 12 để thử chuyển thread", description: null, status: "TODO", dueDate: "2026-12-30",
    assignee: { id: 1, fullName: "Tài khoản A" }, creator: { id: 1, fullName: "Tài khoản A" }, createdAt: stamp, updatedAt: stamp,
  }) }));
  for (const kind of ["chat", "thread"]) {
    const endpoint = kind === "chat" ? "messages" : "thread-messages";
    await page.route(`${API_URL}/api/groups/1/${endpoint}*`, async (route) => {
      const req = route.request();
      if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers });
      const json = (value, status = 200) => route.fulfill({ status, headers, contentType: "application/json", body: JSON.stringify(value) });
      if (req.method() === "POST") {
        const body = req.postDataJSON();
        const id = 100 + ++posts[kind];
        const saved = kind === "chat" ? message(id, body.content) : reply(id, body.targetId, body.content);
        (kind === "chat" ? chat : threads.get(body.targetId)).unshift(saved);
        emit(`/topic/groups/1/${endpoint}`, saved);
        // Cố tình để STOMP đến trước response POST để kiểm tra bỏ trùng.
        await new Promise((done) => setTimeout(done, 100));
        return json(saved, 201);
      }
      const targetId = Number(new URL(req.url()).searchParams.get("targetId"));
      const items = kind === "chat" ? chat : threads.get(targetId) ?? [];
      return json({ items: items.slice(0, 20), page: 0, size: 20, totalItems: items.length, totalPages: Math.ceil(items.length / 20) });
    });
  }
  const enterThread = async (id = 544) => {
    await app.open();
    await page.getByRole("button", { name: `Mở thông báo: Thông báo thử ${id}`, exact: true }).click();
    await page.waitForURL(`**/groups/1/tasks/${id === 544 ? 11 : 12}`);
    await page.getByRole("textbox", { name: "Nội dung phản hồi" }).waitFor();
  };
  return { ...app, threads, chat, posts, message, reply, emitConversation: emit, active, enterThread };
}
