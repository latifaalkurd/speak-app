// The units of English for Palestine (grades 10, 11 and 12), used by the unit picker.
// `topic` is a short Arabic description that shows in the app.
// To add a unit: add an entry here, then add its conversations in scenarios.ts
// with the same grade and unit number.

export type Unit = {
  grade: 10 | 11 | 12;
  unit: number;
  semester: 1 | 2;
  topic: string;
};

export const UNITS: Unit[] = [
  { grade: 12, unit: 1, semester: 1, topic: "بداية جديدة: الجامعة والاهتمامات والثقة بالنفس" },
  { grade: 12, unit: 2, semester: 1, topic: "الضغط والامتحانات وتنظيم الوقت" },
  { grade: 12, unit: 3, semester: 1, topic: "قصص ومواقف وصدف غريبة" },
  { grade: 12, unit: 4, semester: 1, topic: "الموبايل ووسائل التواصل والتكنولوجيا" },
  { grade: 12, unit: 5, semester: 2, topic: "الشغل والمهن ووظيفة الأحلام" },
  { grade: 12, unit: 6, semester: 2, topic: "المشاريع الصغيرة والتسويق" },
  { grade: 12, unit: 7, semester: 2, topic: "الرياضة والإنجازات والندم" },
  { grade: 12, unit: 8, semester: 2, topic: "ثقافات وعادات ولغات" },
];

export const GRADES = [
  { grade: 12 as const, title: "الصف 12 (توجيهي)" },
  { grade: 11 as const, title: "الصف 11" },
  { grade: 10 as const, title: "الصف 10" },
];

export function gradeUnits(grade: number): Unit[] {
  return UNITS.filter((u) => u.grade === grade);
}

export function getUnit(grade: number, unit: number): Unit | undefined {
  return UNITS.find((u) => u.grade === grade && u.unit === unit);
}
