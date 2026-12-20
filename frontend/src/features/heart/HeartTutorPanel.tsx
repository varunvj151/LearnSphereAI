import type { HeartComponent } from '../../data/heartAnatomy';
import { TutorConversation } from '../../components/TutorConversation';

interface Props {
  component: HeartComponent | undefined;
  pathwayLabel: string;
}

export function HeartTutorPanel({ component, pathwayLabel }: Props) {
  const structuredExplanation = component
    ? `Location: ${component.location} Function: ${component.function} Relationship: ${component.relationship} Fact: ${component.fact}`
    : 'Overview of the Human Heart covering its four chambers, four valves, septum, papillary muscles, and pulmonary/systemic circulation.';

  return (
    <TutorConversation
      compact
      lessonId="human-heart"
      lessonTitle="Human Heart Anatomy"
      subject="Anatomy"
      pathwayLabel={pathwayLabel}
      context={structuredExplanation}
      componentId={component?.id}
      componentName={component?.name}
      componentExplanation={structuredExplanation}
    />
  );
}
