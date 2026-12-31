/** Shared by the server and the browser. */

/** The only folder names the browser ever sends. The server finds the real ones. */
export const folderLabels = { inbox: 'Inbox', sent: 'Sent', archive: 'Archive', spam: 'Spam', trash: 'Trash' } as const;
export type FolderKey = keyof typeof folderLabels;
export const isFolderKey = (value: unknown): value is FolderKey => typeof value === 'string' && Object.hasOwn(folderLabels, value);

export type MessageAction = 'read' | 'unread' | 'archive' | 'delete' | 'inbox';

export type Address = { name: string; address: string };

export type MessageSummary = {
  uid: number;
  from: Address[];
  to: Address[];
  subject: string;
  date: string;
  unread: boolean;
  attachment: boolean;
};

export type MessageList = { messages: MessageSummary[]; more: boolean; uidValidity: string; unread: number };

export type Attachment = { part: string; name: string; size: number };

export type Message = Omit<MessageSummary, 'attachment'> & {
  folder: FolderKey;
  uidValidity: string;
  cc: Address[];
  replyTo: Address[];
  text: string;
  html: string;
  truncated: boolean;
  attachments: Attachment[];
  /** Our own address. */
  mailbox: string;
  /** Who to look up in Contact Leads; empty when there is nobody to. */
  leadAddress: string;
  /** undefined when leads could not be looked up. */
  lead?: { name: string; status: string } | null;
};

export type ReplyTo = { folder: FolderKey; uid: number; uidValidity: string };
export type Outgoing = { to: string[]; cc: string[]; subject: string; text: string; sendId: string; reply: ReplyTo | null };
export type SendResult = { sent: true; copied: boolean };
