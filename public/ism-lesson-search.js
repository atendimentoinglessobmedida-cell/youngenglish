window.ISMLessonSearch.mount(document.querySelector('body > header, .app > header, header'), () => ({
  entries: lessons.flatMap((lesson, index) => lesson._locked ? [] : [{
    accessible: true,
    title: lesson.t,
    context: lesson.level,
    keywords: [lesson.o, ...(lesson.v ?? []).flatMap(word => Array.isArray(word) ? word : [word.en, word.pt])].join(' '),
    href: './index.html?lesson=' + encodeURIComponent(lesson.id),
  }])
}));

document.getElementById('young-next').addEventListener('click', () => {
  const next = lessons.findIndex(lesson => !lesson._locked && !done.has(lesson.id));
  if (next >= 0) openLesson(next);
  else document.getElementById('levels').click();
});
document.getElementById('young-parent').addEventListener('click', () => window.youngOpenAccount());

const searchedYoungLesson = new URL(location.href).searchParams.get('lesson');
const searchedYoungIndex = searchedYoungLesson ? lessons.findIndex(lesson => lesson.id === searchedYoungLesson && !lesson._locked) : -1;
if (searchedYoungIndex >= 0) openLesson(searchedYoungIndex);
