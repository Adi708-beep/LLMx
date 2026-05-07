import { useEffect, useState, useRef } from "react"
import * as webllm from "@mlc-ai/web-llm"
import "./app.css"

function App() {
  const [input, setInput] = useState("")
  const [messages, setMessages] = useState([
    {
      role: "system",
      content:
        "LLmX is a very powerful LLM Model.It runs locally on your device. So the response time totally depends on your system GPU strength. So be patient.",
    },
    {
      role: "assistant",
      content: "Hello! How can I help you today?",
    },
  ])
  const [engine, setEngine] = useState(null)
  const [started, setStarted] = useState(false)
  const [transitioning, setTransitioning] = useState(false)
  const bottomRef = useRef(null)

  // Auto-scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  // Load model
  useEffect(() => {
    const selectedModel = "Llama-3.1-8B-Instruct-q4f32_1-MLC"
    webllm
      .CreateMLCEngine(selectedModel, {
        initProgressCallback: (progress) => {
          console.log("Engine loading progress:", progress)
        },
      })
      .then((engine) => setEngine(engine))
      .catch((err) => console.error("Engine init error:", err))
  }, [])

  async function sendMessageToLlm() {
    if (!engine) {
      alert("Engine is still loading, please wait.")
      return
    }

    if (!input.trim()) return

    const userMessage = { role: "user", content: input.trim() }
    const newMessages = [...messages, userMessage]

    setMessages(newMessages)
    setInput("")

    try {
      const reply = await engine.chat.completions.create({
        messages: newMessages,
      })

      const response =
        reply.choices?.[0]?.message?.content ||
        "Sorry, I couldn't understand that."

      setMessages([...newMessages, { role: "assistant", content: response }])
    } catch (error) {
      console.error("Chat error:", error)
      setMessages([
        ...newMessages,
        {
          role: "assistant",
          content:
            "⚠️ Sorry, something went wrong while generating a response.",
        },
      ])
    }
  }

  function handleIntroSubmit() {
    if (!input.trim()) return

    // Begin transition
    setTransitioning(true)

    setTimeout(() => {
      const userMessage = { role: "user", content: input.trim() }
      setMessages((prev) => [...prev, userMessage])
      setStarted(true)
      setTransitioning(false)
      setTimeout(() => {
        sendMessageToLlm()
      }, 100)
    }, 800) // Match the transition time in CSS
  }

  return (
    <main>
      {!started ? (
        <section className={`intro-screen ${transitioning ? "fade-out" : "fade-in"}`}>
          <div className="intro-content">
            <h1>Welcome to LLmX</h1>
            <div className="input-area">
              <input
                type="text"
                placeholder="Ask something..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleIntroSubmit()
                }}
              />
              <button onClick={handleIntroSubmit} className="send-button">
                Send
              </button>
            </div>
          </div>
        </section>
      ) : (
        <section className="chat-screen chat-fade-in">
          <div className="conversation-area">
            <div className="messages">
              {messages.map((message, index) => (
                <div className={`message ${message.role}`} key={index}>
                  <strong>
                    {message.role === "user"
                      ? "You"
                      : message.role === "assistant"
                      ? "LLmX"
                      : "System"}
                    :
                  </strong>{" "}
                  {message.content}
                </div>
              ))}
              <div ref={bottomRef}></div>
            </div>

            <div className="input-area">
              <input
                type="text"
                placeholder="Ask something..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") sendMessageToLlm()
                }}
              />
              <button onClick={sendMessageToLlm} className="send-button">
                Send
              </button>
            </div>
          </div>
        </section>
      )}
    </main>
  )
}

export default App
