"use client";

import { useState } from "react";

export type DevOpsScenario = {
  id:string;
  module:string;
  title:string;
  setup:string;
  evidence:string[];
  question:string;
  answer:string;
  verify:string;
  src:string;
};

function Reveal({exercise}:{exercise:DevOpsScenario}) {
  const [revealed,setRevealed]=useState(false);
  return <details className="dop-debrief" onToggle={event=>setRevealed(event.currentTarget.open)}>
    <summary>Reveal the debrief</summary>
    {revealed&&<div data-scenario-debrief={exercise.id} className="dop-debrief-body">
      <p><strong>Decision:</strong> {exercise.answer}</p>
      <p><strong>Verify the result:</strong> {exercise.verify}</p>
    </div>}
  </details>;
}

export function DevOpsScenarioPractice({cases}:{cases:DevOpsScenario[]}) {
  return <section className="dop-practice" id="dop-practice" aria-labelledby="dop-practice-title">
    <h2 id="dop-practice-title">Practice scenarios</h2>
    <p>Read the evidence, make a decision, then open the debrief to check your reasoning.</p>
    {cases.map(exercise=><article className="dop-scenario" id={`case-${exercise.id}`} key={exercise.id}
      tabIndex={-1} aria-labelledby={`title-${exercise.id}`}>
      <h3 id={`title-${exercise.id}`}>{exercise.title}</h3>
      <p>{exercise.setup}</p>
      <ul>{exercise.evidence.map(point=><li key={point}>{point}</li>)}</ul>
      <p><strong>Your decision:</strong> {exercise.question}</p>
      <p><a href={exercise.src} target="_blank" rel="noopener noreferrer">Open the scenario visual (new tab)</a></p>
      <Reveal exercise={exercise}/>
    </article>)}
  </section>;
}
