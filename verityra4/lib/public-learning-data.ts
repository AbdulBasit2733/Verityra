import { prisma } from "./prisma"
import { getCachedLeaderboardBoards } from "./cache"
import { buildCatalogItems, entryPrice } from "./test-catalog-projection"
import {
  artwork,
  type Course,
  type Paper,
  type Standing,
} from "./public-learning"

export const preview = process.env.IZONE_PREVIEW === "1"
function sampleCourses(): Course[] {
  const rows: [
    string,
    string,
    string,
    string,
    number,
    number,
    number,
    string[],
    number,
  ][] = [
    [
      "Class 10",
      "Boards",
      "Board Exam Essentials",
      "Mathematics",
      0,
      12,
      90,
      ["Real numbers", "Quadratic equations", "Trigonometry", "Statistics"],
      2,
    ],
    [
      "NEET",
      "NEET",
      "NEET Biology Mastery",
      "Biology",
      79900,
      20,
      60,
      ["Human physiology", "Genetics", "Ecology"],
      5,
    ],
    [
      "JEE Main",
      "JEE",
      "JEE Physics Challenge",
      "Physics",
      59900,
      15,
      90,
      ["Kinematics", "Electrostatics", "Optics"],
      6,
    ],
    [
      "Class 8",
      "School",
      "Science Foundation",
      "Science",
      0,
      8,
      45,
      ["Friction", "Sound", "Light"],
      0,
    ],
    [
      "Class 9",
      "School",
      "Algebra Essentials",
      "Mathematics",
      0,
      10,
      60,
      ["Number systems", "Polynomials", "Linear equations"],
      1,
    ],
    [
      "Class 11",
      "School",
      "Chemical Foundations",
      "Chemistry",
      49900,
      12,
      60,
      ["Atomic structure", "Chemical bonding", "Equilibrium"],
      3,
    ],
    [
      "Class 12",
      "Boards",
      "Physics Board Practice",
      "Physics",
      49900,
      10,
      90,
      ["Current electricity", "Optics", "Atoms"],
      4,
    ],
    [
      "JEE Advanced",
      "JEE",
      "Advanced Mathematics",
      "Mathematics",
      69900,
      10,
      90,
      ["Integration", "Complex numbers", "Probability"],
      7,
    ],
  ]
  return rows.map(
    ([exam, group, title, subject, price, count, minutes, topics, art]) => ({
      id: "sample-" + art,
      exam,
      group,
      title,
      subject,
      price,
      count,
      minutes,
      topics,
      art,
      grade: exam.startsWith("Class") ? exam : "",
      about:
        "Practise " +
        subject.toLowerCase() +
        " under timed conditions. Start with a topic you know, then review your errors before trying the next paper.",
    })
  )
}
export async function courses(): Promise<Course[]> {
  if (preview) return sampleCourses()
  const select = {
    id: true,
    title: true,
    subject: true,
    description: true,
    price: true,
    maxMarks: true,
    durationMinutes: true,
    isStandalone: true,
    createdAt: true,
  }
  const [groups, tests] = await Promise.all([
    prisma.testSeries.findMany({
      where: { isPublished: true },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        title: true,
        description: true,
        standard: true,
        stream: true,
        price: true,
        type: true,
        bundlePrice: true,
        durationMinutes: true,
        createdAt: true,
        tests: { where: { isPublished: true }, select },
      },
    }),
    prisma.test.findMany({
      where: { isPublished: true, testSeriesId: null },
      select,
      orderBy: { createdAt: "desc" },
    }),
  ])
  return buildCatalogItems(groups, tests).map((t) => {
    const grade =
      t.standard?.replace(/^(?:class )?(\d+)(?:th)?$/i, "Class $1") || ""
    const stream = t.stream || ""
    const group = /neet/i.test(stream)
      ? "NEET"
      : /jee/i.test(stream)
        ? "JEE"
        : /board|cbse|icse|isc/i.test(stream)
          ? "Boards"
          : "School"
    const subject = t.subject || stream || "General"
    return {
      id: t.id,
      title: t.title,
      grade,
      group,
      exam:
        group === "JEE" || group === "NEET"
          ? stream
          : grade || stream || "Practice",
      subject,
      price: entryPrice(t),
      count: t.testsCount ?? 1,
      minutes: t.durationMinutes,
      about: t.description,
      art: artwork(subject),
      topics: t.includedSubjects || [],
      bundleOnly: t.isStandalone === false,
      parent: t.parentSeriesId,
    }
  })
}
export async function papers(): Promise<Paper[]> {
  if (preview) {
    const subjects = [
      "Science & Technology II",
      "Mathematics",
      "Biology",
      "Physics",
      "Chemistry",
      "English",
      "Science",
    ]
    return subjects.map((subject, i) => ({
      id: "example-" + i,
      subject,
      category: [
        "Class 10 State Board",
        "Class 10 CBSE",
        "NEET",
        "JEE Main",
        "Class 12 CBSE",
        "Class 9 CBSE",
        "Class 8 CBSE",
      ][i],
      title: subject + (i ? " practice paper" : " (Urdu medium)"),
      year: i ? 2025 : null,
      maxMarks: i ? 80 : 40,
      durationMinutes: i ? 180 : 120,
      description: i
        ? "Sample listing for the paper library."
        : "A Maharashtra State Board practice paper for Class 10 students studying Science and Technology in Urdu.",
      fileUrl: i
        ? ""
        : "/samples/izone-class-10-urdu-science-2-question-paper.pdf",
    }))
  }
  return prisma.questionPaper.findMany({
    where: { isPublished: true },
    select: {
      id: true,
      title: true,
      description: true,
      category: true,
      subject: true,
      year: true,
      maxMarks: true,
      durationMinutes: true,
      fileUrl: true,
    },
    orderBy: { createdAt: "desc" },
  })
}
export async function standings(): Promise<Standing[]> {
  if (preview)
    return [false, true].flatMap((subject) =>
      [
        "Aarav Deshmukh",
        "Fatima Khan",
        "Ishaan Joshi",
        "Ayesha Shaikh",
        "Riya Patil",
        "Kabir Mehta",
        "Zoya Ali",
        "Ved Kulkarni",
      ].map((name, i) => ({
        name,
        subject,
        rank: i + 1,
        exam: subject ? "Mathematics" : "Class 10 CBSE",
        score: subject ? 98 - i * 2 : 292 - i * 5,
        max: subject ? 100 : 300,
      }))
    )
  const boards = await getCachedLeaderboardBoards()
  return [boards.testSeriesRankings, boards.subjectTestRankings].flatMap(
    (rows, index) =>
      rows
        .filter((r) => !r.testSeriesId.startsWith("mock-series-"))
        .map((r) => ({
          rank: r.rank,
          name: r.studentName,
          exam: r.title,
          score: r.score,
          max: r.maxMarks,
          subject: index === 1,
        }))
  )
}
