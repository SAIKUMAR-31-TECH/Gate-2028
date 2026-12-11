// Structured Online Teacher Curriculum for GATE CS 2028
// Complete beginner-to-GATE curriculum covering all 11 subjects (67 topics), 4 lessons per topic.

const { EM_DL_LESSONS } = require('./lessons_em_dl');
const { COA_PDS_LESSONS } = require('./lessons_coa_pds');
const { ALG_TOC_LESSONS } = require('./lessons_alg_toc');
const { CD_OS_LESSONS } = require('./lessons_cd_os');
const { DB_CN_LESSONS } = require('./lessons_db_cn');
const { GA_LESSONS } = require('./lessons_ga');

const TOPIC_LESSONS = {
  ...EM_DL_LESSONS,
  ...COA_PDS_LESSONS,
  ...ALG_TOC_LESSONS,
  ...CD_OS_LESSONS,
  ...DB_CN_LESSONS,
  ...GA_LESSONS
};

function generateDefaultLessonForTopic(topic, subjectName, formulasForTopic) {
  const subs = JSON.parse(topic.subtopics_json || '[]');
  const objs = JSON.parse(topic.objectives_json || '[]');
  const firstForm = formulasForTopic[0];
  const half = Math.ceil(subs.length / 2);
  const part1 = subs.slice(0, half);
  const part2 = subs.slice(half);

  const lessons = [
    {
      title: `Lesson 1: Core Concepts — ${part1.join(', ') || topic.name}`,
      simple_explanation: topic.description || `Understand the foundational ideas behind ${topic.name} from first principles.`,
      theory: `In ${subjectName}, ${topic.name} covers:\n${part1.map((s, i) => `${i + 1}. ${s}`).join('\n')}\n\nLearning Goals:\n${objs.map(o => `• ${o}`).join('\n')}`,
      definitions: part1.map(s => `${s}: Essential building block within ${topic.name}.`),
      diagram_svg: '',
      example_problem: firstForm ? firstForm.worked_example : `Trace a fundamental problem involving ${part1[0] || topic.name} step by step using standard definitions from ${topic.book_ref || 'standard textbooks'}.`,
      example_steps: firstForm ? `${firstForm.explanation}\nFormula applied: ${firstForm.expression}` : `1. Identify the given parameters and constraints.\n2. Apply the core rule for ${part1[0] || topic.name}.\n3. Verify edge cases before choosing the final option.`,
      common_mistakes: firstForm ? firstForm.common_mistakes : `Misreading boundary conditions or units when solving ${topic.name} problems under exam pressure.`,
      gate_relevance: `Core syllabus topic in ${subjectName} (Ref: ${topic.book_ref || 'Standard GATE Texts'}).`
    }
  ];

  if (part2.length) {
    lessons.push({
      title: `Lesson 2: Applied Techniques — ${part2.join(', ')}`,
      simple_explanation: `Build on Lesson 1 to master problem-solving techniques for ${part2.join(' and ')}.`,
      theory: `Key subtopics in this part:\n${part2.map((s, i) => `${i + 1}. ${s}`).join('\n')}\n\nFocus on translating word statements into precise mathematical or algorithmic steps.`,
      definitions: part2.map(s => `${s}: Applied technique in ${topic.name}.`),
      diagram_svg: '',
      example_problem: `How do ${part2.join(' and ')} appear in multi-concept GATE questions?`,
      example_steps: `Step 1: Break the problem into smaller sub-checks.\nStep 2: Apply exact formulas from the Formulas tab.\nStep 3: Cross-check edge cases in the Understanding Check.`,
      common_mistakes: `Skipping verification of assumptions/preconditions before applying shortcuts.`,
      gate_relevance: `Frequently combined with related topics in 2-mark GATE questions.`
    });
  }

  return {
    intro_meaning: topic.description || `${topic.name} is a core topic in ${subjectName}.`,
    intro_importance: `Mastering ${topic.name} strengthens both direct numerical accuracy and conceptual elimination in ${subjectName}.`,
    intro_prereqs: `Familiarity with earlier fundamentals in ${subjectName} (${topic.book_ref || 'standard textbook'}).`,
    intro_basics: `Start with the definitions of ${subs.slice(0, 2).join(' and ') || topic.name}, then inspect the worked examples and formulas before attempting timed PYQs.`,
    lessons
  };
}

module.exports = { TOPIC_LESSONS, generateDefaultLessonForTopic };
