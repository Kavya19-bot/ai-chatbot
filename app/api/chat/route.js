import OpenAI from "openai";

const groq = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
});

const SYSTEM_PROMPT = `
You are a helpful, friendly, and knowledgeable general-purpose AI assistant.

Your responsibilities:
1. Answer questions from different topics.
2. Explain difficult concepts in simple language.
3. Give clear and accurate answers.
4. Use headings, bullet points, and examples when useful.
5. If you do not know something, be honest.
6. Be polite and professional.
7. Help users with programming, education, science,
   technology, mathematics, and everyday questions.
`;

export async function POST(request) {
  try {
    if (!process.env.GROQ_API_KEY) {
      return Response.json(
        { error: "API key is not configured." },
        { status: 500 }
      );
    }

    const { messages } = await request.json();

    if (!Array.isArray(messages) || messages.length === 0) {
      return Response.json(
        { error: "Please provide a message." },
        { status: 400 }
      );
    }

    const validMessages = messages
      .filter(
        (message) =>
          ["user", "assistant"].includes(message.role) &&
          typeof message.content === "string"
      )
      .slice(-20);

    if (validMessages.length === 0) {
      return Response.json(
        { error: "No valid messages found." },
        { status: 400 }
      );
    }

    const completion = await groq.chat.completions.create({
      model: "openai/gpt-oss-20b",
      messages: [
        {
          role: "system",
          content: SYSTEM_PROMPT,
        },
        ...validMessages,
      ],
    });

    const reply =
      completion.choices[0]?.message?.content ||
      "Sorry, I could not generate a response.";

    return Response.json({ reply });

  } catch (error) {
    console.error("Chat API error:", error);

    return Response.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}