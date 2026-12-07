"use client";

import { useEffect, useRef, useState } from "react";
import { Bell, CheckCheck, Inbox } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Notice = { id: string; title: string; message: string; createdAt: string; read: boolean };
type NewNotice = { userId: string; title: string; message: string };
const storagePrefix = "farepool.notifications.";
const eventName = "farepool:notification";

function readNotices(userId: string) {
  try {
    const value = JSON.parse(localStorage.getItem(`${storagePrefix}${userId}`) ?? "[]");
    return Array.isArray(value) ? value as Notice[] : [];
  } catch {
    return [];
  }
}

export function publishNotification(notice: NewNotice) {
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent<NewNotice>(eventName, { detail: notice }));
}

export function NotificationCenter() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [open, setOpen] = useState(false);
  const unreadCount = notices.filter((notice) => !notice.read).length;

  useEffect(() => {
    const client = createClient();
    if (!client) return;
    let active = true;
    const applyUser = (id: string | null) => {
      if (!active) return;
      setUserId(id);
      setNotices(id ? readNotices(id) : []);
      setOpen(false);
    };
    client.auth.getUser().then(({ data }) => applyUser(data.user?.id ?? null));
    const { data: { subscription } } = client.auth.onAuthStateChange((_event, session) => applyUser(session?.user.id ?? null));
    const handleNewNotice = (event: Event) => {
      const detail = (event as CustomEvent<NewNotice>).detail;
      if (!detail || detail.userId !== userId) return;
      setNotices((current) => {
        const next = [{ id: `${Date.now()}-${Math.random()}`, title: detail.title, message: detail.message, createdAt: new Date().toISOString(), read: false }, ...current].slice(0, 30);
        localStorage.setItem(`${storagePrefix}${detail.userId}`, JSON.stringify(next));
        return next;
      });
    };
    const onPointerDown = (event: PointerEvent) => { if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setOpen(false); };
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    window.addEventListener(eventName, handleNewNotice);
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      active = false;
      subscription.unsubscribe();
      window.removeEventListener(eventName, handleNewNotice);
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [userId]);

  function toggleOpen() {
    const nextOpen = !open;
    setOpen(nextOpen);
    if (nextOpen && unreadCount && userId) {
      setNotices((current) => {
        const next = current.map((notice) => ({ ...notice, read: true }));
        localStorage.setItem(`${storagePrefix}${userId}`, JSON.stringify(next));
        return next;
      });
    }
  }

  return <div className="notification-center" ref={rootRef}>
    <button className="icon-button notification-trigger" type="button" aria-label={unreadCount ? `Notifications, ${unreadCount} unread` : "Notifications"} aria-haspopup="dialog" aria-expanded={open} title={unreadCount ? "You have unread notifications" : "No unread notifications"} onClick={toggleOpen}>
      <Bell size={17} />{unreadCount > 0 && <i />}
    </button>
    {open && <section className="notification-popover" role="dialog" aria-label="Notifications">
      <header><div><strong>Notifications</strong><small>{unreadCount ? `${unreadCount} unread` : "You're all caught up"}</small></div>{notices.length > 0 && <span className="notification-count"><CheckCheck size={12} /> Seen</span>}</header>
      {notices.length ? <div className="notification-list">{notices.map((notice) => <article className={`notification-item${notice.read ? " read" : " unread"}`} key={notice.id}><span className="notification-item-icon"><Inbox size={14} /></span><div><strong>{notice.title}</strong><p>{notice.message}</p><time dateTime={notice.createdAt}>{new Date(notice.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</time></div></article>)}</div> : <div className="notification-empty"><span><Inbox size={18} /></span><strong>There are no notifications right now</strong><small>Updates about your FarePool activity will appear here.</small></div>}
    </section>}
  </div>;
}
