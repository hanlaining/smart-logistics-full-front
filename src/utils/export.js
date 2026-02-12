/**
 * 列表导出工具：支持 Excel、PDF、图片
 * 用于各列表页的「批量导出」「全部导出」
 */
import * as XLSX from 'xlsx'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import html2canvas from 'html2canvas'
import { saveAs } from 'file-saver'

/**
 * 导出为 Excel
 * @param {Array<Object>} data 行数据
 * @param {Array<{prop: string, label: string}>} columns 列配置
 * @param {string} filename 文件名（不含后缀）
 */
export function exportToExcel(data, columns, filename = 'export') {
  if (!data || !data.length) return
  const headers = columns.map((c) => c.label)
  const rows = data.map((row) => columns.map((c) => row[c.prop] ?? ''))
  const sheetData = [headers, ...rows]
  const ws = XLSX.utils.aoa_to_sheet(sheetData)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Sheet1')
  XLSX.writeFile(wb, `${filename}.xlsx`)
}

/**
 * 导出为 PDF
 * @param {Array<Object>} data 行数据
 * @param {Array<{prop: string, label: string}>} columns 列配置
 * @param {string} filename 文件名（不含后缀）
 */
export function exportToPdf(data, columns, filename = 'export') {
  if (!data || !data.length) return
  const doc = new jsPDF({ orientation: 'landscape' })
  const headers = columns.map((c) => c.label)
  const rows = data.map((row) => columns.map((c) => String(row[c.prop] ?? '')))
  autoTable(doc, {
    head: [headers],
    body: rows,
    styles: { fontSize: 8 },
  })
  doc.save(`${filename}.pdf`)
}

/**
 * 导出表格区域为图片
 * @param {HTMLElement} tableEl 表格根元素（如 .el-table 的父级）
 * @param {string} filename 文件名（不含后缀）
 */
export function exportToImage(tableEl, filename = 'export') {
  if (!tableEl) return
  html2canvas(tableEl, {
    useCORS: true,
    allowTaint: true,
    scale: 2,
    logging: false,
  }).then((canvas) => {
    canvas.toBlob((blob) => {
      saveAs(blob, `${filename}.png`)
    }, 'image/png')
  })
}
