const feedback: Record<string, string> = {
  received: "Your message was saved.",
  name: "Enter a name of 2–100 characters.",
  email: "Enter a valid email address.",
  message: "Enter a message of 10–2000 characters.",
  unavailable: "Your message could not be confirmed. Please try again later.",
  invalid: "Check the fields and try again.",
};
export function ContactForm({ status,copy }: { status?: string;copy?:{title:string;body:string} }) {
  return (
    <section id="contact" className="chapter">
      <h1>{copy?.title??"Contact me"}</h1>{copy?.body&&<p>{copy.body}</p>}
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
          Message
          <textarea
            name="message"
            rows={5}
            required
            minLength={10}
            maxLength={2000}
            aria-invalid={status === "message"}
          />
        </label>
        <button>Send message</button>
      </form>
    </section>
  );
}
