import { useRef, useState, type KeyboardEvent } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useT } from "@/i18n/hooks";
import { QA_MAX_LENGTH } from "@/lib/utils";

interface AddQuestionFormProps {
  onSave: (question: string, answer: string) => void;
  onCancel: () => void;
}

export function AddQuestionForm({ onSave, onCancel }: AddQuestionFormProps) {
  const { t } = useT("levelUp");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const answerRef = useRef<HTMLTextAreaElement>(null);

  const trimmedQuestion = question.trim();
  const trimmedAnswer = answer.trim();
  const canSave =
    trimmedQuestion.length > 0 &&
    trimmedAnswer.length > 0 &&
    answer.length <= QA_MAX_LENGTH;

  const handleSave = () => {
    if (!canSave) return;
    onSave(trimmedQuestion, trimmedAnswer);
  };

  const handleQuestionKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      answerRef.current?.focus();
    }
  };

  const handleAnswerKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Escape") {
      onCancel();
      return;
    }
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSave();
    }
  };

  return (
    <div className="flex flex-col gap-3 px-4 py-4 border-t border-border">
      <input
        autoFocus
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        onKeyDown={handleQuestionKeyDown}
        placeholder={t("addQuestion.questionPlaceholder")}
        className="w-full bg-transparent outline-none text-sm text-primary border-b border-border-hover focus:border-purple px-0 py-1 placeholder:text-muted"
      />
      <Textarea
        ref={answerRef}
        value={answer}
        onChange={(e) => setAnswer(e.target.value)}
        onKeyDown={handleAnswerKeyDown}
        placeholder={t("addQuestion.answerPlaceholder")}
        maxLength={QA_MAX_LENGTH}
        className="min-h-[80px] bg-overlay border border-border rounded-lg"
      />
      <div className="flex items-center justify-end gap-2">
        <Button variant="ghost" onClick={onCancel}>
          {t("addQuestion.cancel")}
        </Button>
        <Button onClick={handleSave} disabled={!canSave}>
          {t("addQuestion.save")}
        </Button>
      </div>
    </div>
  );
}
