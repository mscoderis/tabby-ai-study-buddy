
document.addEventListener("DOMContentLoaded", () => {
  const sendButton = document.getElementById("sendButton");
  const questionInput = document.getElementById("questionInput");
  const chatBox = document.getElementById("chatBox");

  if (!sendButton || !questionInput || !chatBox) {
    console.warn("TABBY chat elements are not yet connected.");
    return;
  }

  async function askTabby() {
    const question = questionInput.value.trim();

    if (!question) return;

    sendButton.disabled = true;
    sendButton.textContent = "Thinking...";

    const userMessage = document.createElement("p");
    userMessage.textContent = "You: " + question;
    chatBox.appendChild(userMessage);

    try {
      const response = await fetch("/ask", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ question })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.answer || "Request failed");
      }

      const reply = document.createElement("p");
      reply.textContent = "🐱 TABBY: " + data.answer;
      chatBox.appendChild(reply);

      questionInput.value = "";

    } catch (error) {
      console.error(error);
      alert("TABBY cannot connect. Please try again.");
    } finally {
      sendButton.disabled = false;
      sendButton.textContent = "Send";
    }
  }

  sendButton.addEventListener("click", askTabby);
});
