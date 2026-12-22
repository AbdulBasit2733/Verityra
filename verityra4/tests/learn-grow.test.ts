import { TestSuite } from "./test-utils"
import assert from "node:assert/strict"
import { enquiry } from "../lib/enquiry"
import { facet } from "../lib/catalog-facets"
export function runLearnGrowTests() {
  const suite = new TestSuite("Learn Grow")
  suite.test(
    "callback validates Indian mobile numbers and message length",
    () => {
      const input = {
        name: " Student ",
        mobile: "9876543210",
        standard: "Class 10",
        exam: "Boards",
        email: "",
        message: "",
      }
      assert.equal(enquiry.parse(input).name, "Student")
      for (const patch of [
        { mobile: "1234567890" },
        { message: "x".repeat(1001) },
        { exam: "invalid" },
        { email: "invalid" },
      ])
        assert.equal(enquiry.safeParse({ ...input, ...patch }).success, false)
    }
  )
  suite.test("JEE paths are independent", () => {
    const tags = facet({ title: "JEE Advanced", description: "" } as Parameters<
      typeof facet
    >[0]).categories
    assert.ok(
      tags.includes("JEE_ADVANCED") &&
        tags.includes("JEE") &&
        !tags.includes("JEE_MAIN")
    )
  })

  return suite.summary()
}
