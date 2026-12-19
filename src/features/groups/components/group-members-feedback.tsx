export type Feedback = {
  type: "success" | "error";
  message: string;
};

type GroupMembersFeedbackProps = {
  feedback: Feedback;
};

export function GroupMembersFeedback({ feedback }: GroupMembersFeedbackProps) {
  return (
    <p
      role={feedback.type === "error" ? "alert" : "status"}
      className={
        feedback.type === "error"
          ? "rounded-md border border-error-container bg-error-container p-3 text-on-error-container"
          : "rounded-md border border-primary-fixed-dim bg-primary-subtle p-3 text-primary-container"
      }
    >
      {feedback.message}
    </p>
  );
}
