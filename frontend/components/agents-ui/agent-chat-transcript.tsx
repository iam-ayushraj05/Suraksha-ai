'use client';

import { type ComponentProps } from 'react';
import { AnimatePresence } from 'motion/react';
import { type AgentState, type ReceivedMessage } from '@livekit/components-react';
import { AgentChatIndicator } from '@/components/agents-ui/agent-chat-indicator';
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from '@/components/ai-elements/conversation';
import { Message, MessageContent, MessageResponse } from '@/components/ai-elements/message';

/**
 * Props for the AgentChatTranscript component.
 */
export interface AgentChatTranscriptProps extends ComponentProps<'div'> {
  /**
   * The current state of the agent. When 'thinking', displays a loading indicator.
   */
  agentState?: AgentState;
  /**
   * Array of messages to display in the transcript.
   * @defaultValue []
   */
  messages?: ReceivedMessage[];
  /**
   * Additional CSS class names to apply to the conversation container.
   */
  className?: string;
}

/**
 * A chat transcript component that displays a conversation between the user and agent.
 * Shows messages with timestamps and origin indicators, plus a thinking indicator
 * when the agent is processing.
 *
 * @extends ComponentProps<'div'>
 *
 * @example
 * ```tsx
 * <AgentChatTranscript
 *   agentState={agentState}
 *   messages={chatMessages}
 * />
 * ```
 */
export function AgentChatTranscript({
  agentState,
  messages = [],
  className,
  ...props
}: AgentChatTranscriptProps) {
  return (
    <Conversation className={className} {...props}>
      <ConversationContent className="gap-4">
        {messages.map((receivedMessage) => {
          const { id, timestamp, from, message } = receivedMessage;
          const isUser = from?.isLocal === true;
          const messageOrigin = isUser ? 'user' : 'assistant';
          const time = new Date(timestamp);
          const formattedTime = time.toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          });

          return (
            <Message key={id} from={messageOrigin} className="animate-in fade-in slide-in-from-bottom-2 duration-300">
              {/* Header Label, Avatar & Timestamp */}
              <div
                className={`mb-1.5 flex items-center gap-2 text-xs font-semibold ${
                  isUser ? 'justify-end text-blue-400' : 'justify-start text-blue-400'
                }`}
              >
                {isUser ? (
                  <>
                    <span className="text-[11px] font-normal text-slate-400">{formattedTime}</span>
                    <span className="flex items-center gap-1.5 rounded-full border border-blue-500/30 bg-blue-500/10 px-2.5 py-0.5 font-bold text-blue-400">
                      <span className="flex size-4 items-center justify-center rounded-full bg-blue-500/20 text-[10px]">👤</span>
                      User
                    </span>
                  </>
                ) : (
                  <>
                    <span className="flex items-center gap-1.5 rounded-full border border-red-500/30 bg-red-500/10 px-2.5 py-0.5 font-bold text-red-400">
                      <span className="text-sm">🛡️</span> Suraksha AI
                    </span>
                    <span className="text-[11px] font-normal text-slate-400">{formattedTime}</span>
                  </>
                )}
              </div>

              <MessageContent
                className={`shadow-xl backdrop-blur-xl transition-all ${
                  isUser
                    ? 'rounded-2xl rounded-tr-xs border border-blue-500/30 bg-gradient-to-r from-blue-600 to-blue-700 text-white'
                    : 'rounded-2xl rounded-tl-xs border border-white/10 bg-slate-900/90 text-slate-100'
                }`}
              >
                <MessageResponse>{message}</MessageResponse>
              </MessageContent>
            </Message>
          );
        })}
        <AnimatePresence>
          {agentState === 'thinking' && (
            <div className="flex items-center gap-2 py-2 text-xs font-semibold text-amber-600 dark:text-amber-400 animate-pulse">
              <AgentChatIndicator size="sm" />
              <span>Suraksha AI is analyzing your situation...</span>
            </div>
          )}
        </AnimatePresence>
      </ConversationContent>
      <ConversationScrollButton />
    </Conversation>
  );
}
