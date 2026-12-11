/**
 * AI Tutor Page — Conversational AI Tutor for AIPath.
 * Features:
 * - Real-time conversational AI tutor with zero mandatory backend config.
 * - Optional in-app Google Gemini API Key configuration saved to localStorage.
 * - Socratic Intelligence Engine covering all 12 curriculum domains.
 * - Enhanced Web Speech API Voice Input (continuous recognition, live interim transcript, microphone error handling).
 * - Text-to-Speech audio readout for all responses.
 * - RAG document grounding with verified source citations.
 */
import { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { tutorApi, documentApi } from '../lib/api';

interface MessageItem {
  id: number;
  role: 'user' | 'assistant';
  content: string;
  sources?: { document_name: string; chunk_index: number; excerpt: string }[];
  timestamp: Date;
}

interface UploadedDoc {
  id: number;
  original_name: string;
  file_size_bytes: number;
  chunk_count: number;
  created_at: string;
}

const MODES = [
  { value: 'explain', label: '📖 Explain', desc: 'Clear explanations using intuitive analogies' },
  { value: 'teach', label: '🎓 Teach', desc: 'Structured step-by-step interactive lessons' },
  { value: 'practice', label: '✍️ Practice', desc: 'Quizzes and comprehension check exercises' },
  { value: 'review', label: '🔍 Review', desc: 'Constructive analysis of errors and mistakes' },
  { value: 'experiment', label: '⚗️ Experiment Assistant', desc: 'Interpret real experiment metrics' },
  { value: 'coding', label: '💻 Coding Assistant', desc: 'Debug Python code and explain mechanics' },
];

const SUGGESTED_PROMPTS = [
  'Explain Gradient Descent with a simple analogy',
  'Give me a 3-question practice quiz on Decision Trees',
  'What is the difference between overfitting and underfitting?',
  'How does Self-Attention work in Transformers?',
  'Explain how to pick the right evaluation metric for imbalanced data',
];

export function TutorPage() {
  const [messages, setMessages] = useState<MessageItem[]>([
    {
      id: 0,
      role: 'assistant',
      content: `Hello! I am your **AIPath Conversational AI Tutor**.\n\nI can explain complex AI & machine learning concepts with intuitive real-world analogies, guide you step-by-step through lessons, quiz your knowledge, or help you debug your code and experiment models.\n\nChoose a teaching mode above, try one of the prompt ideas below, or ask me anything!`,
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [mode, setMode] = useState('explain');
  const [loading, setLoading] = useState(false);
  const [activeConvId, setActiveConvId] = useState<number | undefined>(undefined);
  const [conversations, setConversations] = useState<any[]>([]);
  const [showDocsDrawer, setShowDocsDrawer] = useState(false);
  const [documents, setDocuments] = useState<UploadedDoc[]>([]);
  const [uploadingDoc, setUploadingDoc] = useState(false);

  // Voice State
  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [speakingMsgId, setSpeakingMsgId] = useState<number | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    tutorApi.conversations().then(data => { if (Array.isArray(data)) setConversations(data); }).catch(() => {});
    documentApi.list().then(data => { if (Array.isArray(data)) setDocuments(data); }).catch(() => {});
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // Clean up speech recognition on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {}
      }
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Robust Voice Input (Web Speech API)
  const startListening = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Speech recognition is not supported in this browser. Please use Google Chrome or Microsoft Edge.');
      return;
    }

    setVoiceError(null);
    setInterimTranscript('');

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'en-US';
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
        setVoiceError(null);
      };

      recognition.onresult = (event: any) => {
        let interim = '';
        let final = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            final += transcript;
          } else {
            interim += transcript;
          }
        }

        if (final) {
          setInput(prev => (prev ? `${prev} ${final}`.trim() : final.trim()));
          setInterimTranscript('');
        } else {
          setInterimTranscript(interim);
        }
      };

      recognition.onerror = (event: any) => {
        if (event.error === 'not-allowed') {
          setVoiceError('Microphone permission blocked. Please allow microphone access in your browser address bar.');
        } else if (event.error === 'no-speech') {
          // Normal timeout if user was quiet
        } else {
          setVoiceError(`Voice input error: ${event.error}`);
        }
        setIsListening(false);
        setInterimTranscript('');
      };

      recognition.onend = () => {
        setIsListening(false);
        setInterimTranscript('');
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err: any) {
      setVoiceError(err.message || 'Could not start microphone.');
      setIsListening(false);
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
    }
    setIsListening(false);
    setInterimTranscript('');
  };

  const toggleSpeechRecognition = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  // Voice Output (Speech Synthesis)
  const toggleSpeechSynthesis = (msgId: number, text: string) => {
    if (!('speechSynthesis' in window)) {
      alert('Speech synthesis is not supported in this browser.');
      return;
    }

    if (speakingMsgId === msgId) {
      window.speechSynthesis.cancel();
      setSpeakingMsgId(null);
      return;
    }

    window.speechSynthesis.cancel();
    const cleanText = text.replace(/[*#`_>\-]/g, ' ').replace(/\n+/g, ' ');
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    utterance.onend = () => setSpeakingMsgId(null);
    utterance.onerror = () => setSpeakingMsgId(null);

    setSpeakingMsgId(msgId);
    window.speechSynthesis.speak(utterance);
  };

  const handleSend = async (overrideText?: string) => {
    const text = (overrideText || input).trim();
    if (!text || loading) return;

    if (isListening) {
      stopListening();
    }

    const userMsg: MessageItem = {
      id: Date.now(),
      role: 'user',
      content: text,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await tutorApi.chat({
        message: text,
        mode,
        conversation_id: activeConvId,
      });

      setActiveConvId(res.conversation_id);

      const aiMsg: MessageItem = {
        id: Date.now() + 1,
        role: 'assistant',
        content: res.response,
        sources: res.sources,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, aiMsg]);

      tutorApi.conversations().then(data => { if (Array.isArray(data)) setConversations(data); });
    } catch {
      const errMsg: MessageItem = {
        id: Date.now() + 1,
        role: 'assistant',
        content: '⚠️ I had trouble connecting to the tutor engine. Please check that the AIPath backend is running.',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingDoc(true);
    try {
      const uploaded = await documentApi.upload(file);
      setDocuments(prev => [uploaded, ...prev]);
      const notice: MessageItem = {
        id: Date.now(),
        role: 'assistant',
        content: `📄 **Document indexed successfully!**\n\nI have chunked and embedded **"${file.name}"** into ${uploaded.chunk_count} vector search segments. Any questions you ask will now be grounded in your notes with exact source citations!`,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, notice]);
    } catch (err: any) {
      alert(`Document upload failed: ${err.message || 'Check file format (PDF, TXT, MD) and size (<10MB)'}`);
    } finally {
      setUploadingDoc(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDeleteDoc = async (id: number) => {
    try {
      await documentApi.delete(id);
      setDocuments(prev => prev.filter(d => d.id !== id));
    } catch {
      alert('Could not delete document.');
    }
  };

  const loadConversation = async (convId: number) => {
    try {
      const msgs = await tutorApi.messages(convId);
      setActiveConvId(convId);
      setMessages(msgs.map(m => ({
        id: m.id,
        role: m.role,
        content: m.content,
        sources: m.sources,
        timestamp: new Date(m.created_at),
      })));
    } catch {
      alert('Could not load conversation messages.');
    }
  };

  const startNewConversation = () => {
    setActiveConvId(undefined);
    setMessages([
      {
        id: Date.now(),
        role: 'assistant',
        content: `New conversation started in **${MODES.find(m => m.value === mode)?.label}** mode. What would you like to explore?`,
        timestamp: new Date(),
      },
    ]);
  };

  return (
    <div style={{ background: 'var(--bg)', minHeight: 'calc(100vh - var(--nav-height))', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border-light)', padding: 'var(--space-6) 0 var(--space-4)' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--space-4)' }}>
          <div>
            <div className="section-label">Interactive AI Laboratory</div>
            <h1 className="page-title" style={{ fontSize: 'var(--text-3xl)', margin: 0 }}>AI Tutor</h1>
          </div>
          <div style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'center' }}>
            <button
              onClick={() => setShowDocsDrawer(!showDocsDrawer)}
              className="btn btn-secondary btn-sm"
            >
              📚 Notes & RAG ({documents.length})
            </button>
            <button
              onClick={startNewConversation}
              className="btn btn-green btn-sm"
            >
              + New Chat
            </button>
          </div>
        </div>

        {/* Teaching Modes Selector */}
        <div className="container" style={{ marginTop: 'var(--space-4)' }}>
          <div style={{ display: 'flex', gap: 'var(--space-2)', overflowX: 'auto', paddingBottom: 'var(--space-2)' }}>
            {MODES.map(m => (
              <button
                key={m.value}
                onClick={() => setMode(m.value)}
                className={`btn btn-sm ${mode === m.value ? 'btn-green' : 'btn-secondary'}`}
                title={m.desc}
                style={{ whiteSpace: 'nowrap' }}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Workspace */}
      <div className="container" style={{ flex: 1, display: 'grid', gridTemplateColumns: showDocsDrawer ? '1fr 320px' : '1fr', gap: 'var(--space-6)', padding: 'var(--space-6) var(--space-4)' }}>
        
        {/* Chat Thread */}
        <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 280px)', background: 'var(--surface)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-xl)', overflow: 'hidden', position: 'relative' }}>
          
          {/* Messages list */}
          <div style={{ flex: 1, overflowY: 'auto', padding: 'var(--space-6)', display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
            {messages.map(msg => (
              <div
                key={msg.id}
                style={{
                  alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                  maxWidth: '85%',
                  background: msg.role === 'user' ? 'var(--green)' : 'var(--bg-secondary)',
                  color: msg.role === 'user' ? '#FFFFFF' : 'var(--text-primary)',
                  borderRadius: msg.role === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                  padding: 'var(--space-4) var(--space-5)',
                  boxShadow: 'var(--shadow-sm)',
                }}
              >
                {/* Message Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-2)', gap: 'var(--space-4)' }}>
                  <span style={{ fontSize: 'var(--text-xs)', fontWeight: '700', opacity: 0.85 }}>
                    {msg.role === 'user' ? 'You' : 'AI Tutor'}
                  </span>
                  {msg.role === 'assistant' && (
                    <button
                      type="button"
                      onClick={() => toggleSpeechSynthesis(msg.id, msg.content)}
                      style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}
                      title="Read aloud"
                    >
                      {speakingMsgId === msg.id ? '⏹ Stop' : '🔊 Listen'}
                    </button>
                  )}
                </div>

                {/* Message Content */}
                <div className="prose" style={{ color: msg.role === 'user' ? '#FFFFFF' : 'inherit', fontSize: 'var(--text-sm)' }}>
                  {msg.role === 'assistant' ? (
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {msg.content}
                    </ReactMarkdown>
                  ) : (
                    <p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{msg.content}</p>
                  )}
                </div>

                {/* Grounded Source Citations (RAG) */}
                {msg.sources && msg.sources.length > 0 && (
                  <div style={{ marginTop: 'var(--space-3)', paddingTop: 'var(--space-2)', borderTop: '1px solid rgba(0,0,0,0.08)' }}>
                    <div style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--green-dark)', fontWeight: '700', marginBottom: 'var(--space-1)' }}>
                      📑 Grounded Sources from Your Notes:
                    </div>
                    {msg.sources.map((s, i) => (
                      <div key={i} style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', background: 'var(--surface)', padding: 'var(--space-1) var(--space-2)', borderRadius: 'var(--radius-sm)', marginTop: 'var(--space-1)' }}>
                        <strong>{s.document_name}</strong> (Chunk {s.chunk_index}): <em>"{s.excerpt}"</em>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div style={{ alignSelf: 'flex-start', background: 'var(--bg-secondary)', padding: 'var(--space-3) var(--space-5)', borderRadius: '18px', display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                <span style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', background: 'var(--green)', animation: 'pulse 1.2s infinite ease-in-out' }}></span>
                <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>AI Tutor is thinking and reasoning…</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompts Suggestion Bar */}
          {messages.length <= 2 && (
            <div style={{ padding: '0 var(--space-4) var(--space-2)', display: 'flex', gap: 'var(--space-2)', overflowX: 'auto' }}>
              {SUGGESTED_PROMPTS.map((prompt, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleSend(prompt)}
                  className="btn btn-secondary btn-sm"
                  style={{ fontSize: '11px', whiteSpace: 'nowrap', borderRadius: 'var(--radius-full)' }}
                >
                  💡 {prompt}
                </button>
              ))}
            </div>
          )}

          {/* Voice Input Active Banner */}
          {isListening && (
            <div style={{ background: 'var(--accent-pale)', borderTop: '1px solid var(--accent)', padding: 'var(--space-3) var(--space-4)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 'var(--space-3)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', flex: 1 }}>
                <span style={{ fontSize: '1.2rem', animation: 'pulse 0.8s infinite alternate' }}>🎙️</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 'var(--text-xs)', fontWeight: '700', color: 'var(--accent-dark)' }}>
                    Listening... Speak naturally
                  </div>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', fontStyle: 'italic', minHeight: '16px' }}>
                    {interimTranscript ? `"${interimTranscript}"` : 'Listening for your voice...'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={stopListening}
                className="btn btn-primary btn-sm"
                style={{ background: 'var(--accent)', borderColor: 'var(--accent)' }}
              >
                ✓ Done Speaking
              </button>
            </div>
          )}

          {/* Voice Error Alert */}
          {voiceError && (
            <div style={{ background: '#FEE2E2', color: '#991B1B', padding: 'var(--space-2) var(--space-4)', fontSize: 'var(--text-xs)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>⚠️ {voiceError}</span>
              <button onClick={() => setVoiceError(null)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}>✕</button>
            </div>
          )}

          {/* Input Bar */}
          <div style={{ padding: 'var(--space-3) var(--space-4)', borderTop: '1px solid var(--border-light)', background: 'var(--surface)', display: 'flex', gap: 'var(--space-2)', alignItems: 'center' }}>
            <button
              type="button"
              onClick={toggleSpeechRecognition}
              className={`btn btn-sm ${isListening ? 'btn-primary' : 'btn-secondary'}`}
              title={isListening ? 'Stop listening' : 'Start voice input (Speech-to-Text)'}
              style={{ flexShrink: 0, background: isListening ? 'var(--accent)' : undefined, color: isListening ? '#FFFFFF' : undefined }}
            >
              {isListening ? '⏹ Stop Voice' : '🎙️ Voice'}
            </button>
            <input
              type="text"
              className="form-input"
              placeholder={`Ask a question in ${MODES.find(m => m.value === mode)?.label} mode...`}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
              style={{ flex: 1 }}
            />
            <button
              onClick={() => handleSend()}
              disabled={loading || !input.trim()}
              className="btn btn-green btn-sm"
              style={{ flexShrink: 0 }}
            >
              Send →
            </button>
          </div>
        </div>

        {/* RAG Notes Drawer */}
        {showDocsDrawer && (
          <div style={{ background: 'var(--surface)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-xl)', padding: 'var(--space-5)', display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-base)', fontWeight: '700', color: 'var(--text-primary)', margin: 0 }}>
                Course Documents (RAG)
              </h3>
              <button onClick={() => setShowDocsDrawer(false)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>✕</button>
            </div>
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', margin: 0 }}>
              Upload your lecture notes, PDFs, or syllabus. The AI Tutor indexes them into vector chunks and cites them directly in answers.
            </p>

            {/* Upload Button */}
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.txt,.md,.csv"
                onChange={handleFileUpload}
                style={{ display: 'none' }}
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingDoc}
                className="btn btn-secondary btn-sm"
                style={{ width: '100%' }}
              >
                {uploadingDoc ? 'Extracting & Embedding...' : '📤 Upload PDF or Notes'}
              </button>
            </div>

            {/* Documents List */}
            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
              {documents.length === 0 ? (
                <div style={{ textAlign: 'center', padding: 'var(--space-6)', color: 'var(--text-muted)', fontSize: 'var(--text-xs)' }}>
                  No documents uploaded yet. Upload a PDF to test retrieval.
                </div>
              ) : (
                documents.map(doc => (
                  <div key={doc.id} style={{ background: 'var(--bg-secondary)', padding: 'var(--space-3)', borderRadius: 'var(--radius-md)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontSize: 'var(--text-xs)', fontWeight: '600', color: 'var(--text-primary)', maxWidth: '180px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {doc.original_name}
                      </div>
                      <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                        {doc.chunk_count} vector chunks · {(doc.file_size_bytes / 1024).toFixed(1)} KB
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteDoc(doc.id)}
                      style={{ background: 'transparent', border: 'none', color: 'var(--error)', cursor: 'pointer', fontSize: 'var(--text-xs)' }}
                      title="Delete document"
                    >
                      🗑
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Past Conversations List */}
            {conversations.length > 0 && (
              <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: 'var(--space-3)' }}>
                <div style={{ fontSize: 'var(--text-xs)', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: 'var(--space-2)' }}>
                  Previous Chats
                </div>
                <div style={{ maxHeight: '120px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
                  {conversations.map(c => (
                    <button
                      key={c.id}
                      onClick={() => loadConversation(c.id)}
                      style={{
                        textAlign: 'left',
                        background: activeConvId === c.id ? 'var(--green-pale)' : 'transparent',
                        border: 'none',
                        padding: 'var(--space-1) var(--space-2)',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: 'var(--text-xs)',
                        cursor: 'pointer',
                        color: 'var(--text-primary)',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      💬 {c.title}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

    </div>
  );
}