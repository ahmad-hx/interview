router.post("/final-verdict", async (req, res) => {
  const { atsScore, interviewScore, role } = req.body;

  const finalScore = Math.round(
    atsScore * 0.4 + interviewScore * 0.6
  );

  let verdict = "On Hold";
  let summary = "";

  if (atsScore >= 75 && interviewScore >= 75) {
    verdict = "Strong Hire";
    summary =
      "The candidate demonstrates excellent resume alignment and strong interview performance. Recommended for immediate hiring consideration.";
  } else if (interviewScore < 60) {
    verdict = "Reject";
    summary =
      "Despite resume alignment, interview performance did not meet expectations for this role.";
  } else if (atsScore < 60) {
    verdict = "Reject";
    summary =
      "The resume does not sufficiently align with role requirements, even though interview performance showed some potential.";
  } else {
    verdict = "On Hold";
    summary =
      "The candidate meets basic expectations but shows gaps that should be reviewed before proceeding.";
  }

  res.json({
    role,
    atsScore,
    interviewScore,
    finalScore,
    verdict,
    recruiterNote: summary,
    nextSteps:
      verdict === "Strong Hire"
        ? "Proceed to HR discussion and offer stage"
        : verdict === "On Hold"
        ? "Recommend further technical round"
        : "Do not proceed",
  });
});