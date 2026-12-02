import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export async function exportWorkLogToPdf({
  logDate,
  userName,
  designation,
  slot1,
  slot2,
  slot3,
  companyName = 'WorkLog Pro',
  logoUrl = null,
}) {
  const doc = new jsPDF('p', 'mm', 'a4');
  const pageWidth = doc.internal.pageSize.getWidth();

  // Format date nicely (e.g., 02 Dec. 2026)
  const formattedDate = logDate
    ? new Date(logDate + 'T00:00:00').toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : '';

  let topOffset = 16;

  // Optional: Load uploaded company logo
  if (logoUrl) {
    try {
      const imgData = await loadImageAsBase64(logoUrl);
      doc.addImage(imgData, 'PNG', 14, 12, 18, 18);
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text(companyName, 36, 20);
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(100, 116, 139);
      doc.text('Daily Work Report', 36, 25);
      topOffset = 36;
    } catch {
      // Fallback to text header if CORS blocks image fetch
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text(companyName, 14, 18);
      topOffset = 26;
    }
  } else {
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text(companyName, 14, 18);
    topOffset = 26;
  }

  // Top Metadata Row (Matches your original sheet: Date | Name | Designation)
  autoTable(doc, {
    startY: topOffset,
    theme: 'grid',
    styles: {
      fontSize: 10,
      cellPadding: 3.5,
      lineColor: [148, 163, 184],
      lineWidth: 0.3,
      textColor: [15, 23, 42],
    },
    body: [
      [
        { content: `Date: ${formattedDate}`, styles: { fontStyle: 'bold' } },
        { content: `Name: ${userName}`, styles: { fontStyle: 'bold' } },
        { content: `Designation: ${designation}`, styles: { fontStyle: 'bold' } },
      ],
    ],
  });

  // Main Timesheet Table (Sr. No. | Time | Details of Work done)
  autoTable(doc, {
    startY: doc.lastAutoTable.finalY,
    theme: 'grid',
    headStyles: {
      fillColor: [241, 245, 249],
      textColor: [15, 23, 42],
      fontStyle: 'bold',
      fontSize: 10,
      halign: 'center',
      lineColor: [148, 163, 184],
      lineWidth: 0.3,
    },
    styles: {
      fontSize: 10,
      cellPadding: 4,
      lineColor: [148, 163, 184],
      lineWidth: 0.3,
      textColor: [30, 41, 59],
      valign: 'middle',
    },
    columnStyles: {
      0: { cellWidth: 18, halign: 'center' },
      1: { cellWidth: 34, halign: 'center', fontStyle: 'bold' },
      2: { cellWidth: pageWidth - 28 - 52, halign: 'left', minCellHeight: 24 },
    },
    head: [['Sr. No.', 'Time', 'Details of Work done']],
    body: [
      ['1', '9.00 to 11.00', slot1 || '—'],
      ['2', '11.00 to 1.00', slot2 || '—'],
      ['3', '2.00 to 5.00', slot3 || '—'],
    ],
  });

  // Signature Footer
  const finalY = doc.lastAutoTable.finalY + 22;
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text('Employee Signature', 14, finalY);
  doc.text('Verified By (Manager / Director)', pageWidth - 65, finalY);

  const safeName = userName.replace(/[^a-zA-Z0-9]/g, '_');
  doc.save(`WorkLog_${safeName}_${logDate}.pdf`);
}

function loadImageAsBase64(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'Anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = reject;
    img.src = url;
  });
}