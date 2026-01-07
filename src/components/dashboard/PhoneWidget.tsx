'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card } from '@/components/ui/card';
import { 
  Phone, 
  X, 
  Bell, 
  MessageSquare, 
  Send, 
  Minimize2,
  Maximize2,
  CheckCircle2,
  Circle
} from 'lucide-react';
import { MorphPanel } from '@/components/ui/ai-input';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'assistant';
  timestamp: Date;
}

interface PhoneWidgetProps {
  onClose?: () => void;
}

const PhoneWidget = ({ onClose }: PhoneWidgetProps) => {
  const { user, profile } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [activeTab, setActiveTab] = useState('chat');
  const [chatMessage, setChatMessage] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [notifications, setNotifications] = useState([
    { id: '1', title: 'Workout Reminder', message: 'Time for your afternoon workout!', time: '2 hours ago', read: false },
    { id: '2', title: 'Nutrition Tip', message: 'Remember to stay hydrated throughout the day', time: '5 hours ago', read: false },
    { id: '3', title: 'Achievement Unlocked', message: 'You completed 12 days in a row!', time: '1 day ago', read: true },
  ]);
  const [conversations, setConversations] = useState([
    { id: '1', name: 'Fitness Coach', lastMessage: 'Great progress today!', time: '2 hours ago', unread: 2 },
    { id: '2', name: 'Nutritionist', lastMessage: 'Here are some meal suggestions', time: '1 day ago', unread: 0 },
  ]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen && activeTab === 'chat' && messages.length > 0) {
      scrollToBottom();
    }
  }, [messages, isOpen, activeTab]);

  const sendMessage = async () => {
    if (!chatMessage.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: chatMessage.trim(),
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setChatMessage('');
    setIsLoading(true);

    try {
      const response = await fetch(
        'https://senture.app.n8n.cloud/webhook/6e428254-50fb-4b43-9a82-81dd35019e9b/chat',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            message: userMessage.text,
            timestamp: userMessage.timestamp.toISOString(),
            userId: user?.id || null,
            userProfile: profile || null,
          }),
        }
      );

      // Log response details for debugging
      console.log('Chat response status:', response.status, response.statusText);
      console.log('Chat response headers:', Object.fromEntries(response.headers.entries()));

      if (!response.ok) {
        // Try to get error details from response
        let errorText = `Failed to send message (${response.status})`;
        try {
          const errorData = await response.text();
          console.error('Error response body:', errorData);
          if (errorData) {
            try {
              const parsedError = JSON.parse(errorData);
              errorText = parsedError.message || parsedError.error || errorText;
            } catch {
              errorText = errorData || errorText;
            }
          }
        } catch (parseError) {
          console.error('Error parsing error response:', parseError);
        }
        throw new Error(errorText);
      }

      // Try to parse response as JSON
      let data;
      const responseText = await response.text();
      console.log('Chat response body:', responseText);
      
      try {
        data = JSON.parse(responseText);
      } catch (parseError) {
        // If response is not JSON, use the text directly
        console.warn('Response is not JSON, using text directly');
        data = { message: responseText || 'Message received successfully' };
      }

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: data.response || data.message || data.text || data.output || 'Message received successfully',
        sender: 'assistant',
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: error instanceof Error ? error.message : 'Sorry, I encountered an error. Please try again.',
        sender: 'assistant',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const markNotificationAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((notif) =>
        notif.id === id ? { ...notif, read: true } : notif
      )
    );
  };

  const unreadNotificationsCount = notifications.filter((n) => !n.read).length;
  const unreadMessagesCount = conversations.reduce((sum, conv) => sum + conv.unread, 0);

  return (
    <>
      {/* AI Chatbot Widget */}
      <div
        className={cn(
          'fixed bottom-6 left-6 z-[100] transition-all duration-500 ease-out',
          !isOpen && 'cursor-pointer'
        )}
        onClick={() => {
          if (!isOpen) {
            setIsOpen(true);
            setIsMinimized(false);
          }
        }}
      >
        {/* Chatbot Card */}
        <div className="relative">
          {/* Outer Card */}
          <div
            className={cn(
              'relative bg-card border border-border rounded-2xl shadow-2xl backdrop-blur-sm transition-all duration-500',
              'transition-all duration-500',
              isOpen
                ? 'w-[380px] h-[600px]'
                : 'w-[280px] h-[60px]'
            )}
            style={{
              boxShadow: '0 20px 60px rgba(0, 0, 0, 0.15), 0 0 0 1px rgba(255, 255, 255, 0.1)',
            }}
          >
            {/* Content Area */}
            <div className={cn(
              'relative w-full h-full bg-card rounded-2xl overflow-hidden transition-all duration-500',
              !isOpen && 'cursor-pointer'
            )}>

              {/* Content Area */}
              {isOpen ? (
                <div className="h-full flex flex-col bg-card relative">
                  {/* Header with AI branding */}
                  <div className="flex items-center justify-between px-4 py-3 border-b bg-card/50 backdrop-blur-sm">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-gradient-to-r from-primary to-primary/80 flex items-center justify-center">
                        <MessageSquare className="h-4 w-4 text-primary-foreground" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-sm text-foreground">AI Assistant</h3>
                        <p className="text-xs text-muted-foreground">Always here to help</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      {onClose && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 hover:bg-muted"
                          onClick={(e) => {
                            e.stopPropagation();
                            onClose();
                          }}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 hover:bg-muted"
                        onClick={(e) => {
                          e.stopPropagation();
                          setIsMinimized(!isMinimized);
                        }}
                      >
                        <Minimize2 className="h-4 w-4" />
                      </Button>
                      {!onClose && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 hover:bg-muted"
                        onClick={(e) => {
                          e.stopPropagation();
                          setIsOpen(false);
                          setIsMinimized(false);
                        }}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                      )}
                    </div>
                  </div>

                  {/* Tabs */}
                  {!isMinimized && (
                    <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col min-h-0">
                      <TabsList className="grid w-full grid-cols-3 rounded-none bg-card/50 backdrop-blur-sm">
                        <TabsTrigger
                          value="notifications"
                          className="relative text-xs py-3 data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:text-primary data-[state=active]:bg-transparent transition-colors"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveTab('notifications');
                          }}
                        >
                          <Bell className="h-4 w-4 mr-2" />
                          <span className="hidden sm:inline">Notifications</span>
                          {unreadNotificationsCount > 0 && (
                            <span className="ml-2 h-5 w-5 rounded-full bg-destructive text-white text-[10px] flex items-center justify-center font-bold">
                              {unreadNotificationsCount}
                            </span>
                          )}
                        </TabsTrigger>
                        <TabsTrigger
                          value="messaging"
                          className="relative text-xs py-3 data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:text-primary data-[state=active]:bg-transparent transition-colors"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveTab('messaging');
                          }}
                        >
                          <MessageSquare className="h-4 w-4 mr-2" />
                          <span className="hidden sm:inline">Messages</span>
                          {unreadMessagesCount > 0 && (
                            <span className="ml-2 h-5 w-5 rounded-full bg-destructive text-white text-[10px] flex items-center justify-center font-bold">
                              {unreadMessagesCount}
                            </span>
                          )}
                        </TabsTrigger>
                        <TabsTrigger
                          value="chat"
                          className="text-xs py-3 data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:text-primary data-[state=active]:bg-transparent transition-colors"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveTab('chat');
                          }}
                        >
                          Chat
                        </TabsTrigger>
                      </TabsList>

                      {/* Notifications Tab */}
                      <TabsContent 
                        value="notifications" 
                        className="flex-1 m-0 p-0 overflow-hidden"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <ScrollArea className="h-full">
                          <div className="p-4 space-y-3">
                            {notifications.map((notification) => (
                              <Card
                                key={notification.id}
                                className={cn(
                                  'p-3 cursor-pointer hover:bg-accent transition-colors',
                                  !notification.read && 'border-primary/50 bg-primary/5'
                                )}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  markNotificationAsRead(notification.id);
                                }}
                              >
                                <div className="flex items-start gap-3">
                                  <div className="mt-1">
                                    {notification.read ? (
                                      <Circle className="h-4 w-4 text-muted-foreground" />
                                    ) : (
                                      <CheckCircle2 className="h-4 w-4 text-primary" />
                                    )}
                                  </div>
                                  <div className="flex-1">
                                    <h4 className="font-semibold text-sm">{notification.title}</h4>
                                    <p className="text-sm text-muted-foreground mt-1">
                                      {notification.message}
                                    </p>
                                    <p className="text-xs text-muted-foreground mt-2">
                                      {notification.time}
                                    </p>
                                  </div>
                                </div>
                              </Card>
                            ))}
                          </div>
                        </ScrollArea>
                      </TabsContent>

                      {/* Messaging Tab */}
                      <TabsContent 
                        value="messaging" 
                        className="flex-1 m-0 p-0 overflow-hidden"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <ScrollArea className="h-full">
                          <div className="p-4 space-y-2">
                            {conversations.map((conversation) => (
                              <Card
                                key={conversation.id}
                                className="p-3 cursor-pointer hover:bg-accent transition-colors"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <div className="flex items-start gap-3">
                                  <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center">
                                    <MessageSquare className="h-5 w-5 text-primary" />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between">
                                      <h4 className="font-semibold text-sm truncate">
                                        {conversation.name}
                                      </h4>
                                      {conversation.unread > 0 && (
                                        <span className="h-5 w-5 rounded-full bg-primary text-white text-xs flex items-center justify-center ml-2">
                                          {conversation.unread}
                                        </span>
                                      )}
                                    </div>
                                    <p className="text-sm text-muted-foreground truncate mt-1">
                                      {conversation.lastMessage}
                                    </p>
                                    <p className="text-xs text-muted-foreground mt-1">
                                      {conversation.time}
                                    </p>
                                  </div>
                                </div>
                              </Card>
                            ))}
                          </div>
                        </ScrollArea>
                      </TabsContent>

                      {/* Chat Tab */}
                      <TabsContent
                        value="chat"
                        className="flex-1 m-0 p-0 overflow-hidden flex flex-col min-h-0"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex-1 overflow-y-auto p-4 space-y-4">
                          {/* Messages display */}
                          {messages.map((message) => (
                            <div
                              key={message.id}
                              className={cn(
                                'flex gap-3',
                                message.sender === 'user' ? 'justify-end' : 'justify-start'
                              )}
                            >
                              {message.sender === 'assistant' && (
                                <div className="h-8 w-8 rounded-full bg-gradient-to-r from-primary to-primary/80 flex items-center justify-center flex-shrink-0 mt-1">
                                  <MessageSquare className="h-4 w-4 text-primary-foreground" />
                                </div>
                              )}
                              <div
                                className={cn(
                                  'max-w-[75%] rounded-2xl px-4 py-3 shadow-sm',
                                  message.sender === 'user'
                                    ? 'bg-primary text-primary-foreground rounded-br-md'
                                    : 'bg-card border border-border text-foreground rounded-bl-md'
                                )}
                              >
                                <p className="text-sm whitespace-pre-wrap leading-relaxed">{message.text}</p>
                                <p className="text-xs opacity-60 mt-2">
                                  {message.timestamp.toLocaleTimeString([], {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })}
                                </p>
                              </div>
                              {message.sender === 'user' && (
                                <div className="h-8 w-8 rounded-full bg-gradient-to-r from-muted to-muted/80 flex items-center justify-center flex-shrink-0 mt-1">
                                  <span className="text-xs font-medium text-muted-foreground">You</span>
                                </div>
                              )}
                            </div>
                          ))}
                          {isLoading && (
                            <div className="flex gap-3 justify-start">
                              <div className="h-8 w-8 rounded-full bg-gradient-to-r from-primary to-primary/80 flex items-center justify-center flex-shrink-0">
                                <MessageSquare className="h-4 w-4 text-primary-foreground" />
                              </div>
                              <div className="bg-card border border-border rounded-2xl rounded-bl-md px-4 py-3 shadow-sm">
                                <div className="flex gap-1">
                                  <div className="h-2 w-2 bg-primary/60 rounded-full animate-bounce" />
                                  <div className="h-2 w-2 bg-primary/60 rounded-full animate-bounce [animation-delay:0.2s]" />
                                  <div className="h-2 w-2 bg-primary/60 rounded-full animate-bounce [animation-delay:0.4s]" />
                                </div>
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Input using MorphPanel */}
                        <div className="border-t border-border p-4">
                          <MorphPanel
                            onSubmit={async (message) => {
                              const userMessage: Message = {
                                id: Date.now().toString(),
                                text: message,
                                sender: 'user',
                                timestamp: new Date(),
                              };
                              setMessages((prev) => [...prev, userMessage]);
                              setIsLoading(true);

                              try {
                                const response = await fetch(
                                  'https://senture.app.n8n.cloud/webhook/6e428254-50fb-4b43-9a82-81dd35019e9b/chat',
                                  {
                                    method: 'POST',
                                    headers: {
                                      'Content-Type': 'application/json',
                                    },
                                    body: JSON.stringify({
                                      message: userMessage.text,
                                      timestamp: userMessage.timestamp.toISOString(),
                                      userId: user?.id || null,
                                      userProfile: profile || null,
                                    }),
                                  }
                                );

                                if (!response.ok) {
                                  let errorText = `Failed to send message (${response.status})`;
                                  try {
                                    const errorData = await response.text();
                                    if (errorData) {
                                      try {
                                        const parsedError = JSON.parse(errorData);
                                        errorText = parsedError.message || parsedError.error || errorText;
                                      } catch {
                                        errorText = errorData || errorText;
                                      }
                                    }
                                  } catch (parseError) {
                                    console.error('Error parsing error response:', parseError);
                                  }
                                  throw new Error(errorText);
                                }

                                let data;
                                const responseText = await response.text();
                                try {
                                  data = JSON.parse(responseText);
                                } catch (parseError) {
                                  data = { message: responseText || 'Message received successfully' };
                                }

                                const assistantMessage: Message = {
                                  id: (Date.now() + 1).toString(),
                                  text: data.response || data.message || data.text || data.output || 'Message received successfully',
                                  sender: 'assistant',
                                  timestamp: new Date(),
                                };
                                setMessages((prev) => [...prev, assistantMessage]);
                              } catch (error) {
                                console.error('Error sending message:', error);
                                const errorMessage: Message = {
                                  id: (Date.now() + 1).toString(),
                                  text: error instanceof Error ? error.message : 'Sorry, I encountered an error. Please try again.',
                                  sender: 'assistant',
                                  timestamp: new Date(),
                                };
                                setMessages((prev) => [...prev, errorMessage]);
                              } finally {
                                setIsLoading(false);
                              }
                            }}
                          />
                        </div>
                      </TabsContent>
                    </Tabs>
                  )}
                </div>
              ) : (
                <div className="h-full flex items-center justify-between px-4 bg-gradient-to-r from-primary/10 to-primary/5 rounded-2xl">
                  {/* AI Avatar and Status */}
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-gradient-to-r from-primary to-primary/80 flex items-center justify-center">
                      <MessageSquare className="h-4 w-4 text-primary-foreground" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground">AI Assistant</p>
                      <p className="text-xs text-muted-foreground">Click to chat</p>
                    </div>
                  </div>

                  {/* Notification Badge */}
                  {(unreadNotificationsCount > 0 || unreadMessagesCount > 0) && (
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center justify-center h-5 w-5 rounded-full bg-primary text-primary-foreground text-xs font-bold">
                        {unreadNotificationsCount + unreadMessagesCount}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default PhoneWidget;

