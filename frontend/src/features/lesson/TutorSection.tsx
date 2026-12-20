import type { Lesson } from '../../types';
import { paths } from '../../data/lessons';
import { TutorConversation } from '../../components/TutorConversation';

export function TutorSection({ lesson }: { lesson: Lesson }) {
  const fullContext = [lesson.intro, ...lesson.points].join(' ');
  return (
    <section id="tutor">
      <TutorConversation
        lessonId={lesson.id}
        lessonTitle={lesson.title}
        subject={lesson.subject}
        pathwayLabel={paths[lesson.path]}
        context={fullContext}
      />
    </section>
  );
}
