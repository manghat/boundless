import { redirect } from "next/navigation";
import { GOAL_FIRST_HREF } from "@/components/desk/goal-sentence-href";

/** Starting from a goal now happens on Learner Home ("Finish the sentence"); old links land there with the blank focused. */
export default function StartPage(): never {
  redirect(GOAL_FIRST_HREF);
}
