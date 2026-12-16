export type MessageSender = {
  id: number;
  fullName: string;
};

export type Message = {
  id: number;
  groupId: number;
  content: string;
  sender: MessageSender;
  createdAt: string;
};

export type SendMessageInput = {
  content: string;
};
