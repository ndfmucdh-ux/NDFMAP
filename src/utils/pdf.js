import { jsPDF } from "jspdf";

export const generateCertificate = (userName, courseName) => {
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4"
  });

  doc.setDrawColor(209, 171, 92); // ndfm-gold
  doc.setLineWidth(5);
  doc.rect(10, 10, 277, 190);

  doc.setFont("times", "bold");
  doc.setFontSize(40);
  doc.setTextColor(46, 42, 37); // ndfm-dark
  doc.text("Certificado de Finalización", 148.5, 60, { align: "center" });

  doc.setFontSize(16);
  doc.setFont("helvetica", "normal");
  doc.text("Este documento certifica que", 148.5, 90, { align: "center" });

  doc.setFontSize(36);
  doc.setFont("times", "bolditalic");
  doc.text(userName || "Usuario NDFM", 148.5, 115, { align: "center" });

  doc.setFontSize(16);
  doc.setFont("helvetica", "normal");
  doc.text("ha completado satisfactoriamente la ruta de aprendizaje", 148.5, 135, { align: "center" });

  doc.setFontSize(28);
  doc.setFont("times", "bold");
  doc.text(courseName || "Discipulado", 148.5, 155, { align: "center" });

  doc.setFontSize(12);
  doc.setFont("helvetica", "normal");
  doc.text("Nación de Fe Michigan", 148.5, 185, { align: "center" });

  doc.save(`Certificado_${(courseName || "Ruta").replace(/\s+/g, '_')}.pdf`);
};