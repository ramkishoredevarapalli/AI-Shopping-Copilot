'use client'

import Link from 'next/link'
import { Fragment, useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Bot, MessageSquarePlus, Send, ShieldCheck, Sparkles } from 'lucide-react'
import { StoreHeader } from './mobilemart-home'

const variantMemory = variant => `${variant.ramGb == null ? 'RAM not listed' : `${variant.ramGb}GB RAM`} / ${variant.storageGb}GB`
const starterPrompts = [
  'Best camera phone under ₹30,000',
  'Best gaming phone',
  'Best battery phone',
  'Compare two smartphones',
]
const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? ''

async function requestJson(url, options) {
  const response = await fetch(url, options)
  const data = await response.json().catch(() => null)
  if (!response.ok) throw new Error(data?.message || 'The request could not be completed. Please try again.')
  return data
}

function formatDateTime(value, includeDate = true) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat('en-IN', includeDate
    ? { dateStyle: 'medium', timeStyle: 'short' }
    : { timeStyle: 'short' }).format(date)
}

export default function AIAssistant() {
  const [prompt, setPrompt] = useState('')
  const [messages, setMessages] = useState([])
  const [conversations, setConversations] = useState([])
  const [conversationId, setConversationId] = useState(null)
  const [loading, setLoading] = useState(false)
  const [historyLoading, setHistoryLoading] = useState(true)
  const [openingConversationId, setOpeningConversationId] = useState(null)
  const [historyError, setHistoryError] = useState('')
  const [expandedPick, setExpandedPick] = useState(null)
  const conversationEndRef = useRef(null)

  useEffect(() => {
    const suggestedPrompt = new URLSearchParams(window.location.search).get('prompt')
    if (suggestedPrompt) setPrompt(suggestedPrompt.slice(0, 500))
    let active = true
    async function loadHistory() {
      try {
        const data = await requestJson(`${API_BASE}/api/ai/conversations`, { cache: 'no-store' })
        if (!active) return
        const savedConversations = data.conversations || []
        setConversations(savedConversations)
        if (!suggestedPrompt && savedConversations.length) await openConversation(savedConversations[0].id, () => active)
      } catch (caught) {
        if (active) setHistoryError(caught instanceof Error ? caught.message : 'Chat history could not be loaded.')
      } finally {
        if (active) setHistoryLoading(false)
      }
    }
    loadHistory()
    return () => { active = false }
  }, [])

  useEffect(() => {
    conversationEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages.length, conversationId, loading])

  async function openConversation(id, isActive = () => true) {
    setOpeningConversationId(id)
    setHistoryError('')
    try {
      const data = await requestJson(`${API_BASE}/api/ai/conversations/${encodeURIComponent(id)}`, { cache: 'no-store' })
      if (!isActive()) return
      setConversationId(data.conversation.id)
      setMessages(data.conversation.messages)
      setExpandedPick(null)
    } catch (caught) {
      if (isActive()) setHistoryError(caught instanceof Error ? caught.message : 'This conversation could not be opened.')
    } finally {
      if (isActive()) setOpeningConversationId(null)
    }
  }

  function startNewChat() {
    if (loading) return
    setConversationId(null)
    setMessages([])
    setPrompt('')
    setHistoryError('')
    setExpandedPick(null)
  }

  async function saveMessage(id, message) {
    const data = await requestJson(`${API_BASE}/api/ai/conversations/${encodeURIComponent(id)}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: message.role, text: message.text, payload: message.payload || null }),
    })
    return data.message
  }

  async function send(event) {
    event?.preventDefault()
    const value = prompt.trim()
    if (!value || loading) return

    const pendingId = `pending-${Date.now()}`
    setMessages(current => [...current, { id: pendingId, role: 'user', text: value, createdAt: new Date().toISOString() }])
    setPrompt('')
    setLoading(true)
    setHistoryError('')

    try {
      let activeConversationId = conversationId
      if (!activeConversationId) {
        const created = await requestJson(`${API_BASE}/api/ai/conversations`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: value.slice(0, 120) }),
        })
        activeConversationId = created.conversation.id
        setConversationId(activeConversationId)
        setConversations(current => [created.conversation, ...current.filter(item => item.id !== activeConversationId)].slice(0, 5))
      }

      const savedUserMessage = await saveMessage(activeConversationId, { role: 'user', text: value })
      setMessages(current => current.map(message => message.id === pendingId ? savedUserMessage : message))

      let data
      try {
        data = await requestJson(`${API_BASE}/api/ai/recommend`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: value }),
        })
      } catch (caught) {
        const text = caught instanceof TypeError
          ? `The recommendation service could not be reached${API_BASE ? ` at ${API_BASE}` : ''}. Please try again in a moment.`
          : caught instanceof Error ? caught.message : 'Unable to reach the recommendation service.'
        const assistantError = { role: 'assistant', text, error: true }
        try {
          const savedError = await saveMessage(activeConversationId, assistantError)
          setMessages(current => [...current, savedError])
          setConversations(current => current.map(item => item.id === activeConversationId
            ? { ...item, updatedAt: savedError.createdAt, lastMessage: savedError.text }
            : item).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)))
        } catch (saveError) {
          setMessages(current => [...current, { ...assistantError, id: `error-${Date.now()}`, createdAt: new Date().toISOString() }])
          setHistoryError(saveError instanceof Error ? `Your reply could not be saved. ${saveError.message}` : 'Your reply could not be saved.')
        }
        return
      }

      const assistantMessage = {
        role: 'assistant',
        text: data.interpretation || 'I applied your hard constraints and ranked the eligible catalog matches.',
        payload: data,
      }
      const pendingAssistantId = `pending-${Date.now()}`
      setMessages(current => [...current, { ...assistantMessage, id: pendingAssistantId, createdAt: new Date().toISOString() }])
      try {
        const savedAssistantMessage = await saveMessage(activeConversationId, assistantMessage)
        setMessages(current => current.map(message => message.id === pendingAssistantId ? savedAssistantMessage : message))
        setConversations(current => current.map(item => item.id === activeConversationId
          ? { ...item, updatedAt: savedAssistantMessage.createdAt, lastMessage: savedAssistantMessage.text }
          : item).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)))
      } catch (saveError) {
        setMessages(current => current.map(message => message.id === pendingAssistantId
          ? { ...message, error: true }
          : message))
        setHistoryError(saveError instanceof Error
          ? `The recommendation arrived, but could not be saved to chat history. ${saveError.message}`
          : 'The recommendation arrived, but could not be saved to chat history.')
      }
    } catch (caught) {
      const text = caught instanceof Error ? caught.message : 'The message could not be saved. Please try again.'
      setHistoryError(text)
      setMessages(current => current.map(message => message.id === pendingId
        ? { ...message, error: true }
        : message))
    } finally {
      setLoading(false)
    }
  }

  const displayPicks = value => value
    ? (value.recommendations?.length ? value.recommendations : (value.alternatives ?? []))
    : []
  const price = (value, currency = 'INR') => currency === 'INR'
    ? `₹${value.toLocaleString('en-IN')}`
    : `${currency} ${value.toLocaleString()}`

  return <div className="assistant-page">
    <StoreHeader compact />
    <main className="assistant-main">
      <Link href="/" className="back-link"><ArrowLeft size={15} /> Back to store</Link>
      <div className="assistant-intro">
        <div className="assistant-icon"><Sparkles size={22} /></div>
        <div>
          <div className="eyebrow">AI-Shopping-Copilot</div>
          <h1>Ask about phones.</h1>
          <p>Compare models by budget, brand, camera, gaming, battery, or specs. I&apos;ll show a short list from our catalog.</p>
        </div>
      </div>

      <div className="assistant-layout">
        <section className="chat-panel" aria-label="Ask Copilot chat">
          <div className="chat-panel-top">
            <div className="chat-panel-brand">
              <span className="chat-brand-icon"><Bot size={20} /></span>
              <div>
                <strong>Ask Copilot</strong>
                <span className="chat-online"><span className="online-dot" /> Online · Ready to help</span>
              </div>
            </div>
            <button type="button" className="new-chat-button" onClick={startNewChat} disabled={loading} aria-label="Start a new chat" title="Start a new chat"><MessageSquarePlus size={16} /><span>New chat</span></button>
          </div>

          <div className="conversation" role="log" aria-label="Conversation with Copilot" aria-live="polite">
            {messages.length === 0 && <div className="welcome-message">
              <span className="mini-ai"><Bot size={17} /></span>
              <div className="welcome-copy">
                <span className="welcome-label">YOUR PERSONAL PHONE GUIDE</span>
                <p>Hi! Welcome to AI-Shopping-Copilot. 👋 I&apos;m Copilot, your AI shopping assistant. I can help you find the perfect smartphone based on your budget and needs.</p>
              </div>
            </div>}

            {messages.map((message, index) => <Fragment key={message.id || `${message.role}-${index}`}>
              <div className={`message ${message.role} ${message.error ? 'error-message' : ''}`} role={message.error ? 'alert' : undefined}>
                {message.role === 'assistant' && <span className="mini-ai"><Bot size={14} /></span>}
                <div className="message-copy">
                  <p>{message.text}</p>
                  {message.createdAt && <time className="message-time" dateTime={message.createdAt}>{formatDateTime(message.createdAt, false)}</time>}
                </div>
              </div>

              {message.payload && <div className="result-message">
                <div className="result-heading">
                  <div><span className="eyebrow">Based on your request</span><h2>{message.payload.recommendations?.length ? 'Top matches' : 'No exact matches'}</h2></div>
                  <span className="verified-badge"><ShieldCheck size={14} /> Constraints checked</span>
                </div>
                {message.payload.warnings?.map(warning => <p className="result-warning" key={warning}>{warning}</p>)}
                <div className="mini-picks">
                  {displayPicks(message.payload).map((item, pickIndex) => {
                    const pickName = `${item.product.brand} ${item.product.modelName}`
                    const expanded = expandedPick === `${message.id}-${pickName}`
                    return <div className="mini-pick" key={`${message.id}-${pickName}-${item.variant.id}`}>
                      <div className={`mini-pick-image ${pickIndex % 2 ? 'lavender' : 'blue'}`}>
                        {item.product.productImageUrl ? <img src={item.product.productImageUrl} alt={pickName} loading="lazy" /> : <div className="phone-silhouette" />}
                      </div>
                      <div className="mini-pick-copy">
                        <span>{message.payload.recommendations?.length ? `${Math.round(item.matchScore)}% match · ${variantMemory(item.variant)}` : `Alternative · ${variantMemory(item.variant)}`}</span>
                        <strong>{pickName}</strong>
                        <small>{price(item.variant.currentPrice, item.variant.currency)} · {item.explanation}</small>
                        <small>{item.pros?.[0] || 'Meets the stated requirements'}</small>
                      </div>
                      <button type="button" className="mini-pick-toggle" aria-label={expanded ? `Hide features for ${pickName}` : `Show features for ${pickName}`} aria-expanded={expanded} onClick={() => setExpandedPick(expanded ? null : `${message.id}-${pickName}`)}><ArrowRight size={15} /></button>
                      {expanded && <div className="mini-pick-features">
                        {item.product.processor && <p><strong>Processor</strong><span>{item.product.processor}{item.product.gpu ? ` · ${item.product.gpu}` : ''}</span></p>}
                        {(item.product.displayType || item.product.displaySize || item.product.refreshRate) && <p><strong>Display</strong><span>{[item.product.displayType, item.product.displaySize ? `${item.product.displaySize}-inch` : '', item.product.refreshRate ? `${item.product.refreshRate}Hz` : ''].filter(Boolean).join(' · ')}</span></p>}
                        {item.product.rearCamera && <p><strong>Rear camera</strong><span>{item.product.rearCamera}</span></p>}
                        {item.product.frontCamera && <p><strong>Front camera</strong><span>{item.product.frontCamera}</span></p>}
                        {item.product.batteryMah && <p><strong>Battery</strong><span>{item.product.batteryMah.toLocaleString('en-IN')}mAh{item.product.chargingWatts ? ` · ${item.product.chargingWatts}W charging` : ''}</span></p>}
                        {item.product.operatingSystem && <p><strong>Software</strong><span>{item.product.operatingSystem}</span></p>}
                        {item.product.softwareSupport && <p><strong>Updates</strong><span>{item.product.softwareSupport}</span></p>}
                        {item.product.specSourceUrl && <a href={item.product.specSourceUrl} target="_blank" rel="noreferrer">View manufacturer specifications</a>}
                        {item.product.lastVerifiedDate && <small>Catalog checked {item.product.lastVerifiedDate}</small>}
                      </div>}
                    </div>
                  })}
                </div>
                {!displayPicks(message.payload).length && <p className="empty-recommendations">No phones matched this request yet. Try adjusting your budget or requirements.</p>}
              </div>}
            </Fragment>)}

            {loading && <div className="message assistant loading-message" role="status">
              <span className="mini-ai"><Bot size={14} /></span>
              <p>Finding phones that fit your needs<span className="thinking-dots" aria-hidden="true"><i /><i /><i /></span></p>
            </div>}
            <div ref={conversationEndRef} />
          </div>

          {historyError && <p className="history-error" role="alert">{historyError}</p>}
          <form className="composer" onSubmit={send}>
            <input value={prompt} onChange={event => setPrompt(event.target.value)} placeholder="Ask about budget, camera, battery, or gaming…" aria-label="Ask Copilot" maxLength={500} />
            <button type="submit" disabled={loading || !prompt.trim()} aria-label={loading ? 'Getting recommendations' : 'Send message'}>
              {loading ? <span className="send-spinner" aria-hidden="true" /> : <Send size={16} />}
              <span>{loading ? 'Thinking' : 'Send'}</span>
            </button>
          </form>
          <div className="starter-prompts" aria-label="Suggested questions">
            <span className="suggestions-label">Try asking</span>
            {starterPrompts.map(item => <button type="button" key={item} onClick={() => setPrompt(item)}>{item}</button>)}
          </div>
        </section>

        <aside className="assistant-aside">
          <section className="aside-card history-card" aria-labelledby="history-title">
            <div className="history-heading"><div><span className="section-kicker">Your conversations</span><h3 id="history-title">Chat history</h3></div><button type="button" onClick={startNewChat} disabled={loading} aria-label="Start a new chat" title="Start a new chat"><MessageSquarePlus size={16} /></button></div>
            {historyLoading ? <p className="history-state">Loading your saved chats…</p>
              : conversations.length ? <div className="history-list">
                {conversations.map(item => <button type="button" key={item.id} className={`history-item ${item.id === conversationId ? 'active' : ''}`} onClick={() => openConversation(item.id)} disabled={loading || openingConversationId === item.id} aria-current={item.id === conversationId ? 'true' : undefined}>
                  <span className="history-item-title">{item.title}</span>
                  <span className="history-item-preview">{item.lastMessage || 'No messages yet'}</span>
                  <time dateTime={item.updatedAt}>{formatDateTime(item.updatedAt)}</time>
                </button>)}
              </div>
              : <p className="history-state">Your chats will be saved here so you can pick up where you left off.</p>}
          </section>
          <div className="aside-card"><Sparkles size={18} /><h3>Evidence first</h3><p>The matcher applies your budget, brand, RAM, and storage constraints before ranking. Camera, gaming, and battery priorities affect scores. Product details come from the sample catalog.</p></div>
          <div className="aside-card muted"><h3>Ask naturally</h3><p>Put your budget, brand, RAM, storage, and camera, gaming, or battery priorities in one request. Each request is evaluated independently.</p></div>
          <section className="aside-card how-flow shopping-guide" aria-labelledby="shopping-guide-title">
            <span className="section-kicker">Your Copilot guide</span><h3 id="shopping-guide-title">Shop with confidence</h3>
            <ul className="shopping-guide-list">
              <li><span className="guide-step-number" aria-hidden="true">₹</span><div><h4>Start with your budget</h4><p>Tell the assistant your price range and what matters most, like camera quality, gaming, or battery life.</p></div></li>
              <li><span className="guide-step-number" aria-hidden="true">01</span><div><h4>Compare phone configurations</h4><p>Check each match’s price, RAM, and storage so you can choose the variant that suits your needs.</p></div></li>
              <li><span className="guide-step-number" aria-hidden="true">↗</span><div><h4>Explore the product details</h4><p>Expand a recommendation to review its listed specifications and follow the manufacturer source for more information.</p></div></li>
              <li><span className="guide-step-number" aria-hidden="true">↺</span><div><h4>Pick up where you left off</h4><p>Start a new chat anytime. Your previous conversations stay in Chat history for you to revisit.</p></div></li>
            </ul>
            <p className="flow-disclaimer">Recommendations use the sample catalog. Prices and availability can change, so confirm them with the retailer before buying.</p>
          </section>
        </aside>
      </div>
    </main>
  </div>
}
