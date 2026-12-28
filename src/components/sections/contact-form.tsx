const feedback: Record<string, string> = {
  received: "Your inquiry was saved.",
  name: "Enter a name of 2–100 characters.",
  email: "Enter a valid email address.",
  message: "Enter a brief of 10–2000 characters.",
  unavailable: "Your message could not be confirmed. Please try again later.",
  invalid: "Check the fields and try again.",
};
export function ContactForm({ status }: { status?: string }) {
  return (
    <section id="contact" className="chapter">
      <h2>Start a conversation</h2>
      <form method="post" action="/inquiry" className="fields">
        {status && (
          <p id="feedback" role={status === "received" ? "status" : "alert"}>
            {Object.hasOwn(feedback, status)
              ? feedback[status]
              : feedback.invalid}
          </p>
        )}
        <label>
          Name
          <input
            name="name"
            required
            minLength={2}
            maxLength={100}
            autoComplete="name"
            aria-invalid={status === "name"}
          />
        </label>
        <label>
          Email
          <input
            name="email"
            type="email"
            required
            maxLength={254}
            autoComplete="email"
            aria-invalid={status === "email"}
          />
        </label>
        <label hidden>
          Leave blank
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
        <label>
          Project brief
          <textarea
            name="message"
            rows={5}
            required
            minLength={10}
            maxLength={2000}
            aria-invalid={status === "message"}
          />
        </label>
        <button>Send inquiry</button>
      </form>
    </section>
  );
}
