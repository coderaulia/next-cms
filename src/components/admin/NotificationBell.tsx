'use client';

import { useEffect, useRef, useState } from 'react';
import { Bell, Calendar, Check, MessageSquare, UserCheck, X } from 'lucide-react';

import { csrfFetch } from '@/lib/clientCsrf';

type Notification = {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  entityType: string | null;
  entityId: string | null;
  read: boolean;
  createdAt: string;
};

export function NotificationBell() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const loadNotifications = async () => {
    const response = await csrfFetch('/api/admin/notifications?limit=10');
    if (!response.ok) return;

    const payload = (await response.json()) as { notifications: Notification[] };
    setNotifications(payload.notifications);
    setUnreadCount(payload.notifications.filter((n) => !n.read).length);
  };

  useEffect(() => {
    void loadNotifications();
    const interval = setInterval(() => {
      void loadNotifications();
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleMarkRead = async (notificationId: string) => {
    await csrfFetch('/api/admin/notifications', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'mark_read', notificationId })
    });
    void loadNotifications();
  };

  const handleMarkAllRead = async () => {
    await csrfFetch('/api/admin/notifications', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'mark_all_read' })
    });
    void loadNotifications();
  };

  const handleDelete = async (notificationId: string) => {
    await csrfFetch('/api/admin/notifications?id=' + notificationId, {
      method: 'DELETE'
    });
    void loadNotifications();
  };

  const formatTimeAgo = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'schedule_publish':
      case 'schedule_unpublish':
        return <Calendar size={15} style={{ color: '#2563eb' }} />;
      case 'approval_request':
        return <UserCheck size={15} style={{ color: '#d97706' }} />;
      case 'mention':
        return <MessageSquare size={15} style={{ color: '#059669' }} />;
      default:
        return <Bell size={15} style={{ color: '#64748b' }} />;
    }
  };

  return (
    <div className="admin-notification-bell" ref={dropdownRef}>
      <button
        type="button"
        className="admin-notification-trigger"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Notifications"
      >
        <Bell size={18} />
        {unreadCount > 0 && <span className="admin-notification-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>}
      </button>

      {isOpen && (
        <div className="admin-notification-dropdown">
          <div className="admin-notification-header">
            <h3>Notifications</h3>
            <div className="admin-notification-actions">
              {unreadCount > 0 && (
                <button type="button" onClick={() => void handleMarkAllRead()}>
                  Mark all read
                </button>
              )}
            </div>
          </div>

          <div className="admin-notification-list">
            {notifications.length === 0 ? (
              <p className="admin-notification-empty">No notifications yet</p>
            ) : (
              notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`admin-notification-item ${notification.read ? 'read' : 'unread'}`}
                >
                  <div className="admin-notification-item-icon">{getNotificationIcon(notification.type)}</div>
                  <div className="admin-notification-item-content">
                    <div className="admin-notification-item-title">
                      {!notification.read && <span className="admin-notification-dot" />}
                      {notification.title}
                    </div>
                    <div className="admin-notification-item-message">{notification.message}</div>
                    <div className="admin-notification-item-time">{formatTimeAgo(notification.createdAt)}</div>
                  </div>
                  <div className="admin-notification-item-actions">
                    {!notification.read && (
                      <button type="button" onClick={() => void handleMarkRead(notification.id)} title="Mark as read" aria-label="Mark as read">
                        <Check size={14} />
                      </button>
                    )}
                    <button type="button" onClick={() => void handleDelete(notification.id)} title="Dismiss" aria-label="Dismiss">
                      <X size={14} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
