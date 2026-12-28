# Review process

## Statuses

| Status | Meaning | Shown in the app |
| --- | --- | --- |
| `draft` | Work in progress or disputed | Not shown |
| `source-checked` | A contributor matched the Arabic, reference and grading against the cited edition | No badge. The About page says that items without a green badge have not been reviewed by a scholar |
| `scholar-reviewed` | A qualified reviewer listed in `content/reviewers.yaml` approved it | Green badge with the reviewer's name and date |

`scholar-reviewed` requires `by: [reviewer-id]` and `date`. The build rejects unknown reviewer ids.

## What a reviewer checks

1. The Arabic matches the cited edition exactly, including harakat.
2. The reference and numbering are correct.
3. The grading is correct and attributed to the right scholar.
4. The English rendering is accurate and not misleading.
5. The context (when and how it is said) and any repetition count come from the narration.
6. Nothing in the item implies a diagnosis, a guaranteed cure, or advice against treatment.

Any later change to the wording of a reviewed item should return it to `source-checked` until
it is reviewed again.

## Becoming a reviewer

Open a pull request adding yourself to `content/reviewers.yaml` with your name, credentials
(studies, ijazat, institution) and a public link if you have one. The project's content owner
approves reviewers. Reviewers can then approve content PRs and sign them off.
