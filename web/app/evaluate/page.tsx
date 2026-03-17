import { Suspense } from 'react';
import { EvaluationForm } from './EvaluationForm';

export default function EvaluatePage() {
  return (
    <Suspense>
      <EvaluationForm />
    </Suspense>
  );
}
