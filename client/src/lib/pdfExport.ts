import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { PortfolioMetrics, PerformanceData } from "./analytics";

interface Stock {
  symbol: string;
  quantity: number;
  purchasePrice: number;
  currentPrice: number;
}

export const generatePDFReport = async (
  metrics: PortfolioMetrics,
  stocks: Stock[],
  performanceData: PerformanceData[],
  chartElement?: HTMLElement
): Promise<void> => {
  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 15;
  let yPosition = margin;

  // Helper function to add text with color
  const addText = (
    text: string,
    x: number,
    y: number,
    fontSize: number = 12,
    color: [number, number, number] = [0, 0, 0],
    fontStyle: "normal" | "bold" = "normal"
  ) => {
    pdf.setFontSize(fontSize);
    pdf.setTextColor(color[0], color[1], color[2]);
    pdf.setFont("helvetica", fontStyle);
    pdf.text(text, x, y);
  };

  // Helper function to add a line
  const addLine = (y: number, color: [number, number, number] = [200, 200, 200]) => {
    pdf.setDrawColor(color[0], color[1], color[2]);
    pdf.line(margin, y, pageWidth - margin, y);
  };

  // Title
  addText("Portfolio Analytics Report", margin, yPosition, 24, [25, 103, 210], "bold");
  yPosition += 12;

  // Date
  addText(`Generated: ${new Date().toLocaleString()}`, margin, yPosition, 10, [100, 100, 100]);
  yPosition += 8;
  addLine(yPosition);
  yPosition += 8;

  // Executive Summary Section
  addText("Executive Summary", margin, yPosition, 16, [25, 103, 210], "bold");
  yPosition += 10;

  const summaryData = [
    ["Total Invested", `$${metrics.totalInvested.toFixed(2)}`],
    ["Current Value", `$${metrics.totalValue.toFixed(2)}`],
    ["Total Gain/Loss", `$${metrics.totalGain.toFixed(2)}`],
    ["Return %", `${metrics.gainPercentage.toFixed(2)}%`],
  ];

  summaryData.forEach((row) => {
    addText(row[0], margin + 5, yPosition, 11);
    addText(row[1], pageWidth - margin - 40, yPosition, 11, [0, 0, 0], "bold");
    yPosition += 7;
  });

  yPosition += 5;
  addLine(yPosition);
  yPosition += 8;

  // Performance Metrics Section
  addText("Performance Metrics", margin, yPosition, 16, [25, 103, 210], "bold");
  yPosition += 10;

  const metricsData = [
    ["YTD Return", `${metrics.ytdReturn.toFixed(2)}%`],
    ["Sharpe Ratio", `${metrics.sharpeRatio.toFixed(2)}`],
    ["Volatility", `${metrics.volatility.toFixed(2)}%`],
    ["Max Drawdown", `${metrics.maxDrawdown.toFixed(2)}%`],
  ];

  metricsData.forEach((row) => {
    addText(row[0], margin + 5, yPosition, 11);
    addText(row[1], pageWidth - margin - 40, yPosition, 11, [0, 0, 0], "bold");
    yPosition += 7;
  });

  yPosition += 5;
  addLine(yPosition);
  yPosition += 8;

  // Holdings Section
  addText("Holdings", margin, yPosition, 16, [25, 103, 210], "bold");
  yPosition += 10;

  // Table header
  const tableTop = yPosition;
  pdf.setFillColor(240, 240, 240);
  pdf.rect(margin, tableTop - 5, pageWidth - 2 * margin, 7, "F");

  const headers = ["Symbol", "Qty", "Buy Price", "Current", "Value", "Gain/Loss", "Return %"];
  const colWidths = [15, 12, 18, 18, 20, 22, 18];
  let xPos = margin + 3;

  headers.forEach((header, index) => {
    addText(header, xPos, tableTop, 9, [0, 0, 0], "bold");
    xPos += colWidths[index];
  });

  yPosition += 10;

  // Table rows
  stocks.forEach((stock) => {
    const value = stock.currentPrice * stock.quantity;
    const invested = stock.purchasePrice * stock.quantity;
    const gainLoss = value - invested;
    const returnPct = ((gainLoss / invested) * 100).toFixed(2);

    const rowData = [
      stock.symbol,
      stock.quantity.toString(),
      `$${stock.purchasePrice.toFixed(2)}`,
      `$${stock.currentPrice.toFixed(2)}`,
      `$${value.toFixed(2)}`,
      `$${gainLoss.toFixed(2)}`,
      `${returnPct}%`,
    ];

    xPos = margin + 3;
    rowData.forEach((data, index) => {
      const isNegative = index === 5 && parseFloat(data) < 0;
      addText(data, xPos, yPosition, 9, isNegative ? [220, 53, 69] : [0, 0, 0]);
      xPos += colWidths[index];
    });

    yPosition += 7;

    // Check if we need a new page
    if (yPosition > pageHeight - margin - 20) {
      pdf.addPage();
      yPosition = margin;
    }
  });

  yPosition += 5;
  addLine(yPosition);
  yPosition += 8;

  // Performance History Section
  if (performanceData.length > 0) {
    addText("7-Day Performance History", margin, yPosition, 16, [25, 103, 210], "bold");
    yPosition += 10;

    // Table header
    const historyTableTop = yPosition;
    pdf.setFillColor(240, 240, 240);
    pdf.rect(margin, historyTableTop - 5, pageWidth - 2 * margin, 7, "F");

    const historyHeaders = ["Date", "Portfolio Value", "Return %"];
    const historyColWidths = [60, 60, 60];
    xPos = margin + 5;

    historyHeaders.forEach((header, index) => {
      addText(header, xPos, historyTableTop, 9, [0, 0, 0], "bold");
      xPos += historyColWidths[index];
    });

    yPosition += 10;

    // Table rows
    performanceData.forEach((data) => {
      const rowData = [data.date, `$${data.value.toFixed(2)}`, `${data.return.toFixed(2)}%`];

      xPos = margin + 5;
      rowData.forEach((cellData, index) => {
        const isNegative = index === 2 && parseFloat(cellData) < 0;
        addText(cellData, xPos, yPosition, 9, isNegative ? [220, 53, 69] : [0, 0, 0]);
        xPos += historyColWidths[index];
      });

      yPosition += 7;

      // Check if we need a new page
      if (yPosition > pageHeight - margin - 20) {
        pdf.addPage();
        yPosition = margin;
      }
    });
  }

  // Add chart if provided
  if (chartElement) {
    if (yPosition > pageHeight - margin - 100) {
      pdf.addPage();
      yPosition = margin;
    }

    yPosition += 10;
    addText("Performance Chart", margin, yPosition, 14, [25, 103, 210], "bold");
    yPosition += 15;

    try {
      const canvas = await html2canvas(chartElement, {
        backgroundColor: "#ffffff",
        scale: 2,
      });
      const imgData = canvas.toDataURL("image/png");
      const imgWidth = pageWidth - 2 * margin;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      if (yPosition + imgHeight > pageHeight - margin) {
        pdf.addPage();
        yPosition = margin;
      }

      pdf.addImage(imgData, "PNG", margin, yPosition, imgWidth, imgHeight);
    } catch (error) {
      console.error("Error capturing chart:", error);
    }
  }

  // Footer
  const pageCount = pdf.internal.pages.length - 1;
  for (let i = 1; i <= pageCount; i++) {
    pdf.setPage(i);
    addText(
      `Page ${i} of ${pageCount}`,
      pageWidth / 2,
      pageHeight - 10,
      9,
      [150, 150, 150]
    );
  }

  // Save PDF
  const filename = `portfolio-report-${new Date().toISOString().split("T")[0]}.pdf`;
  pdf.save(filename);
};
