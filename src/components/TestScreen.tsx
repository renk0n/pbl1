import { useMemo, useState } from 'react'
import type { Question } from '../data/questions.ts'
import { isCorrect, shuffle } from '../quiz.ts'
import type { AnswerRecord } from '../review.ts'

type Props = {
  title: string
  lead: string
  questions: Question[]
  onFinish: (records: AnswerRecord[]) => void
}

// はじめ・さいごの「うでだめし」（同じ6問）。正解は表示せず、順番に答えるだけ。
// 「Bが正解だった」と場所で覚えてしまわないように、選択肢の並びは毎回シャッフルする。
export function TestScreen({ title, lead, questions, onFinish }: Props) {
  const [index, setIndex] = useState(0)
  const [records, setRecords] = useState<AnswerRecord[]>([])
  const question = questions[index]
  const order = useMemo(() => (question ? shuffle(question.choices.map((_, i) => i)) : []), [question])
  if (!question) return null

  function answer(choiceIndex: number) {
    if (!question) return
    const next = [...records, { questionId: question.id, choiceIndex, correct: isCorrect(question, choiceIndex) }]
    if (index + 1 >= questions.length) {
      onFinish(next)
    } else {
      setRecords(next)
      setIndex(index + 1)
    }
  }

  return (
    <section className="card">
      <p className="eyebrow">{title}</p>
      <p className="lead">{lead}</p>
      <p className="progress">
        {index + 1} / {questions.length} 問目
      </p>
      <h2 className="question">{question.text}</h2>
      <div className="choices">
        {order.map((i, pos) => (
          <button key={question.choices[i]} className="choice" onClick={() => answer(i)}>
            {String.fromCharCode(65 + pos)}. {question.choices[i]}
          </button>
        ))}
      </div>
    </section>
  )
}
