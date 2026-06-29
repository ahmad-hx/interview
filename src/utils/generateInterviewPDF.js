import jsPDF from "jspdf";
import "jspdf-autotable";

export default function generateInterviewPDF(data) {
  const doc = new jsPDF();

  doc.setFontSize(18);
  doc.text("AI Interview Report", 14, 20);

  doc.setFontSize(12);
  doc.text(`Role: ${data.role}`, 14, 35);
  doc.text(`Score: ${data.score}%`, 14, 45);

  doc.autoTable({
    startY: 60,
    head: [["Question", "Answer"]],
    body: Object.entries(data.answers),
  });

  doc.save("Interview_Report.pdf");
}