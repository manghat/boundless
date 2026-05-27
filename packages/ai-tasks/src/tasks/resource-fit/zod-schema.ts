import { z } from "zod";

const confidence = z.enum(["low", "medium", "high"]);
const fitVerdict = z.enum(["high", "partial", "low"]);
const segmentFit = z.enum(["high", "partial", "skip"]);
const severity = z.enum(["minor", "moderate", "significant"]);

export const resourceFitZodSchema = z
  .object({
    wholeResourceFit: z.object({
      verdict: fitVerdict,
      rationale: z.string().min(1),
      confidence,
      salvageNote: z.string().min(1).nullable(),
    }),
    segments: z
      .array(
        z.object({
          startSeconds: z.number(),
          endSeconds: z.number(),
          summary: z.string().min(1),
          fit: segmentFit,
          rationale: z.string().min(1),
          tieToOutcome: z.string().min(1),
          skipReason: z.string().min(1).nullable(),
          watchNote: z.string().min(1).nullable(),
          confidence,
        }),
      )
      .min(1),
    topRecommendedSegmentIndexes: z.array(z.number().int().nonnegative()),
    coverageGaps: z
      .array(
        z.object({
          description: z.string().min(1),
          severity,
        }),
      )
      .max(5),
  })
  .superRefine((out, ctx) => {
    if (out.wholeResourceFit.verdict !== "high" && out.wholeResourceFit.salvageNote === null) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "salvageNote is required when verdict is partial or low",
        path: ["wholeResourceFit", "salvageNote"],
      });
    }
    out.segments.forEach((seg, i) => {
      if (seg.fit === "skip" && seg.skipReason === null) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "skipReason is required when fit is 'skip'",
          path: ["segments", i, "skipReason"],
        });
      }
      if (seg.fit !== "skip" && seg.skipReason !== null) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "skipReason must be null when fit is not 'skip'",
          path: ["segments", i, "skipReason"],
        });
      }
      if (seg.fit === "partial" && seg.watchNote === null) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "watchNote is required when fit is 'partial'",
          path: ["segments", i, "watchNote"],
        });
      }
      if (seg.fit !== "partial" && seg.watchNote !== null) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "watchNote must be null when fit is not 'partial'",
          path: ["segments", i, "watchNote"],
        });
      }
    });
    out.topRecommendedSegmentIndexes.forEach((n, i) => {
      if (n < 0 || n >= out.segments.length) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "topRecommendedSegmentIndexes entry out of range",
          path: ["topRecommendedSegmentIndexes", i],
        });
      } else if (out.segments[n]!.fit !== "high") {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "topRecommendedSegmentIndexes must reference high-fit segments only",
          path: ["topRecommendedSegmentIndexes", i],
        });
      }
    });
  });

export type ResourceFitZod = z.infer<typeof resourceFitZodSchema>;
