// E9 "why it fits" lines on studio cards and the fortune page's concern chips. [ko, zh, ja, es]
const phrases: Record<string, readonly [string, string, string, string]> = {
  "Reads for {topic}": ["{topic} 상담 가능", "提供{topic}咨询", "{topic}の鑑定あり", "Lecturas de {topic}"],
  "Doesn’t list {topic}": ["{topic} 상담은 목록에 없음", "未列出{topic}咨询", "{topic}の鑑定は記載なし", "No ofrece {topic}"],
  "No {language} support listed": ["{language} 지원 정보 없음", "未列出{language}支持", "{language}対応の記載なし", "Sin apoyo en {language}"],
  "Reader speaks {language}": ["상담가가 {language} 사용", "老师会说{language}", "鑑定士が{language}で対応", "El lector habla {language}"],
  "{language} with a human interpreter": ["{language} 통역사 동석", "{language}人工口译", "{language}の通訳が同席", "{language} con intérprete"],
  "{language} with AI interpretation": ["{language} AI 통역", "{language} AI口译", "{language}のAI通訳", "{language} con interpretación por IA"],
  "Conversational {language}": ["{language} 간단한 대화 가능", "可用{language}简单交流", "{language}で簡単な会話可", "{language} conversacional"],
  "From {price}, within your budget": ["{price}부터, 예산 안", "{price}起，在预算内", "{price}から、予算内", "Desde {price}, dentro de tu presupuesto"],
  "From {price}, above your budget": ["{price}부터, 예산 초과", "{price}起，超出预算", "{price}から、予算オーバー", "Desde {price}, por encima de tu presupuesto"],
  "Fits all your answers": ["답한 내용에 모두 맞아요", "符合您的所有回答", "回答すべてに合います", "Encaja con todas tus respuestas"],
  "Fits {met} of your {n} answers": ["답한 {n}개 중 {met}개에 맞아요", "符合您{n}个回答中的{met}个", "回答{n}つのうち{met}つに合います", "Encaja con {met} de tus {n} respuestas"],
  "Sorted by how well each studio fits your answers. Studios that miss one are further down, not hidden.": ["답한 내용에 잘 맞는 순서로 정렬했어요. 맞지 않는 항목이 있는 스튜디오도 숨기지 않고 아래쪽에 보여 드려요.", "按与您回答的契合程度排序。有不符合项的工作室排在后面，不会被隐藏。", "回答に合う順に並べています。合わない項目があるスタジオも隠さず下の方に表示します。", "Ordenado según lo bien que cada estudio encaja con tus respuestas. Los que fallan en algo aparecen más abajo, no se ocultan."],
  "Change answers": ["답 바꾸기", "修改回答", "回答を変える", "Cambiar respuestas"],
  "{count} studios, best fit first": ["스튜디오 {count}곳, 잘 맞는 순", "{count}家工作室，最契合的在前", "{count}件のスタジオ、合う順", "{count} estudios, el que mejor encaja primero"],
  "What’s on your mind?": ["요즘 어떤 고민이 있나요?", "最近在想什么？", "いま気になっていることは？", "¿Qué te preocupa?"],
  "A first reading": ["첫 사주", "第一次算命", "初めての鑑定", "Una primera lectura"],
  "We’ll list the studios that fit first and say why.": ["잘 맞는 스튜디오를 먼저 보여 주고 이유도 알려 드려요.", "我们会把契合的工作室排在前面，并说明原因。", "合うスタジオを先に表示し、理由もお伝えします。", "Mostraremos primero los estudios que encajan y te diremos por qué."],
};
export default phrases;
