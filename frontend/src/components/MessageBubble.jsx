import React from 'react';
import { Check, CheckCheck } from 'lucide-react';

export default function MessageBubble({ message, isOwn }) {
  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const isEmojiOnly = message.messageType === 'EMOJI';
  const isImageMessage = message.messageType === 'IMAGE' && Boolean(message.fileUrl);
  const isFileMessage = message.messageType === 'FILE' || (message.messageType === 'IMAGE' && !message.fileUrl);

  return (
    <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'} mb-2`}>
      <div
        className={`${
          isOwn ? 'adda-message-sent' : 'adda-message-received'
        } max-w-xs break-words`}
      >
        {isImageMessage ? (
          <div className="space-y-2">
            <img
              src={message.fileUrl}
              alt={message.fileName || 'Shared image'}
              className="max-h-56 w-full rounded-lg object-cover"
            />
            <p className="text-xs opacity-90">{message.fileName}</p>
          </div>
        ) : isFileMessage ? (
          <div className="space-y-1">
            <p className="text-sm font-semibold">Attachment</p>
            <p className="text-sm break-all">{message.fileName || message.message}</p>
            {message.fileUrl && (
              <a
                href={message.fileUrl}
                download={message.fileName || 'attachment'}
                className="text-xs underline"
                target="_blank"
                rel="noreferrer"
              >
                Open file
              </a>
            )}
          </div>
        ) : (
          <p className={isEmojiOnly ? 'text-3xl leading-tight' : 'text-sm'}>{message.message}</p>
        )}
        <div className="flex items-center justify-end gap-1 mt-1 text-xs opacity-70">
          <span>{formatTime(message.createdAt)}</span>
          {isOwn && (
            message.isSeen ? (
              <CheckCheck size={14} />
            ) : (
              <Check size={14} />
            )
          )}
        </div>
      </div>
    </div>
  );
}
